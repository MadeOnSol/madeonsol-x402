export { followTokens, walletTrades } from './early-subscriptions.js';
import { MadeOnSolEarlyStream, type EarlyStreamOptions } from './early-stream.js';
import { MadeOnSolDexStream, type DexStreamOptions } from './dex-stream.js';
export { MadeOnSolDexStream, dexFrameKey, type DexStreamOptions, type DexStreamFilters, type DexStreamSubscription, type DexStreamFrame, type DexTradeData } from './dex-stream.js';
export { MadeOnSolEarlyStream, expandEarlyFrame, type EarlyStreamOptions, type EarlyCursor, type EarlyFrame } from './early-stream.js';
export type { EarlyWalletList, EarlyWalletListSummary, EarlyWalletListControl, EarlyWalletListResult, EarlyChannel, EarlyAmountField, EarlyAmountFilter, EarlyStreamFilters, EarlyEventFormat, EarlySubscribeControl, EarlyUpdateControl, EarlyObservationBase, EarlyWalletLabel, EarlyDeployObservationData, EarlyTradeObservationData, EarlyLiquidityCreatePoolObservationData, EarlyLiquidityAddObservationData, EarlyLiquidityRemoveObservationData, EarlyLiquidityObservationData, EarlyMigrationObservationData, EarlyLockSchedule, EarlyLockObservationData, EarlyTokenAmountChangeObservationData, EarlyTokenFreezeObservationData, EarlyTokenAuthorityObservationData, EarlyTokenChangeObservationData, EarlyObservationData, EarlyOutcomeData } from './types.js';
import { type SolanaPaymentPolicy } from "./solana-payment.js";
import { type PaidResultProvenance, type RecoveryOptions } from "./x402-recovery.js";
export { SolanaPaymentBudget, type SolanaPaymentPolicy, type SolanaPaymentProposal } from "./solana-payment.js";
export { X402PaymentError, readPaidResult, x402RequestHash, recoveryMessage, paymentIdFromProof, classifyPaidResponse, PAYMENT_RECOVERY_HEADER, type PaidResultProvenance, type RecoveryOptions, } from "./x402-recovery.js";
import type { KolFeedParams, KolFeedResponse, KolCoordinationParams, KolCoordinationResponse, KolLeaderboardParams, KolLeaderboardResponse, KolPairsParams, KolPairsResponse, KolTimingParams, KolTimingResponse, KolHotTokensParams, KolHotTokensResponse, KolEntryOrderParams, KolEntryOrderResponse, KolCompareParams, KolCompareResponse, KolAlertsParams, KolAlertsResponse, DeployerAlertsParams, DeployerAlertsResponse, DeployerTrajectoryResponse, DiscoveryResponse, CreateWebhookParams, UpdateWebhookParams, Webhook, WebhookWithSecret, WebhookDeliverySummary, UpdatedWebhook, WebhookDelivery, WebhookTestResult, WebhookTestOptions, StreamToken, StreamSessionsResponse, StreamSessionEvictResponse, AlphaLeaderboardParams, AlphaLeaderboardResponse, AlphaWalletResponse, AlphaLinkedResponse, TokenCapTableResponse, TokenBuyerQualityResponse, TokenRiskSingleResponse, TokenBatchRiskResponse, TokenBundleResponse, TokenInsiderFlowResponse, TokenPoolsResponse, TokenDepthParams, TokenDepthResponse, TokenHoldersResponse, TokenHoldersParams, TokenLocksParams, TokenLocksResponse, TokenLocksFeedParams, TokenLocksFeedResponse, TokenIntelligenceParams, TokenIntelligenceResponse, SellQuoteParams, SellQuoteResponse, TokenUnlocksParams, TokenUnlocksResponse, TokenFeeSharesResponse, TokenFeeClaimsParams, TokenFeeClaimsResponse, TokenSurgesParams, TokenSurgesResponse, DeployerHistoryResponse, DeployerAsOfResponse, DeployerRewardsResponse, DeployerActivityResponse, DeployerActivityParams, DeployerStatsResponse, DeployerLeaderboardParams, DeployerLeaderboardResponse, DeployerProfileResponse, DeployerTokensParams, DeployerTokensResponse, DeployerAlertStatsParams, DeployerAlertStatsResponse, BestTokensParams, BestTokensResponse, RecentBondsParams, RecentBondsResponse, CandlesParams, CandlesResponse, TokenFlowParams, TokenFlowResponse, CopyTradeSubscription, CopyTradeCreateParams, CopyTradeCreateResponse, CopyTradeUpdateParams, CopyTradeUpdateResponse, CopyTradeRuleWarning, CopyTradeSignalsParams, CopyTradeSignalsResponse, SignalInboxParams, SignalInboxResponse, SignalInboxAckParams, SignalInboxAckResponse, CoordinationAlertRule, CoordinationAlertCreateParams, CoordinationAlertUpdateParams, CoordinationAlertListResponse, CoordinationAlertCreateResponse, FirstTouchesParams, FirstTouchesResponse, FirstTouchSubscription, FirstTouchSubscriptionCreateParams, FirstTouchSubscriptionUpdateParams, FirstTouchSubscriptionListResponse, FirstTouchSubscriptionCreateResponse, WalletTrackerListResponse, WalletTrackerAddResponse, WalletTrackerUpdateResponse, WalletTrackerTradesParams, WalletTrackerTradesResponse, WalletTrackerSummaryParams, WalletTrackerSummaryResponse, MeResponse, TokensListParams, TokensListResponse, AlmostBondedParams, AlmostBondedResponse, WalletStatsResponse, WalletPnlResponse, WalletPositionsResponse, WalletHoldingsParams, WalletHoldingsResponse, WalletTradesParams, WalletTradesResponse, PriceAlertCreateParams, PriceAlertUpdateParams, PriceAlertListResponse, PriceAlertCreateResponse, PriceAlertGetResponse, PriceAlertUpdateResponse, PriceAlertDeleteResponse, PriceAlertEventsParams, PriceAlertEventsResponse, ScoutLeaderboardParams, KolConsensusResponse, PeakHistoryResponse, CoordinationHistoryParams, TokenSnapshotResponse, SignalPerformanceResponse, SignalsCatalogResponse, WalletBatchClassifyResponse, TokenTradesParams, TokenTradesResponse, TokenTopTradersParams, TokenTopTradersResponse, SniperRecentParams, SniperRecentResponse, SniperByDeployerResponse } from "./types.js";
import { MadeOnSolStream } from "./stream.js";
import { type SolanaTerminalWatchOptions } from "./terminal.js";
import type { TerminalTokenView as TerminalTokenViewType } from "./terminal-watch.js";
export { createSolanaTerminalWatch, terminalStreamPort } from "./terminal.js";
export { createTerminalTokenView, TerminalTokenView } from "./terminal-watch.js";
export { planTerminalWatch, TERMINAL_MODULE_COSTS } from "./terminal-policy.js";
export type { SolanaTerminalWatchOptions } from "./terminal.js";
export type { TerminalView, TerminalViewOptions, TerminalStreamPort, TerminalStreamFrame, TerminalSnapshotResponse, TerminalModuleResponse, TerminalPhase, TerminalContinuityStatus, TerminalContinuity } from "./terminal-watch.js";
export type { TerminalModule, TerminalTier, TerminalWatchPlan } from "./terminal-policy.js";
import type { StreamClientOptions } from "./stream.js";
export { MadeOnSolStream, STREAM_CHANNELS } from "./stream.js";
export { watchTokenTrades, tokenTradeId, type TokenTradesFeed, type TokenTradesFeedOptions, type TokenTradesFeedRest, type TokenTradesBackfillReport } from "./token-trades-feed.js";
export type { StreamClientOptions, StreamChannel, StreamEventName, StreamEvent, StreamLifecycleEvent, StreamWarning, StreamCursor, StreamReplayResult, StreamGap, StreamFatal, StreamSubscription, StreamSubscribeOptions, } from "./stream.js";
export type { KolTrade, KolStrategy, KolFeedParams, KolFeedResponse, KolCoordinationToken, KolCoordinationParams, KolCoordinationResponse, KolLeaderboardEntry, KolLeaderboardSort, KolLeaderboardParams, KolLeaderboardResponse, KolPair, KolPairsParams, KolPairsResponse, KolTimingData, KolTimingParams, KolTimingResponse, HotToken, KolHotTokensParams, KolHotTokensResponse, KolEntryOrderEntry, KolEntryOrderParams, KolEntryOrderResponse, KolCompareProfile, KolCompareOverlapToken, KolCompareParams, KolCompareResponse, KolAlert, KolAlertType, KolAlertWindow, KolAlertSeverity, KolAlertsParams, KolAlertsResponse, TrajectoryData, DeployerTrajectoryResponse, DeployerAlert, DeployerAlertsParams, DeployerAlertsResponse, DiscoveryEndpoint, DiscoveryResponse, WebhookEvent, WebhookFilters, Webhook, WebhookWithSecret, WebhookCondition, WebhookDeliverySummary, UpdatedWebhook, CreateWebhookParams, UpdateWebhookParams, WebhookDelivery, WebhookTestResult, WebhookTestOptions, StreamToken, StreamSession, StreamSessionsResponse, StreamSessionEvictResponse, AlphaPeriod, AlphaSort, AlphaLeaderboardParams, AlphaLeaderboardEntry, AlphaLeaderboardResponse, AlphaWalletSummary, AlphaWalletToken, AlphaWalletResponse, AlphaLinkedWallet, AlphaLinkedResponse, BuyerQualityConfidence, BuyerQualitySignal, CapTableBuyer, CapTableSummary, TradeCoverage, TokenCapTableResponse, TokenBuyerQualityResponse, TokenRiskBand, TokenRiskStatus, TokenRiskFactor, TokenRiskInputs, TokenRiskDev, TokenRiskResponse, TokenBatchRiskError, TokenBatchRiskResult, TokenBatchRiskResponse, TokenRiskUnavailableResponse, TokenRiskAssessment, LpBurnStatus, DeployerHistoryStatus, TradeEligibility, LeaderboardUniverse, TokenSnapshotDeployer, TokenSnapshotKolActivity, KolEntryOrderUnavailableResponse, BundleKind, BundleSummary, BundleWallet, TokenBundleResponse, TokenInsiderFlowResponse, InsiderFlowWindow, InsiderFlowCohort, InsiderFlowNullReason, TokenPool, TokenPoolsSummary, TokenPoolsResponse, TokenDepthParams, TokenDepthQuote, TokenDepthToMovePrice, TokenDepthPoolBase, TokenDepthPool, TokenDepthUnsupportedPool, TokenDepthResponse, TokenHolderLabel, TokenHolder, TokenHolderExcluded, TokenHoldersConcentration, TokenHoldersResponse, TokenHoldersParams, TokenHolderWalletFlags, WalletFlagsMeta, UpgradeHint, WalletFlagLabelCoverage, DeployerLaunches24h, TokenLockProgram, TokenLockKind, TokenLockStatus, TokenUnlockEventKind, TokenLockToken, TokenLockNextUnlock, TokenLockProvider, TokenLockExplorer, TokenLockTranche, TokenLock, TokenLockFeedEntry, TokenLocksSummary, TokenLocksParams, TokenLocksResponse, TokenLocksFeedParams, TokenIntelligenceModuleId, TokenIntelligenceModuleStatus, TokenIntelligenceParams, TokenIntelligenceHistoricalCompleteness, TokenIntelligenceModule, TokenIntelligenceBudget, TokenIntelligenceResponse, SellQuoteParams, SellQuoteVenue, SellQuoteResponse, TokenFeedPagination, TokenLocksFeedPagination, TokenFeedStreamPointer, TokenLocksFeedResponse, TokenUnlocksWithin, TokenUnlocksParams, TokenUnlockEvent, TokenUnlocksResponse, TokenLockStreamEvent, TokenLockLifecycleEventName, TokenUnlockKind, TokenLockLifecycleFilters, TokenLockLifecycleBase, TokenLockClaimedEvent, TokenLockCancelledEvent, TokenLockClosedEvent, TokenLockUpdatedEvent, TokenUnlockScheduleEvent, TokenLockLifecycleEvent, TokenCandlesFilters, TokenCandleClosedEvent, TokenCandleUpdateEvent, TokenRiskEventName, TokenRiskFilters, TokenRiskAuthorityChangedEvent, TokenRiskSupplyInflatedEvent, TokenRiskInputsSnapshot, TokenRiskEvent, WalletScoreEventName, WalletScoresFilters, WalletScoreSource, DeployerTierChangeValue, DeployerTierChangedEvent, KolScoreState, KolScoreStateChangedEvent, TokenBundlesFilters, TokenBundleClusterEvent, TokenBundleExitEvent, PositionWarningType, PositionWarningsFilters, PositionWarningBundleExitDetail, PositionWarningKolSellSolanaDetail, PositionWarningKolSellRhcDetail, PositionWarningUnlockSolanaDetail, PositionWarningUnlockRhcDetail, PositionWarningLiquidityRemovedDetail, PositionWarningDevSellDetail, PositionWarningEvent, PositionStatusEvent, WalletScoreEvent, TokenFeeEventType, TokenFeeShareEntry, TokenFeeSocialIdentity, TokenFeeShareholder, TokenFeeSharingConfig, TokenFeeShareHistoryEntry, TokenFeeDistribution, TokenFeeSharesResponse, TokenFeeClaimsParams, TokenFeePayout, TokenFeeClaimEvent, TokenFeeClaimsResponse, TokenFeeClaimStreamEvent, TokenSurgeKind, TokenSurgeTier, TokenSurgeBirthSource, TokenSurgeBaselineSource, TokenSurgeTapeSource, TokenSurgeRiskFlag, TokenSurgeDeployerTier, TokenSurgeTape, TokenSurgeKol, TokenSurgeEarlyBuyers, TokenSurgeDeployer, TokenSurgeEvent, TokenSurgeOutcome, TokenSurgeFeedEntry, TokenSurgesParams, TokenSurgeStatsRow, TokenSurgeStats, TokenSurgesResponse, TokenSurgeStreamEvent, DeployerHistorySnapshot, DeployerHistoryResponse, DeployerAsOfSnapshot, DeployerAsOfResponse, DeployerRewardsResponse, DeployerActivityResponse, DeployerActivityParams, DeployerActivityEvent, DeployerActivityEventType, DeployerActivityFamilyCoverage, DeployerActivityHistoryPlan, DeployerActivityRange, DeployerStatsResponse, DeployerLeaderboardParams, DeployerLeaderboardResponse, DeployerProfileResponse, DeployerProfile, DeployerTokensParams, DeployerTokensResponse, DeployerAlertStatsParams, DeployerAlertStatsResponse, BestTokensParams, BestTokensResponse, RecentBondsParams, RecentBondsResponse, RecentBondDeployer, TokenRiskSingleResponse, TradeHistoryMeta, DeployerTrajectorySnapshot, McDeltaFields, CandleTimeframe, CandlesParams, Candle, CandlesResponse, TokenFlowWindow, TokenFlowParams, TokenFlowResponse, CopyTradeAction, CopyTradeSizingMode, CopyTradeDeliveryMode, CopyTradeSubscription, CopyTradeCreateParams, CopyTradeUpdateParams, CopyTradeCreateResponse, CopyTradeUpdateResponse, CopyTradeRuleWarning, CopyTradeSignal, CopyTradeSignalsParams, CopyTradeSignalsResponse, SignalInboxParams, SignalInboxResponse, SignalInboxAckParams, SignalInboxAckResponse, SignalInboxItem, SignalInboxProduct, SignalPushErrorCode, CoordinationDeliveryMode, CoordinationAlertRule, CoordinationAlertCreateParams, CoordinationAlertUpdateParams, CoordinationAlertListResponse, CoordinationAlertCreateResponse, ScoutTier, FirstTouchesParams, FirstTouchEvent, FirstTouchesResponse, FirstTouchSubscriptionFilters, FirstTouchSubscription, FirstTouchSubscriptionCreateParams, FirstTouchSubscriptionUpdateParams, FirstTouchSubscriptionListResponse, FirstTouchSubscriptionCreateResponse, KolCoordinationKol, WalletTrackerEntry, WalletTrackerListResponse, WalletTrackerAddResponse, WalletTrackerUpdateResponse, WalletTrackerAction, WalletTrackerEventType, WalletTrackerTradesParams, WalletTrackerTrade, WalletTrackerTradesResponse, WalletTrackerSummaryParams, WalletTrackerSummaryStats, WalletTrackerSummaryResponse, WalletStats, WalletFlags, WalletStatsResponse, WalletTopToken, RealizedPnlCompleteness, RealizedPnlIncompleteReason, RealizedStatus, WalletTradingStyle, WalletDeployerTierEntry, WalletDeployerBreakdown, WalletRecentTrade, WalletPnlSummary, WalletPnlCurvePoint, WalletClosedPosition, WalletOpenPosition, WalletPnlResponse, WalletPositionsResponse, WalletHoldingsParams, WalletHoldingsResponse, Holding, WalletTradesParams, WalletTrade, WalletTradesResponse, WalletStandoutTrade, WalletBiggestMiss, WalletVerdictTone, WalletVerdict, WalletDerivedStats, PriceAlertDeliveryMode, PriceAlertStatus, PriceAlert, PriceAlertCreateParams, PriceAlertUpdateParams, PriceAlertListResponse, PriceAlertCreateResponse, PriceAlertGetResponse, PriceAlertUpdateResponse, PriceAlertDeleteResponse, PriceAlertEvent, PriceAlertEventsParams, PriceAlertEventsResponse, ScoutLeaderboardSort, ScoutLeaderboardParams, KolConsensusResponse, KolConsensus, PeakHistoryResponse, PeakHistory, CoordinationHistoryParams, TokenSnapshotTopBuyer, TokenSnapshot, TokenSnapshotResponse, TokenProjectMetadata, TokenProjectFieldSource, TokenProjectWebsiteCheck, SignalName, SignalPerformanceBucket, SignalPerformanceHistoryPoint, SignalPerformanceResponse, SignalsCatalogEntry, SignalsCatalogResponse, AlmostBondedSort, AlmostBondedParams, AlmostBondedToken, AlmostBondedResponse, SniperFootprint, DumpClusterStats, WalletClassification, WalletBatchClassifyResponse, TokenTradesParams, TokenTrade, TradeRawAmounts, TradeEventFacts, TokenTradesResponse, TokenTopTradersParams, TokenTopTrader, TokenTopTradersResponse, TokenTopTradersDataContract, TopTradersEvidence, SniperRecentParams, SniperDeploy, SniperRecentResponse, SniperByDeployerResponse, } from "./types.js";
export interface MadeOnSolClientOptions {
    /** MadeOnSol API key — get one free at https://madeonsol.com/pricing. */
    apiKey?: string;
    /** Base58-encoded Solana private key for x402 USDC micropayments (for AI agents). */
    privateKey?: string;
    /** Required for keyless payments; explicit trusted merchant and spending limits. */
    paymentPolicy?: SolanaPaymentPolicy;
    /**
     * PAY-05 recovery bounds for a paid call whose answer was lost or is still
     * pending (same proof + PAYMENT-RECOVERY; never a new payment, no budget).
     */
    recovery?: RecoveryOptions;
    /** API base URL (default: https://madeonsol.com) */
    baseUrl?: string;
}
/**
 * x402-prefixed paths this client calls that have NO keyless x402 route: the
 * server does not offer them for keyless purchase (unavailable or retired).
 * They work with an API key (the prefix is rewritten to `/api/v1/`); in x402
 * (private-key) mode the method throws before any network call or payment.
 * `{param}` stands for one path segment.
 */
