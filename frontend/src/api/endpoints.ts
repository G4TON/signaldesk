import type {
  AuditHistoryResponse,
  AuthTokenResponse,
  ClaimOut,
  ClaimSubmissionResponse,
  ClaimSubmitRequest,
  ClaimVerifyRequest,
  ClosePositionRequest,
  ConfirmCompleteRequest,
  ConfirmCompleteResponse,
  ConfirmPrepareResponse,
  CorporateActionOut,
  CorporateActionRequest,
  EvidenceOverviewResponse,
  FactualStatus,
  FakeDisputeStatus,
  ForecastOut,
  ForecastRerunRequest,
  HealthResponse,
  InstrumentOut,
  MarketDataRecordOut,
  MarketHistoryOut,
  MarketShockRequest,
  ModelReliabilityResponse,
  OrderStatus,
  OutcomeEvaluationRequest,
  PaperOrderOut,
  PaperOrderSubmitResponse,
  PaperPortfolioOut,
  PaperTradeOut,
  PaperTradeRequest,
  PortfolioAnalyticsOut,
  PortfolioCreateRequest,
  PortfolioResetRequest,
  ReturnDefinition,
  RunScope,
  ScanCoverageOut,
  ScanResultOut,
  ScanStartRequest,
  ScenarioCreateRequest,
  ScenarioOut,
  ScenarioWithdrawRequest,
  SecurityStatus,
  SignalOut,
  SignalTransitionRequest,
  UserDecisionRequest,
  UserDecisionResponse,
  UserLoginRequest,
  UserPublic,
  UserRegisterRequest,
} from "../types/api";
import { ApiError, apiRequest, getApiBaseUrl, getStoredToken } from "./client";

const API_V1 = "/api/v1";

