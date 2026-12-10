export { followTokens, walletTrades } from './early-subscriptions.js';
import { MadeOnSolEarlyStream } from './early-stream.js';
import { MadeOnSolDexStream } from './dex-stream.js';
export { MadeOnSolDexStream, dexFrameKey } from './dex-stream.js';
export { MadeOnSolEarlyStream, expandEarlyFrame } from './early-stream.js';
import { SolanaPaymentBudget, createSolanaPaidFetch } from "./solana-payment.js";
import { readPaidResult, x402PaymentErrorFrom } from "./x402-recovery.js";
export { SolanaPaymentBudget } from "./solana-payment.js";
export { X402PaymentError, readPaidResult, x402RequestHash, recoveryMessage, paymentIdFromProof, classifyPaidResponse, PAYMENT_RECOVERY_HEADER, } from "./x402-recovery.js";
import { MadeOnSolStream } from "./stream.js";
import { createSolanaTerminalWatch } from "./terminal.js";
export { createSolanaTerminalWatch, terminalStreamPort } from "./terminal.js";
export { createTerminalTokenView, TerminalTokenView } from "./terminal-watch.js";
export { planTerminalWatch, TERMINAL_MODULE_COSTS } from "./terminal-policy.js";
import { VERSION } from "./version.js";
export { MadeOnSolStream, STREAM_CHANNELS } from "./stream.js";
export { watchTokenTrades, tokenTradeId } from "./token-trades-feed.js";
const DEFAULT_BASE_URL = "https://madeonsol.com";
function resolveAuthHeaders(mode, key) {
    const h = { "User-Agent": `madeonsol-x402/${VERSION}` };
    if (mode === "madeonsol")
        h.Authorization = `Bearer ${key}`;
    return h;
}
/**
 * x402-prefixed paths this client calls that have NO keyless x402 route: the
 * server does not offer them for keyless purchase (unavailable or retired).
 * They work with an API key (the prefix is rewritten to `/api/v1/`); in x402
 * (private-key) mode the method throws before any network call or payment.
 * `{param}` stands for one path segment.
 */
export const X402_UNAVAILABLE_PATHS = [
    "/api/x402/sniper/recent",
    "/api/x402/kol/scouts/leaderboard",
    "/api/x402/kol/coordination/history",
    "/api/x402/tokens/{mint}/kol-consensus",
    "/api/x402/tokens/{mint}/peak-history",
    "/api/x402/tokens/{mint}/bundle",
];
const X402_UNAVAILABLE_RES = X402_UNAVAILABLE_PATHS.map((p) => [p, new RegExp(`^${p.replace(/\{[^}]+\}/g, "[^/]+")}$`)]);
/**
 * Thrown in x402 (private-key) mode by a method whose path is in
 * {@link X402_UNAVAILABLE_PATHS}. Same name as the Robinhood Chain SDK's error.
 */
export class KeylessNotAvailableError extends Error {
    path;
    constructor(path) {
        super(`${path} is not available via x402 (no keyless route; the route is unavailable or retired). ` +
            "Use an API-key client instead: createClient(process.env.MADEONSOL_API_KEY). " +
            (path === "/api/x402/sniper/recent"
                ? "Sniper requires ULTRA/BUSINESS/ENTERPRISE. Plans: https://madeonsol.com/pricing"
                : "Free key at https://madeonsol.com/pricing"));
        this.name = "KeylessNotAvailableError";
        this.path = path;
    }
}
/** The unavailable template `path` matches, or null when x402 serves it. */
export function x402UnavailablePath(path) {
    const bare = path.split("?")[0];
    for (const [template, re] of X402_UNAVAILABLE_RES)
        if (re.test(bare))
            return template;
    return null;
}
/**
 * Reads `X-Payment-Charged` (server 2026-12-10): `false` on a free x402 answer
 * (verified, never settled), `true` when the header says so or a settlement
 * (PAYMENT-RESPONSE) came back, otherwise null.
 */
