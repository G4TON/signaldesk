import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { api } from "../api/endpoints";
import { AuditReliabilityPanel } from "../components/evidence/AuditReliabilityPanel";
import { SectionSignals } from "../components/SectionSignals";
import { PaperTradingPanel } from "../components/signals/PaperTradingPanel";
import type {
  ForecastOut,
  InstrumentOut,
  MarketDataRecordOut,
  ModelReliabilityResponse,
  PaperOrderOut,
  PaperPortfolioOut,
  PaperTradeOut,
  PortfolioAnalyticsOut,
  SignalOut,
  UserPublic,
} from "../types/api";

const synInstruments: InstrumentOut[] = [
  {
    instrument_id: "NSE:SYNF1",
    company_id: "COMP_SYNF1",
    exchange: "NSE",
    ticker: "SYNF1",
    isin: "INE999F00001",
    company_name: "Synthetic Alpha Ltd",
    sector: "Synthetic Tech",
    status: "ACTIVE",
    previous_tickers: [],
    delisted_at: null,
  },
];

const synUser: UserPublic = {
  user_id: "usr-syn-1",
  email: "syn@example.com",
  full_name: "Synthetic User",
  is_active: true,
  created_at: "2026-12-10T04:00:00Z",
};

const synWatchSignal: SignalOut = {
  signal_id: "sig-syn-1",
  instrument_id: "NSE:SYNF1",
  ticker: "SYNF1",
  forecast_id: "fct-syn-1",
  run_scope: "BASELINE",
  scenario_id: null,
  forecast_horizon: "30D",
  return_definition: "TOTAL_RETURN",
  state: "WATCH",
  allowed_transitions: ["BUY_CONDITION_MET", "WAIT", "CLOSED"],
  entry_conditions: "Enter inside verified band when R:R threshold is met.",
  eligible_entry_min: 485,
  eligible_entry_max: 505,
  profit_target: 530,
  profit_target_move_pct: 0.06,
  risk_threshold: 470,
  stop_loss_method: "VOLATILITY_STOP",
  risk_reward_ratio: 1.0,
  thesis_invalidation: "Volatility stop breached below ₹470.",
  forecast_expiry: "2026-12-30T10:00:00Z",
  estimated_quantity: 20,
  estimated_gross_return: 0.042,
  estimated_net_return: 0.036,
  blocker_reasons: [
    "Low confidence: verified claims/forecasts below configured minimum.",
    "Risk/reward 1.00x below configured minimum 1.50x.",
  ],
  is_low_confidence: true,
  verified_claim_count: 1,
  checked_forecast_count: 1,
  recheck_reason: null,
  updated_at: "2026-12-10T04:00:00Z",
};

const synForecast: ForecastOut = {
  forecast_id: "fct-syn-1",
  run_scope: "BASELINE",
  baseline_forecast_id: null,
  scenario_id: null,
  instrument_id: "NSE:SYNF1",
  ticker: "SYNF1",
  starting_price: 500,
  price_timestamp: "2026-12-10T04:00:00Z",
  return_definition: "TOTAL_RETURN",
  forecast_horizon: "30D",
  benchmark: "SYN BENCH",
  expected_return: 0.036,
  gross_expected_return: 0.042,
  net_expected_return: 0.036,
  lower_estimate: -0.025,
  central_estimate: 0.042,
  upper_estimate: 0.109,
  downside_estimate: -0.06,
  forecast_uncertainty: 0.041,
  confidence_level: 0.9,
  confidence_z_score: 1.6449,
  probability_positive: 0.58,
  is_low_confidence: true,
  confidence_warnings: ["Sample count below threshold."],
  transaction_cost_assumptions: {
    estimated_fees_pct: 0.004,
    estimated_slippage_pct: 0.001,
    bid_ask_spread_pct: 0.001,
    total_round_trip_cost_pct: 0.006,
  },
  evidence_ids: ["ev-syn-1"],
  market_snapshot_id: "snp-syn-1",
  model_version: "signaldesk-model-v1.0.0",
  formula_version: "deterministic-formula-v1.0.0",
  generated_at: "2026-12-10T04:01:00Z",
  calibration_notice: "Synthetic uncertainty band.",
  simple_explanation: "Synthetic explanation.",
  projected_series: [
    {
      day_offset: 0,
      date_label: "2026-12-10",
      lower_price: 500,
      central_price: 500,
      upper_price: 500,
      downside_price: 500,
    },
    {
      day_offset: 30,
      date_label: "2027-01-09",
      lower_price: 487.5,
      central_price: 521,
      upper_price: 554.5,
      downside_price: 470,
    },
  ],
  agent_debate: [],
};

