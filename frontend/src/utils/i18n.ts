import type {
  FactualStatus,
  FakeDisputeStatus,
  RunScope,
  SecurityStatus,
  SignalState,
} from "../types/api";
import type { AppLanguage } from "./beginnerGuide";

export interface UiDictionary {
  common: {
    retry: string;
    loadingLive: string;
    expand: string;
    expandDetails: string;
    refresh: string;
    cancel: string;
    signIn: string;
    register: string;
    signOut: string;
    selected: string;
    view: string;
    noData: string;
    pleaseWait: string;
  };
  header: {
    skipToMain: string;
    backendOffline: string;
    signalsSuspended: string;
    signInRegister: string;
    voiceGuideOn: string;
    voiceGuideOff: string;
    speakPage: string;
    stopVoice: string;
    speedLabel: string;
    speedSlow: string;
    speedNormal: string;
    speedFast: string;
    shortcutsBtn: string;
    voiceUnavailable: string;
    languageGroupLabel: string;
    hindiVoiceHint: string;
    themeLight: string;
    themeDark: string;
    takeTourBtn: string;
    replayTourLabel: string;
    navGroupMain: string;
    navGroupResearch: string;
    tabs: {
      scanner: string;
      signals: string;
      paperTrading: string;
      evidence: string;
      debate: string;
      scenarios: string;
      audit: string;
    };
    tabGuides: {
      scanner: string;
      signals: string;
      evidence: string;
    };
  };
  auth: {
    signInTitle: string;
    registerTitle: string;
    closeLabel: string;
    helperText: string;
    errorTitle: string;
    failedFallback: string;
    fullNameLabel: string;
    emailLabel: string;
    passwordLabel: string;
    createAccountBtn: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    history: string;
    horizon: string;
    horizon7: string;
    horizon30: string;
    horizon90: string;
    sector: string;
    allSectors: string;
    ctaButton: string;
    scanningBtn: string;
    scanningBanner: string;
    errorTitle: string;
    loadingHistory: string;
    emptyTitle: string;
    emptyDesc: string;
    incompleteTitle: string;
    incompleteDesc: string;
    noOppDescPrefix: string;
    winnerTitle: string;
    samePickTitle: string;
    altTitle: string;
    singlePickTitle: string;
    singlePickDesc: string;
    coverageHeading: string;
    completedBadge: string;
    updatedLabel: string;
    eligible: string;
    considered: string;
    analyzed: string;
    excluded: string;
    excludedFor: string;
    allStocksAccordion: string;
    rankingCriteria: string;
    riskSummary: string;
    colTicker: string;
    colCompany: string;
    colStatus: string;
    colEstNet: string;
    colDownside: string;
    colRiskAdj: string;
    colDataTime: string;
    statusExcluded: string;
    statusAnalyzed: string;
    viewSignalBtn: string;
    evidenceBtn: string;
    horizonSuffix: string;
    estNetReturn: string;
    afterCosts: string;
    potentialDownside: string;
    tailRisk: string;
    winProbability: string;
    verifiedEvidence: string;
    verifiedSourcesUnit: string;
    scorePrefix: string;
    keyRisks: string;
    whyRanked: string;
    readSummary: string;
  };
  signals: {
    pausedTitle: string;
    pausedFallback: string;
    title: string;
    subtitle: string;
    scope: string;
    allScopes: string;
    baselineVerified: string;
    scenarioWhatIf: string;
    stock: string;
    allStocks: string;
    horizon: string;
    returnType: string;
    analyzeBtn: string;
    analyzingBtn: string;
    unavailableTitle: string;
    rerunErrorTitle: string;
    loadingSignals: string;
    emptyTitle: string;
    emptyDesc: string;
    colStock: string;
    colScope: string;
    colSignal: string;
    colEntryBand: string;
    colTarget: string;
    colStopRisk: string;
    colNetReturn: string;
    colAction: string;
    scenarioBannerStrong: string;
    scenarioBannerBody: string;
    expiredStrong: string;
    expiredBodySuffix: string;
    detailErrorTitle: string;
    seeEvidenceBtn: string;
    fallbackStrong: string;
    fallbackBodyMid: string;
    fallbackBodyEnd: string;
    haltAlertPrefix: string;
    latestPrice: string;
    snapshotFallbackWord: string;
    buyZone: string;
    expiresPrefix: string;
    profitTarget: string;
    netEstPrefix: string;
    riskStop: string;
    downsidePrefix: string;
    maxPaperQty: string;
    sharesUnit: string;
    costsPrefix: string;
    loadingChart: string;
    breakdownTitle: string;
    centralTarget: string;
    forecastBand: string;
    grossNetReturn: string;
    virtualCapital: string;
    signInPrompt: string;
    targetMoveLabel: string;
    lowConfidenceBadge: string;
    riskRewardLabel: string;
    blockerHeading: string;
    grossReturnLabel: string;
    netReturnLabel: string;
    estFeesLabel: string;
    estSlippageLabel: string;
    lowConfDetails: string;
    slippageSpreadShort: string;
    newsBackingTitle: string;
    newsBackingEmpty: string;
    newsSourcesWord: string;
    heroWinChance: string;
    ladderTitle: string;
    ladderSub: string;
    ladderGross: string;
    ladderCosts: string;
    ladderNet: string;
    ladderDownside: string;
    flowTitle: string;
    flowSubtitle: string;
    flowColSource: string;
    flowColGate: string;
    flowColAgents: string;
    flowColImpact: string;
    walletHeading: string;
    walletCaption: string;
  };
  paperTrading: {
    title: string;
    signInHint: string;
    signInBtn: string;
    cash: string;
    equity: string;
    drawdown: string;
    portfolio: string;
    scopeMismatchPrefix: string;
    scopeMismatchSuffix: string;
    blockedPrefix: string;
    blockedSuffix: string;
    side: string;
    buy: string;
    sell: string;
    qty: string;
    order: string;
    limitInr: string;
    sending: string;
    simulateBuy: string;
    simulateSell: string;
    errWholeQty: string;
    errQtyRange: string;
    errPositiveLimit: string;
    errFailed: string;
    rejectedPrefix: string;
    positionsLabel: string;
    tradeHistoryLabel: string;
    colStock: string;
    colQty: string;
    colAvg: string;
    colValue: string;
    colPnl: string;
    colSide: string;
    colStatus: string;
    colPrice: string;
    colFees: string;
    loadingPortfolio: string;
    workspaceTitle: string;
    workspaceSubtitle: string;
    viewChartBtn: string;
    noSignalForStock: string;
    productType: string;
    delivery: string;
    intraday: string;
    triggerPrice: string;
    stopLoss: string;
    takeProfit: string;
    notes: string;
    overrideLabel: string;
    allPositionsNote: string;
    closeBtn: string;
    partialSellBtn: string;
    checkTriggersBtn: string;
    pendingOrdersLabel: string;
    cancelOrderBtn: string;
    exportCsvBtn: string;
    analyticsHeading: string;
    realizedPnl: string;
    unrealizedPnl: string;
    exclFees: string;
    inclFees: string;
    winRate: string;
    maxDdExclIncl: string;
    newPortfolioBtn: string;
    resetPortfolioBtn: string;
    corpActionsHeading: string;
    applyCorpActionBtn: string;
    refVsFill: string;
    portfolioNameLabel: string;
    capitalLabel: string;
    newCapitalLabel: string;
    createBtn: string;
    confirmResetBtn: string;
    riskCapsLabel: string;
    guardrailNotice: string;
    noOpenPositions: string;
    notesPlaceholder: string;
    stopTargetCol: string;
    actionsCol: string;
    timeCol: string;
    notesCol: string;
    avgWinLabel: string;
    avgLossLabel: string;
    equityCurveTitle: string;
    portfolioInclLegend: string;
    portfolioExclLegend: string;
    benchmarkLegend: string;
  };
  rules: {
    heading: string;
    entryRule: string;
    exitInvalidation: string;
    plainSummary: string;
    rejectedTitle: string;
    targetState: string;
    reasonLabel: string;
    reasonPlaceholder: string;
    updating: string;
    applyBtn: string;
    terminalNote: string;
  };
  chart: {
    unavailableTitle: string;
    unavailableDesc: string;
    invalidTitle: string;
    invalidDesc: string;
    horizonLabel: string;
    benchmarkLabel: string;
    uncertaintyLabel: string;
    hideTable: string;
    viewTable: string;
    histAnchor: string;
    centralForecast: string;
    rangeLabel: string;
    downsideScenario: string;
    hoverHint: string;
    anchorNote: string;
    colDay: string;
    colDate: string;
    colDownside: string;
    colLower: string;
    colCentral: string;
    colUpper: string;
    centralWord: string;
    bandWord: string;
    downsideWord: string;
    fallbackBadge: string;
    speakChartBtn: string;
    confidenceBandFmt: string;
    grossCentralNote: string;
  };
  evidence: {
    title: string;
    subtitle: string;
    company: string;
    claimCount: string;
    indepSourceCount: string;
    syndicatedCount: string;
    tabClaims: string;
    tabDebate: string;
    tabScenarios: string;
    tabAudit: string;
    factualFilter: string;
    allFactual: string;
    fakeFilter: string;
    allFake: string;
    secFilter: string;
    allSec: string;
    loadingClaims: string;
    noMatchingTitle: string;
    noMatchingDesc: string;
    loadErrorTitle: string;
  };
  submitClaim: {
    heading: string;
    badge: string;
    warning: string;
    signInBtn: string;
    publisherLabel: string;
    publisherPlaceholder: string;
    urlLabel: string;
    contentLabel: string;
    contentPlaceholder: string;
    noConfCheck: string;
    rerunCheck: string;
    checkingBtn: string;
    submitBtn: string;
  };
  claims: {
    listenClaim: string;
    indepTotalSuffix: string;
    indepConfLabel: string;
    userConfLabel: string;
    notSet: string;
    securityPrefix: string;
    officialDenialNote: string;
    noSourceFound: string;
    scenarioOnlyNote: string;
    yourConfLabel: string;
    checkLater: string;
    confirmMyself: string;
    useHypothetical: string;
    ignore: string;
    signInAction: string;
    twoStageBtn: string;
    signInTwoStage: string;
    sourcesHeading: string;
    published: string;
    event: string;
    collected: string;
    noPassages: string;
    recheckBtn: string;
    attachEvidenceBtn: string;
    independentBadge: string;
    syndicatedBadge: string;
    sourceLink: string;
    urlBlocked: string;
    stanceLabel: string;
    conclusiveLabel: string;
    passageLabel: string;
    submitEvidenceBtn: string;
  };
  debate: {
    heading: string;
    running: string;
    runRefresh: string;
    emptyTitle: string;
    emptyDesc: string;
    estNetLabel: string;
    sourcesUnit: string;
    baselineScopeBtn: string;
    scenarioScopeBtn: string;
    scenarioActiveNote: string;
    testInScenarioBtn: string;
    roles: Record<"BULL" | "BEAR" | "RISK" | "JUDGE", string>;
  };
  scenarios: {
    heading: string;
    infoBanner: string;
    signInBtn: string;
    baselineProtected: string;
    scenarioHypothetical: string;
    runDebateFirst: string;
    price: string;
    projectedTarget: string;
    startPricePrefix: string;
    estReturn: string;
    downside: string;
    uncertainty: string;
    scenPrice: string;
    scenReturn: string;
    diffPrefix: string;
    whyChangedTitle: string;
    whyChangedNote: string;
    openInDebateBtn: string;
    noScenariosYet: string;
    newScenario: string;
    nameLabel: string;
    namePlaceholder: string;
    includeClaims: string;
    notesLabel: string;
    createBtn: string;
    shockHeading: string;
    shockName: string;
    priceShock: string;
    volMult: string;
    sentDelta: string;
    descLabel: string;
    applyShockBtn: string;
    withdrawReason: string;
    invalidateBtn: string;
  };
  audit: {
    heading: string;
    calibrated: string;
    uncalibrated: string;
    evaluated: string;
    dirAcc: string;
    covRate: string;
    driftScore: string;
    realizedPrice: string;
    benchReturn: string;
    realizedAt: string;
    recordOutcomeBtn: string;
    trailHeading: string;
    chainValid: string;
    chainTampered: string;
    auditLoadErr: string;
    loadingAudit: string;
    userConfsHeading: string;
    noConfsYet: string;
    fullLedger: string;
    colSeq: string;
    colAction: string;
    colClaim: string;
    colTime: string;
    colResource: string;
    colScope: string;
    colHash: string;
    warmingThresholdFmt: string;
    driftWindowLabel: string;
    autoPaperNote: string;
  };
  twoStage: {
    stage1Title: string;
    stage2Title: string;
    closeLabel: string;
    loadingStage1: string;
    prepFailTitle: string;
    rejectedTitle: string;
    evidenceVerPrefix: string;
    officialDenialNote: string;
    warningContradicted: string;
    originalClaim: string;
    evidenceCountPrefix: string;
    noPassages: string;
    publishedPrefix: string;
    origEvidenceLink: string;
    unsafeUrl: string;
    expiresPrefix: string;
    dontUseBtn: string;
    continueBtn: string;
    finalWarningTitle: string;
    confWeightPrefix: string;
    ackText: string;
    backBtn: string;
    discardBtn: string;
    verifyingBtn: string;
    authorizeBtn: string;
  };
  badges: {
    signalStates: Record<SignalState, string>;
    factualStatuses: Record<FactualStatus, string>;
    fakeStatuses: Record<FakeDisputeStatus, string>;
    securityStatuses: Record<SecurityStatus, string>;
    scopes: Record<RunScope, string>;
  };
  options: {
    horizons: Record<string, string>;
    returnDefs: Record<string, string>;
    orderTypes: Record<string, string>;
    stances: Record<string, string>;
    sectors: Record<string, string>;
    sessionStatuses: Record<string, string>;
    scanOutcomes: Record<string, string>;
    factual: Record<FactualStatus, string>;
    fake: Record<FakeDisputeStatus, string>;
    security: Record<SecurityStatus, string>;
  };
  accessibility: {
    title: string;
    intro: string;
    closeLabel: string;
    colShortcut: string;
    colAction: string;
    srNote: string;
    doneBtn: string;
    shortcuts: Array<{ keys: string; desc: string }>;
  };
  tour: {
    nextBtn: string;
    prevBtn: string;
    doneBtn: string;
    skipBtn: string;
    switchLangBtn: string;
    switchLangLabel: string;
    fullAppTourBtn: string;
    progressText: string;
    closeLabel: string;
    welcomeAnnouncement: string;
    steps: {
      sidebar: { title: string; description: string };
      utilities: { title: string; description: string };
      scannerControls: { title: string; description: string };
      scannerCta: { title: string; description: string };
      signals: { title: string; description: string };
      paperTrading: { title: string; description: string };
      evidence: { title: string; description: string };
      researchTabs: { title: string; description: string };
    };
    pages: {
      signalsFilter: { title: string; description: string };
      signalsPlan: { title: string; description: string };
      signalsChart: { title: string; description: string };
      signalsActions: { title: string; description: string };
      paperWorkspace: { title: string; description: string };
      paperOrder: { title: string; description: string };
      paperChartLink: { title: string; description: string };
      evidenceHeader: { title: string; description: string };
      evidenceSubtabs: { title: string; description: string };
      submitClaim: { title: string; description: string };
      claimsFilters: { title: string; description: string };
      debateHeader: { title: string; description: string };
      debatePanel: { title: string; description: string };
      debateActions: { title: string; description: string };
      scenarioPanel: { title: string; description: string };
      scenarioCompare: { title: string; description: string };
      scenarioCreate: { title: string; description: string };
      auditScorecard: { title: string; description: string };
      auditLog: { title: string; description: string };
    };
  };
}

