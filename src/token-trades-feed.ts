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
  onTrade: (trade: TokenTrade & { mint: string }, info: { source: "live" | "backfill"; id: string }) => void;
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
  stats(): { live: number; backfilled: number; duplicates_dropped: number; backfills: number; incomplete_backfills: number; rest_calls: number };
}

/**
 * The stable id of a committed trade row: `<event.event_id>:<mint>`, else `<tx_signature>:<wallet>:<action>:<mint>`
 * (the frame id the server uses for `token:trades` since the 2026-11-21 id change). The mint is part of the id because
 * both legs of a token-for-token swap share one `event_id`. REST rows of `GET /tokens/{mint}/trades` carry no mint
 * field: pass the path mint as `mint`. Without any mint the pre-change id is returned (it cannot tell two legs apart).
 */
export function tokenTradeId(
  row: Pick<TokenTrade, "tx_signature" | "action"> & { wallet_address?: string; wallet?: string; mint?: string; token_mint?: string; event?: { event_id?: string | null } | null },
  mint?: string,
): string {
  const base = row.event?.event_id ?? `${row.tx_signature}:${row.wallet_address ?? row.wallet}:${row.action}`;
  const m = row.mint ?? row.token_mint ?? mint;
  return m ? `${base}:${m}` : base;
}

export function watchTokenTrades(o: TokenTradesFeedOptions): TokenTradesFeed {
  const subId = o.subId ?? "token-trades";
  const overlap = o.overlapSec ?? 10;
  const settleMs = o.settleMs ?? 3_000;
  const maxPages = o.maxPages ?? 20;
  const keep = o.dedupeSize ?? 50_000;
  const now = o.now ?? Date.now;
  const mints = [...new Set(o.mints)];
  const seen = new Set<string>(); const order: string[] = [];
  const newest = new Map<string, number>();       // mint -> newest delivered block_time (unix s)
  const pendingFrom = new Map<string, number>();  // mint -> backfill floor still owed (unix s)
  const s = { live: 0, backfilled: 0, duplicates_dropped: 0, backfills: 0, incomplete_backfills: 0, rest_calls: 0 };
  let stopped = false, closedAt: number | null = null, running = false, again = false;

  const deliver = (row: TokenTrade & { mint: string }, id: string, source: "live" | "backfill") => {
    if (seen.has(id)) { s.duplicates_dropped += 1; return false; }
    seen.add(id); order.push(id);
    if (order.length > keep) seen.delete(order.shift()!);
    if (typeof row.block_time === "number" && row.block_time > (newest.get(row.mint) ?? 0)) newest.set(row.mint, row.block_time);
    if (source === "live") s.live += 1; else s.backfilled += 1;
    try { o.onTrade(row, { source, id }); } catch { /* a throwing handler never stops the feed */ }
    return true;
  };

  const onTrade = (data: unknown) => {
    const row = data as TokenTrade & { mint: string };
    if (!row || !mints.includes(row.mint)) return;
    // The id is computed from the row (mint included), never taken from the frame: a server that still sends the
    // pre-2026-11-21 bare id would otherwise collapse both legs of a swap and never match the REST backfill id.
    deliver(row, tokenTradeId(row), "live");
  };

  async function backfillMint(mint: string, since: number): Promise<boolean> {
    const t0 = now(); let pages = 0, added = 0; let cursor: string | undefined;
    const rows: (TokenTrade & { mint: string })[] = [];
    try {
      for (; pages < maxPages; ) {
        s.rest_calls += 1;
        const r = await o.rest.tokenTrades(mint, { since, limit: 500, ...(cursor ? { cursor } : {}) });
        pages += 1;
        for (const t of r.trades ?? []) rows.push({ ...t, mint });
        const oldest = (r.trades ?? []).reduce((m, t) => Math.min(m, t.block_time), Infinity);
        if (!r.has_more || !r.next_cursor || oldest < since) {
          rows.sort((a, b) => a.block_time - b.block_time || ((a.slot ?? 0) - (b.slot ?? 0)));
          for (const t of rows) if (deliver(t, tokenTradeId(t), "backfill")) added += 1;
          o.onBackfill?.({ mint, since, pages, added, complete: true, duration_ms: now() - t0 });
          return true;
        }
        cursor = r.next_cursor;
      }
      throw new Error(`more than ${maxPages} pages`);
    } catch (e) {
      // deliver what was read (exactly-once still holds); the rest is owed from the same floor
      rows.sort((a, b) => a.block_time - b.block_time);
      for (const t of rows) if (deliver(t, tokenTradeId(t), "backfill")) added += 1;
      s.incomplete_backfills += 1;
      o.onBackfill?.({ mint, since, pages, added, complete: false, error: String((e as Error)?.message ?? e).slice(0, 120), duration_ms: now() - t0 });
      return false;
    }
  }

  async function runBackfills() {
    if (running) { again = true; return; }
    running = true;
    try {
      do {
        again = false;
        const work = [...pendingFrom.entries()];
        for (const [mint, since] of work) {
          if (stopped) return;
          s.backfills += 1;
          const ok = await backfillMint(mint, since);
          if (ok && pendingFrom.get(mint) === since) pendingFrom.delete(mint);
        }
      } while (again && !stopped);
    } finally { running = false; }
  }

  const onClose = () => { if (closedAt === null) closedAt = now(); };
  const onSubscribed = (a: unknown, f?: unknown) => {
    const ack = (f ?? a) as { sub_id?: string } | undefined;
    if (ack?.sub_id !== subId || closedAt === null) return; // the first ack has nothing to fill
    const closedSec = Math.floor(closedAt / 1000);
    closedAt = null;
    const floors = new Map<string, number>();
    for (const m of mints) {
      const from = Math.max(0, (newest.get(m) ?? closedSec) - overlap);
      floors.set(m, from);
      pendingFrom.set(m, Math.min(pendingFrom.get(m) ?? Infinity, from));
    }
    void runBackfills();
    // Second pass from the same floors after settleMs: a row committed in the instant between the REST read and the
    // moment the server starts the live tail for the new connection is in neither (measured 2026-11-15 on the public
    // WebSocket: 11 of 4,542 rows, every one committed within 0.4 s of the first backfill). Deduped, so exactly once.
    const t = setTimeout(() => {
      if (stopped) return;
      for (const [m, from] of floors) pendingFrom.set(m, Math.min(pendingFrom.get(m) ?? Infinity, from));
      void runBackfills();
    }, settleMs);
    (t as { unref?: () => void }).unref?.();
  };

  const st = o.stream as unknown as { on(e: string, f: (...a: never[]) => unknown): unknown; off(e: string, f?: (...a: never[]) => unknown): unknown };
  st.on("token:trade", onTrade as never);
  st.on("close", onClose as never);
  st.on("subscribed", onSubscribed as never);
  o.stream.subscribe({ subId, channels: ["token:trades"], filters: { mints } });

  return {
    stop() {
      stopped = true;
      st.off("token:trade", onTrade as never); st.off("close", onClose as never); st.off("subscribed", onSubscribed as never);
      try { o.stream.unsubscribe(subId); } catch { /* stream already closed */ }
    },
    stats: () => ({ ...s }),
  };
}
