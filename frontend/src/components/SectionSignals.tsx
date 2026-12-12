import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Newspaper,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { ApiError } from "../api/client";
import { api, cacheForecastResult, resolveForecastWithFallback } from "../api/endpoints";
import { useLanguage } from "../context/LanguageContext";
import { useVoice } from "../context/VoiceContext";
import type {
  ClaimOut,
  EvidenceOverviewResponse,
  ForecastOut,
  InstrumentOut,
  MarketDataRecordOut,
  ModelReliabilityResponse,
  ReturnDefinition,
  RunScope,
  SignalOut,
} from "../types/api";
import {
  BEGINNER_GLOSSARY,
  buildPageBriefSignals,
  buildSignalVoiceBrief,
  PLAIN_STATE_HINTS,
  type AppLanguage,
} from "../utils/beginnerGuide";
import {
  formatFreshness,
  formatInr,
  formatInteger,
  formatPct,
  formatSignedPct,
  formatTimestampIst,
  isTimestampExpired,
} from "../utils/format";
import { sanitizeDisplayText, sanitizeSafeUrl } from "../utils/security";
import { EmptyStatePanel, ErrorBanner, LoadingPanel } from "./EmptyErrorState";
import { PriceForecastChart } from "./PriceForecastChart";
import { RunScopeBadge, SignalStateBadge } from "./StatusBadges";
import { VoiceBriefingButton } from "./VoiceBriefingButton";
import { ReasoningLadder } from "./signals/ReasoningLadder";
import { SignalRulesAccordion } from "./signals/SignalRulesAccordion";

interface SectionSignalsProps {
  instruments: InstrumentOut[];
  selectedInstrumentId: string;
  onSelectInstrument: (instrumentId: string) => void;
  onInspectEvidence: (instrumentId: string) => void;
  onOpenPaperTrading?: (instrumentId: string) => void;
  user?: unknown;
  onOpenAuth?: () => void;
  reliability: ModelReliabilityResponse | null;
  language?: AppLanguage;
}

/**
 * Section B — Backend-driven BUY/SELL signals, INR price projections,
 * position sizing, beginner term guide, and voice briefings.
 */
