"""Canonical API request and response schemas for SignalDesk AI."""

from datetime import datetime
from typing import Annotated, Any

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from app.core.time_utils import ensure_utc, ensure_utc_required
from app.schemas.enums import (
    AgentRole,
    CorporateActionType,
    FactualStatus,
    FakeDisputeStatus,
    JobStatus,
    MarketSessionStatus,
    OrderStatus,
    OrderType,
    ProductType,
    ReturnDefinition,
    RunScope,
    ScanOutcomeStatus,
    ScenarioStatus,
    SecurityStatus,
    SignalState,
    TradeExecutionStatus,
    TradeSide,
    UserDecisionAction,
)

UtcDatetime = Annotated[datetime, AfterValidator(ensure_utc_required)]
UtcDatetimeOpt = Annotated[datetime | None, AfterValidator(ensure_utc)]


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: dict[str, Any] | None = None


class ErrorResponse(BaseModel):
    error: ErrorDetail
    request_id: str | None = None
    timestamp_utc: UtcDatetime


# ---------------------------------------------------------------------------
# Auth & User
# ---------------------------------------------------------------------------
class UserRegisterRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=254)
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=1, max_length=120)

    @field_validator("password")
    @classmethod
    def validate_password_non_blank(cls, value: str) -> str:
        if len(value.strip()) < 8:
            raise ValueError("Password must contain at least 8 non-whitespace characters")
        return value

    @field_validator("full_name")
    @classmethod
    def validate_full_name_non_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Full name cannot be blank")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email_shape(cls, value: str) -> str:
        cleaned = value.strip().lower()
        if "@" not in cleaned or "." not in cleaned.split("@", 1)[1]:
            raise ValueError("Invalid email address format")
        return cleaned


class UserLoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=254)
    password: str = Field(..., min_length=8, max_length=128)


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    user_id: str
    email: str
    full_name: str
    is_active: bool
    created_at: UtcDatetime


class AuthTokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"  # noqa: S105
    expires_in_seconds: int
    user: UserPublic


# ---------------------------------------------------------------------------
# Health & Reliability
# ---------------------------------------------------------------------------
class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    database_ok: bool
    model_version: str
    formula_version: str
    signals_suspended: bool
    timestamp_utc: UtcDatetime


class ModelReliabilityResponse(BaseModel):
    model_version: str
    formula_version: str
    evaluated_forecasts: int
    directional_accuracy: float | None
    mean_absolute_error: float | None
    interval_coverage_rate: float | None
    benchmark_excess_return: float | None
    drift_score: float
    is_calibrated: bool
    is_warming_up: bool = True
    warming_min_samples: int = 5
    drift_window: int = 10
    signals_suspended: bool
    suspension_reason: str | None
    evaluated_at: UtcDatetime


class OutcomeEvaluationRequest(BaseModel):
    forecast_id: str
    realized_price: float = Field(..., gt=0)
    benchmark_return: float
    realized_at: UtcDatetime


# ---------------------------------------------------------------------------
# Market Data & Instruments
# ---------------------------------------------------------------------------
class InstrumentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    instrument_id: str
    company_id: str
    exchange: str
    ticker: str
    isin: str
    company_name: str
    sector: str
    status: str
    previous_tickers: list[str] = Field(default_factory=list)
    delisted_at: UtcDatetimeOpt = None


class MarketDataRecordOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    snapshot_id: str
    instrument_id: str
    company_id: str
    exchange: str
    ticker: str
    isin: str
    provider: str
    source_url: str
    event_time: UtcDatetime
    published_at: UtcDatetime
    updated_at: UtcDatetime
    fetched_at: UtcDatetime
    timestamp_utc: UtcDatetime
    currency: str
    raw_price: float = Field(..., gt=0)
    adjusted_price: float = Field(..., gt=0)
    adjustment_basis: str
    volume: int = Field(..., ge=0)
    corporate_action_id: str | None = None
    source_version: str
    is_cached_fallback: bool
    market_session_status: MarketSessionStatus
    is_halted: bool
    circuit_limit_hit: bool
    data_freshness_seconds: float
    avg_daily_volume_20d: int
    volatility_annualized: float


