import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ApiError } from "../api/client";
import { api, resolveForecastWithFallback } from "../api/endpoints";
import { useLanguage } from "../context/LanguageContext";
import { useVoice } from "../context/VoiceContext";
import type {
  ConfirmCompleteResponse,
  EvidenceOverviewResponse,
  FactualStatus,
  FakeDisputeStatus,
  ForecastOut,
  InstrumentOut,
  ModelReliabilityResponse,
  ScenarioOut,
  SecurityStatus,
  UserPublic,
} from "../types/api";
import { buildPageBriefEvidence, type AppLanguage } from "../utils/beginnerGuide";
import { EmptyStatePanel, ErrorBanner, LoadingPanel } from "./EmptyErrorState";
import { TwoStageConfirmModal } from "./TwoStageConfirmModal";
import { AuditReliabilityPanel } from "./evidence/AuditReliabilityPanel";
import { ClaimCard } from "./evidence/ClaimCard";
import { DebatePanel } from "./evidence/DebatePanel";
import { EvidenceFlowDiagram } from "./evidence/EvidenceFlowDiagram";
import { ScenarioComparisonPanel } from "./evidence/ScenarioComparisonPanel";
import { SubmitClaimPanel } from "./evidence/SubmitClaimPanel";

export type EvidenceTab = "CLAIMS" | "DEBATE" | "SCENARIOS" | "AUDIT";

interface SectionEvidenceProps {
  instruments: InstrumentOut[];
  selectedInstrumentId: string;
  onSelectInstrument: (instrumentId: string) => void;
  user: UserPublic | null;
  onOpenAuth: () => void;
  reliability: ModelReliabilityResponse | null;
  onRefreshReliability: () => void;
  language?: AppLanguage;
  activeSubTab?: EvidenceTab;
  onSubTabChange?: (tab: EvidenceTab) => void;
}

/**
 * Section C — Evidence explorer, 3-axis claim verification, live feed submission,
 * 4-agent debate, Baseline vs. Scenario isolation, voice support, and audit history.
 */
