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
    const seen = new Set();
    const order = [];
    const newest = new Map(); // mint -> newest delivered block_time (unix s)
    const pendingFrom = new Map(); // mint -> backfill floor still owed (unix s)
    const s = { live: 0, backfilled: 0, duplicates_dropped: 0, backfills: 0, incomplete_backfills: 0, rest_calls: 0 };
    let stopped = false, closedAt = null, running = false, again = false;
    const deliver = (row, id, source) => {
        if (seen.has(id)) {
            s.duplicates_dropped += 1;
            return false;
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
        try {
            o.onTrade(row, { source, id });
        }
        catch { /* a throwing handler never stops the feed */ }
        return true;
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
        let pages = 0, added = 0;
        let cursor;
        const rows = [];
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
                    for (const t of rows)
                        if (deliver(t, tokenTradeId(t), "backfill"))
                            added += 1;
                    o.onBackfill?.({ mint, since, pages, added, complete: true, duration_ms: now() - t0 });
                    return true;
                }
                cursor = r.next_cursor;
            }
            throw new Error(`more than ${maxPages} pages`);
        }
        catch (e) {
            // deliver what was read (exactly-once still holds); the rest is owed from the same floor
            rows.sort((a, b) => a.block_time - b.block_time);
            for (const t of rows)
                if (deliver(t, tokenTradeId(t), "backfill"))
                    added += 1;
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
                    const ok = await backfillMint(mint, since);
                    if (ok && pendingFrom.get(mint) === since)
                        pendingFrom.delete(mint);
                }
            } while (again && !stopped);
        }
        finally {
            running = false;
        }
    }
    const onClose = () => { if (closedAt === null)
        closedAt = now(); };
    const onSubscribed = (a, f) => {
        const ack = (f ?? a);
        if (ack?.sub_id !== subId || closedAt === null)
            return; // the first ack has nothing to fill
        const closedSec = Math.floor(closedAt / 1000);
        closedAt = null;
        const floors = new Map();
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
            st.off("token:trade", onTrade);
            st.off("close", onClose);
            st.off("subscribed", onSubscribed);
            try {
                o.stream.unsubscribe(subId);
            }
            catch { /* stream already closed */ }
        },
        stats: () => ({ ...s }),
    };
}
//# sourceMappingURL=token-trades-feed.js.map