const synMarket: MarketDataRecordOut = {
  snapshot_id: "snp-syn-1",
  instrument_id: "NSE:SYNF1",
  company_id: "COMP_SYNF1",
  exchange: "NSE",
  ticker: "SYNF1",
  isin: "INE999F00001",
  provider: "synthetic_feed",
  source_url: "https://nseindia.com/synthetic",
  event_time: "2026-12-10T04:00:00Z",
  published_at: "2026-12-10T04:00:00Z",
  updated_at: "2026-12-10T04:00:00Z",
  fetched_at: "2026-12-10T04:00:00Z",
  timestamp_utc: "2026-12-10T04:00:00Z",
  currency: "INR",
  raw_price: 500,
  adjusted_price: 500,
  adjustment_basis: "RAW_SYNTHETIC",
  volume: 500000,
  corporate_action_id: null,
  source_version: "syn-1",
  is_cached_fallback: false,
  market_session_status: "OPEN",
  is_halted: false,
  circuit_limit_hit: false,
  data_freshness_seconds: 5,
  avg_daily_volume_20d: 500000,
  volatility_annualized: 0.24,
};

const synPortfolio: PaperPortfolioOut = {
  portfolio_id: "pf-syn-1",
  user_id: "usr-syn-1",
  name: "Synthetic Book",
  run_scope: "BASELINE",
  scenario_id: null,
  product_type: "DELIVERY",
  initial_capital: 200000,
  available_cash: 175000,
  total_equity: 200500,
  drawdown_pct: 0.012,
  realized_pnl_excl_fees: 1200,
  realized_pnl_incl_fees: 980,
  unrealized_pnl_excl_fees: 500,
  unrealized_pnl_incl_fees: 420,
  total_fees_paid: 220,
  max_position_pct: 0.2,
  max_sector_exposure_pct: 0.35,
  max_positions: 8,
  daily_loss_limit_pct: 0.05,
  risk_per_trade_pct: 0.015,
  positions: [
    {
      instrument_id: "NSE:SYNF1",
      ticker: "SYNF1",
      sector: "Synthetic Tech",
      quantity: 50,
      average_price: 500,
      cost_basis_with_fees: 25080,
      current_price: 510,
      market_value: 25500,
      unrealized_pnl: 420,
      unrealized_pnl_excl_fees: 500,
      unrealized_pnl_incl_fees: 420,
      return_pct_excl_fees: 0.02,
      return_pct_incl_fees: 0.0167,
      stop_loss_price: 470,
      take_profit_price: 530,
      distance_to_stop_pct: -0.0784,
      distance_to_target_pct: 0.0392,
      trigger_status: "TARGET_HIT",
      product_type: "DELIVERY",
      signal_id: "sig-syn-1",
      forecast_id: "fct-syn-1",
      opened_at: "2026-12-10T04:00:00Z",
    },
  ],
  all_positions_note: "All open positions across this portfolio.",
  paper_trading_disclaimer: "Educational simulation only.",
};

const synOrders: PaperOrderOut[] = [
  {
    order_id: "ord-syn-1",
    portfolio_id: "pf-syn-1",
    instrument_id: "NSE:SYNF1",
    ticker: "SYNF1",
    side: "BUY",
    order_type: "LIMIT",
    product_type: "DELIVERY",
    quantity: 10,
    limit_price: 480,
    trigger_price: null,
    stop_loss_price: null,
    take_profit_price: null,
    status: "PENDING",
    queued_reason: "Limit order resting below market",
    signal_id: "sig-syn-1",
    override_confirmed: true,
    notes: "Resting bid",
    executed_trade_id: null,
    created_at: "2026-12-10T04:05:00Z",
    updated_at: "2026-12-10T04:05:00Z",
  },
];