class MarketHistoryPointOut(BaseModel):
    date: str
    stock_close: float = Field(..., gt=0)
    benchmark_close: float = Field(..., gt=0)
    stock_rebased: float = Field(..., gt=0)
    benchmark_rebased: float = Field(..., gt=0)


class MarketHistoryOut(BaseModel):
    instrument_id: str
    ticker: str
    benchmark: str = "NIFTY 50"
    window: str = "6M"
    points: list[MarketHistoryPointOut] = Field(default_factory=list)


# ---------------------------------------------------------------------------
# Claims, Evidence, Verification & Double Confirmation
# ---------------------------------------------------------------------------
class ClaimSubmitRequest(BaseModel):
    instrument_id: str
    source_url: str | None = Field(default=None, max_length=2048)
    publisher_name: str | None = Field(default=None, max_length=200)
    title: str | None = Field(default=None, max_length=300)
    content: str = Field(..., min_length=5, max_length=50000)
    published_at: UtcDatetimeOpt = None
    acknowledge_no_confidential_info: bool = Field(
        default=False,
        description=(
            "User confirms submission does not contain confidential or unauthorized insider info."
        ),
    )

    @field_validator("content")
    @classmethod
    def validate_content_non_blank(cls, value: str) -> str:
        if len(value.strip()) < 5:
            raise ValueError("Content must contain at least 5 non-whitespace characters")
        return value


class ClaimEvidenceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    evidence_id: str
    source_id: str
    source_version_id: str
    source_url: str
    publisher_identity: str
    is_independent_source: bool
    syndicated_from_source_id: str | None = None
    stance: str
    exact_passage: str
    published_at: UtcDatetime
    fetched_at: UtcDatetime


class ClaimOut(BaseModel):
    claim_id: str
    instrument_id: str
    user_id: str | None
    claim_text: str
    factual_status: FactualStatus
    fake_dispute_status: FakeDisputeStatus
    security_status: SecurityStatus
    evidence_confidence: float = Field(..., ge=0.0, le=1.0)
    user_confidence: float | None = Field(default=None, ge=0.0, le=1.0)
    version: int
    independent_source_count: int
    total_source_count: int
    contradiction_reason: str | None = None
    security_notes: str | None = None
    event_time: UtcDatetimeOpt = None
    published_at: UtcDatetimeOpt = None
    updated_at: UtcDatetime
    fetched_at: UtcDatetime
    evidences: list[ClaimEvidenceOut] = Field(default_factory=list)


class ClaimSubmissionResponse(BaseModel):
    confidentiality_warning: str
    claims: list[ClaimOut]
    quarantined_count: int


class ClaimVerifyRequest(BaseModel):
    source_url: str | None = Field(default=None, max_length=2048)
    publisher_name: str | None = Field(default=None, max_length=200)
    evidence_passage: str = Field(..., min_length=5, max_length=10000)
    stance: str = Field(..., pattern="^(SUPPORTS|CONTRADICTS|OFFICIAL_DENIAL|DISPUTED)$")
    conclusive_falsity_proven: bool = False

    @field_validator("evidence_passage")
    @classmethod
    def validate_passage_non_blank(cls, value: str) -> str:
        if len(value.strip()) < 5:
            raise ValueError("Evidence passage must contain at least 5 non-whitespace characters")
        return value.strip()


class UserDecisionRequest(BaseModel):
    action: UserDecisionAction
    user_confidence: float = Field(..., ge=0.0, le=1.0)
    rationale: str | None = Field(default=None, max_length=1000)


class UserDecisionResponse(BaseModel):
    decision_id: str
    claim_id: str
    action: UserDecisionAction
    factual_status: FactualStatus
    evidence_confidence: float
    user_confidence: float
    baseline_excluded: bool = True
    confidentiality_warning: str
    decided_at: UtcDatetime


