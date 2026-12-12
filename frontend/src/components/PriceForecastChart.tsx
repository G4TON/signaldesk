import { useEffect, useId, useMemo, useRef, useState } from "react";
import { api } from "../api/endpoints";
import { useLanguage } from "../context/LanguageContext";
import { useVoice } from "../context/VoiceContext";
import type {
  ForecastOut,
  ForecastPoint,
  MarketDataRecordOut,
  MarketHistoryPointOut,
} from "../types/api";
import { buildChartVoiceBrief } from "../utils/beginnerGuide";
import { formatInr, formatPct, formatSignedPct, formatTimestampIst } from "../utils/format";
import { VoiceBriefingButton } from "./VoiceBriefingButton";

interface PriceForecastChartProps {
  forecast: ForecastOut | null;
  marketData?: MarketDataRecordOut | null;
}

function isValidForecastPoint(pt: ForecastPoint): boolean {
  return (
    Number.isFinite(pt.day_offset) &&
    typeof pt.date_label === "string" &&
    pt.date_label.trim().length > 0 &&
    Number.isFinite(pt.lower_price) &&
    Number.isFinite(pt.central_price) &&
    Number.isFinite(pt.upper_price) &&
    Number.isFinite(pt.downside_price) &&
    pt.lower_price > 0 &&
    pt.central_price > 0 &&
    pt.upper_price > 0 &&
    pt.downside_price > 0 &&
    pt.lower_price <= pt.upper_price
  );
}

/**
 * Accessible INR price & uncertainty chart distinguishing the verified reference snapshot
 * from backend-projected trajectories, with Arrow-key navigation and full tabular view.
 */
