/**
 * Committed Solana trades for a set of mints, with every reconnect gap filled from REST (exactly once).
 *
 * `token:trades` is LIVE ONLY: rows committed while your socket was down are not replayed by the stream (the server
 * reports the channel as not reconstructable on resume). Measured 2026-11-14 with this SDK's stream client and seven
 * forced drops: 11 Solana trades never arrived when the application did not backfill. This helper does the backfill
 * the API docs prescribe, on the stream you already have:
 *
 *   1. one named subscription (`subId`, default "token-trades") on `token:trades` for `mints`;
 *   2. every `token:trade` frame is delivered once (deduped on its stable id, `tokenTradeId(row)`:
 *      `<event.event_id>:<mint>`, else `<tx_signature>:<wallet>:<action>:<mint>`, computed the same way from live
 *      frames and REST rows, so it does not depend on which id format the server puts on the frame);
 *   3. after any reconnect, when the server acks the subscription again (and once more `settleMs` later), it pages `GET /tokens/{mint}/trades` from the
 *      newest trade it delivered for that mint (minus `overlapSec`) and delivers every row it had not delivered, oldest
 *      first, with `source: "backfill"`. Rows that arrive live while the backfill runs are deduped the same way;
 *   4. a mint with no delivered trade yet backfills from the moment the socket closed (minus `overlapSec`);
 *   5. the FIRST subscription ack of a new feed backfills too (2026-11-22): every mint from `since` (your persisted
 *      `lastSeen()`, or a start time) minus `overlapSec`, else from the moment `watchTokenTrades()` was called minus
 *      `overlapSec`, plus the same confirming pass `settleMs` later. Rows committed while your process was down, or
 *      between creating the feed and the server's ack, are therefore delivered too. Measured 2026-11-22 on production:
 *      an application that read REST itself and only then subscribed lost 9 rows committed between its REST read and
 *      the new subscription's ack.
 *      Server contract: the live tail for a newly watched mint starts from a BASELINE read the server makes shortly
 *      after the `subscribed` reply (up to ~0.6 s later); rows committed before that baseline are marked seen and never
 *      sent live, so the client must read REST once after the ack. The first-ack backfill (floor no later than the
 *      feed's creation minus `overlapSec`, never the ack time) and its confirming pass are that read.
 *
 * Restarts: persist `feed.lastSeen()` (per mint, unix seconds) as you go. After a restart, open the stream and call
 * `watchTokenTrades({ ..., since: savedLastSeen })` FIRST; do not read REST yourself before the subscription is acked
 * (the feed does that read after the ack, which is the only order that leaves no hole).
 *
 * `complete: true` on a backfill report means only that the REST pages of THAT read round were exhausted. It does not
 * mean that trades committed after that read were seen: the confirming pass (`settleMs` later) and the next ack cover
 * those.
 *
 * Exactly once, not strictly ordered: a live row can be delivered before older backfilled rows of the same gap.
 * Each backfill reports itself through `onBackfill` (pages read, rows added, complete or not). A backfill that hits
 * `maxPages` or a REST error is reported with `complete: false` and retried on the next reconnect from the same point.
 * Cost: one REST call per page (500 rows) per mint per reconnect, nothing while connected.
 *
 * Handler failures (at-least-once, never silent loss): a trade counts as delivered only once `onTrade` returned without
 * throwing (or the Promise it returned resolved). A handler that throws or rejects (e.g. your DB insert failed) leaves
 * the trade undelivered: it is not remembered for dedupe, the per-mint backfill floor does not move past it, the
 * failure is counted in `stats().handler_errors` and reported to `onError` (else `console.error`, rate limited), and the
 * trade is offered again by a retry backfill (`settleMs` later, backing off to 60 s while the handler keeps failing;
 * also on the next reconnect). A backfill with a refused row reports `complete: false` and keeps its floor. So a trade
 * your handler failed on can be offered more than once until one call succeeds; a successfully handled trade is still
 * delivered once. A handler that returns a Promise is awaited, and deliveries are then handed over one at a time in
 * arrival order; a synchronous handler is called inline, so live frames are never delayed.
 */
