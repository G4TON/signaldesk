import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, Loader2, Radar } from "lucide-react";
import { ApiError } from "../api/client";
import { api, resolveForecastWithFallback } from "../api/endpoints";
import { useLanguage } from "../context/LanguageContext";
import { useVoice } from "../context/VoiceContext";
import type {
  ForecastOut,
  InstrumentOut,
  ScanCoverageOut,
  ScanResultOut,
} from "../types/api";
import {
  buildPageBriefScanner,
  buildScannerVoiceBrief,
  type AppLanguage,
} from "../utils/beginnerGuide";
import {
  formatInteger,
  formatSignedPct,
  formatTimestampIst,
} from "../utils/format";
import { sanitizeDisplayText } from "../utils/security";
import { EmptyStatePanel, ErrorBanner, LoadingPanel } from "./EmptyErrorState";
import { ScanCandidateCard } from "./scanner/ScanCandidateCard";

interface SectionScannerProps {
  instruments: InstrumentOut[];
  onInspectSignals: (instrumentId: string) => void;
  onInspectEvidence: (instrumentId: string) => void;
  language?: AppLanguage;
}

/**
 * Section A — One-click baseline stock scanner with coverage transparency,
 * exclusion reasons, honest NO_RELIABLE_OPPORTUNITY handling, and auto voice alerts.
 */
