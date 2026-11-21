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
 *   4. a mint with no delivered trade yet backfills from the moment the socket closed (minus `overlapSec`).
 *
 * Exactly once, not strictly ordered: a live row can be delivered before older backfilled rows of the same gap.
 * Each backfill reports itself through `onBackfill` (pages read, rows added, complete or not). A backfill that hits
 * `maxPages` or a REST error is reported with `complete: false` and retried on the next reconnect from the same point.
 * Cost: one REST call per page (500 rows) per mint per reconnect, nothing while connected.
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
    onTrade: (trade: TokenTrade & {
        mint: string;
    }, info: {
        source: "live" | "backfill";
        id: string;
    }) => void;
    onBackfill?: (report: TokenTradesBackfillReport) => void;
    subId?: string;
    /** Re-read this many seconds before the newest delivered trade (equal timestamps, late commits). Default 10. */
    overlapSec?: number;
    /** Delay of the second (confirming) backfill pass after each reconnect, ms. Default 3,000. */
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
    stats(): {
        live: number;
        backfilled: number;
        duplicates_dropped: number;
        backfills: number;
        incomplete_backfills: number;
        rest_calls: number;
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