export const api = {
  // Health & Reliability
  getHealth: (): Promise<HealthResponse> => apiRequest(`${API_V1}/health`),
  getReliability: (): Promise<ModelReliabilityResponse> =>
    apiRequest(`${API_V1}/reliability`),
  evaluateOutcome: (
    payload: OutcomeEvaluationRequest,
  ): Promise<ModelReliabilityResponse> =>
    apiRequest(`${API_V1}/reliability/evaluate`, {
      method: "POST",
      body: payload,
    }),

  // Auth
  register: (payload: UserRegisterRequest): Promise<AuthTokenResponse> =>
    apiRequest(`${API_V1}/auth/register`, { method: "POST", body: payload }),
  login: (payload: UserLoginRequest): Promise<AuthTokenResponse> =>
    apiRequest(`${API_V1}/auth/login`, { method: "POST", body: payload }),
  logout: (): Promise<void> =>
    apiRequest(`${API_V1}/auth/logout`, { method: "POST" }),
  me: (): Promise<UserPublic> => apiRequest(`${API_V1}/auth/me`),

  // Market Data & Instruments
  listInstruments: (): Promise<InstrumentOut[]> =>
    apiRequest(`${API_V1}/instruments`),
  getMarketData: (
    instrumentId: string,
    useFallbackOnly = false,
  ): Promise<MarketDataRecordOut> =>
    apiRequest(
      `${API_V1}/instruments/${encodeURIComponent(instrumentId)}/market-data?use_fallback_only=${String(useFallbackOnly)}`,
    ),
  getInstrumentHistory: (
    instrumentId: string,
    window: "1M" | "3M" | "6M" = "6M",
  ): Promise<MarketHistoryOut> =>
    apiRequest(
      `${API_V1}/instruments/${encodeURIComponent(instrumentId)}/history?window=${window}`,
    ),

  // Stock Scanner
  startScan: (
    payload: ScanStartRequest,
    idempotencyKey?: string,
  ): Promise<ScanResultOut> =>
    apiRequest(`${API_V1}/scans`, {
      method: "POST",
      body: payload,
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
      timeoutMs: 45_000,
    }),
  listScans: (): Promise<ScanResultOut[]> => apiRequest(`${API_V1}/scans`),
  getScan: (scanId: string): Promise<ScanResultOut> =>
    apiRequest(`${API_V1}/scans/${encodeURIComponent(scanId)}`),
  getScanCoverage: (scanId: string): Promise<ScanCoverageOut> =>
    apiRequest(`${API_V1}/scans/${encodeURIComponent(scanId)}/coverage`),

  // Signals & Forecasts
  listSignals: (params?: {
    run_scope?: RunScope;
    instrument_id?: string;
  }): Promise<SignalOut[]> => {
    const q = new URLSearchParams();
    if (params?.run_scope) q.set("run_scope", params.run_scope);
    if (params?.instrument_id) q.set("instrument_id", params.instrument_id);
    const qs = q.toString();
    return apiRequest(`${API_V1}/signals${qs ? `?${qs}` : ""}`);
  },
  getSignal: (signalId: string): Promise<SignalOut> =>
    apiRequest(`${API_V1}/signals/${encodeURIComponent(signalId)}`),
  transitionSignal: (
    signalId: string,
    payload: SignalTransitionRequest,
  ): Promise<SignalOut> =>
    apiRequest(`${API_V1}/signals/${encodeURIComponent(signalId)}/transition`, {
      method: "POST",
      body: payload,
    }),
  getForecast: (forecastId: string): Promise<ForecastOut> =>
    apiRequest(`${API_V1}/forecasts/${encodeURIComponent(forecastId)}`),
  rerunForecast: (
    instrumentId: string,
    payload: ForecastRerunRequest,
  ): Promise<ForecastOut> =>
    apiRequest(
      `${API_V1}/forecasts/${encodeURIComponent(instrumentId)}/rerun`,
      {
        method: "POST",
        body: payload,
        timeoutMs: 30_000,
      },
    ),

  // Claims, Verification & Double Confirmation
  submitClaims: (payload: ClaimSubmitRequest): Promise<ClaimSubmissionResponse> =>
    apiRequest(`${API_V1}/claims/submit`, { method: "POST", body: payload }),
  listClaims: (params?: {
    instrument_id?: string;
    factual_status?: FactualStatus;
    fake_dispute_status?: FakeDisputeStatus;
    security_status?: SecurityStatus;
  }): Promise<ClaimOut[]> => {
    const q = new URLSearchParams();
    if (params?.instrument_id) q.set("instrument_id", params.instrument_id);
    if (params?.factual_status) q.set("factual_status", params.factual_status);
    if (params?.fake_dispute_status) {
      q.set("fake_dispute_status", params.fake_dispute_status);
    }
    if (params?.security_status) q.set("security_status", params.security_status);
    const qs = q.toString();
    return apiRequest(`${API_V1}/claims${qs ? `?${qs}` : ""}`);
  },
  getClaim: (claimId: string): Promise<ClaimOut> =>
    apiRequest(`${API_V1}/claims/${encodeURIComponent(claimId)}`),
  verifyClaim: (claimId: string, payload: ClaimVerifyRequest): Promise<ClaimOut> =>
    apiRequest(`${API_V1}/claims/${encodeURIComponent(claimId)}/verify`, {
      method: "POST",
      body: payload,
    }),
  recheckClaim: (claimId: string): Promise<ClaimOut> =>
    apiRequest(`${API_V1}/claims/${encodeURIComponent(claimId)}/recheck`, {
      method: "POST",
    }),
  decideOnClaim: (
    claimId: string,
    payload: UserDecisionRequest,
  ): Promise<UserDecisionResponse> =>
    apiRequest(`${API_V1}/claims/${encodeURIComponent(claimId)}/decision`, {
      method: "POST",
      body: payload,
    }),
  confirmPrepare: (claimId: string): Promise<ConfirmPrepareResponse> =>
    apiRequest(`${API_V1}/claims/${encodeURIComponent(claimId)}/confirm-prepare`, {
      method: "POST",
    }),
  confirmComplete: (
    claimId: string,
    payload: ConfirmCompleteRequest,
  ): Promise<ConfirmCompleteResponse> =>
    apiRequest(`${API_V1}/claims/${encodeURIComponent(claimId)}/confirm-complete`, {
      method: "POST",
      body: payload,
    }),
  getEvidenceOverview: (instrumentId: string): Promise<EvidenceOverviewResponse> =>
    apiRequest(`${API_V1}/evidence/${encodeURIComponent(instrumentId)}`),

  // Scenarios
  createScenario: (payload: ScenarioCreateRequest): Promise<ScenarioOut> =>
    apiRequest(`${API_V1}/scenarios`, { method: "POST", body: payload }),
  listScansOrScenarios: (): Promise<ScenarioOut[]> =>
    apiRequest(`${API_V1}/scenarios`),
  listScenarios: (): Promise<ScenarioOut[]> => apiRequest(`${API_V1}/scenarios`),
  getScenario: (scenarioId: string): Promise<ScenarioOut> =>
    apiRequest(`${API_V1}/scenarios/${encodeURIComponent(scenarioId)}`),
  applyMarketShock: (
    scenarioId: string,
    payload: MarketShockRequest,
  ): Promise<ForecastOut> =>
    apiRequest(`${API_V1}/scenarios/${encodeURIComponent(scenarioId)}/shocks`, {
      method: "POST",
      body: payload,
    }),
  withdrawScenarioAssumption: (
    scenarioId: string,
    payload: ScenarioWithdrawRequest,
  ): Promise<ScenarioOut> =>
    apiRequest(
      `${API_V1}/scenarios/${encodeURIComponent(scenarioId)}/withdraw-assumption`,
      { method: "POST", body: payload },
    ),

  // Paper Trading
  listPortfolios: (): Promise<PaperPortfolioOut[]> =>
    apiRequest(`${API_V1}/portfolios`),
  createPortfolio: (payload: PortfolioCreateRequest): Promise<PaperPortfolioOut> =>
    apiRequest(`${API_V1}/portfolios`, { method: "POST", body: payload }),
  resetPortfolio: (
    portfolioId: string,
    payload?: PortfolioResetRequest,
  ): Promise<PaperPortfolioOut> =>
    apiRequest(`${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/reset`, {
      method: "POST",
      body: payload ?? {},
    }),
  submitPaperTrade: (
    payload: PaperTradeRequest,
    idempotencyKey?: string,
  ): Promise<PaperTradeOut> =>
    apiRequest(`${API_V1}/portfolios/trades`, {
      method: "POST",
      body: payload,
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    }),
  submitPaperOrder: (
    payload: PaperTradeRequest,
    idempotencyKey?: string,
  ): Promise<PaperOrderSubmitResponse> =>
    apiRequest(`${API_V1}/portfolios/orders`, {
      method: "POST",
      body: payload,
      headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
    }),
  listOrders: (portfolioId: string, status?: OrderStatus): Promise<PaperOrderOut[]> => {
    const q = status ? `?status=${encodeURIComponent(status)}` : "";
    return apiRequest(`${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/orders${q}`);
  },
  cancelOrder: (portfolioId: string, orderId: string): Promise<PaperOrderOut> =>
    apiRequest(
      `${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/orders/${encodeURIComponent(orderId)}/cancel`,
      { method: "POST" },
    ),
  closePosition: (
    portfolioId: string,
    instrumentId: string,
    payload?: ClosePositionRequest,
    idempotencyKey?: string,
  ): Promise<PaperTradeOut> =>
    apiRequest(
      `${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/positions/${encodeURIComponent(instrumentId)}/close`,
      {
        method: "POST",
        body: payload ?? {},
        headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : undefined,
      },
    ),
  evaluateTriggers: (portfolioId: string): Promise<PaperTradeOut[]> =>
    apiRequest(`${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/evaluate-triggers`, {
      method: "POST",
    }),
  listPortfolioTrades: (portfolioId: string): Promise<PaperTradeOut[]> =>
    apiRequest(`${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/trades`),
  exportTradesCsv: async (portfolioId: string): Promise<string> => {
    const base = getApiBaseUrl();
    const token = getStoredToken();
    const res = await fetch(
      `${base}${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/trades/export`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      },
    );
    if (!res.ok) {
      throw new Error(`CSV export failed (${res.status})`);
    }
    return res.text();
  },
  getPortfolioAnalytics: (portfolioId: string): Promise<PortfolioAnalyticsOut> =>
    apiRequest(`${API_V1}/portfolios/${encodeURIComponent(portfolioId)}/analytics`),
  applyCorporateAction: (
    payload: CorporateActionRequest,
  ): Promise<CorporateActionOut> =>
    apiRequest(`${API_V1}/portfolios/corporate-actions`, {
      method: "POST",
      body: payload,
    }),
  listCorporateActions: (instrumentId?: string): Promise<CorporateActionOut[]> => {
    const q = instrumentId ? `?instrument_id=${encodeURIComponent(instrumentId)}` : "";
    return apiRequest(`${API_V1}/portfolios/corporate-actions/history${q}`);
  },

  // Audit
  getAuditHistory: (limit = 50): Promise<AuditHistoryResponse> =>
    apiRequest(`${API_V1}/audit?limit=${limit}`),
};