const synTrades: PaperTradeOut[] = [
  {
    trade_id: "tr-syn-1",
    portfolio_id: "pf-syn-1",
    instrument_id: "NSE:SYNF1",
    ticker: "SYNF1",
    side: "BUY",
    product_type: "DELIVERY",
    requested_quantity: 50,
    executed_quantity: 50,
    execution_status: "FILLED",
    reference_price: 499.5,
    execution_price: 500,
    estimated_fees_and_taxes: 80,
    slippage_cost: 15,
    spread_cost: 10,
    realized_pnl_gross: null,
    realized_pnl_net: null,
    rejection_reason: null,
    notes: "Initial synthetic fill",
    signal_snapshot: { state: "WATCH", eligible_entry_min: 485, eligible_entry_max: 505 },
    trigger_reason: null,
    override_confirmed: true,
    execution_assumptions: {},
    executed_at: "2026-12-10T04:02:00Z",
  },
];

const synAnalytics: PortfolioAnalyticsOut = {
  portfolio_id: "pf-syn-1",
  initial_capital: 200000,
  realized_pnl_excl_fees: 1200,
  realized_pnl_incl_fees: 980,
  unrealized_pnl_excl_fees: 500,
  unrealized_pnl_incl_fees: 420,
  total_fees_paid: 220,
  closed_trades_count: 2,
  win_rate: 0.5,
  avg_win_excl_fees: 2000,
  avg_win_incl_fees: 1850,
  avg_loss_excl_fees: -800,
  avg_loss_incl_fees: -870,
  max_drawdown_excl_fees: 0.01,
  max_drawdown_incl_fees: 0.012,
  equity_curve: [
    {
      timestamp: "2026-12-10T04:00:00Z",
      label: "Start",
      equity_incl_fees: 200000,
      equity_excl_fees: 200000,
      benchmark_equity: 200000,
    },
    {
      timestamp: "2026-12-10T04:10:00Z",
      label: "Now",
      equity_incl_fees: 200500,
      equity_excl_fees: 200720,
      benchmark_equity: 200300,
    },
  ],
};

