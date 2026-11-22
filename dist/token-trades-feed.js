/**
 * The stable id of a committed trade row: `<event.event_id>:<mint>`, else `<tx_signature>:<wallet>:<action>:<mint>`
 * (the frame id the server uses for `token:trades` since the 2026-11-21 id change). The mint is part of the id because
 * both legs of a token-for-token swap share one `event_id`. REST rows of `GET /tokens/{mint}/trades` carry no mint
 * field: pass the path mint as `mint`. Without any mint the pre-change id is returned (it cannot tell two legs apart).
 */
export function tokenTradeId(row, mint) {
    const base = row.event?.event_id ?? `${row.tx_signature}:${row.wallet_address ?? row.wallet}:${row.action}`;
    const m = row.mint ?? row.token_mint ?? mint;
    return m ? `${base}:${m}` : base;
}
export function watchTokenTrades(o) {
    const subId = o.subId ?? "token-trades";
    const overlap = o.overlapSec ?? 10;
    const settleMs = o.settleMs ?? 3_000;
    const maxPages = o.maxPages ?? 20;
    const keep = o.dedupeSize ?? 50_000;
    const now = o.now ?? Date.now;
    const mints = [...new Set(o.mints)];
    const createdSec = Math.floor(now() / 1000);
    const startOf = (m) => {
        const v = typeof o.since === "number" ? o.since : o.since?.[m];
        return typeof v === "number" && Number.isFinite(v) ? v : createdSec;
    };
    let acked = false;
    const seen = new Set();
    const order = [];
    const newest = new Map(); // mint -> newest delivered block_time (unix s)
    const pendingFrom = new Map(); // mint -> backfill floor still owed (unix s)
    const owedSeq = new Map(); // mint -> bumped whenever a refused live trade re-owes a floor
    const s = { live: 0, backfilled: 0, duplicates_dropped: 0, backfills: 0, incomplete_backfills: 0, rest_calls: 0, handler_errors: 0 };
    let stopped = false, closedAt = null, running = false, again = false;
    let retryTimer = null, retryDelay = settleMs;
    const MAX_RETRY_MS = 60_000;
    /** The delivery is committed only after the handler succeeded. */
    const commit = (row, id, source) => {
        if (seen.has(id)) {
            s.duplicates_dropped += 1;
            return "dup";
        }
        seen.add(id);
        order.push(id);
        if (order.length > keep)
            seen.delete(order.shift());
        if (typeof row.block_time === "number" && row.block_time > (newest.get(row.mint) ?? 0))
            newest.set(row.mint, row.block_time);
        if (source === "live")
            s.live += 1;
        else
            s.backfilled += 1;
        return "ok";
    };
    /** Re-read REST later so a refused trade is offered again; backs off while the handler keeps failing. */
    const scheduleRetry = () => {
        if (stopped || retryTimer)
            return;
        retryTimer = setTimeout(() => { retryTimer = null; if (!stopped)
            void runBackfills(); }, retryDelay);
        retryTimer.unref?.();
        retryDelay = Math.min(Math.max(retryDelay * 2, 1_000), MAX_RETRY_MS);
    };
    const fail = (row, id, source, err) => {
        s.handler_errors += 1;
        if (o.onError) {
            try {
                o.onError(err, { id, source, mint: row.mint });
            }
            catch { /* reporting never stops the feed */ }
        }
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
    const attempt = (row, id, source) => {
        if (seen.has(id)) {
            s.duplicates_dropped += 1;
            return "dup";
        }
        let r;
        try {
            r = o.onTrade(row, { source, id });
        }
        catch (e) {
            return fail(row, id, source, e);
        }
        if (r && typeof r.then === "function") {
            return Promise.resolve(r).then(() => commit(row, id, source), (e) => fail(row, id, source, e));
        }
        return commit(row, id, source);
    };
    // Deliveries are serialized only while an async handler is in flight; a sync handler is called inline.
    let inflight = 0;
    let tail = Promise.resolve();
    const track = (p) => {
        inflight += 1;
        const done = p.finally(() => { inflight -= 1; });
        tail = done.catch(() => undefined);
        return done;
    };
    const deliver = (row, id, source) => {
        if (inflight > 0)
            return track(tail.then(() => attempt(row, id, source)));
        const r = attempt(row, id, source);
        return typeof r === "string" ? r : track(r);
    };
    const onTrade = (data) => {
        const row = data;
        if (!row || !mints.includes(row.mint))
            return;
        // The id is computed from the row (mint included), never taken from the frame: a server that still sends the
        // pre-2026-11-21 bare id would otherwise collapse both legs of a swap and never match the REST backfill id.
        deliver(row, tokenTradeId(row), "live");
    };
    async function backfillMint(mint, since) {
        const t0 = now();
        let pages = 0, added = 0, refused = 0, delivered = false;
        let cursor;
        const rows = [];
        const deliverRows = async () => {
            delivered = true;
            for (const t of rows) {
                let r = deliver(t, tokenTradeId(t), "backfill");
                if (typeof r !== "string")
                    r = await r;
                if (r === "ok")
                    added += 1;
                else if (r === "failed")
                    refused += 1;
            }
        };
        try {
            for (; pages < maxPages;) {
                s.rest_calls += 1;
                const r = await o.rest.tokenTrades(mint, { since, limit: 500, ...(cursor ? { cursor } : {}) });
                pages += 1;
                for (const t of r.trades ?? [])
                    rows.push({ ...t, mint });
                const oldest = (r.trades ?? []).reduce((m, t) => Math.min(m, t.block_time), Infinity);
                if (!r.has_more || !r.next_cursor || oldest < since) {
                    rows.sort((a, b) => a.block_time - b.block_time || ((a.slot ?? 0) - (b.slot ?? 0)));
                    await deliverRows();
                    // a refused row is owed: keep this floor and retry (fail() scheduled the retry pass)
                    if (refused > 0)
                        throw new Error(`handler_error: onTrade refused ${refused} row(s)`);
                    o.onBackfill?.({ mint, since, pages, added, complete: true, duration_ms: now() - t0 });
                    return true;
                }
                cursor = r.next_cursor;
            }
            throw new Error(`more than ${maxPages} pages`);
        }
        catch (e) {
            // deliver what was read (exactly-once still holds); the rest is owed from the same floor
            if (!delivered) {
                rows.sort((a, b) => a.block_time - b.block_time);
                await deliverRows();
            }
            s.incomplete_backfills += 1;
            o.onBackfill?.({ mint, since, pages, added, complete: false, error: String(e?.message ?? e).slice(0, 120), duration_ms: now() - t0 });
            return false;
        }
    }
    async function runBackfills() {
        if (running) {
            again = true;
            return;
        }
        running = true;
        try {
            do {
                again = false;
                const work = [...pendingFrom.entries()];
                for (const [mint, since] of work) {
                    if (stopped)
                        return;
                    s.backfills += 1;
                    const seq0 = owedSeq.get(mint) ?? 0;
                    const ok = await backfillMint(mint, since);
                    // a live trade refused during this pass re-owes the mint (possibly at this same floor): keep it then
                    if (ok && pendingFrom.get(mint) === since && (owedSeq.get(mint) ?? 0) === seq0)
                        pendingFrom.delete(mint);
                }
            } while (again && !stopped);
            if (pendingFrom.size === 0)
                retryDelay = settleMs; // everything owed was handled: reset the back-off
        }
        finally {
            running = false;
        }
    }
    const onClose = () => { if (closedAt === null)
        closedAt = now(); };
    const onSubscribed = (a, f) => {
        const ack = (f ?? a);
        if (ack?.sub_id !== subId)
            return;
        const first = !acked;
        if (!first && closedAt === null)
            return; // a repeated ack on the same connection has nothing new to fill
        acked = true;
        const closedSec = closedAt === null ? createdSec : Math.floor(closedAt / 1000);
        closedAt = null;
        const floors = new Map();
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
            if (stopped)
                return;
            for (const [m, from] of floors)
                pendingFrom.set(m, Math.min(pendingFrom.get(m) ?? Infinity, from));
            void runBackfills();
        }, settleMs);
        t.unref?.();
    };
    const st = o.stream;
    st.on("token:trade", onTrade);
    st.on("close", onClose);
    st.on("subscribed", onSubscribed);
    o.stream.subscribe({ subId, channels: ["token:trades"], filters: { mints } });
    return {
        stop() {
            stopped = true;
            if (retryTimer) {
                clearTimeout(retryTimer);
                retryTimer = null;
            }
            st.off("token:trade", onTrade);
            st.off("close", onClose);
            st.off("subscribed", onSubscribed);
            try {
                o.stream.unsubscribe(subId);
            }
            catch { /* stream already closed */ }
        },
        stats: () => ({ ...s }),
        lastSeen() {
            const out = {};
            for (const m of mints) {
                // before the first-ack backfill ran, nothing after the start point is proven seen
                let v = acked ? Math.max(newest.get(m) ?? -Infinity, startOf(m)) : startOf(m);
                const owed = pendingFrom.get(m);
                if (owed !== undefined)
                    v = Math.min(v, owed + overlap);
                out[m] = v;
            }
            return out;
        },
    };
}
//# sourceMappingURL=token-trades-feed.js.map