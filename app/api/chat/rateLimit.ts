/**
 * Per-visitor limit on chat questions, so one person (or script) can't use up the AI allowance.
 *
 * Counts are kept in this server process's memory: simple and free, but on serverless hosts each running
 * instance keeps its own count and a cold start resets it. It still stops a script hammering the chat;
 * the hard ceiling is the Workers AI free plan's daily allowance, shared by all visitors.
 */

/** Questions each visitor may ask per window. */
export const CHAT_LIMIT = 20;
/** The window: one hour. */
const WINDOW_MS = 60 * 60 * 1000;
/** Stop tracking new visitors past this many, so memory can't grow without bound. */
const MAX_TRACKED = 10_000;

/** Visitor key → timestamps (ms) of their questions inside the current window, oldest first. */
const hits = new Map<string, number[]>();

/** The visitor's IP address, from the proxy headers hosts set. Visitors without one share a single bucket. */
export function visitorKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/**
 * Records one question for `key`. Returns `{ ok: true }` if it's allowed, or how many seconds until the
 * visitor's oldest question in the window expires and they can ask again.
 */
export function takeChatSlot(key: string, now = Date.now()): { ok: true } | { ok: false; retryAfterSeconds: number } {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= CHAT_LIMIT) {
    hits.set(key, recent);
    return { ok: false, retryAfterSeconds: Math.ceil((recent[0] + WINDOW_MS - now) / 1000) };
  }

  if (!hits.has(key) && hits.size >= MAX_TRACKED) prune(now);
  recent.push(now);
  hits.set(key, recent);
  return { ok: true };
}

/** Drops visitors with no questions in the current window. */
function prune(now: number) {
  for (const [key, times] of hits) {
    if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
}
