// Best-effort, in-memory rate limiter for the single-owner admin login.
//
// Serverless instances are ephemeral and not shared, so this is a
// defense-in-depth layer rather than a hard guarantee: it blocks sustained
// brute-force attempts hitting the same instance. Keys are client IPs.

type Bucket = { count: number; resetAt: number };

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 10;
const buckets = new Map<string, Bucket>();

function prune(now: number): void {
  if (buckets.size < 2000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/** Returns 0 when allowed, or the seconds to wait when the limit is reached. */
export function tooManyAttempts(key: string): number {
  const now = Date.now();
  prune(now);
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) return 0;
  if (bucket.count < MAX_ATTEMPTS) return 0;
  return Math.ceil((bucket.resetAt - now) / 1000);
}

export function registerFailure(key: string): void {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }
  bucket.count += 1;
}

export function resetAttempts(key: string): void {
  buckets.delete(key);
}