export declare const X402_UNAVAILABLE_PATHS: readonly string[];
/**
 * Thrown in x402 (private-key) mode by a method whose path is in
 * {@link X402_UNAVAILABLE_PATHS}. Same name as the Robinhood Chain SDK's error.
 */
export declare class KeylessNotAvailableError extends Error {
    readonly path: string;
    constructor(path: string);
}
/** The unavailable template `path` matches, or null when x402 serves it. */
export declare function x402UnavailablePath(path: string): string | null;
/**
 * Reads `X-Payment-Charged` (server 2026-12-10): `false` on a free x402 answer
 * (verified, never settled), `true` when the header says so or a settlement
 * (PAYMENT-RESPONSE) came back, otherwise null.
 */
export declare function paymentCharged(res: Response): boolean | null;
/** Most mints a keyless batch call accepts (server bound). */
export declare const X402_BATCH_MAX = 50;
/** @deprecated Use MadeOnSolClient instead */
export interface MadeOnSolX402Options {
    privateKey: string;
    paymentPolicy: SolanaPaymentPolicy;
    baseUrl?: string;
}
export declare class MadeOnSolX402 {
    private paidFetch;
    private baseUrl;
    private authMode;
    private authHeaders;
    private ready;
    private paymentBudget?;
    private recovery?;
    /**
     * x402 mode: provenance of the last paid answer (payment id, original vs
     * deferred, live vs stored replay, paid/generated times, body sha256). A
     * `deferred` answer was produced AFTER the payment and is not data from paidAt.
     */
    lastPaidResult: PaidResultProvenance | null;
    /**
     * x402 mode: whether the last call was charged, from the server's
     * `X-Payment-Charged` header. `false` = a free answer (e.g. a sell quote no
     * venue could serve): the payment was verified but never settled. `true` = the
     * header said so, or the answer carried a settlement (PAYMENT-RESPONSE).
     * `null` = API-key mode, or no signal in the response.
     */
    lastCharged: boolean | null;
    get authorizedAmountAtomic(): string;
    constructor(opts: MadeOnSolX402Options | MadeOnSolClientOptions);
    private initX402;
    private request;
    /** Real-time KOL trade feed from 1,000+ tracked wallets. */
    kolFeed(params?: KolFeedParams): Promise<KolFeedResponse>;
    /** KOL convergence signals — tokens being accumulated by multiple KOLs. */
    kolCoordination(params?: KolCoordinationParams): Promise<KolCoordinationResponse>;
    /** KOL performance rankings by PnL and win rate. */
    kolLeaderboard(params?: KolLeaderboardParams): Promise<KolLeaderboardResponse>;
    /** KOL affinity matrix — which KOLs frequently co-trade the same tokens. */
    kolPairs(params?: KolPairsParams): Promise<KolPairsResponse>;
    /** KOL momentum tokens — tokens with accelerating KOL buy interest. */
    kolHotTokens(params?: KolHotTokensParams): Promise<KolHotTokensResponse>;
    /** Tokens ranked by KOL buy volume. Sub-hour periods require PRO/ULTRA. */
    kolTrendingTokens(params?: {
        period?: string;
        min_kols?: number;
        limit?: number; /** REST only (0-10000); the x402 route rejects a non-zero offset (400 param_not_supported_on_x402). */
        offset?: number;
    }): Promise<unknown>;
    /** Ranked KOL first-buyer order for a token. PRO+ adds percentile_pnl_7d. */
    kolTokenEntryOrder(mint: string, params?: KolEntryOrderParams): Promise<KolEntryOrderResponse>;
    /** Side-by-side comparison of 2-5 KOL wallets. PRO+ adds overlap tokens (30d). */
    kolCompareWallets(params: KolCompareParams): Promise<KolCompareResponse>;
    /** Live KOL alert feed — consensus clusters, fresh-token buys, heating-up wallets. */
    kolAlertsRecent(params?: KolAlertsParams): Promise<KolAlertsResponse>;
    /** Real-time alerts from elite Pump.fun deployers. */
    deployerAlerts(params?: DeployerAlertsParams): Promise<DeployerAlertsResponse>;
    /**
     * Universal wallet stats for any Solana wallet (90d window) plus cross-product
     * flags (KOL / alpha / deployer). **x402: $0.005**
     * @param address Base58 wallet address.
     */
    walletStats(address: string): Promise<WalletStatsResponse>;
    /**
     * Full FIFO cost-basis PnL: realized + unrealized SOL, profit factor, max
     * drawdown, hold-time stats, daily UTC PnL curve, closed positions sorted
     * by pnl desc, open positions hydrated with live prices from mc-tracker.
     * Cached server-side — cache hits return immediately. **x402: $0.02**
     */
    walletPnl(address: string): Promise<WalletPnlResponse>;
    /**
     * Open positions only — lighter slice of `walletPnl`. Shares the same cache.
     * **x402: $0.01**
     */
    walletPositions(address: string): Promise<WalletPositionsResponse>;
    /**
     * Cursor-paginated raw trades for any wallet. Filter by action / token_mint /
     * since-until. Default limit 100, max 500. Cursor is stable across DESC
     * pagination. Since 2026-08-16 each trade also carries `price_sol`/`price_usd`
     * (that trade's executed price, `sol_amount / token_amount`) and
     * `market_price_sol`/`market_price_usd` (canonical pool price near its slot) —
     * this route previously returned amounts and no price at all.
     * **x402: $0.005**
     */
    walletTrades(address: string, params?: WalletTradesParams): Promise<WalletTradesResponse>;
    /**
     * v1.9 — Scout leaderboard: top KOLs ranked by scout score, first-touch frequency,
     * and swarm attraction rate. PRO+ (was ULTRA until 2026-09-12).
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    scoutLeaderboard(params?: ScoutLeaderboardParams): Promise<unknown>;
    /**
     * v1.9 — Coordination history: past coordination alert fires with token, score, KOL count.
     * PRO+ (was ULTRA until 2026-09-12).
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    coordinationHistory(params?: CoordinationHistoryParams): Promise<unknown>;
    /**
     * v1.9 — KOL consensus on a token: how many KOLs bought/sold, exit rate,
     * net flow, median entry MC. ULTRA gets individual wallet arrays.
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    kolConsensus(mint: string): Promise<KolConsensusResponse>;
    /**
     * v1.9 — Peak MC history for a token: ATH, decline from peak, MC at bond
     * and at 1h/6h/24h/7d after bond.
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    peakHistory(mint: string): Promise<PeakHistoryResponse>;
    /** Token risk score (0–100, higher = riskier) with a per-factor breakdown — risk evidence for your own policy, not a verdict. */
    tokenRisk(mint: string): Promise<TokenRiskSingleResponse>;
    /**
     * Bundle-cohort holdings for a token — `held_pct_of_supply` (net held / supply) is the headline "are the bundlers still holding?" read.
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    tokenBundle(mint: string): Promise<TokenBundleResponse>;
    /**
     * Trade-flow aggregate for a token — organic-vs-fake volume read: unique
     * wallets/buyers/sellers, buy/sell counts + SOL, net SOL, and a
     * `trades_per_wallet` wash-trading proxy. PRO/ULTRA for keyed callers.
     * **v1.21: now x402-payable** — the old keyed-only guard is gone. **x402: $0.01**
     * @param mint Token mint (base58).
     * @param params `window` ("1h" | "24h", default "1h").
     */
    tokenFlow(mint: string, params?: TokenFlowParams): Promise<TokenFlowResponse>;
    /**
     * v1.21 — OHLCV candles for any tracked token, aggregated from the 1-minute
     * base. All timeframes (1m/5m/15m/1h/4h/1d), up to 30 days of history.
     * **x402: $0.01**
     * @param params `tf`, `limit` (1–1000), `from`/`to` (ISO 8601).
     */
    tokenCandles(mint: string, params?: CandlesParams): Promise<CandlesResponse>;
    /**
     * v1.21 — Launchpad tokens approaching graduation (pump.fun + LetsBonk
     * LaunchLab) — bonding progress %, velocity (Δprogress/min), ETA to bond,
     * liquidity, authority flags, deployer reputation tier. Ranked by velocity.
     * **x402: $0.01**
     */
    almostBonded(params?: AlmostBondedParams): Promise<AlmostBondedResponse>;
    /**
     * v1.21 — The wallets that made (or lost) the most on a token, ranked by
     * realized PnL or ROI (up to 25). Each trader is enriched with KOL identity
     * and alpha-wallet reputation (win rate, bot confidence) so you can tell
     * smart money from bots. **x402: $0.02**
     * @param params `limit` (1–25), `sort` ("pnl" | "roi"), `window_days` (1–180), `min_bought_sol`.
     */
    tokenTopTraders(mint: string, params?: TokenTopTradersParams): Promise<TokenTopTradersResponse>;
    /**
     * v1.21 — Early-buyer cap table: the first 10 non-deployer buyers with entry
     * size/time, realized PnL, exit status, bundle/KOL/alpha flags, plus a 0–100
     * buyer-quality score with confidence and signal. **x402: $0.02**
     */
    tokenCapTable(mint: string): Promise<TokenCapTableResponse>;
    /** Up to 100 current owners, subject to the source coverage. */
    tokenHolders(mint: string, params?: TokenHoldersParams): Promise<TokenHoldersResponse>;
    tokenBundleShare(mint: string, params?: {
        window?: "1h" | "6h" | "24h";
        min_wallets?: number;
    }): Promise<unknown>;
    /**
     * Early deploy observations; ULTRA/BUSINESS/ENTERPRISE API key required.
     * Keyless mode throws KeylessNotAvailableError before a request or payment.
     * Observed instructions are not execution proof; no guaranteed lead time.
     */
    sniperRecent(params?: SniperRecentParams): Promise<SniperRecentResponse>;
    /**
     * v1.21 — Deployer bond-rate trajectory — current + longest streaks, rolling
     * 10-token bond rates, improving/declining trend, deploy cadence, recovery
     * speed, best/worst stretches. **x402: $0.01**
     * @param params `include: "daily_snapshots"` adds 90 days of daily stats.
     */
    deployerTrajectory(wallet: string, params?: {
        include?: "daily_snapshots";
    }): Promise<DeployerTrajectoryResponse>;
    /** Early-buyer quality score (dump-cluster exposure, recycled wallets, smart money) + live Signal Scorecard efficacy. */
    tokenBuyerQuality(mint: string): Promise<TokenBuyerQualityResponse>;
    /** Live token snapshot — price, market cap, FDV, liquidity, primary DEX, KOL buyer activity. **x402: $0.005** */
    token(mint: string): Promise<TokenSnapshotResponse>;
    /**
     * Up to 50 token snapshots in one call, same per-token shape as {@link token}.
     * Keyless: `GET /api/x402/token/batch?mints=a,b,c`; API key: `POST /api/v1/token/batch`.
     * The list (1-50 base58 mints) is checked before any payment. **x402: $0.01**
     */
    tokenBatch(mints: string[]): Promise<unknown>;
    /**
     * Per-venue liquidity map: up to 150 pools with DEX, quote mint, liquidity,
     * last price and activity, plus a fragmentation `summary`. **x402: $0.005**
     */
    tokenPools(mint: string): Promise<TokenPoolsResponse>;
    /**
     * Cursor-paginated trade tape for one token, newest first (`next_cursor`).
     * Filter by `action`, `wallet` and a `since`/`until` unix-seconds window
     * (default: the full history, see `coverage.history_start`). **x402: $0.005**
     */
    tokenTrades(mint: string, params?: TokenTradesParams): Promise<TokenTradesResponse>;
    /**
     * Exact sell quote per venue for `amount` RAW token units: NET of fees, in the
     * quote mint's raw units, a snapshot at `as_of_slot`
     * (`price_semantics: "snapshot_not_guaranteed"`). A venue that cannot be proven
     * is `status: "refused"` with a closed `reason` and null amounts. **x402: $0.01**;
     * when no venue can quote (`status: "refused"`) the answer is free
     * (`lastCharged === false`, header `X-Payment-Charged: false`). The amount is
     * checked before any payment.
     */
    sellQuote(mint: string, params: SellQuoteParams): Promise<SellQuoteResponse>;
    /**
     * Verified CURRENT on-chain holdings (SPL, Token-2022 and SOL) read from the
     * chain, priced from our data, with the trade-derived `transfer_delta`.
     * `limit` 1-500 (default 200), `min_value_usd`. **x402: $0.01**
     */
    walletHoldings(address: string, params?: WalletHoldingsParams): Promise<WalletHoldingsResponse>;
    /** Signal Scorecard — out-of-sample, machine-readable reliability for a named signal. `history` adds the per-day drift series. */
    signalPerformance(name: string, params?: {
        history?: boolean;
    }): Promise<SignalPerformanceResponse>;
    /** Free — catalog of available signals (name, methodology, performance endpoint). */
    signals(): Promise<SignalsCatalogResponse>;
    /** Free discovery endpoint — lists all available endpoints and prices. */
    discovery(): Promise<DiscoveryResponse>;
}
/** Create a client with API key auth (simplest option). */
export declare function createClient(apiKeyOrPrivateKey: string, baseUrl?: string, paymentPolicy?: SolanaPaymentPolicy): MadeOnSolX402;
interface MadeOnSolRESTOptions {
    /** MadeOnSol API key — get one free at https://madeonsol.com/pricing. */
    apiKey: string;
    /** API base URL (default: https://madeonsol.com) */
    baseUrl?: string;
}
/** Rate-limit headers exposed alongside every successful response. */
export interface RateLimitInfo {
    limit: number | null;
    remaining: number | null;
    reset: number | null;
    requestId: string | null;
}
/**
 * REST API client for webhook management, WebSocket streaming tokens, alpha
 * intelligence, token quality, copy-trade rules, and wallet tracker.
 * Requires a Pro or Ultra subscription for most endpoints.
 */
