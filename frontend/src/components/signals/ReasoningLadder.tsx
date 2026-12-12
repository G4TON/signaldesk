import { GitBranch, Minus, TrendingDown, TrendingUp } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import type { ForecastOut, SignalOut } from "../../types/api";
import { formatPct, formatSignedPct } from "../../utils/format";

interface ReasoningLadderProps {
  forecast: ForecastOut;
  signal?: SignalOut | null;
}

interface LadderStep {
  id: string;
  label: string;
  detail: string;
  valuePct: number;
  displayValue: string;
  tone: "up" | "down" | "flat";
}

/**
 * Satya-inspired step-by-step deterministic reasoning ladder visualizing how
 * gross return, Indian transaction costs, net return, downside risk, and win odds connect.
 */
export function ReasoningLadder({ forecast, signal }: ReasoningLadderProps) {
  const { t } = useLanguage();
  const net = signal?.estimated_net_return ?? forecast.net_expected_return ?? forecast.expected_return;
  const totalCost =
    forecast.transaction_cost_assumptions?.total_round_trip_cost_pct ??
    Math.max(
      0,
      (signal?.estimated_gross_return ?? forecast.gross_expected_return ?? net) - net,
    );
  const gross =
    signal?.estimated_gross_return ??
    forecast.gross_expected_return ??
    (Math.abs((forecast.central_estimate ?? net) - net) < 1e-6 && totalCost > 0
      ? net + totalCost
      : forecast.central_estimate);
  const downside = forecast.downside_estimate;

  const steps: LadderStep[] = [
    {
      id: "gross",
      label: t.signals.ladderGross,
      detail: `${forecast.evidence_ids.length} ${t.signals.newsSourcesWord}`,
      valuePct: gross,
      displayValue: formatSignedPct(gross),
      tone: gross >= 0 ? "up" : "down",
    },
    {
      id: "costs",
      label: t.signals.ladderCosts,
      detail: "Brokerage, STT, GST & Slippage",
      valuePct: -Math.abs(totalCost),
      displayValue: `-${formatPct(Math.abs(totalCost), 2)}`,
      tone: "down",
    },
    {
      id: "net",
      label: t.signals.ladderNet,
      detail: forecast.forecast_horizon,
      valuePct: net,
      displayValue: formatSignedPct(net),
      tone: net > 0 ? "up" : net < 0 ? "down" : "flat",
    },
    {
      id: "downside",
      label: t.signals.ladderDownside,
      detail: `${Math.round((forecast.confidence_level ?? 0.8) * 100)}% tail risk`,
      valuePct: downside,
      displayValue: formatSignedPct(downside),
      tone: "down",
    },
  ];

  const maxAbs = Math.max(0.01, ...steps.map((s) => Math.abs(s.valuePct)));

  return (
    <section
      className="panel-elevated stack-sm"
      aria-label={t.signals.ladderTitle}
      data-testid="reasoning-ladder"
    >
      <div className="split-row">
        <div>
          <div className="row-wrap small" style={{ fontWeight: 700 }}>
            <GitBranch size={14} aria-hidden="true" />
            <span>
              {t.signals.ladderTitle} ({formatPct(forecast.probability_positive, 0)})
            </span>
          </div>
          <p className="small muted" style={{ margin: "2px 0 0" }}>
            {t.signals.ladderSub}
          </p>
        </div>
      </div>

      <ol className="reasoning-ladder">
        {steps.map((step) => {
          const widthPct = Math.min(100, Math.round((Math.abs(step.valuePct) / maxAbs) * 100));
          return (
            <li key={step.id} className="rung-row">
              <span className="rung-label">
                {step.tone === "up" ? (
                  <TrendingUp size={14} className="text-positive" aria-hidden="true" />
                ) : step.tone === "down" ? (
                  <TrendingDown size={14} className="text-negative" aria-hidden="true" />
                ) : (
                  <Minus size={14} className="text-muted" aria-hidden="true" />
                )}
                <span>
                  {step.label}{" "}
                  <span className="muted" style={{ fontSize: 11.5 }}>
                    · {step.detail}
                  </span>
                </span>
              </span>
              <span className="rung-bar" aria-hidden="true">
                <span className={`rung-fill ${step.tone}`} style={{ width: `${widthPct}%` }} />
              </span>
              <span
                className={`rung-num ${
                  step.tone === "up"
                    ? "text-positive"
                    : step.tone === "down"
                      ? "text-negative"
                      : "muted"
                }`}
              >
                {step.displayValue}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
