import { useEffect, useState } from "react";
import { ArrowRight, Bot, Sparkles } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import type { ForecastOut } from "../../types/api";
import { buildDebateVoiceBrief, type AppLanguage } from "../../utils/beginnerGuide";
import { formatSignedPct } from "../../utils/format";
import { sanitizeDisplayText } from "../../utils/security";
import { EmptyStatePanel } from "../EmptyErrorState";
import { RunScopeBadge } from "../StatusBadges";
import { VoiceBriefingButton } from "../VoiceBriefingButton";

interface DebatePanelProps {
  instrumentId: string;
  baselineForecast: ForecastOut | null;
  scenarioForecast?: ForecastOut | null;
  scenarioName?: string | null;
  preferScenario?: boolean;
  loading: boolean;
  onRefreshDebate: () => void;
  onOpenScenarios?: () => void;
  language?: AppLanguage;
}

/**
 * Displays the 4-agent Bull, Bear, Risk, and Judge research debate for either
 * the verified Baseline forecast or an active Hypothetical Scenario, with bidirectional switching.
 */
export function DebatePanel({
  instrumentId,
  baselineForecast,
  scenarioForecast = null,
  scenarioName = null,
  preferScenario = false,
  loading,
  onRefreshDebate,
  onOpenScenarios,
  language: langProp,
}: DebatePanelProps) {
  const { language: ctxLang, t } = useLanguage();
  const language = langProp ?? ctxLang;
  const [scopeView, setScopeView] = useState<"BASELINE" | "SCENARIO">(
    preferScenario && scenarioForecast ? "SCENARIO" : "BASELINE",
  );

  useEffect(() => {
    if (preferScenario && scenarioForecast) {
      setScopeView("SCENARIO");
    } else if (!scenarioForecast) {
      setScopeView("BASELINE");
    }
  }, [preferScenario, scenarioForecast]);

  const activeForecast =
    scopeView === "SCENARIO" && scenarioForecast ? scenarioForecast : baselineForecast;

  return (
    <div className="panel stack-md" data-tour="debate-panel">
      <div className="split-row">
        <div className="row-wrap">
          <Bot size={18} aria-hidden="true" />
          <h3 className="card-title">
            {t.debate.heading} ({instrumentId})
          </h3>
        </div>
        <div className="row-wrap" data-tour="debate-actions">
          {activeForecast ? (
            <VoiceBriefingButton
              text={buildDebateVoiceBrief(instrumentId, activeForecast, language)}
              language={language}
            />
          ) : null}
          {onOpenScenarios ? (
            <button type="button" className="btn btn-sm" onClick={onOpenScenarios}>
              <Sparkles size={13} className="text-scenario" aria-hidden="true" />
              {t.debate.testInScenarioBtn} <ArrowRight size={13} aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={loading || !instrumentId}
            onClick={onRefreshDebate}
          >
            {loading ? t.debate.running : t.debate.runRefresh}
          </button>
        </div>
      </div>

      {scenarioForecast ? (
        <div className="row-wrap">
          <div className="lang-switch" role="group" aria-label="Debate Scope">
            <button
              type="button"
              className={`lang-btn ${scopeView === "BASELINE" ? "active" : ""}`}
              aria-pressed={scopeView === "BASELINE"}
              onClick={() => setScopeView("BASELINE")}
            >
              {t.debate.baselineScopeBtn}
            </button>
            <button
              type="button"
              className={`lang-btn ${scopeView === "SCENARIO" ? "active" : ""}`}
              aria-pressed={scopeView === "SCENARIO"}
              onClick={() => setScopeView("SCENARIO")}
            >
              {t.debate.scenarioScopeBtn}
              {scenarioName ? `: ${sanitizeDisplayText(scenarioName)}` : ""}
            </button>
          </div>
          {scopeView === "SCENARIO" ? (
            <span className="small text-scenario">{t.debate.scenarioActiveNote}</span>
          ) : null}
        </div>
      ) : null}

      {!activeForecast ? (
        <EmptyStatePanel title={t.debate.emptyTitle} description={t.debate.emptyDesc} />
      ) : (
        <div className="stack-md">
          <div className="panel-elevated stack-sm small">
            <div className="row-wrap">
              <RunScopeBadge scope={activeForecast.run_scope} />
              <span className="badge badge-neutral mono">
                {activeForecast.forecast_horizon} · {t.debate.estNetLabel}{" "}
                {formatSignedPct(activeForecast.expected_return)}
              </span>
            </div>
            <div>{sanitizeDisplayText(activeForecast.simple_explanation)}</div>
          </div>

          <div className="grid-2">
            {activeForecast.agent_debate.map((msg) => {
              const roleClass =
                msg.authorized_role === "BULL"
                  ? "agent-card-bull"
                  : msg.authorized_role === "BEAR"
                    ? "agent-card-bear"
                    : msg.authorized_role === "RISK"
                      ? "agent-card-risk"
                      : "agent-card-judge";
              return (
              <div key={msg.message_id} className={`panel-elevated stack-sm ${roleClass}`}>
                <div className="split-row">
                  <span
                    className={`badge ${
                      msg.authorized_role === "BULL"
                        ? "badge-positive"
                        : msg.authorized_role === "BEAR"
                          ? "badge-negative"
                          : msg.authorized_role === "RISK"
                            ? "badge-warning"
                            : "badge-info"
                    }`}
                  >
                    {t.debate.roles[msg.authorized_role]}
                  </span>
                  <span className="small muted mono">
                    {msg.evidence_ids.length} {t.debate.sourcesUnit}
                  </span>
                </div>
                <div className="small">{sanitizeDisplayText(msg.summary)}</div>
                <ul className="small muted" style={{ margin: 0, paddingLeft: 18 }}>
                  {msg.key_points.map((pt) => (
                    <li key={`${msg.message_id}-${pt.slice(0, 48)}`}>{sanitizeDisplayText(pt)}</li>
                  ))}
                </ul>
                {msg.risk_flags.length > 0 ? (
                  <div className="row-wrap">
                    {msg.risk_flags.map((rf) => (
                      <span key={`${msg.message_id}-${rf}`} className="badge badge-warning">
                        {sanitizeDisplayText(rf)}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
