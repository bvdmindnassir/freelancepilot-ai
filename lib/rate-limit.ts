/**
 * Lightweight per-user sliding-window rate limiter.
 * Works cleanly for single-instance Node servers / local development.
 * For multi-region/serverless production scaling, swap this backing store
 * for Redis (e.g., Upstash) or a durable database counter.
 */

interface RateLimitBucket {
  timestamps: number[];
}

const store = new Map<string, RateLimitBucket>();

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_REQUESTS_PER_WINDOW = 10;
const BURST_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_BURST = 3;

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

function pruneStore(now: number) {
  if (store.size < 250) return;
  for (const [key, bucket] of store.entries()) {
    const active = bucket.timestamps.filter((t) => now - t < WINDOW_MS);
    if (active.length === 0) {
      store.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}

export function checkProposalRateLimit(userId: string): RateLimitResult {
  const now = Date.now();
  pruneStore(now);

  const bucket = store.get(userId) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => now - t < WINDOW_MS);

  const burstHits = recent.filter((t) => now - t < BURST_WINDOW_MS);
  if (burstHits.length >= MAX_REQUESTS_PER_BURST) {
    const oldestBurst = burstHits[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((BURST_WINDOW_MS - (now - oldestBurst)) / 1000)
    );
    store.set(userId, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000)
    );
    store.set(userId, { timestamps: recent });
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  store.set(userId, { timestamps: recent });
  return { allowed: true, retryAfterSeconds: 0 };
}
