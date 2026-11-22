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
  onTrade: (trade: TokenTrade & { mint: string }, info: { source: "live" | "backfill"; id: string }) => void | Promise<void>;
  onBackfill?: (report: TokenTradesBackfillReport) => void;
  /** Called when `onTrade` throws or rejects. Without it the error goes to `console.error` (the first, then every 100th). */
  onError?: (err: unknown, info: { id: string; source: "live" | "backfill"; mint: string }) => void;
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
  stats(): { live: number; backfilled: number; duplicates_dropped: number; backfills: number; incomplete_backfills: number; rest_calls: number; handler_errors: number };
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
  const createdSec = Math.floor(now() / 1000);
  const startOf = (m: string): number => {
    const v = typeof o.since === "number" ? o.since : o.since?.[m];
    return typeof v === "number" && Number.isFinite(v) ? v : createdSec;
  };
  let acked = false;
  const seen = new Set<string>(); const order: string[] = [];
  const newest = new Map<string, number>();       // mint -> newest delivered block_time (unix s)
  const pendingFrom = new Map<string, number>();  // mint -> backfill floor still owed (unix s)
  const owedSeq = new Map<string, number>();      // mint -> bumped whenever a refused live trade re-owes a floor
  const s = { live: 0, backfilled: 0, duplicates_dropped: 0, backfills: 0, incomplete_backfills: 0, rest_calls: 0, handler_errors: 0 };
  let stopped = false, closedAt: number | null = null, running = false, again = false;
  let retryTimer: ReturnType<typeof setTimeout> | null = null, retryDelay = settleMs;
  const MAX_RETRY_MS = 60_000;

  type Trade = TokenTrade & { mint: string };
  type Source = "live" | "backfill";
  type Outcome = "ok" | "dup" | "failed";

  /** The delivery is committed only after the handler succeeded. */
  const commit = (row: Trade, id: string, source: Source): Outcome => {
    if (seen.has(id)) { s.duplicates_dropped += 1; return "dup"; }
    seen.add(id); order.push(id);
    if (order.length > keep) seen.delete(order.shift()!);
    if (typeof row.block_time === "number" && row.block_time > (newest.get(row.mint) ?? 0)) newest.set(row.mint, row.block_time);
    if (source === "live") s.live += 1; else s.backfilled += 1;
    return "ok";
  };

  /** Re-read REST later so a refused trade is offered again; backs off while the handler keeps failing. */
  const scheduleRetry = () => {
    if (stopped || retryTimer) return;
    retryTimer = setTimeout(() => { retryTimer = null; if (!stopped) void runBackfills(); }, retryDelay);
    (retryTimer as { unref?: () => void }).unref?.();
    retryDelay = Math.min(Math.max(retryDelay * 2, 1_000), MAX_RETRY_MS);
  };

  const fail = (row: Trade, id: string, source: Source, err: unknown): Outcome => {
    s.handler_errors += 1;
    if (o.onError) { try { o.onError(err, { id, source, mint: row.mint }); } catch { /* reporting never stops the feed */ } }
    else if (s.handler_errors === 1 || s.handler_errors % 100 === 0) {
      console.error(`[madeonsol] watchTokenTrades: onTrade failed (${s.handler_errors} so far); trade ${id} will be offered again:`, err);
    }
    if (source === "live") {
      // not delivered: owe a floor at (or below) its block time so the next backfill re-reads it
      const t = typeof row.block_time === "number" ? row.block_time : Math.floor(now() / 1000);
      pendingFrom.set(row.mint, Math.min(pendingFrom.get(row.mint) ?? Infinity, Math.max(0, t - overlap)));
      owedSeq.set(row.mint, (owedSeq.get(row.mint) ?? 0) + 1);
    }
    // a refused backfill row keeps that backfill's floor (backfillMint reports complete: false)
    scheduleRetry();
    return "failed";
  };

  const attempt = (row: Trade, id: string, source: Source): Outcome | Promise<Outcome> => {
    if (seen.has(id)) { s.duplicates_dropped += 1; return "dup"; }
    let r: unknown;
    try { r = o.onTrade(row, { source, id }); } catch (e) { return fail(row, id, source, e); }
    if (r && typeof (r as PromiseLike<void>).then === "function") {
      return Promise.resolve(r as PromiseLike<void>).then(() => commit(row, id, source), (e) => fail(row, id, source, e));
    }
    return commit(row, id, source);
  };

  // Deliveries are serialized only while an async handler is in flight; a sync handler is called inline.
  let inflight = 0; let tail: Promise<unknown> = Promise.resolve();
  const track = (p: Promise<Outcome>): Promise<Outcome> => {
    inflight += 1;
    const done = p.finally(() => { inflight -= 1; });
    tail = done.catch(() => undefined);
    return done;
  };
  const deliver = (row: Trade, id: string, source: Source): Outcome | Promise<Outcome> => {
    if (inflight > 0) return track(tail.then(() => attempt(row, id, source)));
    const r = attempt(row, id, source);
    return typeof r === "string" ? r : track(r);
  };

  const onTrade = (data: unknown) => {
    const row = data as TokenTrade & { mint: string };
    if (!row || !mints.includes(row.mint)) return;
    // The id is computed from the row (mint included), never taken from the frame: a server that still sends the
    // pre-2026-11-21 bare id would otherwise collapse both legs of a swap and never match the REST backfill id.
    deliver(row, tokenTradeId(row), "live");
  };

  async function backfillMint(mint: string, since: number): Promise<boolean> {
    const t0 = now(); let pages = 0, added = 0, refused = 0, delivered = false; let cursor: string | undefined;
    const rows: Trade[] = [];
    const deliverRows = async () => {
      delivered = true;
      for (const t of rows) {
        let r = deliver(t, tokenTradeId(t), "backfill");
        if (typeof r !== "string") r = await r;
        if (r === "ok") added += 1; else if (r === "failed") refused += 1;
      }
    };
    try {
      for (; pages < maxPages; ) {
        s.rest_calls += 1;
        const r = await o.rest.tokenTrades(mint, { since, limit: 500, ...(cursor ? { cursor } : {}) });
        pages += 1;
        for (const t of r.trades ?? []) rows.push({ ...t, mint });
        const oldest = (r.trades ?? []).reduce((m, t) => Math.min(m, t.block_time), Infinity);
        if (!r.has_more || !r.next_cursor || oldest < since) {
          rows.sort((a, b) => a.block_time - b.block_time || ((a.slot ?? 0) - (b.slot ?? 0)));
          await deliverRows();
          // a refused row is owed: keep this floor and retry (fail() scheduled the retry pass)
          if (refused > 0) throw new Error(`handler_error: onTrade refused ${refused} row(s)`);
          o.onBackfill?.({ mint, since, pages, added, complete: true, duration_ms: now() - t0 });
          return true;
        }
        cursor = r.next_cursor;
      }
      throw new Error(`more than ${maxPages} pages`);
    } catch (e) {
      // deliver what was read (exactly-once still holds); the rest is owed from the same floor
      if (!delivered) {
        rows.sort((a, b) => a.block_time - b.block_time);
        await deliverRows();
      }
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
          const seq0 = owedSeq.get(mint) ?? 0;
          const ok = await backfillMint(mint, since);
          // a live trade refused during this pass re-owes the mint (possibly at this same floor): keep it then
          if (ok && pendingFrom.get(mint) === since && (owedSeq.get(mint) ?? 0) === seq0) pendingFrom.delete(mint);
        }
      } while (again && !stopped);
      if (pendingFrom.size === 0) retryDelay = settleMs; // everything owed was handled: reset the back-off
    } finally { running = false; }
  }

  const onClose = () => { if (closedAt === null) closedAt = now(); };
  const onSubscribed = (a: unknown, f?: unknown) => {
    const ack = (f ?? a) as { sub_id?: string } | undefined;
    if (ack?.sub_id !== subId) return;
    const first = !acked;
    if (!first && closedAt === null) return; // a repeated ack on the same connection has nothing new to fill
    acked = true;
    const closedSec = closedAt === null ? createdSec : Math.floor(closedAt / 1000);
    closedAt = null;
    const floors = new Map<string, number>();
    for (const m of mints) {
      // first ack: from `since` (else the feed's creation), never later than anything already delivered;
      // later acks: from the newest delivered trade, else the moment the socket closed
      const base = first ? Math.min(newest.get(m) ?? Infinity, startOf(m)) : (newest.get(m) ?? closedSec);
      const from = Math.max(0, base - overlap);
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
      if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
      st.off("token:trade", onTrade as never); st.off("close", onClose as never); st.off("subscribed", onSubscribed as never);
      try { o.stream.unsubscribe(subId); } catch { /* stream already closed */ }
    },
    stats: () => ({ ...s }),
    lastSeen() {
      const out: Record<string, number> = {};
      for (const m of mints) {
        // before the first-ack backfill ran, nothing after the start point is proven seen
        let v = acked ? Math.max(newest.get(m) ?? -Infinity, startOf(m)) : startOf(m);
        const owed = pendingFrom.get(m);
        if (owed !== undefined) v = Math.min(v, owed + overlap);
        out[m] = v;
      }
      return out;
    },
  };
}