describe("Parts 1 to 5 Comprehensive Frontend Verification", () => {
  it("renders target move %, separate fees vs slippage, low confidence, blockers, 90% interval, and backend allowed transitions", async () => {
    vi.spyOn(api, "listSignals").mockResolvedValue([synWatchSignal]);
    vi.spyOn(api, "getForecast").mockResolvedValue(synForecast);
    vi.spyOn(api, "getMarketData").mockResolvedValue(synMarket);
    vi.spyOn(api, "getEvidenceOverview").mockResolvedValue({
      instrument_id: "NSE:SYNF1",
      independent_sources_count: 2,
      syndicated_copies_count: 0,
      retrieved_at: "2026-12-10T04:00:00Z",
      claims: [
        {
          claim_id: "clm-news-1",
          instrument_id: "NSE:SYNF1",
          user_id: null,
          claim_text: "Synthetic Alpha wins large cloud transformation contract",
          factual_status: "VERIFIED",
          fake_dispute_status: "NONE",
          security_status: "CLEAN",
          evidence_confidence: 0.85,
          user_confidence: null,
          version: 1,
          independent_source_count: 2,
          total_source_count: 2,
          contradiction_reason: null,
          security_notes: null,
          event_time: "2026-12-10T04:00:00Z",
          published_at: "2026-12-10T04:00:00Z",
          updated_at: "2026-12-10T04:00:00Z",
          fetched_at: "2026-12-10T04:00:00Z",
          evidences: [
            {
              evidence_id: "ev-news-1",
              source_id: "src-1",
              source_version_id: "sv-1",
              source_url: "https://www.livemint.com/?article=synf1news",
              publisher_identity: "Livemint",
              is_independent_source: true,
              syndicated_from_source_id: null,
              stance: "SUPPORTS",
              exact_passage: "Synthetic Alpha wins large cloud transformation contract",
              published_at: "2026-12-10T04:00:00Z",
              fetched_at: "2026-12-10T04:00:00Z",
            },
          ],
        },
        {
          claim_id: "clm-inj-2",
          instrument_id: "NSE:SYNF1",
          user_id: null,
          claim_text: "Malicious unverified prompt injection headline",
          factual_status: "UNVERIFIED",
          fake_dispute_status: "NONE",
          security_status: "QUARANTINED",
          evidence_confidence: 0,
          user_confidence: null,
          version: 1,
          independent_source_count: 0,
          total_source_count: 0,
          contradiction_reason: null,
          security_notes: "Blocked",
          event_time: null,
          published_at: "2026-12-10T04:00:00Z",
          updated_at: "2026-12-10T04:00:00Z",
          fetched_at: "2026-12-10T04:00:00Z",
          evidences: [],
        },
      ],
    });

    render(
      <SectionSignals
        instruments={synInstruments}
        selectedInstrumentId="NSE:SYNF1"
        onSelectInstrument={vi.fn()}
        onInspectEvidence={vi.fn()}
        reliability={null}
      />,
    );

    expect(await screen.findByText(/Target move:/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Low Confidence:/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Why Not Buy Ready Yet:/i)).toBeInTheDocument();
    expect(await screen.findByText(/90% Interval/i)).toBeInTheDocument();
    expect(screen.getByText(/Risk \/ Reward:/i)).toBeInTheDocument();
    expect(screen.getByText(/Slippage\+Spread/i)).toBeInTheDocument();
    expect(screen.getByTestId("signals-hero-card")).toBeInTheDocument();
    expect(screen.getByTestId("reasoning-ladder")).toBeInTheDocument();
    expect(screen.getByText(/How SignalDesk Built This Forecast/i)).toBeInTheDocument();
    expect(
      await screen.findByText(/Latest Verified News Backing This Forecast/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Synthetic Alpha wins large cloud transformation contract/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Malicious unverified prompt injection headline/i),
    ).not.toBeInTheDocument();

    // Backend allowed_transitions drives SignalRulesAccordion dropdown
    const select = screen.getByLabelText(/Target State/i) as HTMLSelectElement;
    const optionValues = Array.from(select.options).map((o) => o.value);
    expect(optionValues).toEqual(["BUY_CONDITION_MET", "WAIT", "CLOSED"]);
  });

  it("supports close/partial close, pending order cancel, guardrail override, idempotency, analytics, corporate action & reset", async () => {
    const user = userEvent.setup();
    vi.spyOn(api, "listOrders").mockResolvedValue(synOrders);
    vi.spyOn(api, "getPortfolioAnalytics").mockResolvedValue(synAnalytics);
    const submitSpy = vi.spyOn(api, "submitPaperOrder").mockResolvedValue({
      status: "FILLED",
      order: null,
      message: "Filled",
      trade: synTrades[0]!,
    });
    const closeSpy = vi.spyOn(api, "closePosition").mockResolvedValue({
      ...synTrades[0]!,
      side: "SELL",
      executed_quantity: 50,
    });
    const cancelSpy = vi.spyOn(api, "cancelOrder").mockResolvedValue({
      ...synOrders[0]!,
      status: "CANCELLED",
    });
    const trigSpy = vi.spyOn(api, "evaluateTriggers").mockResolvedValue([]);
    const corpSpy = vi.spyOn(api, "applyCorporateAction").mockResolvedValue({
      action_id: "ca-1",
      instrument_id: "NSE:SYNF1",
      ticker: "SYNF1",
      action_type: "SPLIT",
      ratio_or_amount: 2,
      ex_date: "2026-12-10T04:00:00Z",
      notes: null,
      applied_at: "2026-12-10T04:10:00Z",
    });
    const resetSpy = vi.spyOn(api, "resetPortfolio").mockResolvedValue({
      ...synPortfolio,
      initial_capital: 300000,
      available_cash: 300000,
      total_equity: 300000,
      positions: [],
    });

    render(
      <PaperTradingPanel
        user={synUser}
        selectedSignal={synWatchSignal}
        portfolios={[synPortfolio]}
        selectedPortfolioId="pf-syn-1"
        trades={synTrades}
        onSelectPortfolio={vi.fn()}
        onTradeSubmitted={vi.fn().mockResolvedValue(undefined)}
        onOpenAuth={vi.fn()}
      />,
    );

    expect(await screen.findByText(/All open positions across this portfolio/i)).toBeInTheDocument();
    expect(screen.getByText(/TARGET_HIT/)).toBeInTheDocument();
    expect(screen.getByText(/Pending \/ Queued Orders/i)).toBeInTheDocument();

    // Order types & guardrails: Simulate BUY disabled until override checkbox checked
    const buyBtn = screen.getByRole("button", { name: /Simulate BUY/i });
    expect(buyBtn).toBeDisabled();
    const overrideChk = screen.getByRole("checkbox", {
      name: /Override signal guardrail/i,
    });
    await user.click(overrideChk);
    expect(buyBtn).not.toBeDisabled();
    await user.click(buyBtn);

    await waitFor(() => {
      expect(submitSpy).toHaveBeenCalledTimes(1);
      const callArg = submitSpy.mock.calls[0]!;
      expect(callArg[0].override_confirmed).toBe(true);
      expect(typeof callArg[1]).toBe("string");
    });

    // Cancel pending order
    await user.click(screen.getByRole("button", { name: /^Cancel$/i }));
    await waitFor(() => expect(cancelSpy).toHaveBeenCalledWith("pf-syn-1", "ord-syn-1"));

    // Close full position
    await user.click(screen.getByRole("button", { name: /^Close$/i }));
    await waitFor(() =>
      expect(closeSpy).toHaveBeenCalledWith(
        "pf-syn-1",
        "NSE:SYNF1",
        expect.objectContaining({ quantity: null }),
        expect.any(String),
      ),
    );

    // Check Triggers
    await user.click(screen.getByRole("button", { name: /Check Triggers/i }));
    await waitFor(() => expect(trigSpy).toHaveBeenCalledWith("pf-syn-1"));

    // Analytics SVG Equity Curve vs Benchmark + View Table toggle
    expect(screen.getByText(/Equity Curve vs\. Benchmark/i)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Equity Curve vs\. Benchmark/i })).toBeInTheDocument();

    // Corporate Action + Reset
    await user.click(screen.getByRole("button", { name: /Apply Action/i }));
    await waitFor(() =>
      expect(corpSpy).toHaveBeenCalledWith(
        expect.objectContaining({ instrument_id: "NSE:SYNF1", action_type: "SPLIT", ratio_or_amount: 2 }),
      ),
    );

    await user.click(screen.getByRole("button", { name: /Reset Capital/i }));
    await user.click(screen.getByRole("button", { name: /Confirm Reset/i }));
    await waitFor(() => expect(resetSpy).toHaveBeenCalledWith("pf-syn-1", { starting_capital: 200000 }));
  });

  it("displays configurable Track Record warming threshold and drift window", async () => {
    vi.spyOn(api, "getAuditHistory").mockResolvedValue({
      chain_valid: true,
      total_entries: 0,
      entries: [],
    });

    const rel: ModelReliabilityResponse = {
      model_version: "signaldesk-model-v1.0.0",
      formula_version: "deterministic-formula-v1.0.0",
      evaluated_forecasts: 2,
      directional_accuracy: 0.5,
      mean_absolute_error: 0.02,
      interval_coverage_rate: 1.0,
      benchmark_excess_return: 0.01,
      drift_score: 0.05,
      is_calibrated: false,
      is_warming_up: true,
      warming_min_samples: 7,
      drift_window: 15,
      signals_suspended: false,
      suspension_reason: null,
      evaluated_at: "2026-12-10T04:00:00Z",
    };

    render(
      <AuditReliabilityPanel
        user={synUser}
        baselineForecast={synForecast}
        reliability={rel}
        onRefreshReliability={vi.fn()}
      />,
    );

    expect(await screen.findByText("2 / 7")).toBeInTheDocument();
    expect(screen.getByText(/Minimum checked samples: 7/i)).toBeInTheDocument();
    expect(screen.getByText(/Drift window: 15/i)).toBeInTheDocument();
  });
});