class ConfirmPrepareResponse(BaseModel):
    claim_id: str
    original_claim_text: str
    factual_status: FactualStatus
    fake_dispute_status: FakeDisputeStatus
    contradiction_or_falsity_reason: str
    evidence_version: int
    original_evidence: list[ClaimEvidenceOut]
    challenge_token: str
    challenge_expires_at: UtcDatetime
    available_actions: list[str]
    disclaimer: str


class ConfirmCompleteRequest(BaseModel):
    challenge_token: str = Field(..., min_length=16, max_length=256)
    evidence_version: int = Field(..., ge=1)
    proceed_hypothetically: bool
    explicit_acknowledgement: bool
    user_confidence: float = Field(default=0.5, ge=0.0, le=1.0)


class ConfirmCompleteResponse(BaseModel):
    decision_id: str
    claim_id: str
    proceed_hypothetically: bool
    recorded_at: UtcDatetime
    evidence_version: int
    baseline_unaffected: bool = True
    message: str


class EvidenceOverviewResponse(BaseModel):
    instrument_id: str
    claims: list[ClaimOut]
    independent_sources_count: int
    syndicated_copies_count: int
    retrieved_at: UtcDatetime


# ---------------------------------------------------------------------------
# Multi-Agent Debate & Forecast
# ---------------------------------------------------------------------------
class AgentArgumentOut(BaseModel):
    message_id: str
    agent_identity: str
    authorized_role: AgentRole
    timestamp_utc: UtcDatetime
    schema_version: str
    evidence_ids: list[str]
    summary: str
    key_points: list[str]
    risk_flags: list[str] = Field(default_factory=list)


class ForecastPoint(BaseModel):
    day_offset: int
    date_label: str
    lower_price: float
    central_price: float
    upper_price: float
    downside_price: float


class ForecastOut(BaseModel):
    forecast_id: str
    run_scope: RunScope
    baseline_forecast_id: str | None = None
    scenario_id: str | None = None
    instrument_id: str
    ticker: str
    starting_price: float = Field(..., gt=0)
    price_timestamp: UtcDatetime
    return_definition: ReturnDefinition
    forecast_horizon: str
    benchmark: str
    expected_return: float
    gross_expected_return: float = 0.0
    net_expected_return: float = 0.0
    lower_estimate: float
    central_estimate: float
    upper_estimate: float
    downside_estimate: float
    confidence_level: float = 0.80
    confidence_z_score: float = 1.2816
    forecast_uncertainty: float
    probability_positive: float = Field(..., ge=0.0, le=1.0)
    is_low_confidence: bool = False
    confidence_warnings: list[str] = Field(default_factory=list)
    transaction_cost_assumptions: dict[str, Any]
    evidence_ids: list[str]
    market_snapshot_id: str
    model_version: str
    formula_version: str
    generated_at: UtcDatetime
    calibration_notice: str
    simple_explanation: str
    projected_series: list[ForecastPoint]
    agent_debate: list[AgentArgumentOut]


class ForecastRerunRequest(BaseModel):
    forecast_horizon: str = Field(default="30D", pattern="^(7D|30D|90D)$")
    scenario_id: str | None = None
    return_definition: ReturnDefinition = ReturnDefinition.TOTAL_RETURN


# ---------------------------------------------------------------------------
# Stock Scanner
# ---------------------------------------------------------------------------
class ScanStartRequest(BaseModel):
    forecast_horizon: str = Field(default="30D", pattern="^(7D|30D|90D)$")
    universe_filter: str = Field(default="ALL", max_length=64)


class ScanCandidateOut(BaseModel):
    instrument_id: str
    ticker: str
    company_name: str
    sector: str
    forecast_id: str | None = None
    expected_net_return: float | None = None
    downside_estimate: float | None = None
    risk_adjusted_score: float | None = None
    excluded: bool = False
    exclusion_reason: str | None = None