export function SectionEvidence({
  instruments,
  selectedInstrumentId,
  onSelectInstrument,
  user,
  onOpenAuth,
  reliability,
  onRefreshReliability,
  language: langProp,
  activeSubTab,
  onSubTabChange,
}: SectionEvidenceProps) {
  const { language: ctxLang, t } = useLanguage();
  const { autoVoiceEnabled, speak, registerPageNarrator } = useVoice();
  const language = langProp ?? ctxLang;
  const subtabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [internalSubTab, setInternalSubTab] = useState<EvidenceTab>(activeSubTab ?? "CLAIMS");
  const subTab = activeSubTab ?? internalSubTab;
  const setSubTab = (next: EvidenceTab) => {
    setInternalSubTab(next);
    onSubTabChange?.(next);
  };
  const [overview, setOverview] = useState<EvidenceOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [factualFilter, setFactualFilter] = useState<"" | FactualStatus>("");
  const [fakeFilter, setFakeFilter] = useState<"" | FakeDisputeStatus>("");
  const [securityFilter, setSecurityFilter] = useState<"" | SecurityStatus>("");

  const [baselineForecast, setBaselineForecast] = useState<ForecastOut | null>(null);
  const [activeScenario, setActiveScenario] = useState<ScenarioOut | null>(null);
  const [scenarioForecast, setScenarioForecast] = useState<ForecastOut | null>(null);
  const [preferScenarioDebate, setPreferScenarioDebate] = useState(false);
  const [debateLoading, setDebateLoading] = useState(false);

  const [twoStageClaimId, setTwoStageClaimId] = useState<string | null>(null);
  const [twoStageFeedback, setTwoStageFeedback] = useState<Record<string, string>>({});

  const activeInstrumentId = selectedInstrumentId || instruments[0]?.instrument_id || "";
  const loadReqIdRef = useRef(0);

  const loadEvidenceAndDebate = useCallback(async () => {
    const reqId = ++loadReqIdRef.current;
    if (!activeInstrumentId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [ev, sigs] = await Promise.all([
        api.getEvidenceOverview(activeInstrumentId),
        api.listSignals({ run_scope: "BASELINE", instrument_id: activeInstrumentId }).catch(() => []),
      ]);
      if (reqId !== loadReqIdRef.current) return;
      setOverview(ev);

      if (sigs[0]) {
        const sig = sigs[0];
        const fct = await resolveForecastWithFallback(sig.forecast_id, {
          instrumentId: activeInstrumentId,
          forecastHorizon:
            sig.forecast_horizon === "7D" || sig.forecast_horizon === "90D"
              ? sig.forecast_horizon
              : "30D",
          returnDefinition: sig.return_definition,
          runScope: "BASELINE",
        }).catch(() => null);
        if (reqId !== loadReqIdRef.current) return;
        setBaselineForecast(fct);
      } else {
        setBaselineForecast(null);
      }
    } catch (err) {
      if (reqId !== loadReqIdRef.current) return;
      setError(err instanceof ApiError ? err.message : t.evidence.loadErrorTitle);
    } finally {
      if (reqId === loadReqIdRef.current) setLoading(false);
    }
  }, [activeInstrumentId, t.evidence.loadErrorTitle]);

  useEffect(() => {
    void loadEvidenceAndDebate();
  }, [loadEvidenceAndDebate]);

  useEffect(() => {
    if (!user || !baselineForecast) {
      setActiveScenario(null);
      setScenarioForecast(null);
      return;
    }
    let cancelled = false;
    api
      .listScenarios()
      .then((list) => {
        if (cancelled) return;
        const matching =
          list.find(
            (s) =>
              s.status === "ACTIVE" &&
              s.baseline_forecast_id === baselineForecast.forecast_id,
          ) ?? list[0] ?? null;
        setActiveScenario(matching);
        if (matching?.latest_scenario_forecast_id) {
          return api
            .getForecast(matching.latest_scenario_forecast_id)
            .then((fct) => {
              if (!cancelled) setScenarioForecast(fct);
            })
            .catch(() => {
              if (!cancelled) setScenarioForecast(null);
            });
        }
        setScenarioForecast(null);
        return undefined;
      })
      .catch(() => {
        if (!cancelled) {
          setActiveScenario(null);
          setScenarioForecast(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [user, baselineForecast]);

  const filteredClaims = useMemo(() => {
    const all = overview?.claims ?? [];
    return all.filter((c) => {
      if (factualFilter && c.factual_status !== factualFilter) return false;
      if (fakeFilter && c.fake_dispute_status !== fakeFilter) return false;
      if (securityFilter && c.security_status !== securityFilter) return false;
      return true;
    });
  }, [overview, factualFilter, fakeFilter, securityFilter]);

  async function handleGenerateDebate() {
    if (!activeInstrumentId) return;
    setDebateLoading(true);
    try {
      const fct = await api.rerunForecast(activeInstrumentId, {
        forecast_horizon: "30D",
        return_definition: "TOTAL_RETURN",
      });
      setBaselineForecast(fct);
      if (autoVoiceEnabled) {
        speak(fct.simple_explanation, { id: "debate-done", language });
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t.evidence.loadErrorTitle);
    } finally {
      setDebateLoading(false);
    }
  }

  function handleTwoStageCompleted(res: ConfirmCompleteResponse) {
    setTwoStageClaimId(null);
    const msg = `${res.message} (${t.twoStage.evidenceVerPrefix}${res.evidence_version})`;
    setTwoStageFeedback((prev) => ({
      ...prev,
      [res.claim_id]: msg,
    }));
    if (autoVoiceEnabled) speak(msg, { id: "two-stage-done", language });
    void loadEvidenceAndDebate();
  }

  function switchSubTab(next: EvidenceTab, spokenLabel: string) {
    setSubTab(next);
    if (autoVoiceEnabled) speak(spokenLabel, { id: "ev-subtab", language });
  }

  useEffect(() => {
    registerPageNarrator(() =>
      buildPageBriefEvidence(
        activeInstrumentId,
        subTab,
        overview?.claims ?? [],
        overview,
        baselineForecast,
        language,
      ),
    );
    return () => registerPageNarrator(null);
  }, [activeInstrumentId, baselineForecast, language, overview, registerPageNarrator, subTab]);

  const subtabOrder: Array<{ id: EvidenceTab; label: string }> = [
    { id: "CLAIMS", label: t.evidence.tabClaims },
    { id: "DEBATE", label: t.evidence.tabDebate },
    { id: "SCENARIOS", label: t.evidence.tabScenarios },
    { id: "AUDIT", label: t.evidence.tabAudit },
  ];

  function handleSubTabKeyDown(e: React.KeyboardEvent, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % subtabOrder.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + subtabOrder.length) % subtabOrder.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = subtabOrder.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = subtabOrder[nextIdx];
    if (nextTab) {
      switchSubTab(nextTab.id, nextTab.label);
      subtabRefs.current[nextIdx]?.focus();
    }
  }

  return (
    <section className="stack-md" aria-labelledby="evidence-heading">
      <div className="panel stack-md" data-tour="evidence-header">
        <div className="split-row">
          <div>
            <h2 id="evidence-heading" className="section-title">
              {t.evidence.title}
            </h2>
            <p className="small muted" style={{ margin: "2px 0 0" }}>
              {t.evidence.subtitle}
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={() => void loadEvidenceAndDebate()}>
            <RefreshCw size={13} aria-hidden="true" />
            {t.common.refresh}
          </button>
        </div>

        <div className="split-row">
          <div className="field" style={{ minWidth: 260 }}>
            <label htmlFor="ev-instrument">{t.evidence.company}</label>
            <select
              id="ev-instrument"
              className="select"
              value={activeInstrumentId}
              onChange={(e) => onSelectInstrument(e.target.value)}
            >
              {instruments.map((inst) => (
                <option key={inst.instrument_id} value={inst.instrument_id}>
                  {inst.ticker} — {inst.company_name}
                </option>
              ))}
            </select>
          </div>

          {overview ? (
            <div className="row-wrap">
              <span className="badge badge-info mono">
                {overview.claims.length} {t.evidence.claimCount}
              </span>
              <span className="badge badge-positive mono">
                {overview.independent_sources_count} {t.evidence.indepSourceCount}
              </span>
              <span className="badge badge-warning mono">
                {overview.syndicated_copies_count} {t.evidence.syndicatedCount}
              </span>
            </div>
          ) : null}
        </div>

        <div className="subtabs" role="tablist" aria-label="Research Views" data-tour="evidence-subtabs">
          <button
            ref={(el) => {
              subtabRefs.current[0] = el;
            }}
            id="subtab-claims"
            type="button"
            role="tab"
            className="subtab"
            tabIndex={subTab === "CLAIMS" ? 0 : -1}
            aria-selected={subTab === "CLAIMS"}
            aria-controls="subpanel-claims"
            onClick={() => switchSubTab("CLAIMS", t.evidence.tabClaims)}
            onKeyDown={(e) => handleSubTabKeyDown(e, 0)}
          >
            {t.evidence.tabClaims} ({filteredClaims.length})
          </button>
          <button
            ref={(el) => {
              subtabRefs.current[1] = el;
            }}
            id="subtab-debate"
            type="button"
            role="tab"
            className="subtab"
            tabIndex={subTab === "DEBATE" ? 0 : -1}
            aria-selected={subTab === "DEBATE"}
            aria-controls="subpanel-debate"
            onClick={() => switchSubTab("DEBATE", t.evidence.tabDebate)}
            onKeyDown={(e) => handleSubTabKeyDown(e, 1)}
          >
            {t.evidence.tabDebate}
          </button>
          <button
            ref={(el) => {
              subtabRefs.current[2] = el;
            }}
            id="subtab-scenarios"
            type="button"
            role="tab"
            className="subtab"
            tabIndex={subTab === "SCENARIOS" ? 0 : -1}
            aria-selected={subTab === "SCENARIOS"}
            aria-controls="subpanel-scenarios"
            onClick={() => switchSubTab("SCENARIOS", t.evidence.tabScenarios)}
            onKeyDown={(e) => handleSubTabKeyDown(e, 2)}
          >
            {t.evidence.tabScenarios}
          </button>
          <button
            ref={(el) => {
              subtabRefs.current[3] = el;
            }}
            id="subtab-audit"
            type="button"
            role="tab"
            className="subtab"
            tabIndex={subTab === "AUDIT" ? 0 : -1}
            aria-selected={subTab === "AUDIT"}
            aria-controls="subpanel-audit"
            onClick={() => switchSubTab("AUDIT", t.evidence.tabAudit)}
            onKeyDown={(e) => handleSubTabKeyDown(e, 3)}
          >
            {t.evidence.tabAudit}
          </button>
        </div>
      </div>

      {error ? (
        <ErrorBanner
          title={t.evidence.loadErrorTitle}
          message={error}
          onRetry={loadEvidenceAndDebate}
        />
      ) : null}

      {subTab === "CLAIMS" ? (
        <div
          id="subpanel-claims"
          role="tabpanel"
          aria-labelledby="subtab-claims"
          className="stack-md"
        >
          {overview ? (
            <EvidenceFlowDiagram claims={overview.claims} forecast={baselineForecast} />
          ) : null}

          <div data-tour="submit-claim-panel">
            <SubmitClaimPanel
              instrumentId={activeInstrumentId}
              user={user}
              onOpenAuth={onOpenAuth}
              onSubmitted={async (rerunAfter) => {
                if (rerunAfter) await handleGenerateDebate();
                await loadEvidenceAndDebate();
              }}
            />
          </div>

          <div className="inline-form" data-tour="claims-filters">
            <div className="field" style={{ minWidth: 150 }}>
              <label htmlFor="ev-factual-filter">{t.evidence.factualFilter}</label>
              <select
                id="ev-factual-filter"
                className="select"
                value={factualFilter}
                onChange={(e) => setFactualFilter(e.target.value as "" | FactualStatus)}
              >
                <option value="">{t.evidence.allFactual}</option>
                <option value="VERIFIED">{t.options.factual.VERIFIED}</option>
                <option value="CONTRADICTED">{t.options.factual.CONTRADICTED}</option>
                <option value="UNVERIFIED">{t.options.factual.UNVERIFIED}</option>
                <option value="USER_CONFIRMED">{t.options.factual.USER_CONFIRMED}</option>
              </select>
            </div>
            <div className="field" style={{ minWidth: 155 }}>
              <label htmlFor="ev-fake-filter">{t.evidence.fakeFilter}</label>
              <select
                id="ev-fake-filter"
                className="select"
                value={fakeFilter}
                onChange={(e) => setFakeFilter(e.target.value as "" | FakeDisputeStatus)}
              >
                <option value="">{t.evidence.allFake}</option>
                <option value="NONE">{t.options.fake.NONE}</option>
                <option value="OFFICIALLY_DENIED">{t.options.fake.OFFICIALLY_DENIED}</option>
                <option value="DISPUTED">{t.options.fake.DISPUTED}</option>
                <option value="CONFIRMED_FALSE">{t.options.fake.CONFIRMED_FALSE}</option>
              </select>
            </div>
            <div className="field" style={{ minWidth: 155 }}>
              <label htmlFor="ev-sec-filter">{t.evidence.secFilter}</label>
              <select
                id="ev-sec-filter"
                className="select"
                value={securityFilter}
                onChange={(e) => setSecurityFilter(e.target.value as "" | SecurityStatus)}
              >
                <option value="">{t.evidence.allSec}</option>
                <option value="CLEAN">{t.options.security.CLEAN}</option>
                <option value="INJECTION_DETECTED">{t.options.security.INJECTION_DETECTED}</option>
                <option value="QUARANTINED">{t.options.security.QUARANTINED}</option>
                <option value="BLOCKED">{t.options.security.BLOCKED}</option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingPanel label={t.evidence.loadingClaims} />
          ) : filteredClaims.length === 0 ? (
            <EmptyStatePanel
              title={t.evidence.noMatchingTitle}
              description={t.evidence.noMatchingDesc}
            />
          ) : (
            <div className="stack-md">
              {filteredClaims.map((claim) => (
                <ClaimCard
                  key={claim.claim_id}
                  claim={claim}
                  user={user}
                  onOpenAuth={onOpenAuth}
                  onChanged={loadEvidenceAndDebate}
                  onOpenTwoStage={setTwoStageClaimId}
                  externalFeedback={twoStageFeedback[claim.claim_id]}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}

      {subTab === "DEBATE" ? (
        <div id="subpanel-debate" role="tabpanel" aria-labelledby="subtab-debate">
          <DebatePanel
            instrumentId={activeInstrumentId}
            baselineForecast={baselineForecast}
            scenarioForecast={scenarioForecast}
            scenarioName={activeScenario?.name ?? null}
            preferScenario={preferScenarioDebate}
            loading={debateLoading}
            onRefreshDebate={() => void handleGenerateDebate()}
            onOpenScenarios={() => {
              setPreferScenarioDebate(false);
              setSubTab("SCENARIOS");
            }}
            language={language}
          />
        </div>
      ) : null}

      {subTab === "SCENARIOS" ? (
        <div id="subpanel-scenarios" role="tabpanel" aria-labelledby="subtab-scenarios">
          <ScenarioComparisonPanel
            instrumentId={activeInstrumentId}
            user={user}
            baselineForecast={baselineForecast}
            claims={overview?.claims ?? []}
            onOpenAuth={onOpenAuth}
            onScenarioUpdated={(scen, fct) => {
              setActiveScenario(scen);
              setScenarioForecast(fct);
            }}
            onInspectScenarioDebate={(scen, fct) => {
              setActiveScenario(scen);
              setScenarioForecast(fct);
              setPreferScenarioDebate(true);
              setSubTab("DEBATE");
            }}
          />
        </div>
      ) : null}

      {subTab === "AUDIT" ? (
        <div id="subpanel-audit" role="tabpanel" aria-labelledby="subtab-audit">
          <AuditReliabilityPanel
            user={user}
            baselineForecast={baselineForecast}
            reliability={reliability}
            onRefreshReliability={onRefreshReliability}
          />
        </div>
      ) : null}

      {twoStageClaimId ? (
        <TwoStageConfirmModal
          claimId={twoStageClaimId}
          onClose={() => setTwoStageClaimId(null)}
          onCompleted={handleTwoStageCompleted}
        />
      ) : null}
    </section>
  );
}
