import { useId, useMemo, useState, type FormEvent } from "react";
import { TrendingUp } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import type { CorporateActionType, PortfolioAnalyticsOut } from "../../types/api";
import { formatInr, formatPct } from "../../utils/format";
import { sanitizeDisplayText } from "../../utils/security";

interface PaperAnalyticsPanelProps {
  analytics: PortfolioAnalyticsOut;
  ticker: string;
  onApplyCorporateAction: (payload: {
    action_type: CorporateActionType;
    ratio_or_amount: number;
    notes: string | null;
  }) => Promise<boolean>;
}

/**
 * Portfolio performance analytics, accessible SVG Equity Curve vs. Benchmark comparison,
 * and corporate action adjustment form (dividend, split, bonus).
 */
export function PaperAnalyticsPanel({
  analytics,
  ticker,
  onApplyCorporateAction,
}: PaperAnalyticsPanelProps) {
  const { t } = useLanguage();
  const chartId = useId();
  const [corpActionType, setCorpActionType] = useState<CorporateActionType>("SPLIT");
  const [corpRatio, setCorpRatio] = useState("2");
  const [corpNotes, setCorpNotes] = useState("");
  const [showCurveTable, setShowCurveTable] = useState(false);

  const svgGeometry = useMemo(() => {
    const pts = analytics.equity_curve;
    if (pts.length < 2) return null;
    const width = 640;
    const height = 210;
    const pad = { left: 72, right: 20, top: 18, bottom: 28 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const allVals = pts.flatMap((p) => [
      p.equity_incl_fees,
      p.equity_excl_fees,
      p.benchmark_equity,
    ]);
    const minV = Math.min(...allVals);
    const maxV = Math.max(...allVals);
    const span = Math.max(maxV - minV, Math.max(100, maxV * 0.01));
    const yMin = minV - span * 0.12;
    const yMax = maxV + span * 0.12;

    const xAt = (i: number) => pad.left + (i / Math.max(1, pts.length - 1)) * plotW;
    const yAt = (v: number) => pad.top + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

    const poly = (getter: (p: (typeof pts)[number]) => number) =>
      pts.map((p, i) => `${xAt(i).toFixed(1)},${yAt(getter(p)).toFixed(1)}`).join(" ");

    const hatchCount = 40;
    const hatchBars = Array.from({ length: hatchCount }, (_, i) => {
      const f = (i / Math.max(1, hatchCount - 1)) * (pts.length - 1);
      const loIdx = Math.floor(f);
      const hiIdx = Math.min(pts.length - 1, loIdx + 1);
      const frac = f - loIdx;
      const v0 = pts[loIdx]!.equity_incl_fees;
      const v1 = pts[hiIdx]!.equity_incl_fees;
      const cx = pad.left + (i / Math.max(1, hatchCount - 1)) * plotW;
      const cy = yAt(v0 + frac * (v1 - v0));
      return {
        key: i,
        x: cx - 2.4,
        y: cy,
        height: Math.max(3, pad.top + plotH - cy),
      };
    });

    return {
      width,
      height,
      pad,
      hatchBars,
      yTicks: [yMin, (yMin + yMax) / 2, yMax],
      yAt,
      inclLine: poly((p) => p.equity_incl_fees),
      exclLine: poly((p) => p.equity_excl_fees),
      benchLine: poly((p) => p.benchmark_equity),
    };
  }, [analytics.equity_curve]);

  async function handleCorpSubmit(e: FormEvent) {
    e.preventDefault();
    const ratio = Number(corpRatio.trim());
    const ok = await onApplyCorporateAction({
      action_type: corpActionType,
      ratio_or_amount: ratio,
      notes: corpNotes.trim() || null,
    });
    if (ok) {
      setCorpNotes("");
    }
  }

  return (
    <details className="accordion">
      <summary>
        <span className="row-wrap">
          <TrendingUp size={14} aria-hidden="true" /> {t.paperTrading.analyticsHeading}
        </span>
        <span className="small muted">{t.common.expand}</span>
      </summary>
      <div className="accordion-body stack-md">
        <div className="metrics-grid">
          <div className="metric-tile">
            <div className="metric-label">{t.paperTrading.winRate}</div>
            <div className="metric-value mono">
              {analytics.win_rate !== null
                ? `${formatPct(analytics.win_rate, 1)} (${analytics.closed_trades_count})`
                : "—"}
            </div>
          </div>
          <div className="metric-tile">
            <div className="metric-label">{t.paperTrading.avgWinLabel}</div>
            <div className="metric-value small mono">
              {analytics.avg_win_excl_fees !== null
                ? `${formatInr(analytics.avg_win_excl_fees)} / ${formatInr(analytics.avg_win_incl_fees ?? 0)}`
                : "—"}
            </div>
          </div>
          <div className="metric-tile">
            <div className="metric-label">{t.paperTrading.avgLossLabel}</div>
            <div className="metric-value small mono">
              {analytics.avg_loss_excl_fees !== null
                ? `${formatInr(analytics.avg_loss_excl_fees)} / ${formatInr(analytics.avg_loss_incl_fees ?? 0)}`
                : "—"}
            </div>
          </div>
          <div className="metric-tile">
            <div className="metric-label">{t.paperTrading.maxDdExclIncl}</div>
            <div className="metric-value small mono">
              {formatPct(analytics.max_drawdown_excl_fees, 2)} /{" "}
              {formatPct(analytics.max_drawdown_incl_fees, 2)}
            </div>
          </div>
        </div>

        {analytics.equity_curve.length >= 2 && svgGeometry ? (
          <div className="panel stack-sm">
            <div className="split-row">
              <strong id={chartId} className="small">
                {t.paperTrading.equityCurveTitle} ({analytics.equity_curve.length})
              </strong>
              <button
                type="button"
                className="btn btn-sm"
                aria-expanded={showCurveTable}
                onClick={() => setShowCurveTable((v) => !v)}
              >
                {showCurveTable ? t.chart.hideTable : t.chart.viewTable}
              </button>
            </div>

            <div className="row-wrap small">
              <span>
                <strong style={{ color: "var(--chart-line)" }}>━━</strong>{" "}
                {t.paperTrading.portfolioInclLegend}
              </span>
              <span>
                <strong style={{ color: "var(--positive)" }}>╍╍</strong>{" "}
                {t.paperTrading.portfolioExclLegend}
              </span>
              <span>
                <strong style={{ color: "var(--chart-bench)" }}>━━</strong>{" "}
                {t.paperTrading.benchmarkLegend}
              </span>
            </div>

            <div className="argos-chart-well" style={{ width: "100%", overflowX: "auto" }}>
              <svg
                viewBox={`0 0 ${svgGeometry.width} ${svgGeometry.height}`}
                role="img"
                aria-labelledby={chartId}
                style={{ width: "100%", height: "auto", display: "block" }}
              >
                {svgGeometry.yTicks.map((tick, idx) => {
                  const y = svgGeometry.yAt(tick);
                  return (
                    <g key={idx}>
                      <line
                        x1={svgGeometry.pad.left}
                        y1={y}
                        x2={svgGeometry.width - svgGeometry.pad.right}
                        y2={y}
                        stroke="var(--border-subtle)"
                        strokeOpacity="0.55"
                      />
                      <text
                        x={svgGeometry.pad.left - 8}
                        y={y + 4}
                        textAnchor="end"
                        fill="var(--text-muted)"
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {formatInr(tick)}
                      </text>
                    </g>
                  );
                })}
                {svgGeometry.hatchBars.map((bar) => (
                  <rect
                    key={`eq-hatch-${bar.key}`}
                    x={bar.x}
                    y={bar.y}
                    width="4.8"
                    height={bar.height}
                    rx="1.5"
                    fill="var(--chart-hatch)"
                  />
                ))}
                <polyline
                  fill="none"
                  stroke="var(--chart-bench)"
                  strokeOpacity="0.78"
                  strokeWidth="1.9"
                  points={svgGeometry.benchLine}
                />
                <polyline
                  fill="none"
                  stroke="var(--positive)"
                  strokeWidth="1.8"
                  strokeDasharray="4 3"
                  points={svgGeometry.exclLine}
                />
                <polyline
                  fill="none"
                  stroke="var(--chart-line)"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={svgGeometry.inclLine}
                />
              </svg>
            </div>

            {showCurveTable ? (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Step</th>
                      <th className="num-col">{t.paperTrading.portfolioInclLegend}</th>
                      <th className="num-col">{t.paperTrading.portfolioExclLegend}</th>
                      <th className="num-col">{t.paperTrading.benchmarkLegend}</th>
                    </tr>
                  </thead>
                  <tbody className="mono small">
                    {analytics.equity_curve.map((pt, idx) => (
                      <tr key={`${pt.label}-${idx}`}>
                        <td>{sanitizeDisplayText(pt.label)}</td>
                        <td className="num-col">{formatInr(pt.equity_incl_fees)}</td>
                        <td className="num-col">{formatInr(pt.equity_excl_fees)}</td>
                        <td className="num-col">{formatInr(pt.benchmark_equity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        ) : null}

        <form className="panel inline-form" onSubmit={handleCorpSubmit}>
          <strong className="small">
            {t.paperTrading.corpActionsHeading} ({ticker})
          </strong>
          <select
            aria-label="Corporate Action Type"
            className="select"
            value={corpActionType}
            onChange={(e) => setCorpActionType(e.target.value as CorporateActionType)}
          >
            <option value="SPLIT">SPLIT</option>
            <option value="BONUS">BONUS</option>
            <option value="DIVIDEND">DIVIDEND (₹/share)</option>
          </select>
          <input
            aria-label="Corporate Action Ratio or Amount"
            className="input mono"
            style={{ width: 90 }}
            type="number"
            step="0.01"
            min="0.01"
            value={corpRatio}
            onChange={(e) => setCorpRatio(e.target.value)}
          />
          <input
            aria-label="Corporate Action Notes"
            className="input"
            style={{ width: 160 }}
            placeholder={t.paperTrading.notesPlaceholder}
            value={corpNotes}
            onChange={(e) => setCorpNotes(e.target.value)}
          />
          <button type="submit" className="btn btn-sm">
            {t.paperTrading.applyCorpActionBtn}
          </button>
        </form>
      </div>
    </details>
  );
}