export function SectionSignals({
  instruments,
  selectedInstrumentId,
  onSelectInstrument,
  onInspectEvidence,
  onOpenPaperTrading,
  reliability,
  language: langProp,
}: SectionSignalsProps) {
  const { language: ctxLang, t } = useLanguage();
  const { autoVoiceEnabled, speak, registerPageNarrator } = useVoice();
  const language = langProp ?? ctxLang;

  const [scopeFilter, setScopeFilter] = useState<"ALL" | RunScope>("ALL");
  const [instrumentFilter, setInstrumentFilter] = useState<string>("ALL");

  const [signals, setSignals] = useState<SignalOut[]>([]);
  const [selectedSignalId, setSelectedSignalId] = useState<string | null>(null);
  const [loadingSignals, setLoadingSignals] = useState(true);
  const [signalsError, setSignalsError] = useState<string | null>(null);

  const [forecast, setForecast] = useState<ForecastOut | null>(null);
  const [marketData, setMarketData] = useState<MarketDataRecordOut | null>(null);
  const [evidenceOverview, setEvidenceOverview] = useState<EvidenceOverviewResponse | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [rerunHorizon, setRerunHorizon] = useState<"7D" | "30D" | "90D">("30D");
  const [rerunDef, setRerunDef] = useState<ReturnDefinition>("TOTAL_RETURN");
  const [rerunning, setRerunning] = useState(false);
  const [rerunError, setRerunError] = useState<string | null>(null);

  const signalsReqIdRef = useRef(0);

  const fetchSignals = useCallback(async () => {
    const reqId = ++signalsReqIdRef.current;
    setLoadingSignals(true);
    setSignalsError(null);
    try {
      const list = await api.listSignals({
        run_scope: scopeFilter === "ALL" ? undefined : scopeFilter,
        instrument_id: instrumentFilter === "ALL" ? undefined : instrumentFilter,
      });
      if (reqId !== signalsReqIdRef.current) return;
      setSignals(list);
      setSelectedSignalId((prev) => {
        if (prev && list.some((s) => s.signal_id === prev)) return prev;
        if (selectedInstrumentId) {
          const match = list.find((s) => s.instrument_id === selectedInstrumentId);
          if (match) return match.signal_id;
        }
        return list[0]?.signal_id ?? null;
      });
    } catch (err) {
      if (reqId !== signalsReqIdRef.current) return;
      setSignalsError(err instanceof ApiError ? err.message : t.signals.unavailableTitle);
    } finally {
      if (reqId === signalsReqIdRef.current) setLoadingSignals(false);
    }
  }, [scopeFilter, instrumentFilter, selectedInstrumentId, t.signals.unavailableTitle]);

  useEffect(() => {
    void fetchSignals();
  }, [fetchSignals]);

  const selectedSignal = useMemo(
    () => signals.find((s) => s.signal_id === selectedSignalId) ?? null,
    [signals, selectedSignalId],
  );

  const selectedInstrument = useMemo(() => {
    const id = selectedSignal?.instrument_id ?? selectedInstrumentId;
    return instruments.find((i) => i.instrument_id === id) ?? null;
  }, [instruments, selectedSignal, selectedInstrumentId]);

  useEffect(() => {
    if (!selectedSignal) {
      setForecast(null);
      setMarketData(null);
      setEvidenceOverview(null);
      return;
    }

    let cancelled = false;
    setDetailLoading(true);
    setDetailError(null);

    Promise.all([
      resolveForecastWithFallback(selectedSignal.forecast_id, {
        instrumentId: selectedSignal.instrument_id,
        forecastHorizon:
          selectedSignal.forecast_horizon === "7D" || selectedSignal.forecast_horizon === "90D"
            ? selectedSignal.forecast_horizon
            : "30D",
        returnDefinition: selectedSignal.return_definition,
        runScope: selectedSignal.run_scope,
      }),
      api.getMarketData(selectedSignal.instrument_id),
      api.getEvidenceOverview(selectedSignal.instrument_id).catch(() => null),
    ])
      .then(([fct, md, ev]) => {
        if (cancelled) return;
        setForecast(fct);
        setMarketData(md);
        setEvidenceOverview(ev);
      })
      .catch((err) => {
        if (cancelled) return;
        setDetailError(err instanceof ApiError ? err.message : t.signals.detailErrorTitle);
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    selectedSignal?.signal_id,
    selectedSignal?.forecast_id,
    selectedSignal?.instrument_id,
    selectedSignal?.forecast_horizon,
    selectedSignal?.return_definition,
    selectedSignal?.run_scope,
    t.signals.detailErrorTitle,
  ]);

  async function handleRerunAnalysis() {
    const instId = selectedSignal?.instrument_id ?? selectedInstrumentId;
    if (!instId) return;
    setRerunning(true);
    setRerunError(null);
    try {
      const created = await api.rerunForecast(instId, {
        forecast_horizon: rerunHorizon,
        return_definition: rerunDef,
      });
      if (created) {
        cacheForecastResult(created);
        setForecast(created);
      }
      await fetchSignals();
      const updatedEv = await api.getEvidenceOverview(instId).catch(() => null);
      if (updatedEv) setEvidenceOverview(updatedEv);
      if (autoVoiceEnabled) {
        speak(
          language === "hi"
            ? `${instId} का नया विश्लेषण पूरा हो गया है।`
            : `Updated signal analysis ready for ${instId}.`,
          { id: "sig-rerun", language },
        );
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : t.signals.rerunErrorTitle;
      setRerunError(msg);
      if (autoVoiceEnabled) speak(msg, { id: "sig-err", language, priority: "assertive" });
    } finally {
      setRerunning(false);
    }
  }

  useEffect(() => {
    registerPageNarrator(() =>
      buildPageBriefSignals(
        selectedSignal,
        selectedInstrument?.company_name,
        forecast,
        marketData,
        null,
        language,
      ),
    );
    return () => registerPageNarrator(null);
  }, [
    forecast,
    language,
    marketData,
    registerPageNarrator,
    selectedInstrument?.company_name,
    selectedSignal,
  ]);

  const finalPoint =
    forecast && forecast.projected_series.length > 0
      ? forecast.projected_series[forecast.projected_series.length - 1] ?? null
      : null;

  const feesEstPct = forecast?.transaction_cost_assumptions?.estimated_fees_pct ?? null;
  const slippagePlusSpreadPct =
    forecast?.transaction_cost_assumptions
      ? (forecast.transaction_cost_assumptions.estimated_slippage_pct ?? 0) +
        (forecast.transaction_cost_assumptions.bid_ask_spread_pct ?? 0)
      : null;
  const totalCostPct =
    forecast?.transaction_cost_assumptions?.total_round_trip_cost_pct ?? null;
  const signalExpired = selectedSignal ? isTimestampExpired(selectedSignal.forecast_expiry) : false;

  const latestVerifiedNews = useMemo<ClaimOut[]>(() => {
    const claims = evidenceOverview?.claims ?? [];
    return claims
      .filter((c) => c.factual_status === "VERIFIED" && c.security_status === "CLEAN")
      .slice()
      .sort((a, b) =>
        String(b.published_at ?? b.updated_at).localeCompare(String(a.published_at ?? a.updated_at)),
      )
      .slice(0, 4);
  }, [evidenceOverview]);

  return (
    <section className="stack-md" aria-labelledby="signals-heading">
      {reliability?.signals_suspended ? (
        <div className="banner banner-warning" role="alert">
          <ShieldAlert size={18} className="text-warning" aria-hidden="true" />
          <div>
            <strong>{t.signals.pausedTitle}</strong>
            <div className="small">
              {sanitizeDisplayText(reliability.suspension_reason ?? t.signals.pausedFallback)}
            </div>
          </div>
        </div>
      ) : null}

      <div className="panel stack-sm" data-tour="signals-controls">
        <div className="split-row">
          <div>
            <h2 id="signals-heading" className="section-title">
              {t.signals.title}
            </h2>
            <p className="small muted" style={{ margin: "2px 0 0" }}>
              {t.signals.subtitle}
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => void fetchSignals()}>
            <RefreshCw size={13} aria-hidden="true" />
            {t.common.refresh}
          </button>
        </div>

        <div className="inline-form">
          <div className="field" style={{ minWidth: 160 }}>
            <label htmlFor="sig-scope-filter">{t.signals.scope}</label>
            <select
              id="sig-scope-filter"
              className="select"
              value={scopeFilter}
              onChange={(e) => setScopeFilter(e.target.value as "ALL" | RunScope)}
            >
              <option value="ALL">{t.signals.allScopes}</option>
              <option value="BASELINE">{t.signals.baselineVerified}</option>
              <option value="SCENARIO">{t.signals.scenarioWhatIf}</option>
            </select>
          </div>

          <div className="field" style={{ minWidth: 210 }}>
            <label htmlFor="sig-inst-filter">{t.signals.stock}</label>
            <select
              id="sig-inst-filter"
              className="select"
              value={instrumentFilter}
              onChange={(e) => {
                setInstrumentFilter(e.target.value);
                if (e.target.value !== "ALL") onSelectInstrument(e.target.value);
              }}
            >
              <option value="ALL">{t.signals.allStocks}</option>
              {instruments.map((inst) => (
                <option key={inst.instrument_id} value={inst.instrument_id}>
                  {inst.ticker} — {inst.company_name}
                </option>
              ))}
            </select>
          </div>

          <div className="field" style={{ minWidth: 110 }}>
            <label htmlFor="rerun-horizon">{t.signals.horizon}</label>
            <select
              id="rerun-horizon"
              className="select"
              value={rerunHorizon}
              onChange={(e) => setRerunHorizon(e.target.value as "7D" | "30D" | "90D")}
            >
              <option value="7D">{t.options.horizons["7D"]}</option>
              <option value="30D">{t.options.horizons["30D"]}</option>
              <option value="90D">{t.options.horizons["90D"]}</option>
            </select>
          </div>

          <div className="field" style={{ minWidth: 145 }}>
            <label htmlFor="rerun-def">{t.signals.returnType}</label>
            <select
              id="rerun-def"
              className="select"
              value={rerunDef}
              onChange={(e) => setRerunDef(e.target.value as ReturnDefinition)}
            >
              <option value="TOTAL_RETURN">{t.options.returnDefs.TOTAL_RETURN}</option>
              <option value="PRICE_RETURN">{t.options.returnDefs.PRICE_RETURN}</option>
            </select>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            disabled={rerunning || !(selectedSignal?.instrument_id ?? selectedInstrumentId)}
            onClick={() => void handleRerunAnalysis()}
          >
            {rerunning
              ? t.signals.analyzingBtn
              : `${t.signals.analyzeBtn} ${selectedSignal?.ticker ?? instruments.find((i) => i.instrument_id === selectedInstrumentId)?.ticker ?? ""}`}
          </button>
        </div>

        {rerunError ? <ErrorBanner title={t.signals.rerunErrorTitle} message={rerunError} /> : null}
      </div>

      {signalsError ? (
        <ErrorBanner
          title={t.signals.unavailableTitle}
          message={signalsError}
          onRetry={fetchSignals}
        />
      ) : null}

      {loadingSignals ? (
        <LoadingPanel label={t.signals.loadingSignals} />
      ) : signals.length === 0 ? (
        <EmptyStatePanel title={t.signals.emptyTitle} description={t.signals.emptyDesc} />
      ) : (
        <div className="stack-md">
          <div className="panel stack-sm">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t.signals.colStock}</th>
                    <th>{t.signals.colScope}</th>
                    <th>{t.signals.colSignal}</th>
                    <th className="num-col">{t.signals.colEntryBand}</th>
                    <th className="num-col">{t.signals.colTarget}</th>
                    <th className="num-col">{t.signals.colStopRisk}</th>
                    <th className="num-col">{t.signals.colNetReturn}</th>
                    <th>{t.signals.colAction}</th>
                  </tr>
                </thead>
                <tbody>
                  {signals.map((sig) => {
                    const isSelected = sig.signal_id === selectedSignal?.signal_id;
                    return (
                      <tr key={sig.signal_id} className={isSelected ? "row-selected" : undefined}>
                        <td className="mono">
                          <strong>{sig.ticker}</strong>
                        </td>
                        <td>
                          <RunScopeBadge scope={sig.run_scope} />
                        </td>
                        <td>
                          <SignalStateBadge state={sig.state} />
                        </td>
                        <td className="mono small num-col">
                          {formatInr(sig.eligible_entry_min)} – {formatInr(sig.eligible_entry_max)}
                        </td>
                        <td className="mono num-col text-positive">
                          {formatInr(sig.profit_target)}
                        </td>
                        <td className="mono num-col text-negative">
                          {formatInr(sig.risk_threshold)}
                        </td>
                        <td
                          className={`mono num-col ${sig.estimated_net_return >= 0 ? "text-positive" : "text-negative"}`}
                        >
                          {formatSignedPct(sig.estimated_net_return)}
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${isSelected ? "btn-primary" : ""}`}
                            onClick={() => {
                              setSelectedSignalId(sig.signal_id);
                              if (autoVoiceEnabled) {
                                const instName = instruments.find(
                                  (i) => i.instrument_id === sig.instrument_id,
                                )?.company_name;
                                speak(buildSignalVoiceBrief(sig, instName, null, language), {
                                  id: "sig-select",
                                  language,
                                });
                              }
                            }}
                          >
                            {isSelected ? t.common.selected : t.common.view}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {selectedSignal ? (
            <div className="stack-md">
              {selectedSignal.run_scope === "SCENARIO" ? (
                <div className="banner banner-scenario small" role="status">
                  <AlertTriangle size={16} className="text-scenario" aria-hidden="true" />
                  <span>
                    <strong>{t.signals.scenarioBannerStrong}</strong> {t.signals.scenarioBannerBody}
                  </span>
                </div>
              ) : null}

              {signalExpired || selectedSignal.state === "EXPIRED" ? (
                <div className="banner banner-warning small" role="status">
                  <AlertTriangle size={16} className="text-warning" aria-hidden="true" />
                  <span>
                    <strong>{t.signals.expiredStrong}</strong>{" "}
                    {formatTimestampIst(selectedSignal.forecast_expiry)}.{" "}
                    {t.signals.expiredBodySuffix}
                  </span>
                </div>
              ) : null}

              {selectedSignal.recheck_reason ? (
                <div className="banner banner-warning small" role="status">
                  <AlertTriangle size={16} className="text-warning" aria-hidden="true" />
                  <span>{sanitizeDisplayText(selectedSignal.recheck_reason)}</span>
                </div>
              ) : null}

              {detailError ? (
                <ErrorBanner title={t.signals.detailErrorTitle} message={detailError} />
              ) : null}

              <div className="panel stack-md" data-tour="signals-plan">
                {forecast ? (
                  <div className="hero-card-argos" data-testid="signals-hero-card">
                    <div className="hero-card-top">
                      <div>
                        <div className="hero-card-kicker">
                          <span>
                            {selectedInstrument
                              ? sanitizeDisplayText(selectedInstrument.company_name)
                              : selectedSignal.ticker}
                          </span>
                          <span className="hero-ticker-pill">{selectedSignal.ticker}</span>
                        </div>
                        <div className="hero-big-metric">
                          <span className="hero-big-number mono">
                            {formatPct(forecast.probability_positive, 0)}
                          </span>
                          <span className="argos-pill argos-pill-lime mono">
                            {(selectedSignal.estimated_net_return ?? 0) >= 0 ? "▲" : "▼"}{" "}
                            {formatSignedPct(selectedSignal.estimated_net_return)}
                          </span>
                        </div>
                        <p className="hero-sub-caption">
                          {t.signals.heroWinChance} ({forecast.forecast_horizon} · {forecast.benchmark})
                        </p>
                      </div>
                      <div className="argos-chips" role="list">
                        <span className="argos-pill" role="listitem">
                          {t.badges.signalStates[selectedSignal.state] ?? selectedSignal.state}
                        </span>
                        <span className="argos-pill mono" role="listitem">
                          {forecast.evidence_ids.length} {t.signals.newsSourcesWord}
                        </span>
                        {totalCostPct !== null ? (
                          <span className="argos-pill mono" role="listitem">
                            {t.signals.costsPrefix}: {formatPct(totalCostPct, 2)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="split-row">
                  <div>
                    <div className="row-wrap">
                      <h3 className="section-title">
                        {selectedInstrument
                          ? `${sanitizeDisplayText(selectedInstrument.company_name)} (${selectedSignal.ticker})`
                          : selectedSignal.ticker}
                      </h3>
                      <SignalStateBadge state={selectedSignal.state} />
                      <RunScopeBadge scope={selectedSignal.run_scope} />
                    </div>
                    <div className="small muted" style={{ marginTop: 4 }}>
                      {PLAIN_STATE_HINTS[language][selectedSignal.state]}{" "}
                      <span className="mono">
                        ({selectedSignal.instrument_id} ·{" "}
                        {marketData?.exchange ?? selectedInstrument?.exchange ?? "NSE"} · ISIN{" "}
                        {marketData?.isin ?? selectedInstrument?.isin ?? t.common.noData})
                      </span>
                    </div>
                  </div>
                  <div className="row-wrap" data-tour="signals-actions">
                    <VoiceBriefingButton
                      text={buildSignalVoiceBrief(
                        selectedSignal,
                        selectedInstrument?.company_name,
                        forecast,
                        language,
                      )}
                      language={language}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onInspectEvidence(selectedSignal.instrument_id)}
                    >
                      {t.signals.seeEvidenceBtn} <ArrowRight size={13} aria-hidden="true" />
                    </button>
                    {onOpenPaperTrading ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => onOpenPaperTrading(selectedSignal.instrument_id)}
                      >
                        {t.header.tabs.paperTrading} <ArrowRight size={13} aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>

                {marketData?.is_cached_fallback ? (
                  <div className="banner banner-warning small" role="status">
                    <AlertTriangle size={15} className="text-warning" aria-hidden="true" />
                    <span>
                      <strong>{t.signals.fallbackStrong}</strong> {t.signals.fallbackBodyMid}{" "}
                      {marketData.provider} ({formatFreshness(marketData.data_freshness_seconds, language)}),{" "}
                      {t.signals.fallbackBodyEnd}
                    </span>
                  </div>
                ) : null}

                {marketData?.is_halted || marketData?.circuit_limit_hit ? (
                  <div className="banner banner-danger small" role="alert">
                    <ShieldAlert size={15} className="text-negative" aria-hidden="true" />
                    <span>
                      {t.signals.haltAlertPrefix} {selectedSignal.ticker}.
                    </span>
                  </div>
                ) : null}

                {selectedSignal.is_low_confidence ? (
                  <div className="banner banner-warning small" role="status">
                    <AlertTriangle size={15} className="text-warning" aria-hidden="true" />
                    <span>
                      <strong>{t.signals.lowConfidenceBadge}:</strong>{" "}
                      ({selectedSignal.verified_claim_count ?? 0} / {selectedSignal.checked_forecast_count ?? 0}){" "}
                      {t.signals.lowConfDetails}
                    </span>
                  </div>
                ) : null}

                {selectedSignal.blocker_reasons && selectedSignal.blocker_reasons.length > 0 ? (
                  <div className="banner banner-info small" role="status">
                    <div>
                      <strong>{t.signals.blockerHeading}:</strong>
                      <ul style={{ margin: "4px 0 0 18px", padding: 0 }}>
                        {selectedSignal.blocker_reasons.map((reason, idx) => (
                          <li key={idx}>{sanitizeDisplayText(reason)}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : null}

                <div className="hero-strip">
                  <div className="kpi-card">
                    <div className="kpi-label">{t.signals.latestPrice}</div>
                    <div className="kpi-value mono">
                      {marketData
                        ? formatInr(marketData.raw_price)
                        : forecast
                          ? formatInr(forecast.starting_price)
                          : t.common.noData}
                    </div>
                    <div className="kpi-sub">
                      {marketData
                        ? (t.options.sessionStatuses[marketData.market_session_status] ??
                          marketData.market_session_status)
                        : t.signals.snapshotFallbackWord}{" "}
                      · {formatTimestampIst(marketData?.event_time ?? forecast?.price_timestamp, language)}
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-label">{t.signals.buyZone}</div>
                    <div className="kpi-value mono" style={{ fontSize: 15 }}>
                      {formatInr(selectedSignal.eligible_entry_min)} –{" "}
                      {formatInr(selectedSignal.eligible_entry_max)}
                    </div>
                    <div className="kpi-sub">
                      {t.signals.expiresPrefix}{" "}
                      {formatTimestampIst(selectedSignal.forecast_expiry, language)}
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-label">{t.signals.profitTarget}</div>
                    <div className="kpi-value mono text-positive">
                      {formatInr(selectedSignal.profit_target)}
                    </div>
                    <div className="kpi-sub">
                      {t.signals.targetMoveLabel}:{" "}
                      {formatSignedPct(selectedSignal.profit_target_move_pct)} ·{" "}
                      {t.signals.netEstPrefix}:{" "}
                      {formatSignedPct(selectedSignal.estimated_net_return)}
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-label">{t.signals.riskStop}</div>
                    <div className="kpi-value mono text-negative">
                      {formatInr(selectedSignal.risk_threshold)}
                    </div>
                    <div className="kpi-sub">
                      {t.signals.riskRewardLabel}:{" "}
                      {selectedSignal.risk_reward_ratio?.toFixed(2) ?? "—"}x ·{" "}
                      {t.signals.downsidePrefix}{" "}
                      {forecast ? formatSignedPct(forecast.downside_estimate) : t.common.noData}
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-label">{t.signals.maxPaperQty}</div>
                    <div className="kpi-value mono">
                      {formatInteger(selectedSignal.estimated_quantity)} {t.signals.sharesUnit}
                    </div>
                    <div className="kpi-sub">
                      {t.signals.estFeesLabel}:{" "}
                      {feesEstPct !== null
                        ? formatPct(feesEstPct, 2)
                        : totalCostPct !== null
                          ? formatPct(totalCostPct, 2)
                          : t.common.noData}
                      {slippagePlusSpreadPct !== null
                        ? ` · ${t.signals.slippageSpreadShort} ~${formatPct(slippagePlusSpreadPct, 2)}`
                        : ""}
                    </div>
                  </div>
                </div>
              </div>

              <div data-tour="signals-chart">
                {detailLoading ? (
                  <LoadingPanel label={t.signals.loadingChart} />
                ) : (
                  <PriceForecastChart forecast={forecast} marketData={marketData} />
                )}
              </div>

              <div className="stack-md">
                <div className="panel stack-md">
                  <h4 className="card-title">{t.signals.breakdownTitle}</h4>
                  <div className="metrics-grid">
                    <div className="metric-tile">
                      <div className="metric-label">{t.signals.centralTarget}</div>
                      <div className="metric-value mono">
                        {finalPoint
                          ? formatInr(finalPoint.central_price)
                          : forecast
                            ? formatSignedPct(forecast.central_estimate)
                            : t.common.noData}
                      </div>
                    </div>
                    <div className="metric-tile">
                      <div className="metric-label">{t.signals.forecastBand}</div>
                      <div className="metric-value small mono">
                        {finalPoint
                          ? `${formatInr(finalPoint.lower_price)} – ${formatInr(finalPoint.upper_price)}`
                          : t.common.noData}
                      </div>
                    </div>
                    <div className="metric-tile">
                      <div className="metric-label">{t.signals.grossReturnLabel}</div>
                      <div className="metric-value small mono">
                        {formatSignedPct(selectedSignal.estimated_gross_return)}
                      </div>
                    </div>
                    <div className="metric-tile">
                      <div className="metric-label">{t.signals.netReturnLabel}</div>
                      <div className="metric-value small mono">
                        {formatSignedPct(selectedSignal.estimated_net_return)}
                      </div>
                    </div>
                  </div>

                  <SignalRulesAccordion
                    signal={selectedSignal}
                    forecast={forecast}
                    onTransitioned={(updated) => {
                      setSignals((prev) =>
                        prev.map((s) => (s.signal_id === updated.signal_id ? updated : s)),
                      );
                    }}
                  />

                  {forecast ? <ReasoningLadder forecast={forecast} signal={selectedSignal} /> : null}

                  <div className="panel-subtle stack-sm" data-testid="forecast-news-panel">
                    <div className="split-row">
                      <span className="row-wrap small" style={{ fontWeight: 600 }}>
                        <Newspaper size={14} aria-hidden="true" />
                        {t.signals.newsBackingTitle}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onInspectEvidence(selectedSignal.instrument_id)}
                      >
                        {t.signals.seeEvidenceBtn}
                      </button>
                    </div>
                    {latestVerifiedNews.length === 0 ? (
                      <p className="small muted" style={{ margin: 0 }}>
                        {t.signals.newsBackingEmpty}
                      </p>
                    ) : (
                      <ul className="stack-sm" style={{ margin: 0, paddingLeft: 16 }}>
                        {latestVerifiedNews.map((item) => {
                          const primaryEv = item.evidences[0] ?? null;
                          const safeUrl = primaryEv ? sanitizeSafeUrl(primaryEv.source_url) : null;
                          return (
                            <li key={item.claim_id} className="small">
                              <div>{sanitizeDisplayText(item.claim_text)}</div>
                              <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
                                {primaryEv
                                  ? sanitizeDisplayText(primaryEv.publisher_identity)
                                  : t.signals.baselineVerified}{" "}
                                · {formatTimestampIst(item.published_at ?? item.updated_at, language)} ·{" "}
                                {item.independent_source_count} {t.signals.newsSourcesWord}
                                {safeUrl ? (
                                  <>
                                    {" · "}
                                    <a
                                      href={safeUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      aria-label={
                                        primaryEv
                                          ? sanitizeDisplayText(primaryEv.publisher_identity)
                                          : t.signals.seeEvidenceBtn
                                      }
                                    >
                                      <ExternalLink size={11} aria-hidden="true" />
                                    </a>
                                  </>
                                ) : null}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  <details className="accordion">
                    <summary>
                      <span>{BEGINNER_GLOSSARY[language].heading}</span>
                      <span className="small muted">
                        {BEGINNER_GLOSSARY[language].expandLabel}
                      </span>
                    </summary>
                    <div className="accordion-body stack-sm small">
                      {BEGINNER_GLOSSARY[language].items.map((item) => (
                        <div key={item.term}>
                          <strong>{item.term}:</strong>{" "}
                          <span className="muted">{item.meaning}</span>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