class ScanCoverageOut(BaseModel):
    scan_id: str
    total_eligible: int
    scanned_count: int
    analyzed_count: int
    excluded_count: int
    exclusion_reasons: dict[str, int]
    data_timestamps: dict[str, datetime]
    forecast_horizon: str
    ranking_criteria: str
    risk_summary: str


class ScanResultOut(BaseModel):
    scan_id: str
    job_id: str
    status: JobStatus
    outcome_status: ScanOutcomeStatus | None = None
    forecast_horizon: str
    winner: ScanCandidateOut | None = None
    risk_adjusted_alternative: ScanCandidateOut | None = None
    candidates: list[ScanCandidateOut]
    coverage: ScanCoverageOut
    started_at: UtcDatetime
    completed_at: UtcDatetimeOpt = None


# ---------------------------------------------------------------------------
# BUY / SELL Signal Engine
# ---------------------------------------------------------------------------
class SignalOut(BaseModel):
    signal_id: str
    instrument_id: str
    ticker: str
    forecast_id: str
    run_scope: RunScope
    forecast_horizon: str = "30D"
    return_definition: ReturnDefinition = ReturnDefinition.TOTAL_RETURN
    scenario_id: str | None = None
    state: SignalState
    allowed_transitions: list[SignalState] = Field(default_factory=list)
    entry_conditions: str
    eligible_entry_min: float
    eligible_entry_max: float
    profit_target: float
    profit_target_move_pct: float = 0.0
    risk_threshold: float
    stop_loss_method: str = "VOLATILITY_STOP"
    risk_reward_ratio: float | None = None
    thesis_invalidation: str
    forecast_expiry: UtcDatetime
    estimated_quantity: int
    estimated_gross_return: float
    estimated_net_return: float
    blocker_reasons: list[str] = Field(default_factory=list)
    is_low_confidence: bool = False
    verified_claim_count: int = 0
    checked_forecast_count: int = 0
    recheck_reason: str | None = None
    updated_at: UtcDatetime


class SignalTransitionRequest(BaseModel):
    target_state: SignalState
    reason: str = Field(..., min_length=3, max_length=500)

    @field_validator("reason")
    @classmethod
    def validate_reason_non_blank(cls, value: str) -> str:
        if len(value.strip()) < 3:
            raise ValueError("Reason must contain at least 3 non-whitespace characters")
        return value.strip()


# ---------------------------------------------------------------------------
# Scenarios & Market Shock Events
# ---------------------------------------------------------------------------
class ScenarioCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    baseline_forecast_id: str
    included_claim_ids: list[str] = Field(default_factory=list)
    notes: str | None = Field(default=None, max_length=1000)

    @field_validator("name")
    @classmethod
    def validate_name_non_blank(cls, value: str) -> str:
        if len(value.strip()) < 2:
            raise ValueError("Scenario name must contain at least 2 non-whitespace characters")
        return value.strip()


class MarketShockRequest(BaseModel):
    shock_name: str = Field(..., min_length=2, max_length=120)
    price_shock_pct: float = Field(..., ge=-0.60, le=0.60)
    volatility_multiplier: float = Field(default=1.25, ge=0.5, le=4.0)
    sentiment_delta: float = Field(default=-0.05, ge=-0.5, le=0.5)
    description: str = Field(..., min_length=5, max_length=1000)

    @field_validator("shock_name")
    @classmethod
    def validate_shock_name_non_blank(cls, value: str) -> str:
        if len(value.strip()) < 2:
            raise ValueError("Shock name must contain at least 2 non-whitespace characters")
        return value.strip()

    @field_validator("description")
    @classmethod
    def validate_description_non_blank(cls, value: str) -> str:
        if len(value.strip()) < 5:
            raise ValueError("Shock description must contain at least 5 non-whitespace characters")
        return value.strip()