export function SectionScanner({
  instruments,
  onInspectSignals,
  onInspectEvidence,
  language: langProp,
}: SectionScannerProps) {
  const { language: ctxLang, t } = useLanguage();
  const { autoVoiceEnabled, speak, announce, registerPageNarrator } = useVoice();
  const language = langProp ?? ctxLang;

  const [horizon, setHorizon] = useState<"7D" | "30D" | "90D">("30D");
  const [universeFilter, setUniverseFilter] = useState("ALL");
  const [scanning, setScanning] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState<{
    message: string;
    code?: string;
    requestId?: string | null;
  } | null>(null);

  const [scans, setScans] = useState<ScanResultOut[]>([]);
  const [activeScan, setActiveScan] = useState<ScanResultOut | null>(null);
  const [coverageDetail, setCoverageDetail] = useState<ScanCoverageOut | null>(null);
  const [winnerForecast, setWinnerForecast] = useState<ForecastOut | null>(null);
  const [altForecast, setAltForecast] = useState<ForecastOut | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const sectors = useMemo(() => {
    const uniq = Array.from(new Set(instruments.map((i) => i.sector))).sort();
    return ["ALL", ...uniq];
  }, [instruments]);

  const loadScanDetails = useCallback(async (scan: ScanResultOut) => {
    if (!mountedRef.current) return null;
    setActiveScan(scan);
    if (scan.coverage) {
      setCoverageDetail(scan.coverage);
    } else {
      const cov = await api.getScanCoverage(scan.scan_id).catch(() => null);
      if (mountedRef.current) setCoverageDetail(cov);
    }

    const winnerFctId = scan.winner?.forecast_id ?? null;
    const altFctId =
      scan.risk_adjusted_alternative?.forecast_id &&
      scan.risk_adjusted_alternative.forecast_id !== winnerFctId
        ? scan.risk_adjusted_alternative.forecast_id
        : null;

    const horizonTyped =
      scan.forecast_horizon === "7D" || scan.forecast_horizon === "90D"
        ? scan.forecast_horizon
        : "30D";
    const [wFct, aFct] = await Promise.all([
      winnerFctId && scan.winner
        ? resolveForecastWithFallback(winnerFctId, {
            instrumentId: scan.winner.instrument_id,
            forecastHorizon: horizonTyped,
            returnDefinition: "TOTAL_RETURN",
            runScope: "BASELINE",
          }).catch(() => null)
        : Promise.resolve(null),
      altFctId && scan.risk_adjusted_alternative
        ? resolveForecastWithFallback(altFctId, {
            instrumentId: scan.risk_adjusted_alternative.instrument_id,
            forecastHorizon: horizonTyped,
            returnDefinition: "TOTAL_RETURN",
            runScope: "BASELINE",
          }).catch(() => null)
        : Promise.resolve(null),
    ]);
    if (!mountedRef.current) return null;
    setWinnerForecast(wFct);
    setAltForecast(
      wFct && scan.risk_adjusted_alternative?.forecast_id === winnerFctId ? wFct : aFct,
    );
    return wFct;
  }, []);

  const fetchRecentScans = useCallback(async () => {
    setLoadingHistory(true);
    setError(null);
    try {
      const list = await api.listScans();
      if (!mountedRef.current) return;
      setScans(list);
      if (list[0]) {
        await loadScanDetails(list[0]);
      } else {
        setActiveScan(null);
        setCoverageDetail(null);
        setWinnerForecast(null);
        setAltForecast(null);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      if (err instanceof ApiError) {
        setError({ message: err.message, code: err.code, requestId: err.requestId });
      } else {
        setError({ message: t.scanner.errorTitle });
      }
    } finally {
      if (mountedRef.current) setLoadingHistory(false);
    }
  }, [loadScanDetails, t.scanner.errorTitle]);

  useEffect(() => {
    void fetchRecentScans();
  }, [fetchRecentScans]);

  useEffect(() => {
    if (!activeScan) return;
    if (activeScan.status !== "PENDING" && activeScan.status !== "RUNNING") return;

    const timer = window.setInterval(() => {
      void api
        .getScan(activeScan.scan_id)
        .then((updated) => {
          if (!mountedRef.current) return;
          setActiveScan(updated);
          if (updated.status !== "PENDING" && updated.status !== "RUNNING") {
            void loadScanDetails(updated);
            void api
              .listScans()
              .then((l) => {
                if (mountedRef.current) setScans(l);
              })
              .catch(() => {});
          }
        })
        .catch(() => {});
    }, 2000);
    return () => window.clearInterval(timer);
  }, [activeScan, loadScanDetails]);

  async function handleRunScan() {
    setScanning(true);
    setError(null);
    if (autoVoiceEnabled) {
      speak(t.scanner.scanningBanner, { id: "scan-start", language });
    } else {
      announce(t.scanner.scanningBanner);
    }
    const idempotencyKey =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `scan-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const result = await api.startScan(
        { forecast_horizon: horizon, universe_filter: universeFilter },
        idempotencyKey,
      );
      if (!mountedRef.current) return;
      const wFct = await loadScanDetails(result);
      const list = await api.listScans().catch(() => [result]);
      if (mountedRef.current) setScans(list);

      if (result.outcome_status === "OPPORTUNITY_FOUND" && result.winner) {
        const brief = buildScannerVoiceBrief(result.winner, wFct, result.forecast_horizon, language);
        if (autoVoiceEnabled) speak(brief, { id: "scan-done", language });
        else announce(brief);
      } else if (result.outcome_status === "NO_RELIABLE_OPPORTUNITY") {
        const msg = `${t.scanner.noOppDescPrefix} ${result.forecast_horizon}.`;
        if (autoVoiceEnabled) speak(msg, { id: "scan-none", language });
        else announce(msg);
      }
    } catch (err) {
      if (!mountedRef.current) return;
      const errMsg = err instanceof ApiError ? err.message : t.scanner.errorTitle;
      if (err instanceof ApiError) {
        setError({ message: err.message, code: err.code, requestId: err.requestId });
      } else {
        setError({ message: t.scanner.errorTitle });
      }
      if (autoVoiceEnabled) speak(errMsg, { id: "scan-err", language, priority: "assertive" });
    } finally {
      if (mountedRef.current) setScanning(false);
    }
  }

  const coverage = coverageDetail ?? activeScan?.coverage ?? null;

  useEffect(() => {
    registerPageNarrator(() =>
      buildPageBriefScanner(activeScan, coverage, winnerForecast, language),
    );
    return () => registerPageNarrator(null);
  }, [activeScan, coverage, language, registerPageNarrator, winnerForecast]);

  const isCompleted = activeScan?.status === "COMPLETED";
  const isIncomplete =
    activeScan?.status === "PENDING" ||
    activeScan?.status === "RUNNING" ||
    activeScan?.status === "FAILED" ||
    activeScan?.status === "TIMED_OUT";

  return (
    <section className="stack-md" aria-labelledby="scanner-heading">
      <div className="panel stack-md">
        <div className="split-row">
          <div>
            <h2 id="scanner-heading" className="section-title">
              {t.scanner.title}
            </h2>
            <p className="small muted" style={{ margin: "4px 0 0" }}>
              {t.scanner.subtitle}
            </p>
          </div>
          {scans.length > 1 && activeScan ? (
            <div className="row-wrap small">
              <label htmlFor="scan-history-select" className="muted">
                {t.scanner.history}
              </label>
              <select
                id="scan-history-select"
                className="select"
                style={{ width: "auto" }}
                value={activeScan.scan_id}
                onChange={(e) => {
                  const found = scans.find((s) => s.scan_id === e.target.value);
                  if (found) void loadScanDetails(found);
                }}
              >
                {scans.map((s) => (
                  <option key={s.scan_id} value={s.scan_id}>
                    {formatTimestampIst(s.started_at, language)} ·{" "}
                    {t.options.horizons[s.forecast_horizon] ?? s.forecast_horizon} ·{" "}
                    {t.options.scanOutcomes[s.outcome_status ?? s.status] ??
                      (s.outcome_status ?? s.status)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>

        <div className="inline-form" data-tour="scanner-controls">
          <div className="field" style={{ minWidth: 130 }}>
            <label htmlFor="scan-horizon">{t.scanner.horizon}</label>
            <select
              id="scan-horizon"
              className="select"
              value={horizon}
              onChange={(e) => setHorizon(e.target.value as "7D" | "30D" | "90D")}
              disabled={scanning}
            >
              <option value="7D">{t.scanner.horizon7}</option>
              <option value="30D">{t.scanner.horizon30}</option>
              <option value="90D">{t.scanner.horizon90}</option>
            </select>
          </div>

          <div className="field" style={{ minWidth: 210 }}>
            <label htmlFor="scan-sector">{t.scanner.sector}</label>
            <select
              id="scan-sector"
              className="select"
              value={universeFilter}
              onChange={(e) => setUniverseFilter(e.target.value)}
              disabled={scanning}
            >
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === "ALL" ? t.scanner.allSectors : (t.options.sectors[sec] ?? sec)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            data-tour="scanner-cta"
            className="btn btn-primary btn-lg"
            onClick={() => void handleRunScan()}
            disabled={scanning}
          >
            {scanning ? (
              <>
                <Loader2 size={17} aria-hidden="true" />
                {t.scanner.scanningBtn}
              </>
            ) : (
              <>
                <Radar size={17} aria-hidden="true" />
                {t.scanner.ctaButton}
              </>
            )}
          </button>
        </div>

        {scanning ? (
          <div className="banner banner-info small" role="status" aria-live="polite">
            <Loader2 size={15} aria-hidden="true" />
            <span>{t.scanner.scanningBanner}</span>
          </div>
        ) : null}
      </div>

      {error ? (
        <ErrorBanner
          title={t.scanner.errorTitle}
          message={error.message}
          code={error.code}
          requestId={error.requestId}
          onRetry={fetchRecentScans}
        />
      ) : null}

      {loadingHistory && !activeScan ? (
        <LoadingPanel label={t.scanner.loadingHistory} />
      ) : !activeScan ? (
        <EmptyStatePanel title={t.scanner.emptyTitle} description={t.scanner.emptyDesc} />
      ) : (
        <div className="stack-md">
          {isIncomplete ? (
            <div className="banner banner-warning" role="status">
              <AlertTriangle size={18} className="text-warning" aria-hidden="true" />
              <div>
                <strong>
                  {t.scanner.incompleteTitle} ({activeScan.status})
                </strong>
                <div className="small">{t.scanner.incompleteDesc}</div>
              </div>
            </div>
          ) : null}

          {isCompleted && activeScan.outcome_status === "NO_RELIABLE_OPPORTUNITY" ? (
            <div className="banner banner-warning" role="status">
              <AlertTriangle
                size={20}
                className="text-warning"
                aria-hidden="true"
                style={{ flexShrink: 0 }}
              />
              <div>
                <strong>NO_RELIABLE_OPPORTUNITY</strong>
                <div className="small">
                  {t.scanner.noOppDescPrefix} {activeScan.forecast_horizon}.
                </div>
              </div>
            </div>
          ) : null}

          {isCompleted && activeScan.outcome_status === "OPPORTUNITY_FOUND" && activeScan.winner ? (
            <div className="grid-2">
              <ScanCandidateCard
                title={t.scanner.winnerTitle}
                forecastHorizon={activeScan.forecast_horizon}
                candidate={activeScan.winner}
                forecast={winnerForecast}
                isWinner={true}
                language={language}
                onInspectSignals={onInspectSignals}
                onInspectEvidence={onInspectEvidence}
              />
              {activeScan.risk_adjusted_alternative ? (
                <ScanCandidateCard
                  title={
                    activeScan.risk_adjusted_alternative.instrument_id ===
                    activeScan.winner.instrument_id
                      ? t.scanner.samePickTitle
                      : t.scanner.altTitle
                  }
                  forecastHorizon={activeScan.forecast_horizon}
                  candidate={activeScan.risk_adjusted_alternative}
                  forecast={altForecast}
                  isWinner={false}
                  language={language}
                  onInspectSignals={onInspectSignals}
                  onInspectEvidence={onInspectEvidence}
                />
              ) : (
                <EmptyStatePanel
                  title={t.scanner.singlePickTitle}
                  description={t.scanner.singlePickDesc}
                />
              )}
            </div>
          ) : null}

          {coverage ? (
            <div className="panel stack-sm">
              <div className="split-row">
                <div className="row-wrap">
                  <strong className="small">{t.scanner.coverageHeading}</strong>
                  {isCompleted ? (
                    <span className="badge badge-positive">
                      <CheckCircle2 size={12} aria-hidden="true" />
                      {t.scanner.completedBadge}
                    </span>
                  ) : (
                    <span className="badge badge-warning">
                      <Clock size={12} aria-hidden="true" />
                      {activeScan.status}
                    </span>
                  )}
                  {activeScan.outcome_status ? (
                    <span className="badge badge-neutral">{activeScan.outcome_status}</span>
                  ) : null}
                </div>
                <span className="small mono muted">
                  {t.scanner.updatedLabel}{" "}
                  {formatTimestampIst(activeScan.completed_at ?? activeScan.started_at)}
                </span>
              </div>

              <div className="hero-strip">
                <div className="metric-tile">
                  <div className="metric-label">{t.scanner.eligible}</div>
                  <div className="metric-value mono">{formatInteger(coverage.total_eligible)}</div>
                </div>
                <div className="metric-tile">
                  <div className="metric-label">{t.scanner.considered}</div>
                  <div className="metric-value mono">{formatInteger(coverage.scanned_count)}</div>
                </div>
                <div className="metric-tile">
                  <div className="metric-label">{t.scanner.analyzed}</div>
                  <div className="metric-value mono text-positive">
                    {formatInteger(coverage.analyzed_count)}
                  </div>
                </div>
                <div className="metric-tile">
                  <div className="metric-label">{t.scanner.excluded}</div>
                  <div className="metric-value mono text-warning">
                    {formatInteger(coverage.excluded_count)}
                  </div>
                </div>
              </div>

              {Object.keys(coverage.exclusion_reasons).length > 0 ? (
                <div className="row-wrap small">
                  <span className="muted">{t.scanner.excludedFor}</span>
                  {Object.entries(coverage.exclusion_reasons).map(([reason, count]) => (
                    <span key={reason} className="badge badge-warning mono">
                      {reason}: {count}
                    </span>
                  ))}
                </div>
              ) : null}

              {activeScan.candidates.some((c) => !c.excluded) ? (
                <div className="stack-sm" data-testid="scanner-wallet-cards">
                  <div>
                    <strong className="small">{t.signals.walletHeading}</strong>
                    <div className="small muted">{t.signals.walletCaption}</div>
                  </div>
                  <div className="stock-wallet-grid" role="list">
                    {activeScan.candidates
                      .filter((c) => !c.excluded)
                      .sort((a, b) => (b.expected_net_return ?? -9) - (a.expected_net_return ?? -9))
                      .map((cand) => {
                        const isWinnerCard = activeScan.winner?.instrument_id === cand.instrument_id;
                        const net = cand.expected_net_return ?? 0;
                        const dirSymbol = net > 0.0005 ? "▲" : net < -0.0005 ? "▼" : "■";
                        return (
                          <button
                            key={cand.instrument_id}
                            type="button"
                            role="listitem"
                            className={`stock-wallet-card${isWinnerCard ? " is-winner" : ""}`}
                            onClick={() => onInspectSignals(cand.instrument_id)}
                          >
                            <div className="stock-wallet-head">
                              <span className="stock-wallet-avatar" aria-hidden="true">
                                {cand.ticker.slice(0, 1)}
                              </span>
                              <span className="badge badge-neutral mono">{cand.ticker}</span>
                            </div>
                            <div className="small muted">
                              {sanitizeDisplayText(cand.company_name)}
                            </div>
                            <div
                              className={`stock-wallet-prob mono ${
                                net > 0.0005 ? "text-positive" : net < -0.0005 ? "text-negative" : ""
                              }`}
                            >
                              {formatSignedPct(cand.expected_net_return)}
                            </div>
                            <div className="small">
                              {dirSymbol}{" "}
                              {cand.risk_adjusted_score !== null
                                ? `${t.scanner.colRiskAdj}: ${cand.risk_adjusted_score.toFixed(2)}`
                                : t.scanner.statusAnalyzed}
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>
              ) : null}

              <details className="accordion">
                <summary>
                  <span>
                    {t.scanner.allStocksAccordion} ({activeScan.candidates.length})
                  </span>
                  <span className="small muted">{t.common.expandDetails}</span>
                </summary>
                <div className="accordion-body stack-md">
                  <div className="grid-2 small muted">
                    <div>
                      <strong>{t.scanner.rankingCriteria}</strong>{" "}
                      {sanitizeDisplayText(coverage.ranking_criteria)}
                    </div>
                    <div>
                      <strong>{t.scanner.riskSummary}</strong>{" "}
                      {sanitizeDisplayText(coverage.risk_summary)}
                    </div>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>{t.scanner.colTicker}</th>
                          <th>{t.scanner.colCompany}</th>
                          <th>{t.scanner.colStatus}</th>
                          <th className="num-col">{t.scanner.colEstNet}</th>
                          <th className="num-col">{t.scanner.colDownside}</th>
                          <th className="num-col">{t.scanner.colRiskAdj}</th>
                          <th className="num-col">{t.scanner.colDataTime}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeScan.candidates.map((cand) => {
                          const ts = coverage.data_timestamps?.[cand.ticker];
                          return (
                            <tr key={cand.instrument_id}>
                              <td className="mono">
                                <strong>{cand.ticker}</strong>
                              </td>
                              <td>{sanitizeDisplayText(cand.company_name)}</td>
                              <td>
                                {cand.excluded ? (
                                  <span className="badge badge-warning">
                                    {cand.exclusion_reason ?? t.scanner.statusExcluded}
                                  </span>
                                ) : (
                                  <span className="badge badge-positive">
                                    {t.scanner.statusAnalyzed}
                                  </span>
                                )}
                              </td>
                              <td className="mono num-col">
                                {cand.expected_net_return !== null
                                  ? formatSignedPct(cand.expected_net_return)
                                  : t.common.noData}
                              </td>
                              <td className="mono num-col text-negative">
                                {cand.downside_estimate !== null
                                  ? formatSignedPct(cand.downside_estimate)
                                  : t.common.noData}
                              </td>
                              <td className="mono num-col">
                                {cand.risk_adjusted_score !== null
                                  ? cand.risk_adjusted_score.toFixed(2)
                                  : t.common.noData}
                              </td>
                              <td className="small mono muted num-col">
                                {ts ? formatTimestampIst(ts, language) : t.common.noData}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </details>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
