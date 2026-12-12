import { ArrowRight, ShieldAlert, TrendingUp } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import type { ForecastOut, ScanCandidateOut } from "../../types/api";
import { buildScannerVoiceBrief, type AppLanguage } from "../../utils/beginnerGuide";
import { formatPct, formatSignedPct } from "../../utils/format";
import { sanitizeDisplayText } from "../../utils/security";
import { VoiceBriefingButton } from "../VoiceBriefingButton";

interface ScanCandidateCardProps {
  title: string;
  forecastHorizon: string;
  candidate: ScanCandidateOut;
  forecast: ForecastOut | null;
  isWinner: boolean;
  language?: AppLanguage;
  onInspectSignals: (instrumentId: string) => void;
  onInspectEvidence: (instrumentId: string) => void;
}

/**
 * Displays a single qualifying scan candidate (winner or risk-adjusted alternative)
 * with return, downside, uncertainty, evidence count, risk flags, and voice summary.
 */
export function ScanCandidateCard({
  title,
  forecastHorizon,
  candidate,
  forecast,
  isWinner,
  language: langProp,
  onInspectSignals,
  onInspectEvidence,
}: ScanCandidateCardProps) {
  const { language: ctxLang, t } = useLanguage();
  const language = langProp ?? ctxLang;
  const riskAgent = forecast?.agent_debate.find((m) => m.authorized_role === "RISK");

  return (
    <article
      className={isWinner ? "hero-card-argos stack-md" : "hero-card-argos stack-md"}
      style={
        isWinner
          ? undefined
          : {
              background: "var(--bg-panel)",
            }
      }
    >
      <div className="split-row">
        <div>
          <span className={isWinner ? "argos-pill argos-pill-lime" : "argos-pill"}>
            <TrendingUp size={12} aria-hidden="true" />
            {title}
          </span>
          <h3 className="section-title" style={{ marginTop: 8, color: "var(--hero-text)" }}>
            {sanitizeDisplayText(candidate.company_name)} ({candidate.ticker})
          </h3>
          <div className="small" style={{ color: "var(--hero-muted)" }}>
            {sanitizeDisplayText(t.options.sectors[candidate.sector] ?? candidate.sector)} ·{" "}
            {t.options.horizons[forecastHorizon] ?? forecastHorizon} {t.scanner.horizonSuffix}
          </div>
        </div>
        <div className="row-wrap">
          <VoiceBriefingButton
            text={buildScannerVoiceBrief(candidate, forecast, forecastHorizon, language)}
            language={language}
          />
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={() => onInspectSignals(candidate.instrument_id)}
          >
            {t.scanner.viewSignalBtn} <ArrowRight size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onInspectEvidence(candidate.instrument_id)}
          >
            {t.scanner.evidenceBtn}
          </button>
        </div>
      </div>

      <div className="hero-strip">
        <div className="kpi-card">
          <div className="kpi-label">{t.scanner.estNetReturn}</div>
          <div
            className={`kpi-value mono ${(candidate.expected_net_return ?? 0) >= 0 ? "text-positive" : "text-negative"}`}
          >
            {formatSignedPct(candidate.expected_net_return)}
          </div>
          <div className="kpi-sub">{t.scanner.afterCosts}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">{t.scanner.potentialDownside}</div>
          <div className="kpi-value mono text-negative">
            {formatSignedPct(candidate.downside_estimate)}
          </div>
          <div className="kpi-sub">{t.scanner.tailRisk}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">{t.scanner.winProbability}</div>
          <div className="kpi-value mono">
            {forecast ? formatPct(forecast.probability_positive, 0) : t.common.noData}
          </div>
          <div className="kpi-sub">
            σ {forecast ? formatPct(forecast.forecast_uncertainty, 2) : t.common.noData}
            {forecast ? ` vs ${forecast.benchmark}` : ""}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-label">{t.scanner.verifiedEvidence}</div>
          <div className="kpi-value mono">
            {forecast ? `${forecast.evidence_ids.length} ${t.scanner.verifiedSourcesUnit}` : t.common.noData}
          </div>
          <div className="kpi-sub">
            {t.scanner.scorePrefix}{" "}
            {candidate.risk_adjusted_score !== null
              ? candidate.risk_adjusted_score.toFixed(2)
              : t.common.noData}
          </div>
        </div>
      </div>

      {riskAgent && riskAgent.risk_flags.length > 0 ? (
        <div className="banner banner-warning small">
          <ShieldAlert
            size={15}
            className="text-warning"
            aria-hidden="true"
            style={{ flexShrink: 0, marginTop: 2 }}
          />
          <div className="row-wrap">
            <strong>{t.scanner.keyRisks}</strong>
            {riskAgent.risk_flags.map((flag) => (
              <span key={flag} className="badge badge-warning">
                {sanitizeDisplayText(flag)}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {forecast ? (
        <details className="accordion">
          <summary>
            <span>{t.scanner.whyRanked}</span>
            <span className="small muted">{t.scanner.readSummary}</span>
          </summary>
          <div className="accordion-body stack-sm small muted">
            <div>{sanitizeDisplayText(forecast.simple_explanation)}</div>
            <div>{sanitizeDisplayText(forecast.calibration_notice)}</div>
          </div>
        </details>
      ) : null}
    </article>
  );
}