class ScenarioWithdrawRequest(BaseModel):
    claim_id: str | None = None
    reason: str = Field(..., min_length=3, max_length=500)

    @field_validator("reason")
    @classmethod
    def validate_withdraw_reason(cls, value: str) -> str:
        if len(value.strip()) < 3:
            raise ValueError("Withdrawal reason must contain at least 3 non-whitespace characters")
        return value.strip()


class ScenarioOut(BaseModel):
    scenario_id: str
    user_id: str
    name: str
    status: ScenarioStatus
    baseline_forecast_id: str
    baseline_snapshot_id: str
    included_claim_ids: list[str]
    latest_scenario_forecast_id: str | None = None
    shocks_applied: list[dict[str, Any]] = Field(default_factory=list)
    created_at: UtcDatetime
    updated_at: UtcDatetime


# ---------------------------------------------------------------------------
# Paper Trading & Risk Engine
# ---------------------------------------------------------------------------
class PaperPositionOut(BaseModel):
    instrument_id: str
    ticker: str
    sector: str
    quantity: int
    average_price: float
    cost_basis_with_fees: float = 0.0
    current_price: float = 0.0
    market_value: float
    unrealized_pnl: float
    unrealized_pnl_excl_fees: float = 0.0
    unrealized_pnl_incl_fees: float = 0.0
    return_pct_excl_fees: float = 0.0
    return_pct_incl_fees: float = 0.0
    stop_loss_price: float | None = None
    take_profit_price: float | None = None
    distance_to_stop_pct: float | None = None
    distance_to_target_pct: float | None = None
    trigger_status: str = "NONE"
    product_type: ProductType = ProductType.DELIVERY
    signal_id: str | None = None
    forecast_id: str | None = None
    opened_at: UtcDatetimeOpt = None


class PaperPortfolioOut(BaseModel):
    portfolio_id: str
    user_id: str
    name: str = "Default Portfolio"
    run_scope: RunScope
    scenario_id: str | None = None
    product_type: ProductType = ProductType.DELIVERY
    initial_capital: float
    available_cash: float
    total_equity: float
    drawdown_pct: float
    realized_pnl_excl_fees: float = 0.0
    realized_pnl_incl_fees: float = 0.0
    unrealized_pnl_excl_fees: float = 0.0
    unrealized_pnl_incl_fees: float = 0.0
    total_fees_paid: float = 0.0
    max_position_pct: float = 0.20
    max_sector_exposure_pct: float = 0.35
    max_positions: int = 10
    daily_loss_limit_pct: float = 0.05
    risk_per_trade_pct: float = 0.015
    positions: list[PaperPositionOut]
    all_positions_note: str = "Showing all open positions in this portfolio regardless of selected stock."
    paper_trading_disclaimer: str = (
        "Educational paper trading only. No real money or live exchange execution."
    )


class PaperTradeRequest(BaseModel):
    portfolio_id: str
    instrument_id: str
    side: TradeSide
    quantity: int = Field(..., gt=0, le=1000000)
    order_type: OrderType = OrderType.MARKET
    product_type: ProductType = ProductType.DELIVERY
    limit_price: float | None = Field(default=None, gt=0)
    trigger_price: float | None = Field(default=None, gt=0)
    stop_loss_price: float | None = Field(default=None, gt=0)
    take_profit_price: float | None = Field(default=None, gt=0)
    signal_id: str | None = None
    override_confirmed: bool = False
    notes: str | None = Field(default=None, max_length=500)
    idempotency_key: str | None = Field(default=None, max_length=128)


class PaperTradeOut(BaseModel):
    trade_id: str
    portfolio_id: str
    instrument_id: str
    ticker: str
    side: TradeSide
    product_type: ProductType = ProductType.DELIVERY
    requested_quantity: int
    executed_quantity: int
    execution_status: TradeExecutionStatus
    reference_price: float
    execution_price: float
    estimated_fees_and_taxes: float
    slippage_cost: float
    spread_cost: float
    realized_pnl_gross: float | None = None
    realized_pnl_net: float | None = None
    rejection_reason: str | None = None
    notes: str | None = None
    signal_snapshot: dict[str, Any] | None = None
    trigger_reason: str | None = None
    override_confirmed: bool = False
    execution_assumptions: dict[str, Any]
    executed_at: UtcDatetime