export declare class MadeOnSolREST {
    private baseUrl;
    private headers;
    /** Last response's rate-limit headers (X-RateLimit-*, X-Request-Id). */
    lastRateLimit: RateLimitInfo;
    constructor(opts: MadeOnSolRESTOptions);
    private request;
    /** Create a webhook. Returns the webhook with HMAC secret (only shown once). */
    createWebhook(params: CreateWebhookParams): Promise<{
        webhook: WebhookWithSecret;
        note: string;
    }>;
    /** List all your webhooks. */
    listWebhooks(): Promise<{
        webhooks: Array<Webhook & {
            delivery_summary?: WebhookDeliverySummary;
        }>;
    }>;
    /** Get webhook detail with recent delivery log. */
    getWebhook(id: number): Promise<{
        webhook: Webhook;
        recent_deliveries: WebhookDelivery[];
    }>;
    /** Update a webhook (URL, events, filters, or re-enable). */
    updateWebhook(id: number, params: UpdateWebhookParams): Promise<{
        webhook: UpdatedWebhook;
    }>;
    /** Delete a webhook permanently. */
    deleteWebhook(id: number): Promise<{
        deleted: boolean;
    }>;
    /**
     * Send a test payload to verify your webhook URL. Pass `{ event }` to choose
     * which of the webhook's subscribed events is sampled (default: the first).
     */
    testWebhook(webhookId: number, options?: WebhookTestOptions): Promise<WebhookTestResult>;
    /** KOL entry/exit timing profile — hold duration, exit speed, activity patterns. */
    kolTiming(wallet: string, params?: KolTimingParams): Promise<KolTimingResponse>;
    /** Deep per-wallet PnL breakdown — equity curve, risk metrics, positions. */
    kolPnl(wallet: string, params?: {
        period?: string;
    }): Promise<unknown>;
    /** Real-time KOL trade feed from 1,000+ tracked wallets. */
    kolFeed(params?: KolFeedParams): Promise<KolFeedResponse>;
    /** KOL convergence signals — tokens being accumulated by multiple KOLs. */
    kolCoordination(params?: KolCoordinationParams): Promise<KolCoordinationResponse>;
    /** KOL performance rankings by PnL and win rate. */
    kolLeaderboard(params?: KolLeaderboardParams): Promise<KolLeaderboardResponse>;
    /** KOL affinity matrix — which KOLs frequently co-trade the same tokens. */
    kolPairs(params?: KolPairsParams): Promise<KolPairsResponse>;
    /** KOL momentum tokens — tokens with accelerating KOL buy interest. */
    kolHotTokens(params?: KolHotTokensParams): Promise<KolHotTokensResponse>;
    /** Tokens ranked by KOL buy volume. Sub-hour periods require PRO/ULTRA. */
    kolTrendingTokens(params?: {
        period?: string;
        min_kols?: number;
        limit?: number; /** REST only (0-10000); the x402 route rejects a non-zero offset (400 param_not_supported_on_x402). */
        offset?: number;
    }): Promise<unknown>;
    /** Ranked KOL first-buyer order for a token. PRO+ adds percentile_pnl_7d. */
    kolTokenEntryOrder(mint: string, params?: KolEntryOrderParams): Promise<KolEntryOrderResponse>;
    /**
     * Every stored KOL trade on one token, newest first (keyset paged with
     * next_cursor). BASIC: 5-minute delay, 20 rows. Trades below the KOL
     * persistence floor are not stored. GET /kol/tokens/{mint}/trades
     */
    kolTokenTrades(mint: string, params?: {
        limit?: number;
        action?: "buy" | "sell";
        kol?: string;
        since?: string;
        cursor?: string;
    }): Promise<unknown>;
    /** Side-by-side comparison of 2-5 KOL wallets. PRO+ adds overlap tokens (30d). */
    kolCompareWallets(params: KolCompareParams): Promise<KolCompareResponse>;
    /** Live KOL alert feed — consensus clusters, fresh-token buys, heating-up wallets. */
    kolAlertsRecent(params?: KolAlertsParams): Promise<KolAlertsResponse>;
    /** Real-time alerts from elite Pump.fun deployers. */
    deployerAlerts(params?: DeployerAlertsParams): Promise<DeployerAlertsResponse>;
    /** Bulk token snapshot for up to 50 mints — cheaper than N sequential token() calls. */
    tokenBatch(mints: string[]): Promise<unknown>;
    /** Bulk buyer-quality score for up to 50 mints. */
    tokensBatchBuyerQuality(mints: string[]): Promise<unknown>;
    /** Recent deploys from one specific tracked deployer wallet. */
    sniperByDeployer(wallet: string, params?: {
        limit?: number;
    }): Promise<SniperByDeployerResponse>;
    /** List your custom sniper watchlist (tracked deployer wallets). ULTRA/BUSINESS/ENTERPRISE. */
    sniperWatchlist(): Promise<unknown>;
    /** Add one or many deployer wallets to your sniper watchlist. ULTRA/BUSINESS/ENTERPRISE. */
    sniperWatchlistAdd(params: {
        wallet?: string;
        wallets?: string[];
        label?: string;
    }): Promise<unknown>;
    /** Remove a deployer wallet from your sniper watchlist. ULTRA/BUSINESS/ENTERPRISE. */
    sniperWatchlistRemove(wallet: string): Promise<unknown>;
    /** Deployer skill curve — streaks, rolling bond rate, improvement trend. */
    deployerTrajectory(wallet: string, params?: {
        include?: "daily_snapshots";
    }): Promise<DeployerTrajectoryResponse>;
    /**
     * Ecosystem-wide deployer stats — how many deployers are tracked, how many
     * signals fired today, and the chain-wide bond rate, plus a per-tier count.
     * `GET /deployer-hunter/stats`
     */
    deployerStats(): Promise<DeployerStatsResponse>;
    /**
     * Deployer reputation leaderboard, ranked by bonding rate, recent form,
     * total bonded, or last deploy. Unranked deployers are excluded.
     *
     * Read `bonding_rate` (lifetime) against `recent_bond_rate` (rolling): a
     * large gap is the signal, not either number alone. `runner_rate` only means
     * something once `labeled_tokens >= 3`.
     * `GET /deployer-hunter/leaderboard`
     */
    deployerLeaderboard(params?: DeployerLeaderboardParams): Promise<DeployerLeaderboardResponse>;
    /**
     * One deployer's profile — tier, lifetime and recent bond rates, totals,
     * best-token peak MC, and `runner_rate` (share of labeled tokens that ran
     * rather than dumped; gate on `labeled_tokens >= 3`). An untracked wallet
     * returns HTTP 200 with `is_deployer: false` and `deployer: null`, not a 404;
     * the counters (`total_tokens_deployed`, `total_bonded`, ...) live under `deployer`.
     * `GET /deployer-hunter/{wallet}`
     * @param wallet Deployer wallet (base58).
     */
    deployerProfile(wallet: string): Promise<DeployerProfileResponse>;
    /**
     * Every token deployed by one wallet, paginated, with deploy/bond timestamps,
     * time-to-bond and peak MC. `GET /deployer-hunter/{wallet}/tokens`
     * @param wallet Deployer wallet (base58).
     */
    deployerTokens(wallet: string, params?: DeployerTokensParams): Promise<DeployerTokensResponse>;
    /**
     * Deployer alert volume over a lookback window, with bond-rate and
     * MC-multiplier distributions broken out per tier — for sizing and
     * monitoring your deployer-hunter usage.
     * `GET /deployer-hunter/alert-stats`
     */
    deployerAlertStats(params?: DeployerAlertStatsParams): Promise<DeployerAlertStatsResponse>;
    /**
     * Best-performing recent tokens from ranked (non-unranked) deployers, by
     * peak MC multiple over the alert price.
     * `GET /deployer-hunter/best-tokens`
     */
    deployerBestTokens(params?: BestTokensParams): Promise<BestTokensResponse>;
    /**
     * Tokens from tracked deployers that just graduated to Raydium. Poll
     * incrementally: pass the previous response's `next_since` back as `since`
     * to get only what bonded after it.
     * `GET /deployer-hunter/recent-bonds`
     */
    deployerRecentBonds(params?: RecentBondsParams): Promise<RecentBondsResponse>;
    /**
     * A deployer's daily reputation time-series — backtest "was this deployer elite
     * when it launched token X?" without look-ahead bias. Each snapshot carries the
     * `tier`, `is_tracked` flag, and that day's cumulative `total_deployed` /
     * `total_bonded`, `bonding_rate`, `recent_bond_rate`, `avg_peak_mc`, and
     * `best_token_peak_mc`. `limit` (1–365, default 90) bounds the number of days.
     * PRO/ULTRA only.
     */
    deployerHistory(wallet: string, opts?: {
        limit?: number;
    }): Promise<DeployerHistoryResponse>;
    /**
     * A deployer's reputation exactly as it stood on `date` (default today, UTC) —
     * the latest write-on-change snapshot at or before it, so a backtest sees only
     * what was knowable then. `snapshot.snapshot_date` can predate `date`
     * (write-on-change); `snapshot.carried: true` marks that. No snapshot at or
     * before `date` → `as_of: false, snapshot: null` — nothing is ever synthesized.
     * `date` must be >= 2026-04-07 and not in the future. PRO/ULTRA only.
     */
    deployerAsOf(wallet: string, opts?: {
        date?: string;
    }): Promise<DeployerAsOfResponse>;
    /**
     * pump.fun creator-fee rewards for a wallet, answered two ways that are never
     * merged: `collected` (what actually reached the wallet — direct vault claims
     * kept 90 days, social-handle claims, shareholder payouts on any token) and
     * `attributed` (every payout on the tokens it deployed, split `to_self`/
     * `to_others` + `redirected_pct`). Works for non-deployers too
     * (`is_deployer: false`, `attributed` empty). PRO/ULTRA only.
     */
    deployerRewards(wallet: string): Promise<DeployerRewardsResponse>;
    /**
     * A deployer wallet's activity timeline: launches, its own dev buys/sells,
     * creator transfers, fee claims, funding in and capital out, windowed on each
     * event's own time (window PRO 30 d, ULTRA 365 d, BUSINESS unbounded; page
     * size clamped to 100 / 100 / 500). History is online-only for now: read
     * `coverage.families.<f>.complete` / `archive_required_before` and
     * `plan.history.archive_only` before treating an empty range as "nothing
     * happened". PRO+, KEYED (v1) only. New in 3.2.0.
     */
    deployerActivity(wallet: string, opts?: DeployerActivityParams): Promise<DeployerActivityResponse>;
    /**
     * Issue your WebSocket streaming token. Stream tokens never expire (since
     * 2026-08-27): every call returns the same token until your subscription
     * lapses or you pass `{ rotate: true }`, which replaces it (the previous
     * value keeps working for 60 s). `expires_at` / `next_refresh_at` are always
     * `null` — the server never rotates on its own and never sends
     * `token_refresh` unless you rotated. A `4001` close means "mint again"
     * (lapsed or rotated), never a timer. Authenticate the handshake with
     * `Authorization: Bearer <token>` (`?token=` still works, masked in logs).
     */
    getStreamToken(opts?: {
        rotate?: boolean;
    }): Promise<StreamToken>;
    /** ULTRA+ ShredPrism early-stream client; `early_ws_url` must be present in token discovery. */
    earlyStream(opts: Omit<EarlyStreamOptions, 'getToken'>): MadeOnSolEarlyStream;
    /**
     * ULTRA+ Solana DEX firehose client (`dex_ws_url`). Re-subscribes with an ascending ring
     * replay after a reconnect, drops trades it already delivered and reports a `gap` status
     * when the ring cannot reach back to the last delivered trade.
     */
    dexStream(opts: Omit<DexStreamOptions, 'getToken'>): MadeOnSolDexStream;
    /**
     * Open a managed real-time WebSocket stream. Handles the token fetch (the
     * token does not expire; `getStreamToken()` is called on every (re)connect),
     * auto-reconnect with backoff, heartbeat liveness, and typed events for you.
     *
     * @example
     * const stream = client.stream();
     * stream.on("kol:trade", (t) => console.log(t));
     * stream.subscribe(["kol:trades", "deployer:alerts"]);
     */
    stream(opts?: Omit<StreamClientOptions, "getToken">): MadeOnSolStream;
    /**
     * List your live WebSocket sessions across both stream services (ws-streaming
     * + dex-stream). Reflects in-memory connection state, so every listed slot is
     * evictable via {@link streamSessionKill}. Useful when a deploy overlap leaves
     * a ghost socket holding your slot and reconnects hit the 4002 connection
     * limit. PRO/ULTRA only.
     */
    streamSessions(): Promise<StreamSessionsResponse>;
    /**
     * Terminate one of your own live WebSocket sessions by id and free its
     * connection slot immediately — the self-serve fix for a 4002 lockout after a
     * deploy overlap. `id` is the session id from {@link streamSessions}. Throws
     * on a non-positive-integer id (400) or when no live session with that id
     * belongs to your key (404). PRO/ULTRA only.
     */
    streamSessionKill(id: number | string): Promise<StreamSessionEvictResponse>;
    /**
     * v1.7 — Inspect your account: tier, daily/burst quota state, subscription
     * expiry, and per-feature usage. Use `quota.daily.remaining` for self-throttling
     * without parsing rate-limit headers.
     */
    me(): Promise<MeResponse>;
    /**
     * v1.7 — Filtered, sortable token directory (PRO+). Default `min_liq=2000`
     * skips phantom-MC dust (set 0 to disable). Computed filters
     * (`min_volume_1h_usd`, `max_mev_share_pct`, `mc_change_1h_*`) over-fetch
     * and post-filter — `pagination.post_filtered=true` flags this.
     */
    tokensList(params?: TokensListParams): Promise<TokensListResponse>;
    /**
     * v1.17 — Pre-bond pump.fun tokens approaching graduation, ranked by velocity
     * (Δprogress/min) — "95% and accelerating" beats "92% stalled". Each token is
     * enriched with its deployer's reputation tier. `progress_pct` comes from
     * on-chain real_token_reserves depletion; `velocity_pct_per_min` is null until
     * a 5m snapshot exists; `eta_minutes` is a linear projection. PRO/ULTRA only.
     */
    almostBonded(params?: AlmostBondedParams): Promise<AlmostBondedResponse>;
    /** Top statistically profitable early-buyer wallets. BASIC=25, PRO=100, ULTRA=500. */
    alphaLeaderboard(params?: AlphaLeaderboardParams): Promise<AlphaLeaderboardResponse>;
    /** Full alpha profile for one wallet: per-token breakdown + bot signals. ULTRA only. */
    alphaWallet(wallet: string): Promise<AlphaWalletResponse>;
    /** Wallets behaviorally linked to this one (co-bought 3+ tokens within 2s). ULTRA only. */
    alphaLinked(wallet: string): Promise<AlphaLinkedResponse>;
    /** First non-deployer early buyers for a token, enriched with PnL/KOL/bot flags. PRO=10, ULTRA=20. */
    tokenCapTable(mint: string, params?: {
        limit?: number; /** ULTRA+: every early buyer's current balance, all or 503 */
        verify_current_balances?: boolean; /** KOL buyers' scout score as of their first buy */
        include_scout_scores?: boolean;
    }): Promise<TokenCapTableResponse>;
    /** 0–100 buyer-quality score for a token's first-buyer cohort. 5-min cached. */
    tokenBuyerQuality(mint: string, params?: {
        include_balances?: boolean;
    }): Promise<TokenBuyerQualityResponse>;
    /**
     * Transparent 0–100 token risk score (higher = riskier): risk evidence for your own policy, not a verdict. Returns a
     * `band` (safe/caution/danger), an explainable `factors` array, and the raw
     * `inputs` (authorities, liquidity, transfer fee, launch cohort, deployer bond
     * rate, KOL signal, blacklist). **v1.22:** also returns a top-level `dev` block
     * (typed `TokenRiskDev | null`) — the deployer's self-activity on this mint:
     * create-tx self-buy (`buy_sol`/`buy_tokens`/`buy_supply_pct`), post-create
     * buys/sells rollup (`bought_tokens_after`, `sold_tokens`, `sold_sol`,
     * `first_sell_at`/`last_sell_at`), plus LIVE on-chain holdings
     * (`holdings_tokens`, `holdings_supply_pct`, `wallet_empty`) and a
     * `transfer_status` (suspected / none_detected / unknown; `transferred_out` is its
     * deprecated boolean view). `dev` is null when the mint has no pending_deploys
     * row. Score v2: see `assessment`; a failed score-critical read is HTTP 503
     * `risk_inputs_unavailable`. PRO/ULTRA only — BASIC receives HTTP 403.
     */
    tokenRisk(mint: string): Promise<TokenRiskSingleResponse>;
    /**
     * Bundle-cohort holdings for a token — "are the bundle wallets still holding?".
     * The `bundle` block carries the aggregate: `wallet_count`, `bundle_kind`
     * (atomic_tx/same_slot/none), `held_ratio` (net held / buy volume — churn-sensitive
     * secondary), `held_pct_of_supply` (net held / circulating supply — the HEADLINE;
     * null when supply is unknown), `fully_exited`, `buy_volume`, and `tokens_held`.
     * Field-gated by tier: BASIC get the `bundle` block only (`wallets: []`);
     * PRO adds the top-10 `wallets` with flags (`has_sold`, `atomic`, `is_kol`); ULTRA
     * returns the full cohort plus per-wallet identity (`kol_name`, `win_rate`,
     * `bot_confidence`, `tokens_held`). All tiers reach it.
     */
    /** Insider sell pressure: net selling by creator, early buyers, bundlers and KOLs over 5 and 15 minutes, vs buy volume and liquidity (PRO+). Unproven amounts are null with a reason, never 0. GET /tokens/{mint}/insider-flow */
    tokenInsiderFlow(mint: string): Promise<TokenInsiderFlowResponse>;
    /** ONE figure: share of supply held now by all bundle wallets (launch ∪ clusters), cached 30 s (PRO+). GET /tokens/{mint}/bundle-share */
    tokenBundleShare(mint: string, params?: {
        window?: "1h" | "6h" | "24h";
        min_wallets?: number;
    }): Promise<unknown>;
    /** Every coordinated buy cluster on a token in a window, launch AND later (PRO+). GET /tokens/{mint}/bundles */
    tokenBundleClusters(mint: string, params?: {
        window?: "1h" | "6h" | "24h";
        min_wallets?: number;
        limit?: number;
        include_balances?: boolean;
    }): Promise<unknown>;
    tokenBundle(mint: string, params?: {
        include_balances?: boolean;
    }): Promise<TokenBundleResponse>;
    /**
     * Per-venue liquidity map — every DEX pool a token trades in, live vs parked,
     * with fragmentation (`dex_count`) and `top_pool_share_pct`. Each pool carries
     * `liquidity_usd`, `last_price_sol`, `last_swap_at`, and an `is_active` flag;
     * the `summary` block rolls them up (`pool_count`, `active_pool_count`,
     * `total_liquidity_usd`, `primary_pool`/`primary_dex`). PRO/ULTRA only — BASIC
     * receives HTTP 403.
     */
    tokenPools(mint: string): Promise<TokenPoolsResponse>;
    /**
     * v1.22 — Per-pool price-impact / slippage: "how much SOL to move price N%"
     * and impact per buy size, per pool (`GET /tokens/{mint}/depth`). Each
     * computable pool carries `spot_price_sol`, `fee_pct`, a `quotes[]` entry per
     * requested size (`tokens_out`, `avg_price_sol`, `price_impact_pct`), and
     * `to_move_price` (SOL to move price 1%/5%/10%). Constant-product pools are
     * served from stream reserves (`source: "stream"`, `reserves_age_ms`);
     * pump.fun/bonk curves from a live read of the curve's VIRTUAL reserves
     * (`source: "live_rpc"`). Pools we can't price honestly (concentrated
     * CLMM/Orca/DLMM, Meteora-DBC, unclassified) come back in
     * `unsupported_pools[]` with a `reason` instead of a wrong number. Impact is
     * per-pool, NOT router-optimal. **KEYED (v1) — requires an `msk_` API key;
     * there is no x402 route.** PRO/ULTRA only — BASIC receives HTTP 403.
     * @param params `sizes` — SOL buy sizes to quote (max 8, each >0 and ≤10000; default [0.5, 1, 5, 10]).
     */
    tokenDepth(mint: string, params?: TokenDepthParams): Promise<TokenDepthResponse>;
    /**
     * Live holder census + concentration for a token — who holds NOW (as opposed
     * to {@link tokenCapTable}, who bought first). `GET /tokens/{mint}/holders`.
     * Read live from the ledger at `confirmed`: every token account of the mint
     * (mint-scoped `getProgramAccounts`), merged per owner. Hard truths the payload
     * states rather than hides:
     * - `concentration.holder_count` is EXACT (distinct non-zero owners minus the
     *   excluded pools/curves/burns). It is null ONLY when the census is not served
     *   (provider refusal for a TRUMP/JUP/BONK-class mega-cap, a timeout, or
     *   balances adding up to more than the mint supply) — then `source.method` is
     *   `"getTokenLargestAccounts"`, `source.census_fallback_reason` is set and only
     *   the top-20 view is served. Never estimated from trades.
     * - Each disclosed owner carries `labels` from MadeOnSol wallet intelligence
     *   (`deployer` / `kol` / `early_buyer` / `buyer` / `bundle` / `bot` /
     *   `dump_cluster`); an empty `labels` array = unknown to us, NOT verified clean.
     * - Liquidity pools, bonding curves, vaults and burns are EXCLUDED from the
     *   circulating denominator and NAMED in `excluded[]` (`reason`: `pool` + `dex` +
     *   `pool_address` | `bonding_curve` | `burn` | `program_account`);
     *   `concentration` splits them into `pool_pct` / `burned_pct` / `program_pct`
     *   (over TOTAL supply) while `top1/10/20/50/100_share` and the label `*_pct`
     *   fields are over circulating.
     * - `amount_raw`, `supply_raw`, `circulating_raw` are raw u64 STRINGS — never floats.
     * - Disclosure is tier-gated: PRO ranks 1–10, ULTRA 1–50, BUSINESS 1–100; the
     *   concentration maths is tier-independent.
     * Large established tokens take 5–30 s to enumerate upstream: the first call may
     * reject with HTTP 503 `error_kind: "holder_scan_in_progress"`
     * (`retry_after_seconds: 20`) — the scan keeps running and is cached, so retrying
     * ~20 s later is instant. 404 `not_a_mint` = not a mint on-chain; 503
     * `holder_rpc_unavailable` (retry 15 s) = fail-closed. **KEYED (v1) — requires an
     * `msk_` API key; there is no x402 route.** PRO+ — BASIC receives HTTP 403.
     */
    tokenHolders(mint: string, params?: TokenHoldersParams): Promise<TokenHoldersResponse>;
    /**
     * v1.27 — Token locks & vesting on a mint: every on-chain Streamflow stream,
     * Jupiter Lock vesting escrow and Bonfida token-vesting contract, decoded from
     * the locker programs' account state. `GET /tokens/{mint}/locks`.
     * Each row carries the schedule (start / cliff / period / end, cliff and
     * per-period amounts), the terms (`cancelable_by_sender` — funds are locked
     * against the RECIPIENT, not the locker; `transferable`, `can_topup`) and a
     * LIVE-derived view computed at request time: `locked_raw` (still locked),
     * `unlocked`, `withdrawn`, `claimable`, `status` and `next_unlock`. `summary`
     * rolls up locked / deposited totals (raw + ui + usd + % of supply), the 7d /
     * 30d forward unlock schedule, the nearest next unlock and how many active
     * contracts the sender can still cancel. Answers "did the team lock, how much,
     * until when, and can they pull it".
     * - `*_raw` amounts are base-unit STRINGS; ui / usd / pct fields are null when
     *   decimals / price are unknown (`token.facts_resolved`).
     * - **LP locks are NOT included** — this is token / vesting locks only.
     * - `status` / `program` filter `locks[]` only; the summary always covers all rows.
     * **KEYED (v1) — requires an `msk_` API key; there is no x402 route.** PRO+ —
     * BASIC receives HTTP 403.
     */
    tokenLocks(mint: string, params?: TokenLocksParams): Promise<TokenLocksResponse>;
    /**
     * Live since 2026-10-10. Include-scoped token intelligence for terminal
     * panels, `GET /tokens/{mint}/intelligence?include=...`. Name every module you
     * render (no default; at most 5 modules and total cost 8; `holders` is opt-in
     * only). Each module carries its own `status` (ready / partial_history /
     * unverified / unavailable / timeout), the source's `as_of`, `provenance` and
     * history coverage; one failing module never fails or zeroes another, and a
     * non-ready module carries no `data`.
     * **KEYED (v1) — requires an `msk_` API key; there is no x402 route.** PRO+ —
     * BASIC receives HTTP 403.
     */
    tokenIntelligence(mint: string, params: TokenIntelligenceParams): Promise<TokenIntelligenceResponse>;
    /**
     * Live since 2026-12-09.
     * Exact sell quote per venue, `GET /tokens/{mint}/sell-quote?amount=<raw>`: what a seller of `amount` raw
     * token units receives on each known venue, NET of fees, in the quote mint's raw units (`quote_mint`,
     * `quote_decimals`), as a snapshot at `as_of_slot` (`price_semantics: "snapshot_not_guaranteed"`). A venue
     * that cannot be proven is `status: "refused"` with a closed `reason` and null amounts. SOL/USD values are
     * estimates. API key (v1), tier PRO+. Keyless pay-per-call ($0.01): `MadeOnSolX402.sellQuote`.
     */
    sellQuote(mint: string, params: SellQuoteParams): Promise<SellQuoteResponse>;
    /**
     * Realtime terminal integration (opt-in, API key PRO+):
     * A token-scoped REST intelligence snapshot + bounded WS invalidation.
     *
     * Reuse ONE shared stream across widgets, and use a UNIQUE subId per watch:
     * `const stream = client.stream();`
     * `const view = client.watchTokenIntelligence(token, { stream, subId: "panel1", tier: "PRO", include: ["snapshot", "risk"] });`
     * `view.dispose();` detaches only this watch. Close the shared stream separately.
     */
    watchTokenIntelligence(mint: string, options: SolanaTerminalWatchOptions): TerminalTokenViewType;
    /**
     * v1.27 — Cross-token feed of NEW lock / vesting contracts, newest first —
     * who just locked tokens, of what mint, how much, until when — from Streamflow,
     * Jupiter Lock and Bonfida vesting. `GET /tokens/locks`. Each row is the same
     * live-derived contract as {@link tokenLocks} plus `token` (symbol, decimals,
     * price, MC). Poll incrementally with `since = pagination.next_since`, page back
     * with `before = pagination.next_before`, or subscribe to the **`token:locks`**
     * WS channel (event `token:lock`) for a push the moment the contract lands
     * on-chain. `min_usd` / `min_pct_of_supply` / `status` post-filter (×4
     * over-fetch, so a page may be shorter than `limit`). Backfilled Jupiter Lock
     * rows have no on-chain creation time and are excluded unless
     * `include_estimated: true`. LP locks are NOT included. **KEYED (v1) — no x402
     * route.** PRO+ — BASIC receives HTTP 403.
     */
    tokenLocksFeed(params?: TokenLocksFeedParams): Promise<TokenLocksFeedResponse>;
    /**
     * v1.27 — Upcoming unlock EVENTS across all active lock / vesting contracts
     * inside a window (`within`: 1h | 6h | 24h | 3d | 7d (default) | 14d | 30d |
     * 90d) — which tokens have locked supply hitting the market, how much, from
     * whose lock. `GET /tokens/unlocks`. One entry per active contract = its NEXT
     * unlock event in the window (`event`: cliff | period | final | tranche) with
     * `amount_*`, plus `window_amount_*` = that contract's total release over the
     * whole window. Continuous per-second streams (Streamflow payroll) contribute
     * only their cliff / final events. `sort`: soonest (default) | largest_usd |
     * largest_pct. Base-unit amounts are STRINGS; usd / pct null when the price /
     * supply is unknown (implied MC > $100B is treated as phantom → usd null).
     * LP locks are NOT included. **KEYED (v1) — no x402 route.** PRO+ — BASIC
     * receives HTTP 403.
     */
    tokenUnlocks(params?: TokenUnlocksParams): Promise<TokenUnlocksResponse>;
    /**
     * v1.27 — pump.fun creator-fee sharing on a coin: who its creator fees are
     * redirected to. `GET /tokens/{mint}/fee-shares`. Decodes the on-chain
     * `SharingConfig` (pump_fees PDA `["sharing-config", mint]`): `admin`, `status`,
     * each shareholder's `share_bps` with `is_admin` / `is_social_pda` (a
     * SocialFeePda = fees earmarked for a platform identity — platform 2 = X,
     * `social.user_id` is the platform-native numeric id, NOT the handle — with its
     * lifetime claimed), `redirected_bps` (share going to non-admin addresses),
     * `social_bps` and `is_default` (100% to the creator — a real answer, pump
     * creates one config per coin). Plus `distributions` (every
     * `distribute_creator_fees` payout, pro-rata per shareholder; per-recipient
     * received totals; past recipients no longer in the split), `history` (config
     * created / updated / reset, creator transferred) and `recent_distributions`.
     * `config.source` is `stream` (our table — only NON-default configs are stored)
     * or `chain` (live PDA read; `config_error` set and `config` null if every RPC
     * endpoint failed). Amounts are quote base units (SOL lamports unless a
     * stable-quoted coin) as STRINGS. **Event / distribution history starts
     * 2026-08-17.** **KEYED (v1) — no x402 route.** PRO+ — BASIC receives HTTP 403.
     */
    tokenFeeShares(mint: string): Promise<TokenFeeSharesResponse>;
    /**
     * v1.27 — pump.fun fee-event feed, newest first. `GET /tokens/fee-claims`.
     * Event `type`s: `distribution` (creator fees paid out pro-rata to the
     * SharingConfig shareholders — fees redirected to others — with `payouts[]`
     * per address), `social_claim` (fees earmarked for a platform identity — 2 = X
     * — claimed to a `recipient` wallet), `shares_created` / `shares_updated` /
     * `shares_reset` (config changes), `creator_transferred` and `creator_claim`
     * (the plain creator vault claim — per creator, carries NO mint; excluded
     * unless you ask for it via `type`). Default 100%-to-creator configs and
     * zero-amount distributions are not stored. Filters: `type` (comma list),
     * `mint`, `recipient`, `actor`, `social_platform`, `social_user_id`, `min_sol`;
     * poll with `since = pagination.next_since` or subscribe to the
     * **`token:fee_claims`** WS channel (event `token:fee_claim`). Amounts are quote
     * base units as STRINGS + `amount` / `amount_usd`. **History starts
     * 2026-08-17.** **KEYED (v1) — no x402 route.** PRO+ — BASIC receives HTTP 403.
     */
    tokenFeeClaims(params?: TokenFeeClaimsParams): Promise<TokenFeeClaimsResponse>;
    /**
     * v1.28 — Token surges & revivals: token momentum fires, newest first.
     * `GET /tokens/surges`. Two kinds share one row shape. `surge` — a token
     * < 30 min old whose market cap runs hard against its LAUNCH MC, in three
     * tiers that each fire at most once per mint (independent — a token can go
     * straight to breakout): `early` (≤10 min, ≥$12k, ≥3× launch), `strong`
     * (≤30 min, ≥$30k, ≥6× launch AND ≥2× the lowest sample of the last 3 min —
     * it is climbing NOW), `breakout` (≤2 min, ≥$45k, ≥8×). A tier must be
     * SUSTAINED on the current tick and on a sample ≥10 s older, and nothing
     * fires before 20 s of age — a one-tick mark (same-slot bundle, routed dust)
     * is a spike, not a surge. `revival` — a token with no 1-minute trade candle
     * for ≥24 h that starts trading again, confirmed ONLY by the tape (≥5 buys,
     * ≥$500 buy volume, MC ≥1.5× the pre-dormancy close, or ≥20 buys / ≥$5k
     * regardless), never by the price mark; `tier` is null. Hard gates on both:
     * liquidity ≥$1.5k and ≥2% of MC when known, MC ≤$100B, and the MC gained must
     * be PAID FOR by buy volume on the tape (a price mark in a spoof pool moves MC
     * on ~$0). Every row carries the burst `tape` (buys / sells / volume;
     * `unique_buyers` only where the mint is in token_trades coverage —
     * `wallet_data_available:false` otherwise, never an inferred zero; `source`
     * says candles vs wallet_trades, `available:false` = no tape yet), `kol`
     * (tracked-KOL buyers + names), `early_buyers` (first-20 cohort: bundled,
     * sold, sniper wallets), `deployer` reputation and `risk_flags[]` — the honest
     * half (`bundled_launch`, `few_buyers`, `wash_pattern`, `thin_liquidity`,
     * `cold_deployer`, `sniper_heavy`, `early_buyers_exiting`, `sell_pressure`,
     * `no_tape_trades`, `no_prior_price`, `mint_authority_active`, `transfer_fee`;
     * thresholds echoed in `definitions.risk_flags`). Rows ≥65 min old carry the
     * +1 h `outcome` (MC / peak / low multiples, `priced_after_1h:false` = the
     * token stopped being priced, not zero); `stats: true` adds per-(kind, tier)
     * hit-rates over `days` (`up_1h_pct`, `median_peak_multiple`,
     * `doubled_1h_pct`) — out-of-sample by construction, the fire is recorded
     * before the outcome exists. Filters are DB-native (no over-fetch): `kind`,
     * `tier` (400 with kind revival), `mint`, `launchpad`, `deployer_tier`,
     * `min_mc_usd` / `max_mc_usd`, `min_buys`, `exclude_flags` (comma list; rows
     * carrying ANY are dropped; unknown flag → 400 + `known_flags`), `only_clean`.
     * Cursors `since` = `pagination.next_since`, `before` = `next_before`. Pushed
     * live on the **`token:surges`** WS channel (events `token:surge` /
     * `token:revival`, typed {@link TokenSurgeStreamEvent} — same object minus
     * `outcome`; subscribe filters kinds[], tiers[], launchpads[],
     * exclude_flags[], min_mc_usd / max_mc_usd, deployer_tier[]) and via the
     * webhook registry. Retention 60 d. **KEYED (v1) — requires an `msk_` API
     * key; there is no x402 route.** PRO+ — BASIC receives HTTP 403.
     */
    tokensSurges(params?: TokenSurgesParams): Promise<TokenSurgesResponse>;
    /**
     * Bulk token risk scoring (evidence, not a verdict) — up to 50 mints in one call (counts as 1
     * request against quota). Each entry in `tokens` is either a full risk result
     * (same shape as {@link tokenRisk}, plus `as_of`) or `{ mint, error: "not_tracked" }`
     * for untracked mints — untracked mints do NOT fail the batch. `tokens`
     * preserves de-duplicated input order; `count` is the number of unique mints.
     * PRO/ULTRA only — BASIC receives HTTP 403.
     * @param mints 1–50 base58 mint addresses.
     */
    tokensBatchRisk(mints: string[]): Promise<TokenBatchRiskResponse>;
    /**
     * 1-minute-derived OHLC candles for a token. `tf` selects the timeframe
     * (1m/5m/15m/1h/4h/1d, default 1h); `limit` (1–1000, default 200) and the
     * `from`/`to` ISO 8601 bounds page the range. PRO returns OHLCV for the last
     * 30 days; ULTRA adds net flow (buy/sell volume, `net_volume_usd`, trade
     * counts, MEV volume), liquidity delta, and full history — signalled by
     * `net_flow_included`. PRO/ULTRA only — BASIC receives HTTP 403.
     */
    tokenCandles(mint: string, params?: CandlesParams): Promise<CandlesResponse>;
    /**
     * Live token snapshot — price (USD/SOL), VWAP, market cap, FDV, liquidity,
     * liquidity-to-MC ratio, primary DEX + pool, Token-2022 / transfer-fee flags,
     * and KOL activity with a `kol_activity.top_buyers` array ({ name, sol_amount }). Returns `{ token: {...} }`.
     */
    token(mint: string): Promise<TokenSnapshotResponse>;
    /**
     * Signal Scorecard — out-of-sample reliability for a named signal. Returns
     * `buckets` (each with hit_rate, base_rate, lift, sample_n, window_days,
     * test_from/test_to) plus the signal, metric_type, outcome, methodology, and
     * as_of. Pass `{ history: true }` to also get a per-day `series`. Valid names:
     * dump_cluster_count, runner_rate, recycled_early_buyer_count, coordination_count.
     */
    signalPerformance(name: string, params?: {
        history?: boolean;
    }): Promise<SignalPerformanceResponse>;
    /** Free signals catalog — name, description, the available signals with methodology + performance_endpoint, and docs. No payment required. */
    signals(): Promise<SignalsCatalogResponse>;
    /** List your copy-trade rules. */
    copyTradeList(): Promise<{
        subscriptions: CopyTradeSubscription[];
    }>;
    /** Create a copy-trade rule. Returns webhook_secret once — save it. */
    copyTradeCreate(params: CopyTradeCreateParams): Promise<CopyTradeCreateResponse>;
    /** Get one copy-trade rule by id. */
    copyTradeGet(id: number): Promise<{
        subscription: CopyTradeSubscription;
        warnings?: CopyTradeRuleWarning[];
    }>;
    /**
     * Update a copy-trade rule. When this PATCH sets a `webhook_url` on a rule
     * that had no signing secret, the response carries `webhook_secret` ONCE:
     * store it.
     */
    copyTradeUpdate(id: number, params: CopyTradeUpdateParams): Promise<CopyTradeUpdateResponse>;
    /** Delete a copy-trade rule. */
    copyTradeDelete(id: number): Promise<{
        deleted: boolean;
    }>;
    /** Recent fired copy-trade signals (up to 7 days). */
    copyTradeSignals(params?: CopyTradeSignalsParams): Promise<CopyTradeSignalsResponse>;
    /**
     * Signal inbox: your coordination / copy-trade (Solana + RHC) signals in one
     * order, including the ones fired while you were offline. Fetching does not
     * acknowledge; call signalInboxAck() with the next_cursor you processed.
     * Dedupe on delivery_id (= the WS frame's and webhook's delivery_id).
     */
    signalInbox(params?: SignalInboxParams): Promise<SignalInboxResponse>;
    /** Mark the inbox read up to and including `cursor`, in that cursor's product set. Monotonic, never deletes. */
    signalInboxAck(params: SignalInboxAckParams): Promise<SignalInboxAckResponse>;
    /** List your coordination alert rules. */
    coordinationAlertsList(): Promise<CoordinationAlertListResponse>;
    /** Create a coordination alert rule. Returns webhook_secret once — save it. */
    coordinationAlertsCreate(params: CoordinationAlertCreateParams): Promise<CoordinationAlertCreateResponse>;
    /** Get one coordination alert rule by id. */
    coordinationAlertsGet(id: string): Promise<{
        rule: CoordinationAlertRule;
    }>;
    /** Update a coordination alert rule. */
    coordinationAlertsUpdate(id: string, params: CoordinationAlertUpdateParams): Promise<{
        rule: CoordinationAlertRule;
    }>;
    /** Delete a coordination alert rule. */
    coordinationAlertsDelete(id: string): Promise<{
        deleted: boolean;
    }>;
    /**
     * Recent first-KOL-touch events on tokens. Each event = the first time a
     * tracked KOL bought that token mint. Filterable by scout tier, KOL winrate,
     * token age, etc. Backed by a 38d backtest where top scouts (S-tier) see ≥3
     * follow-on KOLs within 4h ~50% of the time vs ~14% baseline.
     */
    firstTouches(params?: FirstTouchesParams): Promise<FirstTouchesResponse>;
    /** List your first-touch webhook subscriptions (Ultra). */
    firstTouchSubscriptionsList(): Promise<FirstTouchSubscriptionListResponse>;
    /** Create a first-touch webhook subscription (Ultra). Returns webhook_secret once — save it. */
    firstTouchSubscriptionsCreate(params: FirstTouchSubscriptionCreateParams): Promise<FirstTouchSubscriptionCreateResponse>;
    /** Get one first-touch subscription by id. */
    firstTouchSubscriptionsGet(id: string): Promise<{
        subscription: FirstTouchSubscription;
    }>;
    /** Update a first-touch subscription. */
    firstTouchSubscriptionsUpdate(id: string, params: FirstTouchSubscriptionUpdateParams): Promise<{
        subscription: FirstTouchSubscription;
    }>;
    /** Delete a first-touch subscription. */
    firstTouchSubscriptionsDelete(id: string): Promise<{
        ok: boolean;
    }>;
    /** List tracked wallets with labels and remaining capacity. */
    walletTrackerList(): Promise<WalletTrackerListResponse>;
    /** Add a wallet to the watchlist. */
    walletTrackerAdd(wallet_address: string, label?: string): Promise<WalletTrackerAddResponse>;
    /** Remove a wallet from the watchlist. */
    walletTrackerRemove(wallet_address: string): Promise<{
        removed: boolean;
    }>;
    /** Update the label for a tracked wallet (pass `null` to clear). */
    walletTrackerUpdateLabel(wallet_address: string, label: string | null): Promise<WalletTrackerUpdateResponse>;
    /** Historical swap/transfer events across watched wallets. */
    walletTrackerTrades(params?: WalletTrackerTradesParams): Promise<WalletTrackerTradesResponse>;
    /** Per-wallet stats (counts, SOL bought/sold, last activity). */
    walletTrackerSummary(params?: WalletTrackerSummaryParams): Promise<WalletTrackerSummaryResponse>;
    /** List your price alerts. */
    priceAlertsList(): Promise<PriceAlertListResponse>;
    /** Create a price alert. Returns webhook_secret ONCE — store it. */
    priceAlertsCreate(params: PriceAlertCreateParams): Promise<PriceAlertCreateResponse>;
    /** Get one price alert by id. */
    priceAlertsGet(id: number | string): Promise<PriceAlertGetResponse>;
    /** Update alert name, delivery mode, webhook URL, or is_active. Thresholds are immutable. */
    priceAlertsUpdate(id: number | string, params: PriceAlertUpdateParams): Promise<PriceAlertUpdateResponse>;
    /** Delete a price alert and its event history. */
    priceAlertsDelete(id: number | string): Promise<PriceAlertDeleteResponse>;
    /** Fired event history (30-day retention). Filter by alert_id, event_type, since. */
    priceAlertsEvents(params?: PriceAlertEventsParams): Promise<PriceAlertEventsResponse>;
    /** Scout leaderboard: top KOLs ranked by scout score and swarm attraction rate. PRO+. */
    scoutLeaderboard(params?: ScoutLeaderboardParams): Promise<unknown>;
    /** Coordination history: past coordination alert fires with token, score, KOL count. PRO+. */
    coordinationHistory(params?: CoordinationHistoryParams): Promise<unknown>;
    /** KOL consensus on a token: buyers/sellers, exit rate, net flow, median entry MC. ULTRA gets wallet arrays. */
    kolConsensus(mint: string): Promise<KolConsensusResponse>;
    /** Peak MC history: ATH, decline from peak, MC at bond and at 1h/6h/24h/7d after bond. */
    peakHistory(mint: string): Promise<PeakHistoryResponse>;
    /** Aggregate stats + cross-product flags (is_kol / is_alpha_tracked / is_deployer) for any Solana wallet. PRO+. */
    walletStats(address: string): Promise<WalletStatsResponse>;
    /** Full FIFO cost-basis PnL: realized + unrealized SOL, profit factor, max drawdown, hold times, daily curve, closed + open positions. Cached server-side. PRO+. */
    walletPnl(address: string): Promise<WalletPnlResponse>;
    /** Open positions only — lighter slice of `walletPnl`. Shares the same cache. PRO+. */
    walletPositions(address: string): Promise<WalletPositionsResponse>;
    /**
     * Verified CURRENT on-chain holdings — reads the wallet's actual SPL + Token-2022
     * token accounts and SOL balance from chain, enriches with price/MC/name/symbol,
     * and computes `transfer_delta` (on-chain amount − trade-derived net position),
     * exposing tokens that arrived/left without a swap (airdrops, insider funding,
     * wallet-hopping). Distinct from `walletPositions` (trade-derived FIFO). ULTRA only.
     */
    walletHoldings(address: string, params?: WalletHoldingsParams): Promise<WalletHoldingsResponse>;
    /** Cursor-paginated raw trades for any wallet. Filter by action / token_mint / since-until. PRO+. */
    walletTrades(address: string, params?: WalletTradesParams): Promise<WalletTradesResponse>;
    /**
     * v1.21 — Bulk wallet reputation flags for 1–100 addresses in one request
     * (`POST /wallet/batch/classify`). Each entry matches the `flags` block of
     * `walletStats` exactly: `is_sniper`, `is_bundler` (lifetime), `is_dumper`
     * (rolling 42d), `is_kol` + `kol_name`, `bot_confidence`
     * ("none"/"low"/"medium"/"high" | null), and `dump_cluster` cohort stats.
     * Flags are pump.fun-pipeline scoped — `false` means "not observed", NOT
     * verified clean. PRO/ULTRA only — BASIC receives HTTP 403.
     * @param wallets 1–100 base58 wallet addresses.
     */
    walletClassify(wallets: string[]): Promise<WalletBatchClassifyResponse>;
    /**
     * v1.21 — Mint-scoped trade tape: every captured trade for a token, cursor-
     * paginated newest first (`GET /tokens/{mint}/trades`). Filter by `action`,
     * `wallet`, and a `since`/`until` unix-seconds window; unlike `walletTrades`
     * (90-day default), the default window here is the FULL history. Each trade
     * carries `price_sol`/`price_usd` — THIS trade's executed price, i.e.
     * `sol_amount / token_amount`, the trader's all-in effective rate including
     * swap fee and any account rent — plus `market_price_sol`/`market_price_usd`
     * (the canonical pool price sampled near that slot, shared by every trade in
     * it), `early_buyer_rank`, and `slot`. Use the first pair for cost basis and
     * PnL, the second for a per-token series. Before 2026-08-16 `price_sol` was
     * the canonical value and disagreed with the row's own amounts. The
     * `coverage` block is the honesty marker: history starts 2026-04-12
     * (`history_start`) and capture is pump.fun-pipeline scoped (`scope`).
     * PRO/ULTRA only — BASIC receives HTTP 403.
     */
    tokenTrades(mint: string, params?: TokenTradesParams): Promise<TokenTradesResponse>;
    /**
     * v1.21 — The wallets that made (or lost) the most on a token, ranked by
     * realized PnL or ROI. Each trader is enriched with KOL identity and
     * alpha-wallet reputation (`bot_confidence`, historical win rate/PnL) so you
     * can tell smart money from bots. `limit` PRO≤25 / ULTRA≤100; `sort`
     * "pnl" (default) | "roi"; `window_days` 1–180 (default 90);
     * `min_bought_sol` default 0.1. PRO/ULTRA only.
     */
    tokenTopTraders(mint: string, params?: TokenTopTradersParams): Promise<TokenTopTradersResponse>;
    /**
     * Early deploy observations; ULTRA/BUSINESS/ENTERPRISE only.
     * An observation does not prove successful execution. Use per-action identity
     * and separate execution status; unknown enrichment remains null.
     */
    sniperRecent(params?: SniperRecentParams): Promise<SniperRecentResponse>;
}
/** Convenience factory — creates a REST API client for webhooks + streaming. */
export declare function createRESTClient(apiKey: string, baseUrl?: string): MadeOnSolREST;
//# sourceMappingURL=index.d.ts.map