import type { MadeOnSolStream } from "./stream.js";
import type { TokenTrade, TokenTradesParams, TokenTradesResponse } from "./types.js";
export interface TokenTradesFeedRest {
    tokenTrades(mint: string, params?: TokenTradesParams): Promise<TokenTradesResponse>;
}
export interface TokenTradesBackfillReport {
    mint: string;
    /** Unix seconds the REST read started from. */
    since: number;
    pages: number;
    /** Rows delivered by this backfill (not delivered live or by an earlier backfill). */
    added: number;
    complete: boolean;
    error?: string;
    duration_ms: number;
}
export interface TokenTradesFeedOptions {
    stream: MadeOnSolStream;
    rest: TokenTradesFeedRest;
    mints: string[];
    /** Throw or reject to refuse a trade: it is offered again (see the handler-failure note above). */
    onTrade: (trade: TokenTrade & {
        mint: string;
    }, info: {
        source: "live" | "backfill";
        id: string;
    }) => void | Promise<void>;
    onBackfill?: (report: TokenTradesBackfillReport) => void;
    /** Called when `onTrade` throws or rejects. Without it the error goes to `console.error` (the first, then every 100th). */
    onError?: (err: unknown, info: {
        id: string;
        source: "live" | "backfill";
        mint: string;
    }) => void;
    subId?: string;
    /**
     * Unix seconds to backfill from on the FIRST subscription ack (minus `overlapSec`): one number for every mint, or a
     * map per mint (mints missing from the map start at the moment the feed was created). Pass the `lastSeen()` you
     * persisted before a restart. Default: the moment `watchTokenTrades()` was called.
     */
    since?: number | Record<string, number>;
    /** Re-read this many seconds before the newest delivered trade (equal timestamps, late commits). Default 10. */
    overlapSec?: number;
    /** Delay of the second (confirming) backfill pass after each subscription ack (first ack and reconnects), ms. Default 3,000. */
    settleMs?: number;
    /** Most REST pages per mint per backfill (500 rows each). Default 20. */
    maxPages?: number;
    /** How many delivered ids are remembered for dedupe. Default 50,000. */
    dedupeSize?: number;
    /** Clock (tests). */
    now?: () => number;
}
export interface TokenTradesFeed {
    stop(): void;
    /**
     * Per mint, unix seconds to persist and pass back as `since` after a restart: the newest delivered block_time, lowered
     * to any floor still owed (a refused or unfinished backfill), and for a mint with nothing delivered yet the point this
     * feed started from. Never later than a trade this feed still owes you.
     */
    lastSeen(): Record<string, number>;
    stats(): {
        live: number;
        backfilled: number;
        duplicates_dropped: number;
        backfills: number;
        incomplete_backfills: number;
        rest_calls: number;
        handler_errors: number;
    };
}
/**
 * The stable id of a committed trade row: `<event.event_id>:<mint>`, else `<tx_signature>:<wallet>:<action>:<mint>`
 * (the frame id the server uses for `token:trades` since the 2026-11-21 id change). The mint is part of the id because
 * both legs of a token-for-token swap share one `event_id`. REST rows of `GET /tokens/{mint}/trades` carry no mint
 * field: pass the path mint as `mint`. Without any mint the pre-change id is returned (it cannot tell two legs apart).
 */
export declare function tokenTradeId(row: Pick<TokenTrade, "tx_signature" | "action"> & {
    wallet_address?: string;
    wallet?: string;
    mint?: string;
    token_mint?: string;
    event?: {
        event_id?: string | null;
    } | null;
}, mint?: string): string;
export declare function watchTokenTrades(o: TokenTradesFeedOptions): TokenTradesFeed;
//# sourceMappingURL=token-trades-feed.d.ts.map