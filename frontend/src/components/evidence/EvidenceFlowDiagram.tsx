import { useMemo, useState } from "react";
import { Network } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import type { ClaimOut, ForecastOut } from "../../types/api";
import { sanitizeDisplayText } from "../../utils/security";

interface EvidenceFlowDiagramProps {
  claims: ClaimOut[];
  forecast: ForecastOut | null;
}

interface FlowNodeItem {
  id: string;
  label: string;
  count: number;
  tone: "ok" | "bad" | "warn" | "info";
  matchedClaims: ClaimOut[];
}

/**
 * Interactive 4-column Evidence Flow & Trust Gate map inspired by Satya:
 * traces Source -> Trust Gate -> 4 AI Agents -> Forecast Impact using live backend claims & debate.
 */
export function EvidenceFlowDiagram({ claims, forecast }: EvidenceFlowDiagramProps) {
  const { t } = useLanguage();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const columns = useMemo(() => {
    const cleanVerified = claims.filter(
      (c) =>
        c.factual_status === "VERIFIED" &&
        c.fake_dispute_status === "NONE" &&
        c.security_status === "CLEAN",
    );
    const blockedOrInjected = claims.filter(
      (c) =>
        c.security_status === "BLOCKED" ||
        c.security_status === "QUARANTINED" ||
        c.security_status === "INJECTION_DETECTED",
    );
    const disputedOrUnverified = claims.filter(
      (c) =>
        c.factual_status !== "VERIFIED" ||
        c.fake_dispute_status !== "NONE",
    );
    const userFeed = claims.filter((c) => c.user_id !== null);
    const systemNews = claims.filter((c) => c.user_id === null);

    const agentMap = new Map<string, ClaimOut[]>();
    for (const msg of forecast?.agent_debate ?? []) {
      const idSet = new Set(msg.evidence_ids);
      agentMap.set(
        msg.authorized_role,
        claims.filter((c) => idSet.has(c.claim_id)),
      );
    }

    const col1: FlowNodeItem[] = [
      {
        id: "src-verified",
        label: "Exchange & News",
        count: systemNews.length,
        tone: "info",
        matchedClaims: systemNews,
      },
      {
        id: "src-user",
        label: "Submitted Feed",
        count: userFeed.length,
        tone: "warn",
        matchedClaims: userFeed,
      },
    ];

    const col2: FlowNodeItem[] = [
      {
        id: "gate-accepted",
        label: "Accepted (Verified)",
        count: cleanVerified.length,
        tone: "ok",
        matchedClaims: cleanVerified,
      },
      {
        id: "gate-held",
        label: "Held (Unverified/Disputed)",
        count: disputedOrUnverified.length,
        tone: "warn",
        matchedClaims: disputedOrUnverified,
      },
      {
        id: "gate-blocked",
        label: "Blocked / Injection",
        count: blockedOrInjected.length,
        tone: "bad",
        matchedClaims: blockedOrInjected,
      },
    ];

    const col3: FlowNodeItem[] = [
      {
        id: "ag-bull",
        label: t.debate.roles.BULL,
        count: agentMap.get("BULL")?.length ?? 0,
        tone: "ok",
        matchedClaims: agentMap.get("BULL") ?? [],
      },
      {
        id: "ag-bear",
        label: t.debate.roles.BEAR,
        count: agentMap.get("BEAR")?.length ?? 0,
        tone: "bad",
        matchedClaims: agentMap.get("BEAR") ?? [],
      },
      {
        id: "ag-risk",
        label: t.debate.roles.RISK,
        count: agentMap.get("RISK")?.length ?? 0,
        tone: "warn",
        matchedClaims: agentMap.get("RISK") ?? [],
      },
      {
        id: "ag-judge",
        label: t.debate.roles.JUDGE,
        count: agentMap.get("JUDGE")?.length ?? 0,
        tone: "info",
        matchedClaims: agentMap.get("JUDGE") ?? [],
      },
    ];

    const netPositive = (forecast?.expected_return ?? 0) >= 0;
    const col4: FlowNodeItem[] = [
      {
        id: "imp-forecast",
        label: netPositive ? "Supports Upside" : "Caution / Downside",
        count: cleanVerified.length,
        tone: netPositive ? "ok" : "bad",
        matchedClaims: cleanVerified,
      },
      {
        id: "imp-excluded",
        label: "Excluded From Baseline",
        count: disputedOrUnverified.length + blockedOrInjected.length,
        tone: "bad",
        matchedClaims: Array.from(new Set([...disputedOrUnverified, ...blockedOrInjected])),
      },
    ];

    return [
      { title: t.signals.flowColSource, nodes: col1 },
      { title: t.signals.flowColGate, nodes: col2 },
      { title: t.signals.flowColAgents, nodes: col3 },
      { title: t.signals.flowColImpact, nodes: col4 },
    ];
  }, [claims, forecast, t]);

  const allNodes = columns.flatMap((c) => c.nodes);
  const selectedNode = allNodes.find((n) => n.id === selectedNodeId) ?? null;

  return (
    <section className="panel stack-md" aria-label={t.signals.flowTitle} data-testid="evidence-flow-diagram">
      <div className="split-row">
        <div>
          <h3 className="card-title row-wrap">
            <Network size={16} aria-hidden="true" />
            <span>{t.signals.flowTitle}</span>
          </h3>
          <p className="small muted" style={{ margin: "2px 0 0" }}>
            {t.signals.flowSubtitle}
          </p>
        </div>
        <span className="badge badge-neutral mono">{claims.length}</span>
      </div>

      <div className="evflow-wrap">
        <div className="evflow-cols">
          {columns.map((col) => (
            <div key={col.title} className="evflow-col">
              <div className="evflow-col-title">{col.title}</div>
              {col.nodes.map((node) => {
                const isActive = selectedNodeId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`evflow-node tone-${node.tone}${isActive ? " is-active" : ""}`}
                    onClick={() => setSelectedNodeId((cur) => (cur === node.id ? null : node.id))}
                  >
                    <span>{node.label}</span>
                    <span className="badge badge-neutral mono">{node.count}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {selectedNode ? (
        <div className="panel-elevated stack-sm small" aria-live="polite">
          <strong>
            {selectedNode.label} ({selectedNode.matchedClaims.length})
          </strong>
          {selectedNode.matchedClaims.length === 0 ? (
            <span className="muted">—</span>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {selectedNode.matchedClaims.slice(0, 4).map((cl) => (
                <li key={cl.claim_id}>
                  <span className="mono muted">[{cl.factual_status}/{cl.security_status}]</span>{" "}
                  {sanitizeDisplayText(cl.claim_text)}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}