const _forecastFallbackCache = new Map<string, ForecastOut>();

/**
 * Cache a deterministically generated forecast in-session so multi-instance
 * serverless hops don't flash 404s when an adjacent container generated the ID.
 */
export function cacheForecastResult(fct: ForecastOut): void {
  if (fct?.forecast_id) {
    _forecastFallbackCache.set(fct.forecast_id, fct);
  }
}

/**
 * Fetch a forecast run by ID and automatically recover from stateless/cold
 * container 404 misses on baseline signals by regenerating deterministically.
 */
export async function resolveForecastWithFallback(
  forecastId: string,
  fallback?: {
    instrumentId: string;
    forecastHorizon?: "7D" | "30D" | "90D";
    returnDefinition?: ReturnDefinition;
    runScope?: RunScope;
  },
): Promise<ForecastOut> {
  try {
    const fetched = await api.getForecast(forecastId);
    cacheForecastResult(fetched);
    return fetched;
  } catch (err) {
    if (
      err instanceof ApiError &&
      err.status === 404 &&
      fallback &&
      fallback.runScope !== "SCENARIO"
    ) {
      const cached = _forecastFallbackCache.get(forecastId);
      if (cached) return cached;
      if (typeof api.rerunForecast === "function") {
        const horizon = fallback.forecastHorizon ?? "30D";
        const def = fallback.returnDefinition ?? "TOTAL_RETURN";
        const regenerated = await api.rerunForecast(fallback.instrumentId, {
          forecast_horizon: horizon,
          return_definition: def,
        });
        _forecastFallbackCache.set(forecastId, regenerated);
        cacheForecastResult(regenerated);
        return regenerated;
      }
    }
    throw err;
  }
}