export const DICTIONARY: Record<AppLanguage, UiDictionary> = {
  en: {
    common: {
      retry: "Retry",
      loadingLive: "Loading live backend data...",
      expand: "Expand",
      expandDetails: "Expand details",
      refresh: "Refresh",
      cancel: "Cancel",
      signIn: "Sign In",
      register: "Register",
      signOut: "Sign Out",
      selected: "Selected",
      view: "View",
      noData: "—",
      pleaseWait: "Please wait...",
    },
    header: {
      skipToMain: "Skip to main content",
      backendOffline: "Backend Offline",
      signalsSuspended: "Signals Suspended (Drift Guard)",
      signInRegister: "Sign In / Register",
      voiceGuideOn: "Voice Guide: ON",
      voiceGuideOff: "Voice Guide: OFF",
      speakPage: "Speak Page",
      stopVoice: "Stop Voice",
      speedLabel: "Speed",
      speedSlow: "Slow (0.85x)",
      speedNormal: "Normal (1x)",
      speedFast: "Fast (1.2x)",
      shortcutsBtn: "Accessibility (Alt+H)",
      voiceUnavailable: "Voice N/A",
      languageGroupLabel: "Language",
      hindiVoiceHint:
        "No OS Hindi speech voice detected — audible Hinglish voice fallback will be used while screen reader labels remain pure Hindi.",
      themeLight: "Light",
      themeDark: "Dark",
      takeTourBtn: "Take a Tour",
      replayTourLabel: "Replay guided product tour",
      navGroupMain: "Core Tools",
      navGroupResearch: "Research Tools",
      tabs: {
        scanner: "Find Best Opportunity",
        signals: "Buy / Sell Signals",
        paperTrading: "Paper Trading",
        evidence: "Research & Evidence",
        debate: "AI Debate (Bull / Bear)",
        scenarios: "What-If Scenarios",
        audit: "Track Record & Audit",
      },
      tabGuides: {
        scanner:
          "Find Best Opportunity screen. Choose your horizon and press FIND BEST OPPORTUNITY to scan verified Indian NSE stocks.",
        signals:
          "Buy and Sell Signals screen. Review entry price band, profit target, protective stop-loss, price chart, and paper trading.",
        evidence:
          "Research and Evidence screen. Inspect verified claims, add live feed news, listen to the 4-agent debate, or test what-if scenarios.",
      },
    },
    auth: {
      signInTitle: "Sign In to SignalDesk AI",
      registerTitle: "Create Account",
      closeLabel: "Close authentication modal",
      helperText:
        "Sign in to submit claims, run isolated what-if scenarios, complete two-stage confirmations, and practice paper trading.",
      errorTitle: "Authentication Error",
      failedFallback: "Authentication failed.",
      fullNameLabel: "Full Name",
      emailLabel: "Email",
      passwordLabel: "Password (min 8 characters)",
      createAccountBtn: "Create Account",
    },
    scanner: {
      title: "Find Best Opportunity",
      subtitle: "One-click scan across verified NSE/BSE stocks. Estimates only, never guaranteed.",
      history: "History:",
      horizon: "Horizon",
      horizon7: "7 Days (7D)",
      horizon30: "30 Days (30D)",
      horizon90: "90 Days (90D)",
      sector: "Sector",
      allSectors: "All Sectors",
      ctaButton: "FIND BEST OPPORTUNITY",
      scanningBtn: "Scanning...",
      scanningBanner:
        "Checking trading safety, volume, verified news, and 30-day price estimates...",
      errorTitle: "Scan Request Failed",
      loadingHistory: "Loading latest scan...",
      emptyTitle: "Ready to scan",
      emptyDesc: "Click FIND BEST OPPORTUNITY to rank eligible NSE stocks.",
      incompleteTitle: "Incomplete Scan",
      incompleteDesc:
        "Scan did not complete cleanly. Partial results are not shown as opportunities.",
      noOppDescPrefix:
        "No stock in the scanned universe met the verified evidence, volume, and minimum return checks for",
      winnerTitle: "Highest Estimated Return",
      samePickTitle: "Best Risk-Adjusted (Same Pick)",
      altTitle: "Safer Balanced Alternative",
      singlePickTitle: "Single Qualifying Pick",
      singlePickDesc: "Only one stock passed all safety and verified-news checks.",
      coverageHeading: "Scan Coverage",
      completedBadge: "COMPLETED",
      updatedLabel: "Updated",
      eligible: "Eligible",
      considered: "Considered",
      analyzed: "Analyzed",
      excluded: "Skipped",
      excludedFor: "Skipped due to:",
      allStocksAccordion: "All Checked Stocks & Simple Rules",
      rankingCriteria: "How stocks were ranked:",
      riskSummary: "Safety check summary:",
      colTicker: "Ticker",
      colCompany: "Company",
      colStatus: "Status",
      colEstNet: "Est. Net",
      colDownside: "Downside",
      colRiskAdj: "Safety Score",
      colDataTime: "Data Time",
      statusExcluded: "SKIPPED",
      statusAnalyzed: "CHECKED",
      viewSignalBtn: "View Signal",
      evidenceBtn: "Evidence",
      horizonSuffix: "Horizon",
      estNetReturn: "Est. Net Return",
      afterCosts: "After taxes & fees",
      potentialDownside: "Possible Drop",
      tailRisk: "Worst-case drop estimate",
      winProbability: "Chance of Gain",
      verifiedEvidence: "Checked News",
      verifiedSourcesUnit: "verified source(s)",
      scorePrefix: "Safety score",
      keyRisks: "Watch out for:",
      whyRanked: "Why this stock ranked top (plain summary)",
      readSummary: "Read summary",
    },
    signals: {
      pausedTitle: "Signals Paused (Reliability Guard)",
      pausedFallback: "Signals are held in WAIT.",
      title: "Buy / Sell Signals",
      subtitle: "Clear entry, target, stop-loss, and paper-trade sizing. Never auto-buys.",
      scope: "Scope",
      allScopes: "All Scopes",
      baselineVerified: "BASELINE (Verified)",
      scenarioWhatIf: "SCENARIO (What-If)",
      stock: "Stock",
      allStocks: "All Stocks",
      horizon: "Horizon",
      returnType: "Return Type",
      analyzeBtn: "Analyze",
      analyzingBtn: "Analyzing...",
      unavailableTitle: "Signals Unavailable",
      rerunErrorTitle: "Rerun Error",
      loadingSignals: "Loading signals...",
      emptyTitle: "No signals yet",
      emptyDesc: "Click Analyze above or run Find Best Opportunity to generate signals.",
      colStock: "Stock",
      colScope: "Scope",
      colSignal: "Signal",
      colEntryBand: "Entry Band",
      colTarget: "Target",
      colStopRisk: "Stop / Risk",
      colNetReturn: "Net Return",
      colAction: "Action",
      scenarioBannerStrong: "What-If Scenario Signal:",
      scenarioBannerBody:
        "Based on user assumptions/shocks, not verified baseline market data.",
      expiredStrong: "Expired Signal:",
      expiredBodySuffix: "Click Analyze to refresh.",
      detailErrorTitle: "Market Data / Forecast Error",
      seeEvidenceBtn: "See Evidence",
      fallbackStrong: "Cached Snapshot Fallback:",
      fallbackBodyMid: "Shown price is from",
      fallbackBodyEnd: "not live exchange streaming.",
      haltAlertPrefix: "Trading halt or circuit limit active on",
      latestPrice: "Latest Price",
      snapshotFallbackWord: "Snapshot",
      buyZone: "Buy Zone",
      expiresPrefix: "Expires",
      profitTarget: "Profit Target",
      netEstPrefix: "Net Est.",
      riskStop: "Risk Stop",
      downsidePrefix: "Downside",
      maxPaperQty: "Max Paper Qty",
      sharesUnit: "shares",
      costsPrefix: "Costs",
      loadingChart: "Loading forecast chart...",
      breakdownTitle: "Forecast & Position Breakdown",
      centralTarget: "Central Target",
      forecastBand: "Forecast Band",
      grossNetReturn: "Gross / Net Return",
      virtualCapital: "Virtual Capital",
      signInPrompt: "Sign in",
      targetMoveLabel: "Target move",
      lowConfidenceBadge: "Low Confidence",
      riskRewardLabel: "Risk / Reward",
      blockerHeading: "Why Not Buy Ready Yet",
      grossReturnLabel: "Expected Gross Return (Forecast)",
      netReturnLabel: "Expected Net Return (After Est. Fees & Slippage)",
      estFeesLabel: "Est. Round-Trip Fees & Taxes",
      estSlippageLabel: "Est. Slippage + Spread",
      lowConfDetails: "Strong BUY signals are capped until verified claim & track-record thresholds are met.",
      slippageSpreadShort: "Slippage+Spread",
      newsBackingTitle: "Latest Verified News Backing This Forecast",
      newsBackingEmpty: "Click Analyze to fetch the latest verified stock news and update this forecast.",
      newsSourcesWord: "source(s)",
      heroWinChance: "chance of finishing positive after estimated costs",
      ladderTitle: "How SignalDesk Built This Forecast",
      ladderSub: "Step-by-step deterministic math from checked reports and transaction costs.",
      ladderGross: "Verified Gross Model Return",
      ladderCosts: "Estimated Taxes, Fees & Slippage",
      ladderNet: "Net Expected Return (After Costs)",
      ladderDownside: "Downside Stress Risk Bound",
      flowTitle: "Live Evidence Flow & Trust Gate",
      flowSubtitle: "Trace every source from Trust Gate screening through the 4 AI agents into the forecast.",
      flowColSource: "1. Source",
      flowColGate: "2. Trust Gate",
      flowColAgents: "3. Agents",
      flowColImpact: "4. Impact",
      walletHeading: "All Scanned Stocks — Quick View",
      walletCaption: "Sorted by strongest model net estimate. ▲ Positive / ▼ Caution — click any card to inspect signals.",
    },
    paperTrading: {
      title: "Simulated Paper Trading",
      signInHint: "Sign in to practice virtual ₹10,00,000 paper trading with Indian taxes and risk caps.",
      signInBtn: "Sign In for Paper Trading",
      cash: "Cash",
      equity: "Equity",
      drawdown: "Drawdown",
      portfolio: "Portfolio",
      scopeMismatchPrefix: "Select the matching",
      scopeMismatchSuffix: "portfolio to simulate against this signal.",
      blockedPrefix: "Signal is in",
      blockedSuffix: "state — paper orders linked to this signal are blocked until refreshed.",
      side: "Side",
      buy: "BUY",
      sell: "SELL",
      qty: "Qty",
      order: "Order",
      limitInr: "Limit (₹)",
      sending: "Sending...",
      simulateBuy: "Simulate BUY",
      simulateSell: "Simulate SELL",
      errWholeQty: "Enter a whole positive share quantity.",
      errQtyRange: "Quantity must be an integer between 1 and 1,000,000.",
      errPositiveLimit: "Enter a valid positive limit price in INR.",
      errFailed: "Paper trade failed.",
      rejectedPrefix: "Rejected:",
      positionsLabel: "Positions",
      tradeHistoryLabel: "Trade History",
      colStock: "Stock",
      colQty: "Qty",
      colAvg: "Avg",
      colValue: "Value",
      colPnl: "P&L",
      colSide: "Side",
      colStatus: "Status",
      colPrice: "Price",
      colFees: "Fees",
      loadingPortfolio: "Loading portfolio...",
      workspaceTitle: "Simulated Paper Trading",
      workspaceSubtitle: "Practice buying and selling NSE stocks with virtual ₹10,00,000 cash. Never uses real money.",
      viewChartBtn: "View Chart & Signal",
      noSignalForStock: "No generated signal yet for this stock. Open Buy / Sell Signals and click Analyze first.",
      productType: "Product",
      delivery: "Delivery (CNC)",
      intraday: "Intraday (MIS)",
      triggerPrice: "Trigger (₹)",
      stopLoss: "Stop-Loss (₹)",
      takeProfit: "Target (₹)",
      notes: "Trade Note (Optional)",
      overrideLabel: "Override signal guardrail & place simulated trade anyway",
      allPositionsNote: "All open positions across this portfolio (independent of selected stock above)",
      closeBtn: "Close",
      partialSellBtn: "Partial",
      checkTriggersBtn: "Check Triggers",
      pendingOrdersLabel: "Pending / Queued Orders",
      cancelOrderBtn: "Cancel",
      exportCsvBtn: "Export CSV",
      analyticsHeading: "Performance & Risk Analytics",
      realizedPnl: "Realized P&L",
      unrealizedPnl: "Unrealized P&L",
      exclFees: "Excl. fees",
      inclFees: "Incl. fees",
      winRate: "Win Rate",
      maxDdExclIncl: "Max DD (Excl / Incl Fees)",
      newPortfolioBtn: "New Portfolio",
      resetPortfolioBtn: "Reset Capital",
      corpActionsHeading: "Apply Corporate Action",
      applyCorpActionBtn: "Apply Action",
      refVsFill: "Ref / Fill",
      portfolioNameLabel: "Portfolio Name",
      capitalLabel: "Capital (₹)",
      newCapitalLabel: "New Starting Capital (₹)",
      createBtn: "Create",
      confirmResetBtn: "Confirm Reset",
      riskCapsLabel: "Risk Caps",
      guardrailNotice: "Buying outside an active BUY zone requires explicit guardrail confirmation.",
      noOpenPositions: "No open positions in this portfolio.",
      notesPlaceholder: "Optional trade rationale...",
      stopTargetCol: "Stop / Target",
      actionsCol: "Actions",
      timeCol: "Time (IST)",
      notesCol: "Notes / Trigger / Snapshot",
      avgWinLabel: "Avg Win (Excl / Incl)",
      avgLossLabel: "Avg Loss (Excl / Incl)",
      equityCurveTitle: "Equity Curve vs. Benchmark",
      portfolioInclLegend: "Portfolio (Incl. Fees)",
      portfolioExclLegend: "Portfolio (Excl. Fees)",
      benchmarkLegend: "Benchmark Proxy",
    },
    rules: {
      heading: "Signal Rules, Invalidation & State Transition",
      entryRule: "Entry Rule:",
      exitInvalidation: "Exit / Invalidation:",
      plainSummary: "Plain-Language Summary:",
      rejectedTitle: "Transition Rejected",
      targetState: "Target State",
      reasonLabel: "Transition Reason",
      reasonPlaceholder: "Reason for state change",
      updating: "Updating...",
      applyBtn: "Apply State Transition",
      terminalNote: "Signal is in terminal state",
    },
    chart: {
      unavailableTitle: "Price & Forecast Chart Unavailable",
      unavailableDesc: "Select an analyzed signal or stock to load backend price projections.",
      invalidTitle: "Incomplete or Invalid Chart Data",
      invalidDesc: "Backend forecast trajectory did not contain valid positive price points.",
      horizonLabel: "Horizon",
      benchmarkLabel: "Benchmark",
      uncertaintyLabel: "Uncertainty",
      hideTable: "Hide Price Table",
      viewTable: "View Price Table",
      histAnchor: "Historical Reference Snapshot",
      centralForecast: "Central Forecast",
      rangeLabel: "Lower–Upper Range",
      downsideScenario: "Downside Scenario",
      hoverHint: "Hover or use arrow keys on any projected point to inspect INR forecast intervals.",
      anchorNote: "Note: Historical anchor uses the verified backend snapshot; no bars are fabricated.",
      colDay: "Day",
      colDate: "Date",
      colDownside: "Downside (INR)",
      colLower: "Lower Range (INR)",
      colCentral: "Central Forecast (INR)",
      colUpper: "Upper Range (INR)",
      centralWord: "Central",
      bandWord: "Band",
      downsideWord: "Downside",
      fallbackBadge: "Cached Snapshot Fallback",
      speakChartBtn: "Speak Chart",
      confidenceBandFmt: "Interval",
      grossCentralNote: "Central projection reflects Gross Expected Return before estimated round-trip fees.",
    },
    evidence: {
      title: "Research & Evidence",
      subtitle: "Verified claims, 4-agent debate, scenarios, and tamper-evident audit.",
      company: "Company",
      claimCount: "Claim(s)",
      indepSourceCount: "Independent Source(s)",
      syndicatedCount: "Syndicated Copy(ies)",
      tabClaims: "Claims & Verification",
      tabDebate: "AI Debate (Bull / Bear / Risk / Judge)",
      tabScenarios: "Baseline vs. What-If Scenario",
      tabAudit: "Confirmation History & Audit",
      factualFilter: "Factual",
      allFactual: "All Factual",
      fakeFilter: "Fake / Dispute",
      allFake: "All Fake/Dispute",
      secFilter: "Security",
      allSec: "All Security",
      loadingClaims: "Loading verified claims...",
      noMatchingTitle: "No matching claims",
      noMatchingDesc: "Clear filters or submit a claim above.",
      loadErrorTitle: "Evidence Load Error",
    },
    submitClaim: {
      heading: "Add Live Feed Item / Test Claim & Re-Run Analysis",
      badge: "Safety-Checked Links & Text",
      warning: "Do not submit confidential or unpublished insider information.",
      signInBtn: "Sign in to submit claims",
      publisherLabel: "Publisher (Optional)",
      publisherPlaceholder: "e.g., Reuters, NSE",
      urlLabel: "Source URL (Optional)",
      contentLabel: "Claim or News Text",
      contentPlaceholder: "Paste a filing excerpt, market shock news, rumor, or test document...",
      noConfCheck: "No confidential or insider information included.",
      rerunCheck: "Re-run baseline analysis after submit",
      checkingBtn: "Checking...",
      submitBtn: "Submit Claim",
    },
    claims: {
      listenClaim: "Listen",
      indepTotalSuffix: "independent /",
      indepConfLabel: "Independent Evidence Confidence",
      userConfLabel: "User Confidence (Scenario Only)",
      notSet: "Not set",
      securityPrefix: "Security",
      officialDenialNote: "(Official denial alone is not conclusive proof.)",
      noSourceFound: "No reliable supporting source was found.",
      scenarioOnlyNote: "(User-confirmed items apply to Scenarios only.)",
      yourConfLabel: "Your Confidence",
      checkLater: "Check again later",
      confirmMyself: "I confirm this information myself",
      useHypothetical: "Use as a hypothetical",
      ignore: "Ignore",
      signInAction: "Sign in to choose action",
      twoStageBtn: "Review & Two-Stage Confirm for Hypothetical Scenario",
      signInTwoStage: "Sign in for Two-Stage Review",
      sourcesHeading: "Sources, Timestamps & Verification",
      published: "Published:",
      event: "Event:",
      collected: "Collected:",
      noPassages: "No attached source passages.",
      recheckBtn: "Recheck",
      attachEvidenceBtn: "Attach Evidence",
      independentBadge: "Independent",
      syndicatedBadge: "Syndicated Copy",
      sourceLink: "Source",
      urlBlocked: "URL blocked",
      stanceLabel: "Stance",
      conclusiveLabel: "Conclusive falsity proven",
      passageLabel: "Evidence Passage",
      submitEvidenceBtn: "Submit Evidence",
    },
    debate: {
      heading: "4-Agent Research Debate",
      running: "Running...",
      runRefresh: "Run / Refresh Debate",
      emptyTitle: "No debate generated yet",
      emptyDesc: "Click Run / Refresh Debate to see Bull, Bear, Risk, and Judge arguments.",
      estNetLabel: "Est. Net",
      sourcesUnit: "source(s)",
      baselineScopeBtn: "Baseline Facts",
      scenarioScopeBtn: "Scenario Plan",
      scenarioActiveNote: "Debating isolated What-If Scenario assumptions (Baseline facts remain untouched).",
      testInScenarioBtn: "Take to What-If Scenario",
      roles: {
        BULL: "POSITIVE CASE (BULL)",
        BEAR: "CAUTION CASE (BEAR)",
        RISK: "RISK & SAFETY CHECK",
        JUDGE: "FINAL VERDICT (JUDGE)",
      },
    },
    scenarios: {
      heading: "Baseline vs. What-If Scenario",
      infoBanner:
        "Real verified facts stay safe in Baseline. Use What-If Scenarios to test rumors or crash ideas separately.",
      signInBtn: "Sign in to test What-If Scenarios",
      baselineProtected: "REAL BASELINE (Verified Only)",
      scenarioHypothetical: "WHAT-IF SCENARIO (Test Sandbox)",
      runDebateFirst: "Run AI Debate first to create a Baseline forecast for",
      price: "Projected Target",
      projectedTarget: "Projected Target",
      startPricePrefix: "Start Ref:",
      estReturn: "Est. Return",
      downside: "Worst-Case Drop",
      uncertainty: "Price Uncertainty",
      scenPrice: "Scenario Target",
      scenReturn: "Scenario Return",
      diffPrefix: "Change vs Real Baseline:",
      whyChangedTitle: "Why did numbers shift?",
      whyChangedNote:
        "Your scenario title text does not change the stock price. Numbers shift only when unverified claims widen uncertainty or when you apply a market shock below.",
      openInDebateBtn: "View in AI Debate",
      noScenariosYet: "No scenarios yet. Create one below.",
      newScenario: "New Scenario",
      nameLabel: "Name",
      namePlaceholder: "e.g., Margin Stress Case",
      includeClaims: "Include Claims (Optional)",
      notesLabel: "Notes (Optional)",
      createBtn: "Create Scenario",
      shockHeading: "Test a Market Shock or Cancel Scenario",
      shockName: "Shock Name",
      priceShock: "Price Drop / Jump (-0.6 to +0.6)",
      volMult: "Price Swing Multiplier",
      sentDelta: "News Mood Shift (-0.5 to +0.5)",
      descLabel: "Description",
      applyShockBtn: "Apply Shock",
      withdrawReason: "Withdraw Reason",
      invalidateBtn: "Cancel Scenario",
    },
    audit: {
      heading: "Track Record & Accuracy",
      calibrated: "Track Record Verified",
      uncalibrated: "Warming Up",
      evaluated: "Checked Forecasts",
      dirAcc: "Right Direction %",
      covRate: "Range Accuracy",
      driftScore: "Accuracy Drift",
      realizedPrice: "Realized Price (₹)",
      benchReturn: "Benchmark Return",
      realizedAt: "Realized At (Optional)",
      recordOutcomeBtn: "Record Outcome",
      trailHeading: "Confirmation History & Audit Trail",
      chainValid: "SHA-256 Chain Valid",
      chainTampered: "CHAIN TAMPERED",
      auditLoadErr: "Audit Load Error",
      loadingAudit: "Loading audit ledger...",
      userConfsHeading: "User Confirmations",
      noConfsYet: "No confirmation actions recorded yet.",
      fullLedger: "Complete Verification History Log",
      colSeq: "Seq",
      colAction: "Action",
      colClaim: "Claim",
      colTime: "Time",
      colResource: "Resource",
      colScope: "Scope",
      colHash: "Hash",
      warmingThresholdFmt: "Minimum checked samples",
      driftWindowLabel: "Drift window",
      autoPaperNote: "Closed paper trades automatically record Track Record outcomes.",
    },
    twoStage: {
      stage1Title: "Stage 1 Warning — Contradicted or Disputed Claim",
      stage2Title: "Stage 2 Final Confirmation — Hypothetical Scenario Only",
      closeLabel: "Close confirmation dialog",
      loadingStage1: "Fetching fresh backend evidence and single-use challenge...",
      prepFailTitle: "Confirmation Preparation Failed",
      rejectedTitle: "Backend Rejected Confirmation",
      evidenceVerPrefix: "Evidence v",
      officialDenialNote:
        "Note: An official company denial is recorded, which by itself does not automatically establish conclusive falsity unless independent evidence proves it.",
      warningContradicted: "Warning: Contradicted / Disputed Information",
      originalClaim: "Original Claim",
      evidenceCountPrefix: "Supporting / Contradicting Evidence",
      noPassages: "No attached evidence passages found.",
      publishedPrefix: "Published:",
      origEvidenceLink: "Original Evidence",
      unsafeUrl: "Source URL unavailable or unsafe",
      expiresPrefix: "Challenge expires:",
      dontUseBtn: "Don't use this information",
      continueBtn: "Continue anyway as a hypothetical",
      finalWarningTitle: "Final Warning — Explicit Acknowledgement Required",
      confWeightPrefix: "Your Hypothetical Confidence Weight",
      ackText:
        "I explicitly acknowledge that this information has been contradicted or identified as false/disputed, and I am requesting authorization from the backend solely for isolated hypothetical Scenario testing.",
      backBtn: "Back to Evidence",
      discardBtn: "Discard Instead",
      verifyingBtn: "Verifying with Backend...",
      authorizeBtn: "Confirm Second Stage & Authorize Hypothetical Use",
    },
    badges: {
      signalStates: {
        BUY_CONDITION_MET: "BUY_CONDITION_MET",
        HOLD: "HOLD",
        WATCH: "WATCH",
        EXIT_CONDITION_MET: "EXIT_CONDITION_MET",
        RECHECK_REQUIRED: "RECHECK_REQUIRED",
        WAIT: "WAIT",
        EXPIRED: "EXPIRED",
        CLOSED: "CLOSED",
        NO_SIGNAL: "NO_SIGNAL",
      },
      factualStatuses: {
        VERIFIED: "Factual: VERIFIED",
        CONTRADICTED: "Factual: CONTRADICTED",
        USER_CONFIRMED: "Factual: USER_CONFIRMED (Not Indep. Verified)",
        UNVERIFIED: "Factual: UNVERIFIED",
      },
      fakeStatuses: {
        CONFIRMED_FALSE: "Fake/Dispute: CONFIRMED_FALSE",
        OFFICIALLY_DENIED: "Fake/Dispute: OFFICIALLY_DENIED",
        DISPUTED: "Fake/Dispute: DISPUTED",
        NONE: "Fake/Dispute: NONE",
      },
      securityStatuses: {
        CLEAN: "Security: CLEAN",
        INJECTION_DETECTED: "Security: INJECTION_DETECTED",
        QUARANTINED: "Security: QUARANTINED",
        BLOCKED: "Security: BLOCKED",
      },
      scopes: {
        BASELINE: "BASELINE (VERIFIED)",
        SCENARIO: "SCENARIO (HYPOTHETICAL)",
      },
    },
    options: {
      horizons: {
        "7D": "7D (7 Days)",
        "30D": "30D (30 Days)",
        "90D": "90D (90 Days)",
      } as Record<string, string>,
      returnDefs: {
        TOTAL_RETURN: "TOTAL_RETURN (incl. Dividends)",
        PRICE_RETURN: "PRICE_RETURN (Price only)",
      } as Record<string, string>,
      orderTypes: {
        MARKET: "MARKET (Live price)",
        LIMIT: "LIMIT (Custom price)",
      } as Record<string, string>,
      stances: {
        SUPPORTS: "SUPPORTS",
        CONTRADICTS: "CONTRADICTS",
        OFFICIAL_DENIAL: "OFFICIAL_DENIAL",
        DISPUTED: "DISPUTED",
      } as Record<string, string>,
      sectors: {
        "Banking & Financial Services": "Banking & Financial Services",
        "Consumer Tech": "Consumer Tech",
        "Energy & Conglomerate": "Energy & Conglomerate",
        FMCG: "FMCG",
        "Information Technology": "Information Technology",
        Pharmaceuticals: "Pharmaceuticals",
      } as Record<string, string>,
      sessionStatuses: {
        OPEN: "Market OPEN",
        CLOSED: "Market CLOSED",
        PRE_OPEN: "Pre-Open",
        POST_CLOSE: "Post-Close",
      } as Record<string, string>,
      scanOutcomes: {
        OPPORTUNITY_FOUND: "Opportunity Found",
        NO_RELIABLE_OPPORTUNITY: "NO_RELIABLE_OPPORTUNITY",
        RUNNING: "Running",
        COMPLETED: "Completed",
        FAILED: "Failed",
      } as Record<string, string>,
      factual: {
        VERIFIED: "VERIFIED",
        CONTRADICTED: "CONTRADICTED",
        UNVERIFIED: "UNVERIFIED",
        USER_CONFIRMED: "USER_CONFIRMED",
      },
      fake: {
        NONE: "NONE",
        OFFICIALLY_DENIED: "OFFICIALLY_DENIED",
        DISPUTED: "DISPUTED",
        CONFIRMED_FALSE: "CONFIRMED_FALSE",
      },
      security: {
        CLEAN: "CLEAN",
        INJECTION_DETECTED: "INJECTION_DETECTED",
        QUARANTINED: "QUARANTINED",
        BLOCKED: "BLOCKED",
      },
    },
    accessibility: {
      title: "Accessibility, Screen Reader & Voice Shortcuts",
      intro:
        "Use keyboard shortcuts or Voice Guide to navigate every stock scan, signal, chart, news verification, and paper trade without visual reliance.",
      closeLabel: "Close accessibility guide",
      colShortcut: "Shortcut",
      colAction: "Action",
      srNote: "Full NVDA / JAWS / TalkBack / VoiceOver live announcements enabled.",
      doneBtn: "Done",
      shortcuts: [
        { keys: "Alt + V", desc: "Turn automatic Voice Guide ON or OFF" },
        { keys: "Alt + R", desc: "Read the complete current screen and figures aloud" },
        { keys: "Alt + S / Esc", desc: "Stop speaking immediately" },
        { keys: "Alt + L", desc: "Switch full website language between English and Hindi" },
        { keys: "Alt + 1 / 2 / 3", desc: "Jump to Scanner, Signals, or Research & Evidence" },
        { keys: "Alt + H", desc: "Open or close this Accessibility & Shortcuts guide" },
        { keys: "Left / Right Arrows", desc: "Move across tabs and inspect chart forecast days" },
      ],
    },
    tour: {
      nextBtn: "Next",
      prevBtn: "Back",
      doneBtn: "Finish",
      skipBtn: "Skip Tour",
      switchLangBtn: "हिंदी में देखें",
      switchLangLabel: "Switch tutorial and interface language to Hindi",
      fullAppTourBtn: "Full App Tour",
      progressText: "Step {{current}} of {{total}}",
      closeLabel: "Skip guided tour",
      welcomeAnnouncement: "Guided product tour started. Use Next, Back, or Skip Tour.",
      steps: {
        sidebar: {
          title: "Simple Left Navigation",
          description:
            "Switch anytime between finding opportunities, viewing buy/sell plans, practicing paper trading, and inspecting verified news evidence.",
        },
        utilities: {
          title: "Hindi, Voice Guide & Theme Controls",
          description:
            "Switch the full app between English and हिंदी, turn on the Voice Guide for spoken explanations, toggle Dark/Light mode, or replay this tour anytime.",
        },
        scannerControls: {
          title: "Pick Your Investment Timeframe",
          description:
            "Choose how long you want to track a stock (for example 7 days or 30 days) and how return is measured. Beginner defaults are ready to use.",
        },
        scannerCta: {
          title: "One-Click Market Scanner",
          description:
            "Press Find Best Opportunity to scan verified NSE stocks. You get the top model-estimated pick, downside bound, and plain-English reasons.",
        },
        signals: {
          title: "Buy / Sell Signals & Price Chart",
          description:
            "See clear action status (Buy Ready, Hold, Watch, or Exit), safe entry price range, profit target, stop-loss protection, and forecast chart.",
        },
        paperTrading: {
          title: "Risk-Free Paper Trading",
          description:
            "Practice buying and selling with ₹10,00,000 virtual money before risking real savings. Track holdings, rules, and practice history here.",
        },
        evidence: {
          title: "Verified Claims & What-If Check",
          description:
            "Inspect real sources behind every forecast, test custom market news, and protect yourself from fake or manipulated claims with two-step warnings.",
        },
        researchTabs: {
          title: "AI Debate, Scenarios & Audit Trail",
          description:
            "Compare Bull vs. Bear vs. Judge arguments, test hypothetical What-If events cleanly apart from real facts, and review full track records. Press Finish to start!",
        },
      },
      pages: {
        signalsFilter: {
          title: "Filter Signals by Stock & Mode",
          description:
            "Choose any stock and filter between Verified Baseline signals or your hypothetical What-If scenarios.",
        },
        signalsPlan: {
          title: "Action Status & Safety Bounds",
          description:
            "See whether a stock is Buy Ready, Hold, Watch, or Exit, along with its safe entry price range, target, and stop-loss protection.",
        },
        signalsChart: {
          title: "Projected Price Path (₹)",
          description:
            "Compare actual historical closing prices against the model forecast path and upper/lower risk band.",
        },
        signalsActions: {
          title: "Verify News or Practice Trade",
          description:
            "Jump straight from a signal plan to check underlying evidence sources or practice buying in Paper Trading.",
        },
        paperWorkspace: {
          title: "Select Stock for Practice Trading",
          description:
            "Pick any NSE stock to inspect its active entry range, profit goal, stop-loss level, and permitted practice share count.",
        },
        paperOrder: {
          title: "₹10,00,000 Virtual Practice Order",
          description:
            "Sign in to practice BUY or SELL orders with virtual money. No real cash is used, and risky oversized trades are automatically flagged.",
        },
        paperChartLink: {
          title: "Open Price Forecast Chart",
          description:
            "Switch back to the full chart and entry/exit rules for the selected stock in one click.",
        },
        evidenceHeader: {
          title: "Company News & Source Quality",
          description:
            "Select a company to see total claims, independent original news sources, and filtered duplicate wire copies.",
        },
        evidenceSubtabs: {
          title: "Four Transparent Research Views",
          description:
            "Move between verified Claims, 4-Agent AI Debate, isolated What-If Scenarios, and Historical Accuracy & Audit logs.",
        },
        submitClaim: {
          title: "Test Any Market Headline Safely",
          description:
            "Paste a news headline or rumor here. SignalDesk checks factual support, detects hidden prompt injection, and requires two-step warnings for fake claims.",
        },
        claimsFilters: {
          title: "Separate Facts, Disputes & Security",
          description:
            "Filter claims independently by Factual status, Official Denial/Dispute status, and Security screening status.",
        },
        debateHeader: {
          title: "Company & Live Re-Analysis",
          description:
            "Pick a company and run a fresh multi-agent debate anytime after reviewing new verified news.",
        },
        debatePanel: {
          title: "Bull, Bear, Risk & Judge Agents",
          description:
            "Read both sides clearly: why the stock might rise (Bull), why it could fall (Bear), risk metrics, and the balanced Judge verdict.",
        },
        debateActions: {
          title: "Listen or Try a What-If Scenario",
          description:
            "Listen to a beginner voice summary or jump to What-If Scenarios to see how the debate shifts under a hypothetical shock.",
        },
        scenarioPanel: {
          title: "Isolated Sandbox (Protected Facts)",
          description:
            "Real Baseline research always stays safe here. Hypothetical events never contaminate verified buy/sell signals.",
        },
        scenarioCompare: {
          title: "Baseline vs. Hypothetical Comparison",
          description:
            "Compare real verified forecasts on the left against your custom What-If scenario and price shock projections on the right.",
        },
        scenarioCreate: {
          title: "Create Scenarios & Market Shocks",
          description:
            "Combine selected claims or test sudden market price/volatility shocks safely without affecting live decisions.",
        },
        auditScorecard: {
          title: "Model Track Record & Drift Guard",
          description:
            "See how often past forecasts matched direction, whether uncertainty bounds held, and if drift protection is active.",
        },
        auditLog: {
          title: "Confirmations & Immutable Audit Trail",
          description:
            "Inspect user confirmations, hypothetical overrides, and the tamper-evident hash chain of system decisions.",
        },
      },
    },
  },
  hi: {
    common: {
      retry: "पुनः प्रयास करें",
      loadingLive: "डेटा लोड हो रहा है...",
      expand: "खोलें",
      expandDetails: "विवरण देखें",
      refresh: "ताज़ा करें",
      cancel: "रद्द करें",
      signIn: "साइन इन करें",
      register: "नया खाता बनाएं",
      signOut: "साइन आउट",
      selected: "चुना गया",
      view: "देखें",
      noData: "—",
      pleaseWait: "कृपया प्रतीक्षा करें...",
    },
    header: {
      skipToMain: "मुख्य सामग्री पर जाएं",
      backendOffline: "बैकएंड ऑफलाइन",
      signalsSuspended: "सुरक्षा जांच के कारण संकेत रुके हैं",
      signInRegister: "साइन इन / नया खाता",
      voiceGuideOn: "आवाज़ गाइड: चालू",
      voiceGuideOff: "आवाज़ गाइड: बंद",
      speakPage: "पेज सुनें",
      stopVoice: "आवाज़ रोकें",
      speedLabel: "गति",
      speedSlow: "धीमी (0.85x)",
      speedNormal: "सामान्य (1x)",
      speedFast: "तेज़ (1.2x)",
      shortcutsBtn: "सुलभता मदद (Alt+H)",
      voiceUnavailable: "आवाज़ अनुपलब्ध",
      languageGroupLabel: "भाषा चुनें",
      hindiVoiceHint:
        "सिस्टम में हिंदी वॉइस नहीं मिली — सुनने के लिए स्पष्ट हिंग्लिश वॉइस चलेगी और स्क्रीन रीडर पर शुद्ध हिंदी रहेगी।",
      themeLight: "सफ़ेद मोड",
      themeDark: "डार्क मोड",
      takeTourBtn: "गाइड टूर देखें",
      replayTourLabel: "वेबसाइट गाइड टूर दोबारा चलाएं",
      navGroupMain: "मुख्य उपकरण",
      navGroupResearch: "शोध एवं जांच",
      tabs: {
        scanner: "सर्वश्रेष्ठ अवसर खोजें",
        signals: "खरीद / बिक्री संकेत",
        paperTrading: "पेपर ट्रेडिंग",
        evidence: "शोध एवं प्रमाण",
        debate: "AI बहस (तेज़ी / मंदी)",
        scenarios: "काल्पनिक परिदृश्य",
        audit: "सटीकता एवं ऑडिट",
      },
      tabGuides: {
        scanner:
          "सर्वश्रेष्ठ अवसर खोजें पेज। अवधि चुनें और प्रमाणित एनएसई शेयरों को जांचने के लिए सर्वश्रेष्ठ अवसर खोजें बटन दबाएं।",
        signals:
          "खरीद और बिक्री संकेत पेज। यहां आप खरीद सीमा, लाभ लक्ष्य, सुरक्षा स्टॉप-लॉस, कीमत चार्ट और अभ्यास पेपर ट्रेड देख सकते हैं।",
        evidence:
          "शोध एवं प्रमाण पेज। यहां आप प्रमाणित खबरें देख सकते हैं, नई खबर जांचने के लिए डाल सकते हैं, और 4-एजेंट बहस सुन सकते हैं।",
      },
    },
    auth: {
      signInTitle: "SignalDesk AI में साइन इन करें",
      registerTitle: "नया खाता बनाएं",
      closeLabel: "साइन इन विंडो बंद करें",
      helperText:
        "खबरें जोड़ने, काल्पनिक परिदृश्य जांचने, दो-चरणीय पुष्टि करने और वर्चुअल पेपर ट्रेडिंग करने के लिए साइन इन करें।",
      errorTitle: "लॉगिन त्रुटि",
      failedFallback: "साइन इन सफल नहीं हो सका।",
      fullNameLabel: "पूरा नाम",
      emailLabel: "ईमेल पता",
      passwordLabel: "पासवर्ड (कम से कम 8 अक्षर)",
      createAccountBtn: "खाता बनाएं",
    },
    scanner: {
      title: "सर्वश्रेष्ठ अवसर खोजें",
      subtitle:
        "प्रमाणित एनएसई/बीएसई शेयरों की एक-क्लिक जांच। यह केवल शैक्षिक अनुमान है, निश्चित लाभ की गारंटी नहीं।",
      history: "पिछले परिणाम:",
      horizon: "समय अवधि",
      horizon7: "7 दिन (7D)",
      horizon30: "30 दिन (30D)",
      horizon90: "90 दिन (90D)",
      sector: "क्षेत्र (सेक्टर)",
      allSectors: "सभी क्षेत्र",
      ctaButton: "सर्वश्रेष्ठ अवसर खोजें",
      scanningBtn: "जांच हो रही है...",
      scanningBanner:
        "सभी योग्य शेयरों की तरलता, ट्रेडिंग रोक, प्रमाणित समाचार और अनुमान जांचे जा रहे हैं...",
      errorTitle: "स्कैन विफल रहा",
      loadingHistory: "पिछला स्कैन लोड हो रहा है...",
      emptyTitle: "स्कैन के लिए तैयार",
      emptyDesc: "योग्य भारतीय शेयरों की रैंकिंग देखने के लिए सर्वश्रेष्ठ अवसर खोजें दबाएं।",
      incompleteTitle: "अधूरा स्कैन",
      incompleteDesc:
        "स्कैन पूरी तरह सफल नहीं हुआ। अधूरे परिणामों को अवसर के रूप में नहीं दिखाया जाता।",
      noOppDescPrefix:
        "स्कैन किए गए किसी भी शेयर ने प्रमाणित सबूत, तरलता और न्यूनतम शुद्ध रिटर्न की शर्त पूरी नहीं की:",
      winnerTitle: "सबसे अधिक अनुमानित रिटर्न",
      samePickTitle: "सर्वोत्तम जोखिम-संतुलित (वही शेयर)",
      altTitle: "सर्वोत्तम जोखिम-संतुलित विकल्प",
      singlePickTitle: "केवल एक योग्य शेयर",
      singlePickDesc: "सभी सुरक्षा और प्रमाण जांच में केवल एक शेयर सफल हुआ।",
      coverageHeading: "स्कैन कवरेज",
      completedBadge: "पूर्ण",
      updatedLabel: "अपडेट:",
      eligible: "कुल योग्य",
      considered: "जांचे गए",
      analyzed: "विश्लेषित",
      excluded: "हटाए गए",
      excludedFor: "हटाने के कारण:",
      allStocksAccordion: "सभी जांचे गए शेयर और नियम",
      rankingCriteria: "रैंकिंग नियम:",
      riskSummary: "जोखिम सारांश:",
      colTicker: "कोड",
      colCompany: "कंपनी",
      colStatus: "स्थिति",
      colEstNet: "शुद्ध अनुमान",
      colDownside: "गिरावट जोखिम",
      colRiskAdj: "जोखिम-स्कोर",
      colDataTime: "डेटा समय",
      statusExcluded: "हटाया गया",
      statusAnalyzed: "विश्लेषित",
      viewSignalBtn: "संकेत देखें",
      evidenceBtn: "प्रमाण",
      horizonSuffix: "अवधि",
      estNetReturn: "अनुमानित शुद्ध रिटर्न",
      afterCosts: "कर और शुल्क के बाद",
      potentialDownside: "संभावित गिरावट जोखिम",
      tailRisk: "अधिकतम जोखिम सीमा",
      winProbability: "सफलता संभावना",
      verifiedEvidence: "प्रमाणित सबूत",
      verifiedSourcesUnit: "प्रमाणित स्रोत",
      scorePrefix: "स्कोर",
      keyRisks: "मुख्य जोखिम:",
      whyRanked: "यह शेयर क्यों चुना गया और अनिश्चितता नोट",
      readSummary: "सरल सारांश पढ़ें",
    },
    signals: {
      pausedTitle: "संकेत रुके हैं (विश्वसनीयता सुरक्षा)",
      pausedFallback: "सुरक्षा के लिए संकेत WAIT स्थिति में रखे गए हैं।",
      title: "खरीद / बिक्री संकेत",
      subtitle:
        "साफ खरीद सीमा, लाभ लक्ष्य, सुरक्षा स्टॉप-लॉस और पेपर-ट्रेड मात्रा। कभी अपने आप खरीदारी नहीं करता।",
      scope: "प्रकार",
      allScopes: "सभी प्रकार",
      baselineVerified: "प्रमाणित मुख्य (BASELINE)",
      scenarioWhatIf: "काल्पनिक परिदृश्य (SCENARIO)",
      stock: "शेयर",
      allStocks: "सभी शेयर",
      horizon: "अवधि",
      returnType: "रिटर्न प्रकार",
      analyzeBtn: "विश्लेषण करें:",
      analyzingBtn: "जांच हो रही है...",
      unavailableTitle: "संकेत उपलब्ध नहीं",
      rerunErrorTitle: "विश्लेषण त्रुटि",
      loadingSignals: "संकेत लोड हो रहे हैं...",
      emptyTitle: "अभी कोई संकेत नहीं",
      emptyDesc: "संकेत देखने के लिए ऊपर विश्लेषण करें या सर्वश्रेष्ठ अवसर खोजें चलाएं।",
      colStock: "शेयर",
      colScope: "प्रकार",
      colSignal: "संकेत",
      colEntryBand: "खरीद सीमा",
      colTarget: "लक्ष्य",
      colStopRisk: "स्टॉप / जोखिम",
      colNetReturn: "शुद्ध रिटर्न",
      colAction: "कार्रवाई",
      scenarioBannerStrong: "काल्पनिक परिदृश्य संकेत:",
      scenarioBannerBody: "यह उपयोगकर्ता के अनुमानों पर आधारित है, मुख्य प्रमाणित बाज़ार डेटा पर नहीं।",
      expiredStrong: "समय-सीमा समाप्त संकेत:",
      expiredBodySuffix: "नया संकेत पाने के लिए विश्लेषण करें दबाएं।",
      detailErrorTitle: "बाज़ार डेटा / अनुमान त्रुटि",
      seeEvidenceBtn: "प्रमाण देखें",
      fallbackStrong: "कैश स्नैपशॉट बैकअप:",
      fallbackBodyMid: "दिखाई गई कीमत इस स्रोत से है:",
      fallbackBodyEnd: "यह लाइव एक्सचेंज फीड नहीं है।",
      haltAlertPrefix: "इस शेयर पर ट्रेडिंग रोक या सर्किट सीमा सक्रिय है:",
      latestPrice: "ताज़ा कीमत",
      snapshotFallbackWord: "स्नैपशॉट",
      buyZone: "खरीद सीमा",
      expiresPrefix: "समाप्ति:",
      profitTarget: "लाभ लक्ष्य",
      netEstPrefix: "शुद्ध अनुमान",
      riskStop: "सुरक्षा स्टॉप",
      downsidePrefix: "गिरावट",
      maxPaperQty: "अधिकतम पेपर शेयर",
      sharesUnit: "शेयर",
      costsPrefix: "शुल्क",
      loadingChart: "कीमत चार्ट लोड हो रहा है...",
      breakdownTitle: "अनुमान और मात्रा विवरण",
      centralTarget: "मुख्य अनुमानित लक्ष्य",
      forecastBand: "अनुमान सीमा",
      grossNetReturn: "कुल / शुद्ध रिटर्न",
      virtualCapital: "वर्चुअल पूंजी",
      signInPrompt: "साइन इन करें",
      targetMoveLabel: "लक्ष्य चाल",
      lowConfidenceBadge: "कम भरोसा",
      riskRewardLabel: "जोखिम / लाभ",
      blockerHeading: "खरीद के लिए अभी क्या रुकावट है",
      grossReturnLabel: "अनुमानित कुल रिटर्न (पूर्वानुमान)",
      netReturnLabel: "अनुमानित शुद्ध रिटर्न (शुल्क के बाद)",
      estFeesLabel: "अनुमानित राउंड-ट्रिप टैक्स व शुल्क",
      estSlippageLabel: "अनुमानित स्लिपेज व स्प्रेड",
      lowConfDetails: "पर्याप्त प्रमाणित दावे और ट्रैक-रिकॉर्ड जांच पूरी होने तक मजबूत BUY संकेत सीमित रखे गए हैं।",
      slippageSpreadShort: "स्लिपेज+स्प्रेड",
      newsBackingTitle: "इस पूर्वानुमान के पीछे की ताज़ा प्रमाणित खबरें",
      newsBackingEmpty: "ताज़ा प्रमाणित खबरें लाने और पूर्वानुमान अपडेट करने के लिए विश्लेषण करें दबाएं।",
      newsSourcesWord: "स्रोत",
      heroWinChance: "अनुमानित शुल्क के बाद सकारात्मक रहने की संभावना",
      ladderTitle: "SignalDesk ने यह पूर्वानुमान कैसे बनाया",
      ladderSub: "प्रमाणित खबरों और भारतीय टैक्स/शुल्क से चरणबद्ध गणितीय गणना।",
      ladderGross: "प्रमाणित कुल मॉडल रिटर्न",
      ladderCosts: "अनुमानित टैक्स, शुल्क व स्लिपेज",
      ladderNet: "शुद्ध अनुमानित रिटर्न (शुल्क के बाद)",
      ladderDownside: "गिरावट जोखिम सीमा",
      flowTitle: "लाइव प्रमाण प्रवाह और ट्रस्ट गेट",
      flowSubtitle: "देखें कि हर खबर ट्रस्ट गेट और 4 AI एजेंट्स से होकर पूर्वानुमान तक कैसे पहुंची।",
      flowColSource: "1. स्रोत",
      flowColGate: "2. ट्रस्ट गेट",
      flowColAgents: "3. एजेंट्स",
      flowColImpact: "4. प्रभाव",
      walletHeading: "सभी स्कैन किए गए शेयर — त्वरित दृश्य",
      walletCaption: "अनुमानित शुद्ध रिटर्न के क्रम में। किसी भी शेयर बॉक्स पर क्लिक कर संकेत देखें।",
    },
    paperTrading: {
      title: "अभ्यास पेपर ट्रेडिंग (वर्चुअल)",
      signInHint:
        "भारतीय टैक्स और जोखिम सीमा के साथ ₹10,00,000 वर्चुअल पूंजी पर अभ्यास करने के लिए साइन इन करें।",
      signInBtn: "पेपर ट्रेडिंग के लिए साइन इन करें",
      cash: "नकद शेष",
      equity: "कुल मूल्य",
      drawdown: "अधिकतम गिरावट",
      portfolio: "पोर्टफोलियो",
      scopeMismatchPrefix: "इस संकेत के लिए सही",
      scopeMismatchSuffix: "पोर्टफोलियो चुनें।",
      blockedPrefix: "संकेत अभी",
      blockedSuffix: "स्थिति में है — ताज़ा करने तक इससे जुड़ा पेपर ऑर्डर बंद है।",
      side: "प्रकार",
      buy: "खरीद (BUY)",
      sell: "बिक्री (SELL)",
      qty: "मात्रा",
      order: "ऑर्डर",
      limitInr: "सीमित कीमत (₹)",
      sending: "भेजा जा रहा है...",
      simulateBuy: "अभ्यास खरीद (BUY) करें",
      simulateSell: "अभ्यास बिक्री (SELL) करें",
      errWholeQty: "कृपया शेयरों की पूरी संख्या (बिना दशमलव) दर्ज करें।",
      errQtyRange: "मात्रा 1 से 10,00,000 के बीच पूर्ण संख्या होनी चाहिए।",
      errPositiveLimit: "कृपया रुपये में सही सकारात्मक कीमत दर्ज करें।",
      errFailed: "पेपर ट्रेड पूरा नहीं हो सका।",
      rejectedPrefix: "अस्वीकृत:",
      positionsLabel: "वर्तमान शेयर",
      tradeHistoryLabel: "ट्रेड इतिहास",
      colStock: "शेयर",
      colQty: "मात्रा",
      colAvg: "औसत",
      colValue: "मूल्य",
      colPnl: "लाभ/हानि",
      colSide: "प्रकार",
      colStatus: "स्थिति",
      colPrice: "कीमत",
      colFees: "शुल्क",
      loadingPortfolio: "पोर्टफोलियो लोड हो रहा है...",
      workspaceTitle: "अभ्यास पेपर ट्रेडिंग (वर्चुअल)",
      workspaceSubtitle: "बिना असली पैसे के जोखिम के ₹10,00,000 वर्चुअल पूंजी से एनएसई शेयर खरीदने और बेचने का अभ्यास करें।",
      viewChartBtn: "चार्ट और संकेत देखें",
      noSignalForStock: "इस शेयर के लिए अभी संकेत नहीं बना है। खरीद / बिक्री संकेत पेज पर विश्लेषण चलाएं।",
      productType: "प्रकार",
      delivery: "डिलीवरी (CNC)",
      intraday: "इंट्राडे (MIS)",
      triggerPrice: "ट्रिगर (₹)",
      stopLoss: "स्टॉप-लॉस (₹)",
      takeProfit: "लक्ष्य (₹)",
      notes: "ट्रेड नोट (वैकल्पिक)",
      overrideLabel: "संकेत चेतावनी के बावजूद अभ्यास ऑर्डर लगाएं",
      allPositionsNote: "इस पोर्टफोलियो की सभी खुली पोज़िशन (ऊपर चुने गए शेयर से स्वतंत्र)",
      closeBtn: "बंद करें",
      partialSellBtn: "आंशिक बेचें",
      checkTriggersBtn: "ट्रिगर जांचें",
      pendingOrdersLabel: "लंबित / कतार में ऑर्डर",
      cancelOrderBtn: "रद्द करें",
      exportCsvBtn: "CSV डाउनलोड",
      analyticsHeading: "प्रदर्शन एवं जोखिम विश्लेषण",
      realizedPnl: "वास्तविक लाभ/हानि",
      unrealizedPnl: "अप्राप्त लाभ/हानि",
      exclFees: "बिना शुल्क",
      inclFees: "शुल्क सहित",
      winRate: "जीत दर",
      maxDdExclIncl: "अधिकतम गिरावट (बिना/सहित शुल्क)",
      newPortfolioBtn: "नया पोर्टफोलियो",
      resetPortfolioBtn: "पूंजी रीसेट करें",
      corpActionsHeading: "कॉर्पोरेट एक्शन लागू करें",
      applyCorpActionBtn: "लागू करें",
      refVsFill: "रेफ / फिल",
      portfolioNameLabel: "पोर्टफोलियो नाम",
      capitalLabel: "पूंजी (₹)",
      newCapitalLabel: "नई शुरुआती पूंजी (₹)",
      createBtn: "बनाएं",
      confirmResetBtn: "रीसेट पुष्टि करें",
      riskCapsLabel: "जोखिम सीमाएं",
      guardrailNotice: "सक्रिय BUY सीमा से बाहर खरीदने के लिए स्पष्ट पुष्टि आवश्यक है।",
      noOpenPositions: "इस पोर्टफोलियो में अभी कोई खुला शेयर नहीं है।",
      notesPlaceholder: "वैकल्पिक ट्रेड कारण लिखें...",
      stopTargetCol: "स्टॉप / लक्ष्य",
      actionsCol: "कार्रवाई",
      timeCol: "समय (IST)",
      notesCol: "नोट / ट्रिगर / स्नैपशॉट",
      avgWinLabel: "औसत लाभ (बिना/सहित शुल्क)",
      avgLossLabel: "औसत हानि (बिना/सहित शुल्क)",
      equityCurveTitle: "इक्विटी कर्व बनाम बेंचमार्क",
      portfolioInclLegend: "पोर्टफोलियो (शुल्क सहित)",
      portfolioExclLegend: "पोर्टफोलियो (बिना शुल्क)",
      benchmarkLegend: "बेंचमार्क सूचकांक",
    },
    rules: {
      heading: "संकेत नियम और स्थिति बदलाव",
      entryRule: "खरीद नियम:",
      exitInvalidation: "निकास / अमान्य नियम:",
      plainSummary: "सरल भाषा में सारांश:",
      rejectedTitle: "स्थिति बदलाव अस्वीकृत",
      targetState: "नई स्थिति चुनें",
      reasonLabel: "बदलाव का कारण",
      reasonPlaceholder: "स्थिति बदलने का कारण लिखें",
      updating: "अपडेट हो रहा है...",
      applyBtn: "स्थिति बदलें",
      terminalNote: "संकेत अंतिम स्थिति में है",
    },
    chart: {
      unavailableTitle: "कीमत और अनुमान चार्ट उपलब्ध नहीं है",
      unavailableDesc: "बैकएंड कीमत अनुमान देखने के लिए ऊपर कोई शेयर चुनें।",
      invalidTitle: "अधूरा या अमान्य चार्ट डेटा",
      invalidDesc: "बैकएंड से सही कीमत बिंदु प्राप्त नहीं हुए।",
      horizonLabel: "अवधि",
      benchmarkLabel: "बेंचमार्क",
      uncertaintyLabel: "अनिश्चितता",
      hideTable: "कीमत तालिका छुपाएं",
      viewTable: "कीमत तालिका देखें",
      histAnchor: "ऐतिहासिक संदर्भ कीमत",
      centralForecast: "मुख्य अनुमान",
      rangeLabel: "न्यूनतम–अधिकतम सीमा",
      downsideScenario: "गिरावट परिदृश्य",
      hoverHint: "अनुमान देखने के लिए बिंदु पर माउस ले जाएं या एरो कुंजी (Arrow keys) दबाएं।",
      anchorNote: "नोट: प्रारंभिक बिंदु प्रमाणित बैकएंड डेटा से है; कोई नकली कीमत नहीं बनाई गई।",
      colDay: "दिन",
      colDate: "तारीख",
      colDownside: "गिरावट (₹)",
      colLower: "न्यूनतम सीमा (₹)",
      colCentral: "मुख्य अनुमान (₹)",
      colUpper: "अधिकतम सीमा (₹)",
      centralWord: "मुख्य अनुमान",
      bandWord: "सीमा",
      downsideWord: "गिरावट",
      fallbackBadge: "कैश स्नैपशॉट बैकअप",
      speakChartBtn: "चार्ट सुनें",
      confidenceBandFmt: "अनुमान सीमा",
      grossCentralNote: "मुख्य रेखा अनुमानित शुल्क से पहले के कुल रिटर्न पर आधारित है।",
    },
    evidence: {
      title: "शोध एवं प्रमाण",
      subtitle: "प्रमाणित दावे, 4-एजेंट बहस, काल्पनिक परिदृश्य और सुरक्षित ऑडिट रिकॉर्ड।",
      company: "कंपनी चुनें",
      claimCount: "कुल दावे",
      indepSourceCount: "स्वतंत्र स्रोत",
      syndicatedCount: "कॉपी / दोहराए गए",
      tabClaims: "दावे एवं सत्यता जांच",
      tabDebate: "4-एजेंट बहस (Bull / Bear / Risk / Judge)",
      tabScenarios: "मुख्य बनाम काल्पनिक परिदृश्य",
      tabAudit: "पुष्टि इतिहास एवं ऑडिट",
      factualFilter: "सत्यता स्थिति",
      allFactual: "सभी सत्यता",
      fakeFilter: "झूठ / विवाद स्थिति",
      allFake: "सभी विवाद",
      secFilter: "सुरक्षा स्थिति",
      allSec: "सभी सुरक्षा",
      loadingClaims: "प्रमाणित दावे लोड हो रहे हैं...",
      noMatchingTitle: "कोई मिलता-जुलता दावा नहीं",
      noMatchingDesc: "फ़िल्टर साफ़ करें या ऊपर नया दावा जोड़ें।",
      loadErrorTitle: "प्रमाण लोड त्रुटि",
    },
    submitClaim: {
      heading: "लाइव समाचार / दावा जोड़ें और दोबारा विश्लेषण करें",
      badge: "लिंक एवं टेक्स्ट सुरक्षा जाँच",
      warning: "कृपया कोई गुप्त या अप्रकाशित आंतरिक जानकारी न डालें।",
      signInBtn: "दावा जोड़ने के लिए साइन इन करें",
      publisherLabel: "प्रकाशक का नाम (वैकल्पिक)",
      publisherPlaceholder: "जैसे: Reuters, NSE",
      urlLabel: "स्रोत वेब लिंक URL (वैकल्पिक)",
      contentLabel: "दावा या समाचार पाठ",
      contentPlaceholder: "खबर, फाइलिंग, अफवाह या परीक्षण दस्तावेज़ यहां पेस्ट करें...",
      noConfCheck: "इसमें कोई गुप्त या गैर-सार्वजनिक जानकारी शामिल नहीं है।",
      rerunCheck: "सबमिट करने के बाद मुख्य विश्लेषण दोबारा चलाएं",
      checkingBtn: "जांच हो रही है...",
      submitBtn: "दावा सबमिट करें",
    },
    claims: {
      listenClaim: "सुनें",
      indepTotalSuffix: "स्वतंत्र / कुल",
      indepConfLabel: "स्वतंत्र प्रमाण विश्वास",
      userConfLabel: "उपयोगकर्ता विश्वास (केवल परिदृश्य)",
      notSet: "सेट नहीं",
      securityPrefix: "सुरक्षा",
      officialDenialNote: "(केवल आधिकारिक खंडन अपने आप में अंतिम सबूत नहीं होता।)",
      noSourceFound: "कोई विश्वसनीय सहायक स्रोत नहीं मिला।",
      scenarioOnlyNote: "(उपयोगकर्ता द्वारा पुष्ट जानकारी केवल काल्पनिक परिदृश्य में लागू होती है।)",
      yourConfLabel: "आपका विश्वास स्तर",
      checkLater: "बाद में फिर जांचें",
      confirmMyself: "मैं स्वयं इसकी पुष्टि करता हूँ",
      useHypothetical: "काल्पनिक रूप से उपयोग करें",
      ignore: "अनदेखा करें",
      signInAction: "विकल्प चुनने के लिए साइन इन करें",
      twoStageBtn: "समीक्षा एवं दो-चरणीय काल्पनिक पुष्टि करें",
      signInTwoStage: "दो-चरणीय समीक्षा के लिए साइन इन करें",
      sourcesHeading: "स्रोत, समय और सत्यापन विवरण",
      published: "प्रकाशित:",
      event: "घटना:",
      collected: "एकत्रित:",
      noPassages: "कोई स्रोत अंश संलग्न नहीं है।",
      recheckBtn: "पुनः जांचें",
      attachEvidenceBtn: "नया प्रमाण जोड़ें",
      independentBadge: "स्वतंत्र स्रोत",
      syndicatedBadge: "कॉपी (सिंडिकेटेड)",
      sourceLink: "स्रोत लिंक",
      urlBlocked: "लिंक अवरुद्ध",
      stanceLabel: "दृष्टिकोण (Stance)",
      conclusiveLabel: "निर्णायक रूप से झूठा साबित हुआ",
      passageLabel: "प्रमाण पाठ (Passage)",
      submitEvidenceBtn: "प्रमाण सबमिट करें",
    },
    debate: {
      heading: "4-एजेंट शोध बहस",
      running: "चल रहा है...",
      runRefresh: "बहस चलाएं / ताज़ा करें",
      emptyTitle: "अभी बहस तैयार नहीं हुई",
      emptyDesc: "Bull, Bear, Risk और Judge एजेंट के तर्क देखने के लिए बहस चलाएं दबाएं।",
      estNetLabel: "शुद्ध अनुमान",
      sourcesUnit: "स्रोत",
      baselineScopeBtn: "मुख्य तथ्य",
      scenarioScopeBtn: "काल्पनिक योजना",
      scenarioActiveNote: "आपकी काल्पनिक (What-If) योजना पर बहस जारी है (मुख्य डेटा सुरक्षित है)।",
      testInScenarioBtn: "काल्पनिक परिदृश्य में जांचें",
      roles: {
        BULL: "सकारात्मक पक्ष (BULL)",
        BEAR: "नकारात्मक पक्ष (BEAR)",
        RISK: "जोखिम जांच (RISK)",
        JUDGE: "निर्णायक निष्कर्ष (JUDGE)",
      },
    },
    scenarios: {
      heading: "मुख्य बनाम काल्पनिक (What-If) परिदृश्य",
      infoBanner:
        "मुख्य परिणाम केवल प्रमाणित तथ्यों से सुरक्षित रहते हैं। काल्पनिक अनुमान अलग परिदृश्य में जांचे जाते हैं।",
      signInBtn: "काल्पनिक परिदृश्य जांचने के लिए साइन इन करें",
      baselineProtected: "मुख्य परिणाम (सुरक्षित)",
      scenarioHypothetical: "काल्पनिक परिदृश्य (What-If)",
      runDebateFirst: "मुख्य अनुमान बनाने के लिए पहले AI बहस चलाएं:",
      price: "अनुमानित लक्ष्य",
      projectedTarget: "अनुमानित लक्ष्य",
      startPricePrefix: "शुरुआती भाव:",
      estReturn: "अनुमानित रिटर्न",
      downside: "गिरावट जोखिम",
      uncertainty: "अनिश्चितता",
      scenPrice: "परिदृश्य लक्ष्य",
      scenReturn: "परिदृश्य रिटर्न",
      diffPrefix: "मुख्य से अंतर:",
      whyChangedTitle: "अंक क्यों बदले?",
      whyChangedNote:
        "परिदृश्य के केवल नाम से शेयर कीमत नहीं बदलती — अप्रमाणित या उपयोगकर्ता दावे जोड़ने पर अनिश्चितता बढ़ती है और मॉडल रिटर्न घटता है, या लागू किया गया बाज़ार झटका असर डालता है।",
      openInDebateBtn: "AI बहस में देखें",
      noScenariosYet: "अभी कोई परिदृश्य नहीं बना है। नीचे नया बनाएं।",
      newScenario: "नया परिदृश्य बनाएं",
      nameLabel: "नाम",
      namePlaceholder: "जैसे: ब्याज दर वृद्धि परीक्षण",
      includeClaims: "दावे शामिल करें (वैकल्पिक)",
      notesLabel: "नोट्स (वैकल्पिक)",
      createBtn: "परिदृश्य बनाएं",
      shockHeading: "बाज़ार झटका (Market Shock) लागू करें या रद्द करें",
      shockName: "झटके का नाम",
      priceShock: "कीमत बदलाव (-0.6 से +0.6)",
      volMult: "उतार-चढ़ाव गुणांक",
      sentDelta: "भावना बदलाव",
      descLabel: "विवरण",
      applyShockBtn: "झटका लागू करें",
      withdrawReason: "रद्द करने का कारण",
      invalidateBtn: "परिदृश्य रद्द करें",
    },
    audit: {
      heading: "ट्रैक रिकॉर्ड एवं सटीकता",
      calibrated: "सटीकता प्रमाणित",
      uncalibrated: "डेटा जांच जारी",
      evaluated: "जांचे गए अनुमान",
      dirAcc: "सही दिशा %",
      covRate: "सीमा सटीकता",
      driftScore: "सटीकता भटकाव",
      realizedPrice: "वास्तविक कीमत (₹)",
      benchReturn: "बाज़ार बेंचमार्क रिटर्न",
      realizedAt: "समय (वैकल्पिक)",
      recordOutcomeBtn: "परिणाम दर्ज करें",
      trailHeading: "पुष्टि इतिहास एवं सुरक्षा रिकॉर्ड",
      chainValid: "रिकॉर्ड श्रृंखला सुरक्षित (SHA-256)",
      chainTampered: "श्रृंखला से छेड़छाड़!",
      auditLoadErr: "ऑडिट लोड त्रुटि",
      loadingAudit: "रिकॉर्ड लोड हो रहा है...",
      userConfsHeading: "उपयोगकर्ता पुष्टि रिकॉर्ड",
      noConfsYet: "अभी तक कोई पुष्टि दर्ज नहीं की गई है।",
      fullLedger: "संपूर्ण सत्यापन इतिहास लॉग",
      colSeq: "क्रम",
      colAction: "कार्रवाई",
      colClaim: "दावा",
      colTime: "समय",
      colResource: "संसाधन",
      colScope: "प्रकार",
      colHash: "हैश",
      warmingThresholdFmt: "न्यूनतम जांच संख्या",
      driftWindowLabel: "भटकाव अवधि",
      autoPaperNote: "बंद किए गए पेपर ट्रेड अपने आप ट्रैक रिकॉर्ड में दर्ज हो जाते हैं।",
    },
    twoStage: {
      stage1Title: "चरण 1 चेतावनी — विवादित या गलत साबित दावा",
      stage2Title: "चरण 2 अंतिम पुष्टि — केवल काल्पनिक परीक्षण के लिए",
      closeLabel: "पुष्टि विंडो बंद करें",
      loadingStage1: "प्रमाण और एकल-उपयोग सुरक्षा टोकन लाया जा रहा है...",
      prepFailTitle: "पुष्टि तैयारी विफल",
      rejectedTitle: "बैकएंड ने पुष्टि अस्वीकार की",
      evidenceVerPrefix: "प्रमाण संस्करण v",
      officialDenialNote:
        "नोट: कंपनी का आधिकारिक खंडन दर्ज है, जो बिना स्वतंत्र सबूत के अंतिम प्रमाण नहीं माना जाता।",
      warningContradicted: "चेतावनी: यह जानकारी खंडित या विवादित है",
      originalClaim: "मूल दावा",
      evidenceCountPrefix: "सहायक / विरोधी प्रमाण",
      noPassages: "कोई प्रमाण अंश संलग्न नहीं मिला।",
      publishedPrefix: "प्रकाशित:",
      origEvidenceLink: "मूल प्रमाण देखें",
      unsafeUrl: "स्रोत लिंक असुरक्षित या अनुपलब्ध",
      expiresPrefix: "पुष्टि टोकन समाप्ति:",
      dontUseBtn: "इस जानकारी का उपयोग न करें",
      continueBtn: "काल्पनिक मानकर आगे बढ़ें",
      finalWarningTitle: "अंतिम चेतावनी — स्पष्ट सहमति आवश्यक",
      confWeightPrefix: "आपका काल्पनिक विश्वास वजन",
      ackText:
        "मैं स्पष्ट रूप से स्वीकार करता हूँ कि यह जानकारी गलत या विवादित पाई गई है, और मैं केवल अलग काल्पनिक परिदृश्य परीक्षण की अनुमति माँग रहा हूँ।",
      backBtn: "प्रमाण पर वापस जाएं",
      discardBtn: "हटा दें",
      verifyingBtn: "बैकएंड से सत्यापन हो रहा है...",
      authorizeBtn: "दूसरा चरण पक्का करें और काल्पनिक अनुमति दें",
    },
    badges: {
      signalStates: {
        BUY_CONDITION_MET: "खरीद शर्त पूरी (BUY)",
        HOLD: "होल्ड रखें (HOLD)",
        WATCH: "निगरानी में (WATCH)",
        EXIT_CONDITION_MET: "निकास शर्त पूरी (EXIT)",
        RECHECK_REQUIRED: "पुनः जांच जरूरी",
        WAIT: "प्रतीक्षा (WAIT)",
        EXPIRED: "समय समाप्त",
        CLOSED: "बंद (CLOSED)",
        NO_SIGNAL: "कोई संकेत नहीं",
      },
      factualStatuses: {
        VERIFIED: "सत्यता: प्रमाणित",
        CONTRADICTED: "सत्यता: खंडित (गलत)",
        USER_CONFIRMED: "सत्यता: उपयोगकर्ता द्वारा पुष्ट (स्वतंत्र नहीं)",
        UNVERIFIED: "सत्यता: अप्रमाणित",
      },
      fakeStatuses: {
        CONFIRMED_FALSE: "विवाद: झूठा साबित",
        OFFICIALLY_DENIED: "विवाद: आधिकारिक खंडन",
        DISPUTED: "विवाद: विवादित",
        NONE: "विवाद: कोई नहीं",
      },
      securityStatuses: {
        CLEAN: "सुरक्षा: सुरक्षित",
        INJECTION_DETECTED: "सुरक्षा: छिपा निर्देश पकड़ा गया",
        QUARANTINED: "सुरक्षा: क्वारंटीन (अलग किया)",
        BLOCKED: "सुरक्षा: अवरुद्ध",
      },
      scopes: {
        BASELINE: "मुख्य प्रमाणित (BASELINE)",
        SCENARIO: "काल्पनिक (SCENARIO)",
      },
    },
    options: {
      horizons: {
        "7D": "7 दिन (7D)",
        "30D": "30 दिन (30D)",
        "90D": "90 दिन (90D)",
      },
      returnDefs: {
        TOTAL_RETURN: "कुल रिटर्न (लाभांश सहित)",
        PRICE_RETURN: "केवल कीमत रिटर्न (PRICE_RETURN)",
      },
      orderTypes: {
        MARKET: "मार्केट ऑर्डर (ताज़ा भाव)",
        LIMIT: "लिमिट ऑर्डर (तय भाव)",
      },
      stances: {
        SUPPORTS: "समर्थन (SUPPORTS)",
        CONTRADICTS: "खंडन (CONTRADICTS)",
        OFFICIAL_DENIAL: "आधिकारिक खंडन",
        DISPUTED: "विवादित (DISPUTED)",
      },
      sectors: {
        "Banking & Financial Services": "बैंकिंग एवं वित्तीय सेवाएं",
        "Consumer Tech": "कंज्यूमर टेक",
        "Energy & Conglomerate": "ऊर्जा एवं समूह",
        FMCG: "दैनिक उपभोक्ता वस्तुएं (FMCG)",
        "Information Technology": "सूचना प्रौद्योगिकी (IT)",
        Pharmaceuticals: "फार्मास्युटिकल्स (दवाइयां)",
      },
      sessionStatuses: {
        OPEN: "बाज़ार खुला है",
        CLOSED: "बाज़ार बंद है",
        PRE_OPEN: "प्री-ओपन सत्र",
        POST_CLOSE: "पोस्ट-क्लोज़ सत्र",
      },
      scanOutcomes: {
        OPPORTUNITY_FOUND: "अवसर मिला",
        NO_RELIABLE_OPPORTUNITY: "कोई विश्वसनीय अवसर नहीं",
        RUNNING: "स्कैन जारी",
        COMPLETED: "पूर्ण",
        FAILED: "विफल",
      },
      factual: {
        VERIFIED: "प्रमाणित (VERIFIED)",
        CONTRADICTED: "खंडित / गलत (CONTRADICTED)",
        UNVERIFIED: "अप्रमाणित (UNVERIFIED)",
        USER_CONFIRMED: "उपयोगकर्ता पुष्ट (USER_CONFIRMED)",
      },
      fake: {
        NONE: "कोई विवाद नहीं (NONE)",
        OFFICIALLY_DENIED: "आधिकारिक खंडन",
        DISPUTED: "विवादित (DISPUTED)",
        CONFIRMED_FALSE: "झूठा साबित",
      },
      security: {
        CLEAN: "सुरक्षित (CLEAN)",
        INJECTION_DETECTED: "छिपा निर्देश पकड़ा गया",
        QUARANTINED: "क्वारंटीन (अलग किया)",
        BLOCKED: "अवरुद्ध (BLOCKED)",
      },
    },
    accessibility: {
      title: "दृष्टिबाधित उपयोगकर्ता सहायता एवं कीबोर्ड शॉर्टकट",
      intro:
        "कीबोर्ड शॉर्टकट या आवाज़ गाइड की मदद से बिना स्क्रीन देखे भी पूरा शेयर स्कैन, संकेत, चार्ट, समाचार जांच और पेपर ट्रेडिंग उपयोग करें।",
      closeLabel: "सुलभता सहायता बंद करें",
      colShortcut: "शॉर्टकट",
      colAction: "कार्य",
      srNote: "NVDA / JAWS / TalkBack स्क्रीन रीडर लाइव घोषणाएं सक्रिय हैं।",
      doneBtn: "ठीक है",
      shortcuts: [
        { keys: "Alt + V", desc: "स्वचालित आवाज़ गाइड चालू या बंद करें" },
        { keys: "Alt + R", desc: "पूरे वर्तमान पेज और सभी आंकड़ों को सुनें" },
        { keys: "Alt + S / Esc", desc: "बोलना तुरंत रोकें" },
        { keys: "Alt + L", desc: "पूरी वेबसाइट की भाषा हिंदी और अंग्रेजी के बीच बदलें" },
        { keys: "Alt + 1 / 2 / 3", desc: "स्कैनर, संकेत, या शोध एवं प्रमाण पेज पर जाएं" },
        { keys: "Alt + H", desc: "यह सुलभता और शॉर्टकट मदद विंडो खोलें या बंद करें" },
        { keys: "Left / Right Arrows", desc: "टैब बदलें और चार्ट की भविष्य की कीमतें सुनें" },
      ],
    },
    tour: {
      nextBtn: "अगला",
      prevBtn: "पीछे",
      doneBtn: "समाप्त करें",
      skipBtn: "टूर छोड़ें",
      switchLangBtn: "Switch to EN",
      switchLangLabel: "टूर और पूरी वेबसाइट को अंग्रेजी में बदलें",
      fullAppTourBtn: "पूरा ऐप टूर",
      progressText: "चरण {{current}} / {{total}}",
      closeLabel: "गाइड टूर बंद करें",
      welcomeAnnouncement: "वेबसाइट गाइड टूर शुरू हो गया है। अगला, पीछे या टूर छोड़ें चुनें।",
      steps: {
        sidebar: {
          title: "आसान साइड नेविगेशन",
          description:
            "यहाँ से एक क्लिक में सर्वश्रेष्ठ शेयर खोजने, खरीद/बिक्री संकेत, अभ्यास पेपर ट्रेडिंग और प्रमाणित समाचार जांच पेज पर जाएं।",
        },
        utilities: {
          title: "हिंदी भाषा, आवाज़ गाइड और थीम",
          description:
            "पूरी वेबसाइट को हिंदी या English में बदलें, बोलकर समझाने वाला आवाज़ गाइड चालू करें, डार्क/सफ़ेद मोड चुनें, या यह टूर फिर से देखें।",
        },
        scannerControls: {
          title: "निवेश की समय-सीमा चुनें",
          description:
            "तय करें कि आप कितने दिनों (जैसे 7 या 30 दिन) के लिए शेयर परखना चाहते हैं। नए उपयोगकर्ताओं के लिए आसान विकल्प पहले से सेट हैं।",
        },
        scannerCta: {
          title: "एक क्लिक में शेयर स्कैन करें",
          description:
            "प्रमाणित एनएसई शेयरों को परखने के लिए यह मुख्य बटन दबाएं। आपको सबसे बेहतर शेयर, संभावित जोखिम और आसान कारण दिखेंगे।",
        },
        signals: {
          title: "खरीद / बिक्री संकेत और चार्ट",
          description:
            "यहाँ शेयर की स्थिति (खरीदें, रुकें, बेचें), सुरक्षित खरीद सीमा, मुनाफ़ा लक्ष्य, स्टॉप-लॉस सुरक्षा और भविष्य की कीमत का चार्ट दिखता है।",
        },
        paperTrading: {
          title: "बिना जोखिम पेपर ट्रेडिंग अभ्यास",
          description:
            "असली पैसा लगाए बिना ₹10,00,000 वर्चुअल पूंजी से खरीद-बिक्री सीखें और अपने अभ्यास पोर्टफोलियो का रिकॉर्ड देखें।",
        },
        evidence: {
          title: "प्रमाणित खबरें और तथ्य जांच",
          description:
            "हर अनुमान के पीछे के असली समाचार स्रोत देखें, नई खबर जांचने के लिए जोड़ें और दो-चरणीय चेतावनी से झूठी खबरों से बचें।",
        },
        researchTabs: {
          title: "AI बहस, काल्पनिक परिदृश्य और ऑडिट",
          description:
            "तेज़ी बनाम मंदी एजेंट की बहस समझें, काल्पनिक घटनाओं का अलग से परीक्षण करें और पूरा सटीकता रिकॉर्ड देखें। शुरू करने के लिए समाप्त दबाएं!",
        },
      },
      pages: {
        signalsFilter: {
          title: "शेयर और मोड के अनुसार संकेत चुनें",
          description:
            "कोई भी शेयर चुनें और प्रमाणित वास्तविक संकेतों या अपने काल्पनिक परिदृश्यों के बीच फ़िल्टर करें।",
        },
        signalsPlan: {
          title: "खरीद / बिक्री स्थिति और सुरक्षा नियम",
          description:
            "देखें कि शेयर अभी खरीदें, रोकें, इंतज़ार करें या बेचें स्थिति में है, साथ ही सुरक्षित खरीद कीमत, लक्ष्य और स्टॉप-लॉस देखें।",
        },
        signalsChart: {
          title: "भविष्य की अनुमानित कीमत का चार्ट (₹)",
          description:
            "पिछली वास्तविक कीमतों के साथ मॉडल का केंद्रीय अनुमान और ऊपर-नीचे का जोखिम दायरा साफ़ देखें।",
        },
        signalsActions: {
          title: "प्रमाण जांचें या पेपर ट्रेड अभ्यास करें",
          description:
            "इसी शेयर की खबरें देखने के लिए शोध पेज पर जाएं या वर्चुअल पूंजी से खरीदने के लिए पेपर ट्रेडिंग खोलें।",
        },
        paperWorkspace: {
          title: "अभ्यास के लिए शेयर चुनें",
          description:
            "कोई भी एनएसई शेयर चुनकर उसकी खरीद सीमा, मुनाफ़ा लक्ष्य, स्टॉप-लॉस और अनुमत अभ्यास मात्रा देखें।",
        },
        paperOrder: {
          title: "₹10,00,000 वर्चुअल अभ्यास ऑर्डर",
          description:
            "असली पैसा लगाए बिना BUY या SELL का अभ्यास करने के लिए साइन इन करें। अधिक जोखिम वाले ऑर्डर पर सिस्टम तुरंत चेतावनी देता है।",
        },
        paperChartLink: {
          title: "पूरा कीमत चार्ट देखें",
          description:
            "एक क्लिक में चुने हुए शेयर के पूरे चार्ट और खरीद/बिक्री नियमों पर वापस जाएं।",
        },
        evidenceHeader: {
          title: "कंपनी की खबरें और स्रोत गुणवत्ता",
          description:
            "कंपनी चुनकर देखें कि कुल कितने दावे हैं, कितने स्वतंत्र मूल समाचार स्रोत हैं और कितनी नक़ली/दोहराई गई प्रतियां हैं।",
        },
        evidenceSubtabs: {
          title: "चार पारदर्शी शोध विभाग",
          description:
            "प्रमाणित समाचार, 4-एजेंट AI बहस, काल्पनिक परिदृश्य और सटीकता ऑडिट के बीच आसानी से बदलें।",
        },
        submitClaim: {
          title: "कोई भी नई खबर सुरक्षित जांचें",
          description:
            "अपनी खबर या चर्चा यहाँ डालें। सिस्टम तथ्यों की जांच करता है, छिपे हैक निर्देश रोकता है और झूठी खबर पर दो-चरणीय चेतावनी देता है।",
        },
        claimsFilters: {
          title: "तथ्य, विवाद और सुरक्षा अलग-अलग देखें",
          description:
            "समाचारों को प्रमाणित/अप्रमाणित, आधिकारिक खंडन और सुरक्षा जांच के आधार पर अलग-अलग फ़िल्टर करें।",
        },
        debateHeader: {
          title: "कंपनी चुनें और विश्लेषण ताज़ा करें",
          description:
            "नई प्रमाणित खबरें जोड़ने के बाद किसी भी समय 4-एजेंट AI बहस दोबारा चलाएं।",
        },
        debatePanel: {
          title: "तेज़ी, मंदी, जोखिम और निर्णायक एजेंट",
          description:
            "दोनों पक्ष आसान भाषा में पढ़ें: शेयर क्यों बढ़ सकता है (तेज़ी), क्या खतरा है (मंदी), जोखिम स्कोर और अंतिम निष्कर्ष।",
        },
        debateActions: {
          title: "आवाज़ में सुनें या काल्पनिक जांच करें",
          description:
            "पूरी बहस आवाज़ गाइड से सुनें या काल्पनिक परिदृश्य में जाकर देखें कि किसी नई घटना से नतीजा कैसे बदलता है।",
        },
        scenarioPanel: {
          title: "सुरक्षित काल्पनिक सैंडबॉक्स",
          description:
            "आपके काल्पनिक परीक्षण यहाँ अलग रहते हैं — असली प्रमाणित खरीद/बिक्री संकेतों पर इनका कोई असर नहीं पड़ता।",
        },
        scenarioCompare: {
          title: "असली बनाम काल्पनिक तुलना",
          description:
            "बाईं तरफ सुरक्षित असली अनुमान और दाईं तरफ अपने काल्पनिक परिदृश्य व बाज़ार झटके का अंतर तुलना करें।",
        },
        scenarioCreate: {
          title: "नया परिदृश्य और झटका परीक्षण",
          description:
            "चुने गए दावों या कीमत में अचानक गिरावट/तेज़ी का सुरक्षित परीक्षण करें बिना असली डेटा बदले।",
        },
        auditScorecard: {
          title: "मॉडल सटीकता और ड्रिफ्ट सुरक्षा",
          description:
            "देखें कि पिछले अनुमान दिशा में कितने सही रहे और क्या सटीकता सुरक्षा गार्ड सक्रिय है।",
        },
        auditLog: {
          title: "उपयोगकर्ता पुष्टि और छेड़छाड़-रहित ऑडिट",
          description:
            "अपनी पिछली पुष्टियां और हर सिस्टम निर्णय का सुरक्षित हैश-चेन रिकॉर्ड यहाँ देखें।",
        },
      },
    },
  },
};