export function PriceForecastChart({ forecast, marketData }: PriceForecastChartProps) {
  const { language, t } = useLanguage();
  const { autoVoiceEnabled, speak } = useVoice();
  const chartTitleId = useId();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [showDataTable, setShowDataTable] = useState(false);
  const [historyWindow, setHistoryWindow] = useState<"1M" | "3M" | "6M">("6M");
  const [historyPoints, setHistoryPoints] = useState<MarketHistoryPointOut[]>([]);
  const [hoverHistIdx, setHoverHistIdx] = useState<number | null>(null);
  const pointRefs = useRef<Array<SVGCircleElement | null>>([]);

  useEffect(() => {
    const instId = forecast?.instrument_id;
    if (!instId || typeof api.getInstrumentHistory !== "function") {
      setHistoryPoints([]);
      return;
    }
    let cancelled = false;
    setHoverHistIdx(null);
    void Promise.resolve(api.getInstrumentHistory(instId, historyWindow))
      .then((res) => {
        if (!cancelled && res && Array.isArray(res.points)) {
          setHistoryPoints(res.points);
        }
      })
      .catch(() => {
        if (!cancelled) setHistoryPoints([]);
      });
    return () => {
      cancelled = true;
    };
  }, [forecast?.instrument_id, historyWindow]);

  const width = 760;
  const height = 260;
  const pad = { top: 24, right: 20, bottom: 34, left: 64 };

  const historyGeometry = useMemo(() => {
    if (historyPoints.length < 2) return null;
    const hW = 760;
    const hH = 260;
    const hPad = { top: 24, right: 20, bottom: 34, left: 54 };
    const plotW = hW - hPad.left - hPad.right;
    const plotH = hH - hPad.top - hPad.bottom;
    const allVals = historyPoints.flatMap((p) => [p.stock_rebased, p.benchmark_rebased]);
    const rawMin = Math.min(...allVals);
    const rawMax = Math.max(...allVals);
    const span = Math.max(2, rawMax - rawMin);
    const yMin = rawMin - span * 0.06;
    const yMax = rawMax + span * 0.06;
    const xAt = (i: number) =>
      hPad.left + (i / Math.max(1, historyPoints.length - 1)) * plotW;
    const yAt = (val: number) =>
      hPad.top + plotH - ((val - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;
    const stockPath = historyPoints
      .map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.stock_rebased).toFixed(1)}`)
      .join(" ");
    const benchPath = historyPoints
      .map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i).toFixed(1)},${yAt(p.benchmark_rebased).toFixed(1)}`)
      .join(" ");
    const barW = Math.max(1.8, Math.min(8, (plotW / historyPoints.length) * 0.45));
    const bars = historyPoints.map((p, i) => {
      const cx = xAt(i);
      const cy = yAt(p.stock_rebased);
      return {
        date: p.date,
        x: cx - barW / 2,
        y: cy,
        w: barW,
        h: Math.max(2, hPad.top + plotH - cy),
        cx,
        cy,
      };
    });
    const last = historyPoints[historyPoints.length - 1]!;
    return {
      hW,
      hH,
      hPad,
      plotH,
      yTicks: [yMin, yMin + (yMax - yMin) * 0.33, yMin + (yMax - yMin) * 0.67, yMax],
      xTickIndices: Array.from(
        new Set([0, Math.floor((historyPoints.length - 1) / 2), historyPoints.length - 1]),
      ),
      yAt,
      xAt,
      stockPath,
      benchPath,
      bars,
      stockReturnPct: last.stock_rebased - 100,
      benchReturnPct: last.benchmark_rebased - 100,
    };
  }, [historyPoints]);

  const geometry = useMemo(() => {
    if (!forecast) return null;
    const series = Array.isArray(forecast.projected_series) ? forecast.projected_series : [];
    const allPointsValid = series.length >= 2 && series.every(isValidForecastPoint);
    const startPriceValid = Number.isFinite(forecast.starting_price) && forecast.starting_price > 0;
    if (!allPointsValid || !startPriceValid) {
      return { valid: false as const, seriesCount: series.length };
    }

    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Combine trailing real INR daily history (up to 60 trading days) seamlessly into the forecast timeline
    const trailingHist = historyPoints.slice(-60);
    const hasTrailing = trailingHist.length >= 2;
    const minProjectedDay = series[0]?.day_offset ?? 0;
    const maxProjectedDay = Math.max(minProjectedDay + 1, series[series.length - 1]?.day_offset ?? 1);
    const histSpanDays = hasTrailing ? Math.max(30, trailingHist.length) : 0;
    const domainStart = hasTrailing ? -histSpanDays : minProjectedDay;
    const domainEnd = maxProjectedDay;

    const xForDay = (day: number) =>
      pad.left + ((day - domainStart) / Math.max(1, domainEnd - domainStart)) * plotW;

    const histEntries = hasTrailing
      ? trailingHist.map((pt, idx) => {
          const day =
            -histSpanDays + (idx / Math.max(1, trailingHist.length - 1)) * histSpanDays;
          return { date: pt.date, day, price: pt.stock_close };
        })
      : [];

    const allValues = [
      forecast.starting_price,
      ...histEntries.map((h) => h.price),
      ...series.flatMap((p) => [p.lower_price, p.central_price, p.upper_price, p.downside_price]),
    ];
    const rawMin = Math.min(...allValues);
    const rawMax = Math.max(...allValues);
    const span = Math.max(1, rawMax - rawMin);
    const yMin = Math.max(0, rawMin - span * 0.08);
    const yMax = rawMax + span * 0.08;

    const yForPrice = (price: number) =>
      pad.top + plotH - ((price - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

    const pathFor = (accessor: (p: ForecastPoint) => number) =>
      series
        .map(
          (pt, idx) =>
            `${idx === 0 ? "M" : "L"}${xForDay(pt.day_offset).toFixed(1)},${yForPrice(accessor(pt)).toFixed(1)}`,
        )
        .join(" ");

    const histPath = hasTrailing
      ? histEntries
          .map(
            (h, idx) =>
              `${idx === 0 ? "M" : "L"}${xForDay(h.day).toFixed(1)},${yForPrice(h.price).toFixed(1)}`,
          )
          .join(" ") + ` L${xForDay(series[0]!.day_offset).toFixed(1)},${yForPrice(forecast.starting_price).toFixed(1)}`
      : "";

    const histBarW = hasTrailing
      ? Math.max(1.8, Math.min(6, ((xForDay(0) - pad.left) / Math.max(1, histEntries.length)) * 0.45))
      : 4.4;
    const histHatchBars = histEntries.map((h, i) => {
      const cx = xForDay(h.day);
      const cy = yForPrice(h.price);
      return {
        key: `h-${i}`,
        x: cx - histBarW / 2,
        y: cy,
        w: histBarW,
        height: Math.max(2, pad.top + plotH - cy),
      };
    });

    const forecastHatchCount = hasTrailing ? 24 : 48;
    const projBarW = Math.max(
      2.2,
      Math.min(5.2, ((width - pad.right - xForDay(minProjectedDay)) / forecastHatchCount) * 0.48),
    );
    const forecastHatchBars = Array.from({ length: forecastHatchCount }, (_, i) => {
      const t = i / Math.max(1, forecastHatchCount - 1);
      const day = minProjectedDay + t * (maxProjectedDay - minProjectedDay);
      let idx = 0;
      while (idx < series.length - 2 && (series[idx + 1]?.day_offset ?? 0) < day) {
        idx += 1;
      }
      const p0 = series[idx]!;
      const p1 = series[Math.min(series.length - 1, idx + 1)]!;
      const spanDay = Math.max(1e-6, p1.day_offset - p0.day_offset);
      const frac = p1 === p0 ? 0 : Math.min(1, Math.max(0, (day - p0.day_offset) / spanDay));
      const interpPrice = p0.central_price + frac * (p1.central_price - p0.central_price);
      const cx = xForDay(day);
      const cy = yForPrice(interpPrice);
      return {
        key: `f-${i}`,
        x: cx - projBarW / 2,
        y: cy,
        w: projBarW,
        height: Math.max(2, pad.top + plotH - cy),
      };
    });

    return {
      valid: true as const,
      series,
      plotH,
      hasTrailing,
      histStartLabel: histEntries[0]?.date ?? "",
      histStartX: pad.left,
      hatchBars: [...histHatchBars, ...forecastHatchBars],
      yTicks: [0, 0.33, 0.67, 1].map((tVal) => yMin + tVal * (yMax - yMin)),
      xTickIndices: hasTrailing
        ? Array.from(new Set([0, series.length - 1]))
        : Array.from(
            new Set([0, Math.floor((series.length - 1) / 2), series.length - 1]),
          ),
      refY: yForPrice(forecast.starting_price),
      histPath,
      upperPath: pathFor((p) => p.upper_price),
      lowerPath: pathFor((p) => p.lower_price),
      downsidePath: pathFor((p) => p.downside_price),
      centralPath: pathFor((p) => p.central_price),
      points: series.map((pt) => ({
        pt,
        cx: xForDay(pt.day_offset),
        cy: yForPrice(pt.central_price),
      })),
    };
  }, [forecast, historyPoints]);

  if (!forecast) {
    return (
      <div className="panel-elevated stack-sm">
        <div className="card-title">{t.chart.unavailableTitle}</div>
        <div className="small muted">{t.chart.unavailableDesc}</div>
      </div>
    );
  }

  if (!geometry || !geometry.valid) {
    return (
      <div className="panel-elevated stack-sm" role="status">
        <div className="card-title">{t.chart.invalidTitle}</div>
        <div className="small muted">{t.chart.invalidDesc}</div>
      </div>
    );
  }

  const activePt =
    activeIndex !== null && geometry.series[activeIndex] ? geometry.series[activeIndex] : null;
  const activeHistPt =
    hoverHistIdx !== null && historyPoints[hoverHistIdx]
      ? historyPoints[hoverHistIdx]
      : null;

  return (
    <div className="stack-md">
      {historyGeometry ? (
        <div className="hero-card-argos stack-sm" data-testid="argos-history-chart">
          <div className="split-row">
            <div>
              <div className="small" style={{ color: "var(--hero-text)", fontWeight: 600 }}>
                {forecast.ticker} vs {forecast.benchmark}, start = 100, {historyWindow}
              </div>
              <div className="small" style={{ color: "var(--hero-muted)", marginTop: 2 }}>
                {forecast.ticker}:{" "}
                <strong style={{ color: "var(--chart-line)" }}>
                  {historyGeometry.stockReturnPct >= 0 ? "+" : ""}
                  {historyGeometry.stockReturnPct.toFixed(1)}%
                </strong>{" "}
                vs {forecast.benchmark}:{" "}
                <strong style={{ color: "var(--chart-bench)" }}>
                  {historyGeometry.benchReturnPct >= 0 ? "+" : ""}
                  {historyGeometry.benchReturnPct.toFixed(1)}%
                </strong>{" "}
                ({historyPoints.length} {language === "hi" ? "ट्रेडिंग दिन" : "trading days"})
              </div>
            </div>
            <div className="argos-window-pills" role="group" aria-label="Chart window">
              {(["1M", "3M", "6M"] as const).map((win) => (
                <button
                  key={win}
                  type="button"
                  className={`argos-win-pill ${historyWindow === win ? "is-active" : ""}`}
                  onClick={() => setHistoryWindow(win)}
                >
                  {win}
                </button>
              ))}
            </div>
          </div>

          <div className="row-wrap small" style={{ gap: 16 }}>
            <span className="row-wrap" style={{ gap: 6 }}>
              <span style={{ display: "inline-block", width: 18, height: 3, background: "var(--chart-line)", borderRadius: 2 }} />
              <span>{forecast.ticker}</span>
            </span>
            <span className="row-wrap" style={{ gap: 6 }}>
              <span style={{ display: "inline-block", width: 18, height: 2, background: "var(--chart-bench)", borderRadius: 2 }} />
              <span>{forecast.benchmark}</span>
            </span>
          </div>

          <div style={{ width: "100%", overflowX: "auto" }}>
            <svg
              viewBox={`0 0 ${historyGeometry.hW} ${historyGeometry.hH}`}
              role="img"
              aria-label={`${forecast.ticker} vs ${forecast.benchmark} ${historyWindow} performance chart`}
              style={{ width: "100%", height: "auto", display: "block" }}
              onMouseLeave={() => setHoverHistIdx(null)}
            >
              {historyGeometry.yTicks.map((val, idx) => {
                const y = historyGeometry.yAt(val);
                return (
                  <g key={idx}>
                    <line
                      x1={historyGeometry.hPad.left}
                      y1={y}
                      x2={historyGeometry.hW - historyGeometry.hPad.right}
                      y2={y}
                      stroke="var(--chart-grid)"
                    />
                    <text
                      x={historyGeometry.hPad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="var(--hero-muted)"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val.toFixed(0)}
                    </text>
                  </g>
                );
              })}

              {historyGeometry.bars.map((b) => (
                <rect
                  key={b.date}
                  x={b.x}
                  y={b.y}
                  width={b.w}
                  height={b.h}
                  rx="1"
                  fill="var(--chart-hatch)"
                />
              ))}

              <path
                d={historyGeometry.benchPath}
                fill="none"
                stroke="var(--chart-bench)"
                strokeWidth="1.9"
                strokeLinejoin="round"
              />
              <path
                d={historyGeometry.stockPath}
                fill="none"
                stroke="var(--chart-line)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {historyGeometry.xTickIndices.map((idx) => {
                const pt = historyPoints[idx];
                if (!pt) return null;
                return (
                  <text
                    key={pt.date}
                    x={historyGeometry.xAt(idx)}
                    y={historyGeometry.hPad.top + historyGeometry.plotH + 20}
                    textAnchor={
                      idx === 0 ? "start" : idx === historyPoints.length - 1 ? "end" : "middle"
                    }
                    fill="var(--hero-muted)"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {pt.date}
                  </text>
                );
              })}

              {hoverHistIdx !== null && historyGeometry.bars[hoverHistIdx] ? (
                <line
                  x1={historyGeometry.bars[hoverHistIdx]!.cx}
                  y1={historyGeometry.hPad.top}
                  x2={historyGeometry.bars[hoverHistIdx]!.cx}
                  y2={historyGeometry.hPad.top + historyGeometry.plotH}
                  stroke="var(--chart-line)"
                  strokeWidth="1.2"
                />
              ) : null}

              {historyGeometry.bars.map((b, idx) => (
                <rect
                  key={`hit-${b.date}`}
                  x={b.cx - b.w}
                  y={historyGeometry.hPad.top}
                  width={Math.max(4, b.w * 2)}
                  height={historyGeometry.plotH}
                  fill="transparent"
                  onMouseEnter={() => setHoverHistIdx(idx)}
                />
              ))}
            </svg>
          </div>

          <div className="small mono" style={{ color: "var(--hero-muted)", minHeight: 18 }}>
            {activeHistPt ? (
              <span>
                {activeHistPt.date}: {forecast.ticker} {activeHistPt.stock_rebased.toFixed(1)} (
                {formatInr(activeHistPt.stock_close)}) · {forecast.benchmark}{" "}
                {activeHistPt.benchmark_rebased.toFixed(1)}
              </span>
            ) : (
              <span>
                {language === "hi"
                  ? "मुख्य रेखा: स्टॉक · द्वितीयक रेखा: NIFTY 50 · पीछे वर्टिकल बार स्टॉक ट्रेंड दिखाती हैं।"
                  : "Primary line: stock · Secondary line: NIFTY 50 · Vertical hatch bars repeat the stock curve."}
              </span>
            )}
          </div>
        </div>
      ) : null}

      <div className="hero-card-argos stack-sm" data-testid="forecast-projection-chart">
        <div className="split-row">
          <div>
            <h3 id={chartTitleId} className="card-title" style={{ color: "var(--hero-text)" }}>
              {forecast.ticker} —{" "}
              {language === "hi"
                ? `संदर्भ कीमत और ${forecast.forecast_horizon} अनुमानित सीमा (INR)`
                : `Reference Snapshot & ${forecast.forecast_horizon} Projected Price Range (INR)`}
            </h3>
            <div className="small" style={{ color: "var(--hero-muted)", marginTop: 2 }}>
              {t.chart.horizonLabel}: {t.options.horizons[forecast.forecast_horizon] ?? forecast.forecast_horizon} · {t.chart.benchmarkLabel}:{" "}
              {forecast.benchmark} · {t.chart.uncertaintyLabel} σ ={" "}
              {formatPct(forecast.forecast_uncertainty, 2)} ·{" "}
              {formatTimestampIst(forecast.price_timestamp, language)}
            </div>
          </div>
          <div className="row-wrap">
            {marketData?.is_cached_fallback ? (
              <span className="badge badge-warning">{t.chart.fallbackBadge}</span>
            ) : null}
            <VoiceBriefingButton
              text={buildChartVoiceBrief(forecast, language)}
              language={language}
              label={t.chart.speakChartBtn}
            />
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowDataTable((v) => !v)}
              aria-expanded={showDataTable}
            >
              {showDataTable ? t.chart.hideTable : t.chart.viewTable}
            </button>
          </div>
        </div>

        {/* Legend matching Graph 1 Style */}
        <div className="row-wrap small" aria-label="Chart series legend" style={{ gap: 14 }}>
          <span className="row-wrap" style={{ gap: 6 }}>
            <span style={{ display: "inline-block", width: 18, height: 2, background: "var(--chart-bench)", borderRadius: 2 }} />
            <span>
              {t.chart.histAnchor} ({formatInr(forecast.starting_price)})
            </span>
          </span>
          <span className="row-wrap" style={{ gap: 6 }}>
            <span style={{ display: "inline-block", width: 18, height: 3, background: "var(--chart-line)", borderRadius: 2 }} />
            <span>
              {t.chart.centralForecast} ({formatSignedPct(forecast.central_estimate)})
            </span>
          </span>
          <span className="row-wrap" style={{ gap: 6 }}>
            <span style={{ display: "inline-block", width: 18, height: 0, borderTop: "2px dashed var(--chart-line)", opacity: 0.65 }} />
            <span>
              {Math.round((forecast.confidence_level ?? 0.8) * 100)}%{" "}
              {t.chart.confidenceBandFmt} ({formatSignedPct(forecast.lower_estimate)} –{" "}
              {formatSignedPct(forecast.upper_estimate)})
            </span>
          </span>
          <span className="row-wrap" style={{ gap: 6 }}>
            <span style={{ display: "inline-block", width: 18, height: 0, borderTop: "2px dotted var(--negative)" }} />
            <span>
              {t.chart.downsideScenario} ({formatSignedPct(forecast.downside_estimate)})
            </span>
          </span>
        </div>

        {/* Interactive SVG matching Graph 1 */}
        <div style={{ width: "100%", overflowX: "auto" }}>
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-labelledby={chartTitleId}
            style={{ width: "100%", height: "auto", display: "block" }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            {geometry.yTicks.map((val, idx) => {
              const minVal = geometry.yTicks[0] ?? 0;
              const maxVal = geometry.yTicks[geometry.yTicks.length - 1] ?? 1;
              const y =
                pad.top +
                geometry.plotH -
                ((val - minVal) / Math.max(1e-6, maxVal - minVal)) * geometry.plotH;
              return (
                <g key={idx}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={width - pad.right}
                    y2={y}
                    stroke="var(--chart-grid)"
                  />
                  <text
                    x={pad.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--hero-muted)"
                    fontSize="11"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    ₹{val.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                  </text>
                </g>
              );
            })}

            {geometry.hatchBars.map((bar) => (
              <rect
                key={`hatch-${bar.key}`}
                x={bar.x}
                y={bar.y}
                width={bar.w}
                height={bar.height}
                rx="1"
                fill="var(--chart-hatch)"
              />
            ))}

            {geometry.histPath ? (
              <path
                d={geometry.histPath}
                fill="none"
                stroke="var(--chart-bench)"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            ) : (
              <line
                x1={pad.left}
                y1={geometry.refY}
                x2={width - pad.right}
                y2={geometry.refY}
                stroke="var(--chart-bench)"
                strokeOpacity="0.65"
                strokeWidth="1.8"
              />
            )}

            <path
              d={geometry.upperPath}
              fill="none"
              stroke="var(--chart-line)"
              strokeOpacity="0.55"
              strokeDasharray="4 4"
              strokeWidth="1.4"
            />
            <path
              d={geometry.lowerPath}
              fill="none"
              stroke="var(--chart-line)"
              strokeOpacity="0.55"
              strokeDasharray="4 4"
              strokeWidth="1.4"
            />
            <path
              d={geometry.downsidePath}
              fill="none"
              stroke="var(--negative)"
              strokeWidth="1.8"
              strokeDasharray="2 3"
            />

            <path
              d={geometry.centralPath}
              fill="none"
              stroke="var(--chart-line)"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <circle
              cx={geometry.points[0]?.cx ?? pad.left}
              cy={geometry.refY}
              r="4.5"
              fill="var(--chart-bench)"
              stroke="var(--bg-canvas)"
              strokeWidth="1.5"
            />

            {geometry.hasTrailing && geometry.histStartLabel ? (
              <text
                x={geometry.histStartX}
                y={pad.top + geometry.plotH + 20}
                textAnchor="start"
                fill="var(--hero-muted)"
                fontSize="11"
                fontFamily="IBM Plex Mono, monospace"
              >
                {geometry.histStartLabel}
              </text>
            ) : null}

            {geometry.xTickIndices.map((idx) => {
              const item = geometry.points[idx];
              if (!item) return null;
              return (
                <text
                  key={item.pt.day_offset}
                  x={item.cx}
                  y={pad.top + geometry.plotH + 20}
                  textAnchor={
                    !geometry.hasTrailing && idx === 0
                      ? "start"
                      : idx === geometry.points.length - 1
                        ? "end"
                        : "middle"
                  }
                  fill="var(--hero-muted)"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {item.pt.date_label} (+{item.pt.day_offset}D)
                </text>
              );
            })}

            {geometry.points.map(({ pt, cx, cy }, idx) => {
              const isActive = activeIndex === idx;
              return (
                <g key={pt.day_offset}>
                  {isActive ? (
                    <line
                      x1={cx}
                      y1={pad.top}
                      x2={cx}
                      y2={pad.top + geometry.plotH}
                      stroke="var(--chart-line)"
                      strokeWidth="1.2"
                    />
                  ) : null}
                  <circle
                    ref={(el) => {
                      pointRefs.current[idx] = el;
                    }}
                    cx={cx}
                    cy={cy}
                    r={isActive ? 5 : 3}
                    fill="var(--chart-line)"
                    tabIndex={0}
                    role="button"
                    aria-label={
                      language === "hi"
                        ? `दिन +${pt.day_offset} (${pt.date_label}): मुख्य अनुमान ${formatInr(pt.central_price)}, सीमा ${formatInr(pt.lower_price)} से ${formatInr(pt.upper_price)}, गिरावट ${formatInr(pt.downside_price)}`
                        : `Day +${pt.day_offset} (${pt.date_label}): Central ${formatInr(pt.central_price)}, Range ${formatInr(pt.lower_price)} to ${formatInr(pt.upper_price)}, Downside ${formatInr(pt.downside_price)}`
                    }
                    onMouseEnter={() => setActiveIndex(idx)}
                    onFocus={() => setActiveIndex(idx)}
                    onKeyDown={(e) => {
                      const announceIdx = (targetIdx: number) => {
                        const targetPt = geometry.series[targetIdx];
                        if (!targetPt || !autoVoiceEnabled) return;
                        const spoken =
                          language === "hi"
                            ? `दिन +${targetPt.day_offset}: मुख्य अनुमान ${formatInr(targetPt.central_price)}, सीमा ${formatInr(targetPt.lower_price)} से ${formatInr(targetPt.upper_price)}, गिरावट ${formatInr(targetPt.downside_price)}`
                            : `Day +${targetPt.day_offset}: Central ${formatInr(targetPt.central_price)}, band ${formatInr(targetPt.lower_price)} to ${formatInr(targetPt.upper_price)}, downside ${formatInr(targetPt.downside_price)}`;
                        speak(spoken, { id: "chart-point", language });
                      };
                      if (e.key === "ArrowRight") {
                        e.preventDefault();
                        const next = Math.min(geometry.points.length - 1, idx + 1);
                        pointRefs.current[next]?.focus();
                        setActiveIndex(next);
                        announceIdx(next);
                      } else if (e.key === "ArrowLeft") {
                        e.preventDefault();
                        const prev = Math.max(0, idx - 1);
                        pointRefs.current[prev]?.focus();
                        setActiveIndex(prev);
                        announceIdx(prev);
                      } else if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveIndex(idx);
                        announceIdx(idx);
                      }
                    }}
                    onBlur={() => setActiveIndex(null)}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="split-row small" aria-live="polite" style={{ color: "var(--hero-muted)" }}>
          {activePt ? (
            <div className="row-wrap mono">
              <strong>
                +{activePt.day_offset}D ({activePt.date_label}):
              </strong>
              <span>
                {t.chart.centralWord} {formatInr(activePt.central_price)}
              </span>
              <span>
                · {t.chart.bandWord} {formatInr(activePt.lower_price)} –{" "}
                {formatInr(activePt.upper_price)}
              </span>
              <span className="text-negative">
                · {t.chart.downsideWord} {formatInr(activePt.downside_price)}
              </span>
            </div>
          ) : (
            <span className="mono">
              Ref: {formatInr(forecast.starting_price)} → {t.chart.centralWord}:{" "}
              {formatInr(
                geometry.points[geometry.points.length - 1]?.pt.central_price ??
                  forecast.starting_price,
              )}{" "}
              · {t.chart.hoverHint}
            </span>
          )}
          <span>{t.chart.anchorNote}</span>
        </div>

        <div className="small" style={{ color: "var(--hero-muted)" }}>
          {forecast.calibration_notice}
        </div>
        <div className="small" style={{ color: "var(--hero-muted)" }}>
          {t.chart.grossCentralNote}
        </div>

        {showDataTable ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t.chart.colDay}</th>
                  <th>{t.chart.colDate}</th>
                  <th className="num-col">{t.chart.colDownside}</th>
                  <th className="num-col">{t.chart.colLower}</th>
                  <th className="num-col">{t.chart.colCentral}</th>
                  <th className="num-col">{t.chart.colUpper}</th>
                </tr>
              </thead>
              <tbody className="mono">
                {geometry.series.map((pt) => (
                  <tr key={pt.day_offset}>
                    <td>+{pt.day_offset}D</td>
                    <td>{pt.date_label}</td>
                    <td className="num-col text-negative">{formatInr(pt.downside_price)}</td>
                    <td className="num-col">{formatInr(pt.lower_price)}</td>
                    <td className="num-col">{formatInr(pt.central_price)}</td>
                    <td className="num-col">{formatInr(pt.upper_price)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}