export function paymentCharged(res) {
    const h = res.headers.get("x-payment-charged")?.trim().toLowerCase();
    if (h === "false")
        return false;
    if (h === "true")
        return true;
    return res.headers.get("payment-response") ? true : null;
}
/** Most mints a keyless batch call accepts (server bound). */
export const X402_BATCH_MAX = 50;
const U64_MAX = BigInt("18446744073709551615");
/** Pre-payment check of a raw sell amount: one positive integer, at most u64 (the server refuses anything else). */
function checkRawAmount(amount) {
    const a = typeof amount === "string" ? amount : "";
    if (!/^[1-9][0-9]*$/.test(a) || BigInt(a) > U64_MAX) {
        throw new Error("amount must be a positive integer string in raw token units (no decimals, sign or exponent; at most u64)");
    }
    return a;
}
/** Pre-payment check of a keyless batch list: 1-50 base58 mints. */
function checkBatchMints(mints) {
    const items = (Array.isArray(mints) ? mints : []).map((m) => String(m).trim()).filter(Boolean);
    if (items.length < 1 || items.length > X402_BATCH_MAX || !items.every((m) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(m))) {
        throw new Error(`mints must be 1-${X402_BATCH_MAX} Solana token mints (base58)`);
    }
    return items;
}
export class MadeOnSolX402 {
    paidFetch;
    baseUrl;
    authMode;
    authHeaders;
    ready;
    paymentBudget;
    recovery;
    /**
     * x402 mode: provenance of the last paid answer (payment id, original vs
     * deferred, live vs stored replay, paid/generated times, body sha256). A
     * `deferred` answer was produced AFTER the payment and is not data from paidAt.
     */
    lastPaidResult = null;
    /**
     * x402 mode: whether the last call was charged, from the server's
     * `X-Payment-Charged` header. `false` = a free answer (e.g. a sell quote no
     * venue could serve): the payment was verified but never settled. `true` = the
     * header said so, or the answer carried a settlement (PAYMENT-RESPONSE).
     * `null` = API-key mode, or no signal in the response.
     */
    lastCharged = null;
    get authorizedAmountAtomic() { return this.paymentBudget?.authorizedAmountAtomic ?? "0"; }
    constructor(opts) {
        this.baseUrl = (opts.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, "");
        this.authHeaders = {};
        // Resolve auth: apiKey > privateKey
        const clientOpts = opts;
        if (clientOpts.apiKey) {
            this.authMode = "madeonsol";
            this.authHeaders = resolveAuthHeaders("madeonsol", clientOpts.apiKey);
            this.ready = Promise.resolve();
        }
        else {
            this.authMode = "x402";
            const pk = clientOpts.privateKey ?? opts.privateKey;
            if (!pk) {
                console.error("\n[madeonsol-x402] Missing apiKey or privateKey.\n" +
                    "  → Get a free API key (200 req/day, no card) at https://madeonsol.com/pricing\n" +
                    "  → Then: createClient(process.env.MADEONSOL_API_KEY)\n");
                throw new Error("Provide apiKey or privateKey. Get a free API key at https://madeonsol.com/pricing");
            }
            this.paymentBudget = new SolanaPaymentBudget(clientOpts.paymentPolicy);
            this.recovery = clientOpts.recovery;
            this.ready = this.initX402(pk);
            // Construction may precede the first request; retain the rejection for that request.
            void this.ready.catch(() => { });
        }
    }
    async initX402(privateKey) {
        this.paidFetch = await createSolanaPaidFetch(privateKey, this.paymentBudget, this.baseUrl, fetch, this.recovery);
    }
    async request(path, params) {
        if (this.authMode === "x402") {
            const template = x402UnavailablePath(path);
            if (template)
                throw new KeylessNotAvailableError(template);
        }
        await this.ready;
        const apiPath = this.authMode === "x402" ? path : path.replace("/api/x402/", "/api/v1/");
        const url = new URL(apiPath, this.baseUrl);
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                if (v !== undefined)
                    url.searchParams.set(k, String(v));
            }
        }
        if (this.authMode === "x402") {
            // PAY-05: the paid fetch already recovered with the same proof (bounded).
            // A non-2xx answer is a coded X402PaymentError: `newPaymentAllowed` only
            // for a proven 402 not_paid; `resume()` continues recovery, never repays.
            this.lastCharged = null;
            const res = await this.paidFetch(url.toString());
            this.lastPaidResult = readPaidResult(res);
            this.lastCharged = paymentCharged(res);
            if (!res.ok)
                throw await x402PaymentErrorFrom(res, (body) => `MadeOnSol API error ${res.status}: ${body}`);
            return res.json();
        }
        const res = await fetch(url.toString(), { headers: this.authHeaders });
        if (!res.ok) {
            const body = await res.text().catch(() => "");
            throw new Error(`MadeOnSol API error ${res.status}: ${body}`);
        }
        return res.json();
    }
    /** Real-time KOL trade feed from 1,000+ tracked wallets. */
    async kolFeed(params) {
        return this.request("/api/x402/kol/feed", params);
    }
    /** KOL convergence signals — tokens being accumulated by multiple KOLs. */
    async kolCoordination(params) {
        return this.request("/api/x402/kol/coordination", params);
    }
    /** KOL performance rankings by PnL and win rate. */
    async kolLeaderboard(params) {
        return this.request("/api/x402/kol/leaderboard", params);
    }
    /** KOL affinity matrix — which KOLs frequently co-trade the same tokens. */
    async kolPairs(params) {
        return this.request("/api/x402/kol/pairs", params);
    }
    /** KOL momentum tokens — tokens with accelerating KOL buy interest. */
    async kolHotTokens(params) {
        return this.request("/api/x402/kol/tokens/hot", params);
    }
    /** Tokens ranked by KOL buy volume. Sub-hour periods require PRO/ULTRA. */
    async kolTrendingTokens(params) {
        return this.request("/api/x402/kol/tokens/trending", params);
    }
    /** Ranked KOL first-buyer order for a token. PRO+ adds percentile_pnl_7d. */
    async kolTokenEntryOrder(mint, params) {
        return this.request(`/api/x402/kol/tokens/${encodeURIComponent(mint)}/entry-order`, params);
    }
    /** Side-by-side comparison of 2-5 KOL wallets. PRO+ adds overlap tokens (30d). */
    async kolCompareWallets(params) {
        return this.request("/api/x402/kol/compare", { wallets: params.wallets.join(",") });
    }
    /** Live KOL alert feed — consensus clusters, fresh-token buys, heating-up wallets. */
    async kolAlertsRecent(params) {
        const { types, ...rest } = params ?? {};
        const flat = { ...rest };
        if (types && types.length > 0)
            flat.types = types.join(",");
        return this.request("/api/x402/kol/alerts/recent", flat);
    }
    /** Real-time alerts from elite Pump.fun deployers. */
    async deployerAlerts(params) {
        return this.request("/api/x402/deployer-hunter/alerts", params);
    }
    /**
     * Universal wallet stats for any Solana wallet (90d window) plus cross-product
     * flags (KOL / alpha / deployer). **x402: $0.005**
     * @param address Base58 wallet address.
     */
    async walletStats(address) {
        return this.request(`/api/x402/wallet/${encodeURIComponent(address)}`);
    }
    /**
     * Full FIFO cost-basis PnL: realized + unrealized SOL, profit factor, max
     * drawdown, hold-time stats, daily UTC PnL curve, closed positions sorted
     * by pnl desc, open positions hydrated with live prices from mc-tracker.
     * Cached server-side — cache hits return immediately. **x402: $0.02**
     */
    async walletPnl(address) {
        return this.request(`/api/x402/wallet/${encodeURIComponent(address)}/pnl`);
    }
    /**
     * Open positions only — lighter slice of `walletPnl`. Shares the same cache.
     * **x402: $0.01**
     */
    async walletPositions(address) {
        return this.request(`/api/x402/wallet/${encodeURIComponent(address)}/positions`);
    }
    /**
     * Cursor-paginated raw trades for any wallet. Filter by action / token_mint /
     * since-until. Default limit 100, max 500. Cursor is stable across DESC
     * pagination. Since 2026-08-16 each trade also carries `price_sol`/`price_usd`
     * (that trade's executed price, `sol_amount / token_amount`) and
     * `market_price_sol`/`market_price_usd` (canonical pool price near its slot) —
     * this route previously returned amounts and no price at all.
     * **x402: $0.005**
     */
    async walletTrades(address, params) {
        return this.request(`/api/x402/wallet/${encodeURIComponent(address)}/trades`, params);
    }
    /**
     * v1.9 — Scout leaderboard: top KOLs ranked by scout score, first-touch frequency,
     * and swarm attraction rate. PRO+ (was ULTRA until 2026-09-12).
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    async scoutLeaderboard(params) {
        return this.request("/api/x402/kol/scouts/leaderboard", params);
    }
    /**
     * v1.9 — Coordination history: past coordination alert fires with token, score, KOL count.
     * PRO+ (was ULTRA until 2026-09-12).
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    async coordinationHistory(params) {
        return this.request("/api/x402/kol/coordination/history", params);
    }
    /**
     * v1.9 — KOL consensus on a token: how many KOLs bought/sold, exit rate,
     * net flow, median entry MC. ULTRA gets individual wallet arrays.
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    async kolConsensus(mint) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/kol-consensus`);
    }
    /**
     * v1.9 — Peak MC history for a token: ATH, decline from peak, MC at bond
     * and at 1h/6h/24h/7d after bond.
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    async peakHistory(mint) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/peak-history`);
    }
    /** Token risk score (0–100, higher = riskier) with a per-factor breakdown — risk evidence for your own policy, not a verdict. */
    async tokenRisk(mint) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/risk`);
    }
    /**
     * Bundle-cohort holdings for a token — `held_pct_of_supply` (net held / supply) is the headline "are the bundlers still holding?" read.
     * **API key only:** there is no keyless x402 route for this path, so in
     * x402 (private-key) mode it throws `KeylessNotAvailableError` before any request or payment.
     */
    async tokenBundle(mint) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/bundle`);
    }
    /**
     * Trade-flow aggregate for a token — organic-vs-fake volume read: unique
     * wallets/buyers/sellers, buy/sell counts + SOL, net SOL, and a
     * `trades_per_wallet` wash-trading proxy. PRO/ULTRA for keyed callers.
     * **v1.21: now x402-payable** — the old keyed-only guard is gone. **x402: $0.01**
     * @param mint Token mint (base58).
     * @param params `window` ("1h" | "24h", default "1h").
     */
    async tokenFlow(mint, params) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/flow`, params);
    }
    /**
     * v1.21 — OHLCV candles for any tracked token, aggregated from the 1-minute
     * base. All timeframes (1m/5m/15m/1h/4h/1d), up to 30 days of history.
     * **x402: $0.01**
     * @param params `tf`, `limit` (1–1000), `from`/`to` (ISO 8601).
     */
    async tokenCandles(mint, params) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/candles`, params);
    }
    /**
     * v1.21 — Launchpad tokens approaching graduation (pump.fun + LetsBonk
     * LaunchLab) — bonding progress %, velocity (Δprogress/min), ETA to bond,
     * liquidity, authority flags, deployer reputation tier. Ranked by velocity.
     * **x402: $0.01**
     */
    async almostBonded(params) {
        // Coerce booleans to "true"/"false" strings for the shared request helper.
        const query = {};
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                if (v === undefined || v === null)
                    continue;
                query[k] = typeof v === "boolean" ? (v ? "true" : "false") : v;
            }
        }
        return this.request("/api/x402/tokens/almost-bonded", query);
    }
    /**
     * v1.21 — The wallets that made (or lost) the most on a token, ranked by
     * realized PnL or ROI (up to 25). Each trader is enriched with KOL identity
     * and alpha-wallet reputation (win rate, bot confidence) so you can tell
     * smart money from bots. **x402: $0.02**
     * @param params `limit` (1–25), `sort` ("pnl" | "roi"), `window_days` (1–180), `min_bought_sol`.
     */
    async tokenTopTraders(mint, params) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/top-traders`, params);
    }
    /**
     * v1.21 — Early-buyer cap table: the first 10 non-deployer buyers with entry
     * size/time, realized PnL, exit status, bundle/KOL/alpha flags, plus a 0–100
     * buyer-quality score with confidence and signal. **x402: $0.02**
     */
    async tokenCapTable(mint) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/cap-table`);
    }
    /** Up to 100 current owners, subject to the source coverage. */
    async tokenHolders(mint, params) {
        if (this.authMode === "x402" && params?.include_wallet_flags) {
            throw new Error("Holder wallet flags require API key access");
        }
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/holders`, {
            source: params?.source,
            include_wallet_flags: this.authMode === "madeonsol" ? params?.include_wallet_flags?.toString() : undefined,
        });
    }
    async tokenBundleShare(mint, params) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/bundle-share`, params);
    }
    /**
     * Early deploy observations; ULTRA/BUSINESS/ENTERPRISE API key required.
     * Keyless mode throws KeylessNotAvailableError before a request or payment.
     * Observed instructions are not execution proof; no guaranteed lead time.
     */
    async sniperRecent(params) {
        return this.request("/api/x402/sniper/recent", params);
    }
    /**
     * v1.21 — Deployer bond-rate trajectory — current + longest streaks, rolling
     * 10-token bond rates, improving/declining trend, deploy cadence, recovery
     * speed, best/worst stretches. **x402: $0.01**
     * @param params `include: "daily_snapshots"` adds 90 days of daily stats.
     */
    async deployerTrajectory(wallet, params) {
        return this.request(`/api/x402/deployer-hunter/${encodeURIComponent(wallet)}/trajectory`, params);
    }
    /** Early-buyer quality score (dump-cluster exposure, recycled wallets, smart money) + live Signal Scorecard efficacy. */
    async tokenBuyerQuality(mint) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/buyer-quality`);
    }
    /** Live token snapshot — price, market cap, FDV, liquidity, primary DEX, KOL buyer activity. **x402: $0.005** */
    async token(mint) {
        return this.request(`/api/x402/token/${encodeURIComponent(mint)}`);
    }
    /**
     * Up to 50 token snapshots in one call, same per-token shape as {@link token}.
     * Keyless: `GET /api/x402/token/batch?mints=a,b,c`; API key: `POST /api/v1/token/batch`.
     * The list (1-50 base58 mints) is checked before any payment. **x402: $0.01**
     */
    async tokenBatch(mints) {
        const list = checkBatchMints(mints);
        if (this.authMode === "x402")
            return this.request("/api/x402/token/batch", { mints: list.join(",") });
        const res = await fetch(new URL("/api/v1/token/batch", this.baseUrl).toString(), {
            method: "POST",
            headers: { ...this.authHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ mints: list }),
        });
        if (!res.ok)
            throw new Error(`MadeOnSol API error ${res.status}: ${await res.text().catch(() => "")}`);
        return res.json();
    }
    /**
     * Per-venue liquidity map: up to 150 pools with DEX, quote mint, liquidity,
     * last price and activity, plus a fragmentation `summary`. **x402: $0.005**
     */
    async tokenPools(mint) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/pools`);
    }
    /**
     * Cursor-paginated trade tape for one token, newest first (`next_cursor`).
     * Filter by `action`, `wallet` and a `since`/`until` unix-seconds window
     * (default: the full history, see `coverage.history_start`). **x402: $0.005**
     */
    async tokenTrades(mint, params) {
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/trades`, params);
    }
    /**
     * Exact sell quote per venue for `amount` RAW token units: NET of fees, in the
     * quote mint's raw units, a snapshot at `as_of_slot`
     * (`price_semantics: "snapshot_not_guaranteed"`). A venue that cannot be proven
     * is `status: "refused"` with a closed `reason` and null amounts. **x402: $0.01**;
     * when no venue can quote (`status: "refused"`) the answer is free
     * (`lastCharged === false`, header `X-Payment-Charged: false`). The amount is
     * checked before any payment.
     */
    async sellQuote(mint, params) {
        const amount = checkRawAmount(params?.amount);
        return this.request(`/api/x402/tokens/${encodeURIComponent(mint)}/sell-quote`, { amount });
    }
    /**
     * Verified CURRENT on-chain holdings (SPL, Token-2022 and SOL) read from the
     * chain, priced from our data, with the trade-derived `transfer_delta`.
     * `limit` 1-500 (default 200), `min_value_usd`. **x402: $0.01**
     */
    async walletHoldings(address, params) {
        return this.request(`/api/x402/wallet/${encodeURIComponent(address)}/holdings`, params);
    }
    /** Signal Scorecard — out-of-sample, machine-readable reliability for a named signal. `history` adds the per-day drift series. */
    async signalPerformance(name, params) {
        return this.request(`/api/x402/signals/${encodeURIComponent(name)}/performance`, params?.history ? { history: "true" } : undefined);
    }
    /** Free — catalog of available signals (name, methodology, performance endpoint). */
    async signals() {
        return this.request("/api/x402/signals");
    }
    /** Free discovery endpoint — lists all available endpoints and prices. */
    async discovery() {
        const res = await fetch(new URL("/api/x402", this.baseUrl).toString());
        if (!res.ok)
            throw new Error(`Discovery failed: ${res.status}`);
        return res.json();
    }
}
/** Create a client with API key auth (simplest option). */
export function createClient(apiKeyOrPrivateKey, baseUrl, paymentPolicy) {
    // Auto-detect: msk_ prefix = API key, otherwise assume private key for backwards compat
    if (apiKeyOrPrivateKey.startsWith("msk_")) {
        return new MadeOnSolX402({ apiKey: apiKeyOrPrivateKey, baseUrl });
    }
    return new MadeOnSolX402({ privateKey: apiKeyOrPrivateKey, baseUrl, paymentPolicy });
}
/**
 * REST API client for webhook management, WebSocket streaming tokens, alpha
 * intelligence, token quality, copy-trade rules, and wallet tracker.
 * Requires a Pro or Ultra subscription for most endpoints.
 */
export class MadeOnSolREST {
    baseUrl;
    headers;
    /** Last response's rate-limit headers (X-RateLimit-*, X-Request-Id). */
    lastRateLimit = { limit: null, remaining: null, reset: null, requestId: null };
    constructor(opts) {
        this.baseUrl = (opts.baseUrl ?? DEFAULT_BASE_URL).replace(/\/$/, "");
        if (!opts.apiKey) {
            console.error("\n[madeonsol-x402] MadeOnSolREST: missing apiKey.\n" +
                "  → Get a free key (200 req/day, no card) at https://madeonsol.com/pricing\n");
            throw new Error("Provide apiKey. Get a free API key at https://madeonsol.com/pricing");
        }
        this.headers = resolveAuthHeaders("madeonsol", opts.apiKey);
    }
    async request(method, path, body, query) {
        const url = new URL(`/api/v1${path}`, this.baseUrl);
        if (query) {
            for (const [k, v] of Object.entries(query)) {
                if (v !== undefined)
                    url.searchParams.set(k, String(v));
            }
        }
        const res = await fetch(url.toString(), {
            method,
            headers: {
                "Content-Type": "application/json",
                ...this.headers,
            },
            ...(body ? { body: JSON.stringify(body) } : {}),
        });
        this.lastRateLimit = {
            limit: numHeader(res, "x-ratelimit-limit"),
            remaining: numHeader(res, "x-ratelimit-remaining"),
            reset: numHeader(res, "x-ratelimit-reset"),
            requestId: res.headers.get("x-request-id"),
        };
        if (!res.ok) {
            const text = await res.text().catch(() => "");
            throw new Error(`MadeOnSol API error ${res.status}: ${text}`);
        }
        return res.json();
    }
    /** Create a webhook. Returns the webhook with HMAC secret (only shown once). */
    async createWebhook(params) {
        return this.request("POST", "/webhooks", params);
    }
    /** List all your webhooks. */
    async listWebhooks() {
        return this.request("GET", "/webhooks");
    }
    /** Get webhook detail with recent delivery log. */
    async getWebhook(id) {
        return this.request("GET", `/webhooks/${id}`);
    }
    /** Update a webhook (URL, events, filters, or re-enable). */
    async updateWebhook(id, params) {
        return this.request("PATCH", `/webhooks/${id}`, params);
    }
    /** Delete a webhook permanently. */
    async deleteWebhook(id) {
        return this.request("DELETE", `/webhooks/${id}`);
    }
    /**
     * Send a test payload to verify your webhook URL. Pass `{ event }` to choose
     * which of the webhook's subscribed events is sampled (default: the first).
     */
    async testWebhook(webhookId, options) {
        const body = { webhook_id: webhookId };
        if (options?.event !== undefined)
            body.event = options.event;
        return this.request("POST", "/webhooks/test", body);
    }
    /** KOL entry/exit timing profile — hold duration, exit speed, activity patterns. */
    async kolTiming(wallet, params) {
        return this.request("GET", `/kol/${encodeURIComponent(wallet)}/timing`, undefined, params);
    }
    /** Deep per-wallet PnL breakdown — equity curve, risk metrics, positions. */
    async kolPnl(wallet, params) {
        return this.request("GET", `/kol/${encodeURIComponent(wallet)}/pnl`, undefined, params);
    }
    // ── 2026-09-10 parity fix: this class covered webhooks/streaming/rules but
    // never got the free-tier/live-feed reads that MadeOnSolX402, MCP, ElizaOS
    // and Solana Agent Kit all already expose — found by the agentic-infra gap
    // audit. Same param/response types as their MadeOnSolX402 counterparts.
    /** Real-time KOL trade feed from 1,000+ tracked wallets. */
    async kolFeed(params) {
        return this.request("GET", "/kol/feed", undefined, params);
    }
    /** KOL convergence signals — tokens being accumulated by multiple KOLs. */
    async kolCoordination(params) {
        return this.request("GET", "/kol/coordination", undefined, params);
    }
    /** KOL performance rankings by PnL and win rate. */
    async kolLeaderboard(params) {
        return this.request("GET", "/kol/leaderboard", undefined, params);
    }
    /** KOL affinity matrix — which KOLs frequently co-trade the same tokens. */
    async kolPairs(params) {
        return this.request("GET", "/kol/pairs", undefined, params);
    }
    /** KOL momentum tokens — tokens with accelerating KOL buy interest. */
    async kolHotTokens(params) {
        return this.request("GET", "/kol/tokens/hot", undefined, params);
    }
    /** Tokens ranked by KOL buy volume. Sub-hour periods require PRO/ULTRA. */
    async kolTrendingTokens(params) {
        return this.request("GET", "/kol/tokens/trending", undefined, params);
    }
    /** Ranked KOL first-buyer order for a token. PRO+ adds percentile_pnl_7d. */
    async kolTokenEntryOrder(mint, params) {
        return this.request("GET", `/kol/tokens/${encodeURIComponent(mint)}/entry-order`, undefined, params);
    }
    /**
     * Every stored KOL trade on one token, newest first (keyset paged with
     * next_cursor). BASIC: 5-minute delay, 20 rows. Trades below the KOL
     * persistence floor are not stored. GET /kol/tokens/{mint}/trades
     */
    async kolTokenTrades(mint, params) {
        return this.request("GET", `/kol/tokens/${encodeURIComponent(mint)}/trades`, undefined, params);
    }
    /** Side-by-side comparison of 2-5 KOL wallets. PRO+ adds overlap tokens (30d). */
    async kolCompareWallets(params) {
        return this.request("GET", "/kol/compare", undefined, { wallets: params.wallets.join(",") });
    }
    /** Live KOL alert feed — consensus clusters, fresh-token buys, heating-up wallets. */
    async kolAlertsRecent(params) {
        const { types, ...rest } = params ?? {};
        const flat = { ...rest };
        if (types && types.length > 0)
            flat.types = types.join(",");
        return this.request("GET", "/kol/alerts/recent", undefined, flat);
    }
    /** Real-time alerts from elite Pump.fun deployers. */
    async deployerAlerts(params) {
        return this.request("GET", "/deployer-hunter/alerts", undefined, params);
    }
    /** Bulk token snapshot for up to 50 mints — cheaper than N sequential token() calls. */
    async tokenBatch(mints) {
        return this.request("POST", "/token/batch", { mints });
    }
    /** Bulk buyer-quality score for up to 50 mints. */
    async tokensBatchBuyerQuality(mints) {
        return this.request("POST", "/tokens/batch/buyer-quality", { mints });
    }
    /** Recent deploys from one specific tracked deployer wallet. */
    async sniperByDeployer(wallet, params) {
        return this.request("GET", `/sniper/by-deployer/${encodeURIComponent(wallet)}`, undefined, params);
    }
    /** List your custom sniper watchlist (tracked deployer wallets). ULTRA/BUSINESS/ENTERPRISE. */
    async sniperWatchlist() {
        return this.request("GET", "/sniper/watchlist");
    }
    /** Add one or many deployer wallets to your sniper watchlist. ULTRA/BUSINESS/ENTERPRISE. */
    async sniperWatchlistAdd(params) {
        return this.request("POST", "/sniper/watchlist", params);
    }
    /** Remove a deployer wallet from your sniper watchlist. ULTRA/BUSINESS/ENTERPRISE. */
    async sniperWatchlistRemove(wallet) {
        return this.request("DELETE", `/sniper/watchlist/${encodeURIComponent(wallet)}`);
    }
    /** Deployer skill curve — streaks, rolling bond rate, improvement trend. */
    async deployerTrajectory(wallet, params) {
        return this.request("GET", `/deployer-hunter/${encodeURIComponent(wallet)}/trajectory`, undefined, params);
    }
    /**
     * Ecosystem-wide deployer stats — how many deployers are tracked, how many
     * signals fired today, and the chain-wide bond rate, plus a per-tier count.
     * `GET /deployer-hunter/stats`
     */
    async deployerStats() {
        return this.request("GET", "/deployer-hunter/stats");
    }
    /**
     * Deployer reputation leaderboard, ranked by bonding rate, recent form,
     * total bonded, or last deploy. Unranked deployers are excluded.
     *
     * Read `bonding_rate` (lifetime) against `recent_bond_rate` (rolling): a
     * large gap is the signal, not either number alone. `runner_rate` only means
     * something once `labeled_tokens >= 3`.
     * `GET /deployer-hunter/leaderboard`
     */
    async deployerLeaderboard(params) {
        return this.request("GET", "/deployer-hunter/leaderboard", undefined, params);
    }
    /**
     * One deployer's profile — tier, lifetime and recent bond rates, totals,
     * best-token peak MC, and `runner_rate` (share of labeled tokens that ran
     * rather than dumped; gate on `labeled_tokens >= 3`). An untracked wallet
     * returns HTTP 200 with `is_deployer: false` and `deployer: null`, not a 404;
     * the counters (`total_tokens_deployed`, `total_bonded`, ...) live under `deployer`.
     * `GET /deployer-hunter/{wallet}`
     * @param wallet Deployer wallet (base58).
     */
    async deployerProfile(wallet) {
        return this.request("GET", `/deployer-hunter/${encodeURIComponent(wallet)}`);
    }
    /**
     * Every token deployed by one wallet, paginated, with deploy/bond timestamps,
     * time-to-bond and peak MC. `GET /deployer-hunter/{wallet}/tokens`
     * @param wallet Deployer wallet (base58).
     */
    async deployerTokens(wallet, params) {
        return this.request("GET", `/deployer-hunter/${encodeURIComponent(wallet)}/tokens`, undefined, params);
    }
    /**
     * Deployer alert volume over a lookback window, with bond-rate and
     * MC-multiplier distributions broken out per tier — for sizing and
     * monitoring your deployer-hunter usage.
     * `GET /deployer-hunter/alert-stats`
     */
    async deployerAlertStats(params) {
        return this.request("GET", "/deployer-hunter/alert-stats", undefined, params);
    }
    /**
     * Best-performing recent tokens from ranked (non-unranked) deployers, by
     * peak MC multiple over the alert price.
     * `GET /deployer-hunter/best-tokens`
     */
    async deployerBestTokens(params) {
        return this.request("GET", "/deployer-hunter/best-tokens", undefined, params);
    }
    /**
     * Tokens from tracked deployers that just graduated to Raydium. Poll
     * incrementally: pass the previous response's `next_since` back as `since`
     * to get only what bonded after it.
     * `GET /deployer-hunter/recent-bonds`
     */
    async deployerRecentBonds(params) {
        return this.request("GET", "/deployer-hunter/recent-bonds", undefined, params);
    }
    /**
     * A deployer's daily reputation time-series — backtest "was this deployer elite
     * when it launched token X?" without look-ahead bias. Each snapshot carries the
     * `tier`, `is_tracked` flag, and that day's cumulative `total_deployed` /
     * `total_bonded`, `bonding_rate`, `recent_bond_rate`, `avg_peak_mc`, and
     * `best_token_peak_mc`. `limit` (1–365, default 90) bounds the number of days.
     * PRO/ULTRA only.
     */
    async deployerHistory(wallet, opts) {
        return this.request("GET", `/deployer-hunter/${encodeURIComponent(wallet)}/history`, undefined, opts?.limit !== undefined ? { limit: opts.limit } : undefined);
    }
    /**
     * A deployer's reputation exactly as it stood on `date` (default today, UTC) —
     * the latest write-on-change snapshot at or before it, so a backtest sees only
     * what was knowable then. `snapshot.snapshot_date` can predate `date`
     * (write-on-change); `snapshot.carried: true` marks that. No snapshot at or
     * before `date` → `as_of: false, snapshot: null` — nothing is ever synthesized.
     * `date` must be >= 2026-04-07 and not in the future. PRO/ULTRA only.
     */
    async deployerAsOf(wallet, opts) {
        return this.request("GET", `/deployer-hunter/${encodeURIComponent(wallet)}/as-of`, undefined, opts?.date !== undefined ? { date: opts.date } : undefined);
    }
    /**
     * pump.fun creator-fee rewards for a wallet, answered two ways that are never
     * merged: `collected` (what actually reached the wallet — direct vault claims
     * kept 90 days, social-handle claims, shareholder payouts on any token) and
     * `attributed` (every payout on the tokens it deployed, split `to_self`/
     * `to_others` + `redirected_pct`). Works for non-deployers too
     * (`is_deployer: false`, `attributed` empty). PRO/ULTRA only.
     */
    async deployerRewards(wallet) {
        return this.request("GET", `/deployer-hunter/${encodeURIComponent(wallet)}/rewards`);
    }
    /**
     * A deployer wallet's activity timeline: launches, its own dev buys/sells,
     * creator transfers, fee claims, funding in and capital out, windowed on each
     * event's own time (window PRO 30 d, ULTRA 365 d, BUSINESS unbounded; page
     * size clamped to 100 / 100 / 500). History is online-only for now: read
     * `coverage.families.<f>.complete` / `archive_required_before` and
     * `plan.history.archive_only` before treating an empty range as "nothing
     * happened". PRO+, KEYED (v1) only. New in 3.2.0.
     */
    async deployerActivity(wallet, opts) {
        const q = {};
        if (opts?.limit !== undefined)
            q.limit = opts.limit;
        if (opts?.cursor !== undefined)
            q.cursor = opts.cursor;
        if (opts?.since !== undefined)
            q.since = opts.since;
        if (opts?.types !== undefined)
            q.types = opts.types;
        return this.request("GET", `/deployer-hunter/${encodeURIComponent(wallet)}/activity`, undefined, Object.keys(q).length ? q : undefined);
    }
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
    async getStreamToken(opts) {
        return this.request("POST", "/stream/token", opts?.rotate ? { rotate: true } : undefined);
    }
    /** ULTRA+ ShredPrism early-stream client; `early_ws_url` must be present in token discovery. */
    earlyStream(opts) {
        return new MadeOnSolEarlyStream({ ...opts, getToken: () => this.getStreamToken() });
    }
    /**
     * ULTRA+ Solana DEX firehose client (`dex_ws_url`). Re-subscribes with an ascending ring
     * replay after a reconnect, drops trades it already delivered and reports a `gap` status
     * when the ring cannot reach back to the last delivered trade.
     */
    dexStream(opts) {
        return new MadeOnSolDexStream({ ...opts, getToken: () => this.getStreamToken() });
    }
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
    stream(opts) {
        return new MadeOnSolStream({ ...opts, getToken: () => this.getStreamToken() });
    }
    /**
     * List your live WebSocket sessions across both stream services (ws-streaming
     * + dex-stream). Reflects in-memory connection state, so every listed slot is
     * evictable via {@link streamSessionKill}. Useful when a deploy overlap leaves
     * a ghost socket holding your slot and reconnects hit the 4002 connection
     * limit. PRO/ULTRA only.
     */
    async streamSessions() {
        return this.request("GET", "/stream/sessions");
    }
    /**
     * Terminate one of your own live WebSocket sessions by id and free its
     * connection slot immediately — the self-serve fix for a 4002 lockout after a
     * deploy overlap. `id` is the session id from {@link streamSessions}. Throws
     * on a non-positive-integer id (400) or when no live session with that id
     * belongs to your key (404). PRO/ULTRA only.
     */
    async streamSessionKill(id) {
        return this.request("DELETE", `/stream/sessions/${encodeURIComponent(String(id))}`);
    }
    /**
     * v1.7 — Inspect your account: tier, daily/burst quota state, subscription
     * expiry, and per-feature usage. Use `quota.daily.remaining` for self-throttling
     * without parsing rate-limit headers.
     */
    async me() {
        return this.request("GET", "/me");
    }
    /**
     * v1.7 — Filtered, sortable token directory (PRO+). Default `min_liq=2000`
     * skips phantom-MC dust (set 0 to disable). Computed filters
     * (`min_volume_1h_usd`, `max_mev_share_pct`, `mc_change_1h_*`) over-fetch
     * and post-filter — `pagination.post_filtered=true` flags this.
     */
    async tokensList(params) {
        // Coerce booleans to "true"/"false" strings since the shared request
        // helper only accepts string|number|undefined query values.
        const query = {};
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                if (v === undefined || v === null)
                    continue;
                query[k] = typeof v === "boolean" ? (v ? "true" : "false") : v;
            }
        }
        return this.request("GET", "/tokens", undefined, query);
    }
    /**
     * v1.17 — Pre-bond pump.fun tokens approaching graduation, ranked by velocity
     * (Δprogress/min) — "95% and accelerating" beats "92% stalled". Each token is
     * enriched with its deployer's reputation tier. `progress_pct` comes from
     * on-chain real_token_reserves depletion; `velocity_pct_per_min` is null until
     * a 5m snapshot exists; `eta_minutes` is a linear projection. PRO/ULTRA only.
     */
    async almostBonded(params) {
        // Coerce booleans to "true"/"false" strings since the shared request
        // helper only accepts string|number|undefined query values.
        const query = {};
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                if (v === undefined || v === null)
                    continue;
                query[k] = typeof v === "boolean" ? (v ? "true" : "false") : v;
            }
        }
        return this.request("GET", "/tokens/almost-bonded", undefined, query);
    }
    /* ── Alpha Wallet Intelligence ── */
    /** Top statistically profitable early-buyer wallets. BASIC=25, PRO=100, ULTRA=500. */
    async alphaLeaderboard(params) {
        return this.request("GET", "/alpha/leaderboard", undefined, params);
    }
    /** Full alpha profile for one wallet: per-token breakdown + bot signals. ULTRA only. */
    async alphaWallet(wallet) {
        return this.request("GET", `/alpha/${encodeURIComponent(wallet)}`);
    }
    /** Wallets behaviorally linked to this one (co-bought 3+ tokens within 2s). ULTRA only. */
    async alphaLinked(wallet) {
        return this.request("GET", `/alpha/${encodeURIComponent(wallet)}/linked`);
    }
    /* ── Token quality ── */
    /** First non-deployer early buyers for a token, enriched with PnL/KOL/bot flags. PRO=10, ULTRA=20. */
    async tokenCapTable(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/cap-table`, undefined, params);
    }
    /** 0–100 buyer-quality score for a token's first-buyer cohort. 5-min cached. */
    async tokenBuyerQuality(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/buyer-quality`, undefined, params);
    }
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
    async tokenRisk(mint) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/risk`);
    }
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
    async tokenInsiderFlow(mint) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/insider-flow`);
    }
    /** ONE figure: share of supply held now by all bundle wallets (launch ∪ clusters), cached 30 s (PRO+). GET /tokens/{mint}/bundle-share */
    async tokenBundleShare(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/bundle-share`, undefined, params);
    }
    /** Every coordinated buy cluster on a token in a window, launch AND later (PRO+). GET /tokens/{mint}/bundles */
    async tokenBundleClusters(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/bundles`, undefined, params);
    }
    async tokenBundle(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/bundle`, undefined, params);
    }
    /**
     * Per-venue liquidity map — every DEX pool a token trades in, live vs parked,
     * with fragmentation (`dex_count`) and `top_pool_share_pct`. Each pool carries
     * `liquidity_usd`, `last_price_sol`, `last_swap_at`, and an `is_active` flag;
     * the `summary` block rolls them up (`pool_count`, `active_pool_count`,
     * `total_liquidity_usd`, `primary_pool`/`primary_dex`). PRO/ULTRA only — BASIC
     * receives HTTP 403.
     */
    async tokenPools(mint) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/pools`);
    }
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
    async tokenDepth(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/depth`, undefined, params?.sizes && params.sizes.length > 0 ? { sizes: params.sizes.join(",") } : undefined);
    }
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
    async tokenHolders(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/holders`, undefined, params);
    }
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
    async tokenLocks(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/locks`, undefined, params);
    }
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
    async tokenIntelligence(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/intelligence`, undefined, { include: typeof params.include === "string" ? params.include : params.include.join(",") });
    }
    /**
     * Live since 2026-12-09.
     * Exact sell quote per venue, `GET /tokens/{mint}/sell-quote?amount=<raw>`: what a seller of `amount` raw
     * token units receives on each known venue, NET of fees, in the quote mint's raw units (`quote_mint`,
     * `quote_decimals`), as a snapshot at `as_of_slot` (`price_semantics: "snapshot_not_guaranteed"`). A venue
     * that cannot be proven is `status: "refused"` with a closed `reason` and null amounts. SOL/USD values are
     * estimates. API key (v1), tier PRO+. Keyless pay-per-call ($0.01): `MadeOnSolX402.sellQuote`.
     */
    async sellQuote(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/sell-quote`, undefined, { amount: params.amount });
    }
    /**
     * Realtime terminal integration (opt-in, API key PRO+):
     * A token-scoped REST intelligence snapshot + bounded WS invalidation.
     *
     * Reuse ONE shared stream across widgets, and use a UNIQUE subId per watch:
     * `const stream = client.stream();`
     * `const view = client.watchTokenIntelligence(token, { stream, subId: "panel1", tier: "PRO", include: ["snapshot", "risk"] });`
     * `view.dispose();` detaches only this watch. Close the shared stream separately.
     */
    watchTokenIntelligence(mint, options) {
        return createSolanaTerminalWatch(this, mint, options);
    }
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
    async tokenLocksFeed(params) {
        const q = {};
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                if (v === undefined || v === null)
                    continue;
                q[k] = typeof v === "boolean" ? (v ? "1" : "0") : v;
            }
        }
        return this.request("GET", "/tokens/locks", undefined, q);
    }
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
    async tokenUnlocks(params) {
        return this.request("GET", "/tokens/unlocks", undefined, params);
    }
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
    async tokenFeeShares(mint) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/fee-shares`);
    }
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
    async tokenFeeClaims(params) {
        return this.request("GET", "/tokens/fee-claims", undefined, params);
    }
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
    async tokensSurges(params) {
        const q = {};
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                if (v === undefined || v === null)
                    continue;
                q[k] = typeof v === "boolean" ? (v ? "1" : "0") : v;
            }
        }
        return this.request("GET", "/tokens/surges", undefined, q);
    }
    /**
     * Bulk token risk scoring (evidence, not a verdict) — up to 50 mints in one call (counts as 1
     * request against quota). Each entry in `tokens` is either a full risk result
     * (same shape as {@link tokenRisk}, plus `as_of`) or `{ mint, error: "not_tracked" }`
     * for untracked mints — untracked mints do NOT fail the batch. `tokens`
     * preserves de-duplicated input order; `count` is the number of unique mints.
     * PRO/ULTRA only — BASIC receives HTTP 403.
     * @param mints 1–50 base58 mint addresses.
     */
    async tokensBatchRisk(mints) {
        return this.request("POST", "/tokens/batch/risk", { mints });
    }
    /**
     * 1-minute-derived OHLC candles for a token. `tf` selects the timeframe
     * (1m/5m/15m/1h/4h/1d, default 1h); `limit` (1–1000, default 200) and the
     * `from`/`to` ISO 8601 bounds page the range. PRO returns OHLCV for the last
     * 30 days; ULTRA adds net flow (buy/sell volume, `net_volume_usd`, trade
     * counts, MEV volume), liquidity delta, and full history — signalled by
     * `net_flow_included`. PRO/ULTRA only — BASIC receives HTTP 403.
     */
    async tokenCandles(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/candles`, undefined, params);
    }
    /**
     * Live token snapshot — price (USD/SOL), VWAP, market cap, FDV, liquidity,
     * liquidity-to-MC ratio, primary DEX + pool, Token-2022 / transfer-fee flags,
     * and KOL activity with a `kol_activity.top_buyers` array ({ name, sol_amount }). Returns `{ token: {...} }`.
     */
    async token(mint) {
        return this.request("GET", `/token/${encodeURIComponent(mint)}`);
    }
    /**
     * Signal Scorecard — out-of-sample reliability for a named signal. Returns
     * `buckets` (each with hit_rate, base_rate, lift, sample_n, window_days,
     * test_from/test_to) plus the signal, metric_type, outcome, methodology, and
     * as_of. Pass `{ history: true }` to also get a per-day `series`. Valid names:
     * dump_cluster_count, runner_rate, recycled_early_buyer_count, coordination_count.
     */
    async signalPerformance(name, params) {
        return this.request("GET", `/signals/${encodeURIComponent(name)}/performance`, undefined, params?.history ? { history: "true" } : undefined);
    }
    /** Free signals catalog — name, description, the available signals with methodology + performance_endpoint, and docs. No payment required. */
    async signals() {
        return this.request("GET", "/signals");
    }
    /* ── Copy-Trade (PRO+) ── */
    /** List your copy-trade rules. */
    async copyTradeList() {
        return this.request("GET", "/copytrade/subscriptions");
    }
    /** Create a copy-trade rule. Returns webhook_secret once — save it. */
    async copyTradeCreate(params) {
        return this.request("POST", "/copytrade/subscriptions", params);
    }
    /** Get one copy-trade rule by id. */
    async copyTradeGet(id) {
        return this.request("GET", `/copytrade/subscriptions/${id}`);
    }
    /**
     * Update a copy-trade rule. When this PATCH sets a `webhook_url` on a rule
     * that had no signing secret, the response carries `webhook_secret` ONCE:
     * store it.
     */
    async copyTradeUpdate(id, params) {
        return this.request("PATCH", `/copytrade/subscriptions/${id}`, params);
    }
    /** Delete a copy-trade rule. */
    async copyTradeDelete(id) {
        return this.request("DELETE", `/copytrade/subscriptions/${id}`);
    }
    /** Recent fired copy-trade signals (up to 7 days). */
    async copyTradeSignals(params) {
        return this.request("GET", "/copytrade/signals", undefined, params);
    }
    /**
     * Signal inbox: your coordination / copy-trade (Solana + RHC) signals in one
     * order, including the ones fired while you were offline. Fetching does not
     * acknowledge; call signalInboxAck() with the next_cursor you processed.
     * Dedupe on delivery_id (= the WS frame's and webhook's delivery_id).
     */
    async signalInbox(params = {}) {
        const q = {
            products: params.products?.join(","),
            cursor: params.cursor,
            since: params.since,
            limit: params.limit,
        };
        return this.request("GET", "/signals/inbox", undefined, q);
    }
    /** Mark the inbox read up to and including `cursor`, in that cursor's product set. Monotonic, never deletes. */
    async signalInboxAck(params) {
        return this.request("POST", "/signals/inbox/ack", params);
    }
    /* ── Coordination alerts (PRO/ULTRA) ── */
    /** List your coordination alert rules. */
    async coordinationAlertsList() {
        return this.request("GET", "/kol/coordination/alerts");
    }
    /** Create a coordination alert rule. Returns webhook_secret once — save it. */
    async coordinationAlertsCreate(params) {
        return this.request("POST", "/kol/coordination/alerts", params);
    }
    /** Get one coordination alert rule by id. */
    async coordinationAlertsGet(id) {
        return this.request("GET", `/kol/coordination/alerts/${encodeURIComponent(id)}`);
    }
    /** Update a coordination alert rule. */
    async coordinationAlertsUpdate(id, params) {
        return this.request("PATCH", `/kol/coordination/alerts/${encodeURIComponent(id)}`, params);
    }
    /** Delete a coordination alert rule. */
    async coordinationAlertsDelete(id) {
        return this.request("DELETE", `/kol/coordination/alerts/${encodeURIComponent(id)}`);
    }
    /* ── First-touch signal ── */
    /**
     * Recent first-KOL-touch events on tokens. Each event = the first time a
     * tracked KOL bought that token mint. Filterable by scout tier, KOL winrate,
     * token age, etc. Backed by a 38d backtest where top scouts (S-tier) see ≥3
     * follow-on KOLs within 4h ~50% of the time vs ~14% baseline.
     */
    async firstTouches(params) {
        return this.request("GET", "/kol/first-touches", undefined, params);
    }
    /** List your first-touch webhook subscriptions (Ultra). */
    async firstTouchSubscriptionsList() {
        return this.request("GET", "/kol/first-touches/subscriptions");
    }
    /** Create a first-touch webhook subscription (Ultra). Returns webhook_secret once — save it. */
    async firstTouchSubscriptionsCreate(params) {
        return this.request("POST", "/kol/first-touches/subscriptions", params);
    }
    /** Get one first-touch subscription by id. */
    async firstTouchSubscriptionsGet(id) {
        return this.request("GET", `/kol/first-touches/subscriptions/${encodeURIComponent(id)}`);
    }
    /** Update a first-touch subscription. */
    async firstTouchSubscriptionsUpdate(id, params) {
        return this.request("PATCH", `/kol/first-touches/subscriptions/${encodeURIComponent(id)}`, params);
    }
    /** Delete a first-touch subscription. */
    async firstTouchSubscriptionsDelete(id) {
        return this.request("DELETE", `/kol/first-touches/subscriptions/${encodeURIComponent(id)}`);
    }
    /* ── Wallet Tracker ── */
    /** List tracked wallets with labels and remaining capacity. */
    async walletTrackerList() {
        return this.request("GET", "/wallet-tracker/watchlist");
    }
    /** Add a wallet to the watchlist. */
    async walletTrackerAdd(wallet_address, label) {
        return this.request("POST", "/wallet-tracker/watchlist", { wallet_address, label });
    }
    /** Remove a wallet from the watchlist. */
    async walletTrackerRemove(wallet_address) {
        return this.request("DELETE", `/wallet-tracker/watchlist/${encodeURIComponent(wallet_address)}`);
    }
    /** Update the label for a tracked wallet (pass `null` to clear). */
    async walletTrackerUpdateLabel(wallet_address, label) {
        return this.request("PATCH", `/wallet-tracker/watchlist/${encodeURIComponent(wallet_address)}`, { label });
    }
    /** Historical swap/transfer events across watched wallets. */
    async walletTrackerTrades(params) {
        return this.request("GET", "/wallet-tracker/trades", undefined, params);
    }
    /** Per-wallet stats (counts, SOL bought/sold, last activity). */
    async walletTrackerSummary(params) {
        return this.request("GET", "/wallet-tracker/summary", undefined, params);
    }
    /* ── Price alerts (PRO/ULTRA, v1.9) ── */
    /** List your price alerts. */
    async priceAlertsList() {
        return this.request("GET", "/price-alerts");
    }
    /** Create a price alert. Returns webhook_secret ONCE — store it. */
    async priceAlertsCreate(params) {
        return this.request("POST", "/price-alerts", params);
    }
    /** Get one price alert by id. */
    async priceAlertsGet(id) {
        return this.request("GET", `/price-alerts/${id}`);
    }
    /** Update alert name, delivery mode, webhook URL, or is_active. Thresholds are immutable. */
    async priceAlertsUpdate(id, params) {
        return this.request("PATCH", `/price-alerts/${id}`, params);
    }
    /** Delete a price alert and its event history. */
    async priceAlertsDelete(id) {
        return this.request("DELETE", `/price-alerts/${id}`);
    }
    /** Fired event history (30-day retention). Filter by alert_id, event_type, since. */
    async priceAlertsEvents(params) {
        return this.request("GET", "/price-alerts/events", undefined, params);
    }
    /* ── v1.9 new read endpoints ── */
    /** Scout leaderboard: top KOLs ranked by scout score and swarm attraction rate. PRO+. */
    async scoutLeaderboard(params) {
        return this.request("GET", "/kol/scouts/leaderboard", undefined, params);
    }
    /** Coordination history: past coordination alert fires with token, score, KOL count. PRO+. */
    async coordinationHistory(params) {
        return this.request("GET", "/kol/coordination/history", undefined, params);
    }
    /** KOL consensus on a token: buyers/sellers, exit rate, net flow, median entry MC. ULTRA gets wallet arrays. */
    async kolConsensus(mint) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/kol-consensus`);
    }
    /** Peak MC history: ATH, decline from peak, MC at bond and at 1h/6h/24h/7d after bond. */
    async peakHistory(mint) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/peak-history`);
    }
    // ── Universal wallet endpoints (PRO+, any wallet — not just curated KOLs) ──
    /** Aggregate stats + cross-product flags (is_kol / is_alpha_tracked / is_deployer) for any Solana wallet. PRO+. */
    async walletStats(address) {
        return this.request("GET", `/wallet/${encodeURIComponent(address)}`);
    }
    /** Full FIFO cost-basis PnL: realized + unrealized SOL, profit factor, max drawdown, hold times, daily curve, closed + open positions. Cached server-side. PRO+. */
    async walletPnl(address) {
        return this.request("GET", `/wallet/${encodeURIComponent(address)}/pnl`);
    }
    /** Open positions only — lighter slice of `walletPnl`. Shares the same cache. PRO+. */
    async walletPositions(address) {
        return this.request("GET", `/wallet/${encodeURIComponent(address)}/positions`);
    }
    /**
     * Verified CURRENT on-chain holdings — reads the wallet's actual SPL + Token-2022
     * token accounts and SOL balance from chain, enriches with price/MC/name/symbol,
     * and computes `transfer_delta` (on-chain amount − trade-derived net position),
     * exposing tokens that arrived/left without a swap (airdrops, insider funding,
     * wallet-hopping). Distinct from `walletPositions` (trade-derived FIFO). ULTRA only.
     */
    async walletHoldings(address, params) {
        return this.request("GET", `/wallet/${encodeURIComponent(address)}/holdings`, undefined, params);
    }
    /** Cursor-paginated raw trades for any wallet. Filter by action / token_mint / since-until. PRO+. */
    async walletTrades(address, params) {
        return this.request("GET", `/wallet/${encodeURIComponent(address)}/trades`, undefined, params);
    }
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
    async walletClassify(wallets) {
        return this.request("POST", "/wallet/batch/classify", { wallets });
    }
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
    async tokenTrades(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/trades`, undefined, params);
    }
    /**
     * v1.21 — The wallets that made (or lost) the most on a token, ranked by
     * realized PnL or ROI. Each trader is enriched with KOL identity and
     * alpha-wallet reputation (`bot_confidence`, historical win rate/PnL) so you
     * can tell smart money from bots. `limit` PRO≤25 / ULTRA≤100; `sort`
     * "pnl" (default) | "roi"; `window_days` 1–180 (default 90);
     * `min_bought_sol` default 0.1. PRO/ULTRA only.
     */
    async tokenTopTraders(mint, params) {
        return this.request("GET", `/tokens/${encodeURIComponent(mint)}/top-traders`, undefined, params);
    }
    /**
     * Early deploy observations; ULTRA/BUSINESS/ENTERPRISE only.
     * An observation does not prove successful execution. Use per-action identity
     * and separate execution status; unknown enrichment remains null.
     */
    async sniperRecent(params) {
        return this.request("GET", "/sniper/recent", undefined, params);
    }
}
function numHeader(res, name) {
    const v = res.headers.get(name);
    if (v == null)
        return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
}
/** Convenience factory — creates a REST API client for webhooks + streaming. */
export function createRESTClient(apiKey, baseUrl) {
    return new MadeOnSolREST({ apiKey, baseUrl });
}
//# sourceMappingURL=index.js.map