class PaperOrderOut(BaseModel):
    order_id: str
    portfolio_id: str
    instrument_id: str
    ticker: str
    side: TradeSide
    order_type: OrderType
    product_type: ProductType
    quantity: int
    limit_price: float | None = None
    trigger_price: float | None = None
    stop_loss_price: float | None = None
    take_profit_price: float | None = None
    status: OrderStatus
    queued_reason: str | None = None
    signal_id: str | None = None
    override_confirmed: bool = False
    notes: str | None = None
    executed_trade_id: str | None = None
    created_at: UtcDatetime
    updated_at: UtcDatetime


class PaperOrderSubmitResponse(BaseModel):
    status: str
    trade: PaperTradeOut | None = None
    order: PaperOrderOut | None = None
    message: str


class ClosePositionRequest(BaseModel):
    quantity: int | None = Field(default=None, gt=0, le=1000000)
    notes: str | None = Field(default=None, max_length=500)
    idempotency_key: str | None = Field(default=None, max_length=128)


class PortfolioCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    initial_capital: float = Field(..., ge=1000.0, le=1_000_000_000.0)
    product_type: ProductType = ProductType.DELIVERY
    max_position_pct: float | None = Field(default=None, gt=0.0, le=1.0)
    max_sector_exposure_pct: float | None = Field(default=None, gt=0.0, le=1.0)
    max_positions: int | None = Field(default=None, ge=1, le=200)
    daily_loss_limit_pct: float | None = Field(default=None, gt=0.0, le=1.0)
    risk_per_trade_pct: float | None = Field(default=None, gt=0.0, le=0.25)


class PortfolioResetRequest(BaseModel):
    starting_capital: float | None = Field(default=None, ge=1000.0, le=1_000_000_000.0)


class CorporateActionRequest(BaseModel):
    instrument_id: str
    action_type: CorporateActionType
    ratio_or_amount: float = Field(..., gt=0.0)
    ex_date: UtcDatetimeOpt = None
    notes: str | None = Field(default=None, max_length=500)


class CorporateActionOut(BaseModel):
    action_id: str
    instrument_id: str
    ticker: str
    action_type: CorporateActionType
    ratio_or_amount: float
    ex_date: UtcDatetime
    notes: str | None = None
    applied_at: UtcDatetime


class EquityCurvePoint(BaseModel):
    timestamp: UtcDatetime
    label: str
    equity_incl_fees: float
    equity_excl_fees: float
    benchmark_equity: float


class PortfolioAnalyticsOut(BaseModel):
    portfolio_id: str
    initial_capital: float
    realized_pnl_excl_fees: float
    realized_pnl_incl_fees: float
    unrealized_pnl_excl_fees: float
    unrealized_pnl_incl_fees: float
    total_fees_paid: float
    closed_trades_count: int
    win_rate: float | None = None
    avg_win_excl_fees: float | None = None
    avg_win_incl_fees: float | None = None
    avg_loss_excl_fees: float | None = None
    avg_loss_incl_fees: float | None = None
    max_drawdown_excl_fees: float
    max_drawdown_incl_fees: float
    equity_curve: list[EquityCurvePoint]


# ---------------------------------------------------------------------------
# Audit History
# ---------------------------------------------------------------------------
class AuditEntryOut(BaseModel):
    audit_id: str
    sequence_no: int
    actor_user_id: str | None
    action: str
    resource_type: str
    resource_id: str
    run_scope: str
    payload_summary: dict[str, Any]
    prev_hash: str
    entry_hash: str
    created_at: UtcDatetime


class AuditHistoryResponse(BaseModel):
    chain_valid: bool
    total_entries: int
    entries: list[AuditEntryOut]
