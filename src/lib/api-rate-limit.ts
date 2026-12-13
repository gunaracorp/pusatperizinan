// ============================================================
// PUSATPERIZINAN.COM — API RATE LIMIT BERSAMA (Task 76, v1.45.0)
// ------------------------------------------------------------
// Throttle in-memory per-IP untuk endpoint publik yang berbiaya
// (AI: chat/roadmap/license-checker/document-checker) dan endpoint
// yang bisa mengeksploitasi kuota pihak ketiga (IndexNow).
// Tanpa dependency; server standalone Node.js tunggal per VPS —
// state proses-lokal memadai (bila nanti multi-replika → Redis).
//
// Pola: sliding window sederhana per key "endpoint|ip".
// Saat melewati batas: HTTP 429 + header Retry-After.
// ============================================================

interface Bucket {
  hits: number[];
  gcAt: number;
}

const buckets = new Map<string, Bucket>();

const GC_THRESHOLD = 1024;
const WINDOW_MS = 60_000;

function gc(now: number) {
  for (const [k, b] of buckets) {
    b.hits = b.hits.filter((t) => t > now - WINDOW_MS);
    if (b.hits.length === 0) buckets.delete(k);
  }
}

export function apiClientIp(req: { headers: { get(name: string): string | null } }): string {
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  return fwd.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/**
 * Periksa & catat hit. true = lolos, false = kena throttle.
 * @param name  nama endpoint (diprefix di key agar batas per endpoint)
 * @param limit jumlah request maksimum per menit per IP
 */
export function rateLimit(
  req: { headers: { get(name: string): string | null } },
  name: string,
  limit: number
): { allowed: boolean; retryAfterSeconds: number } {
  const key = `${name}|${apiClientIp(req)}`;
  const now = Date.now();
  const bucket = buckets.get(key) ?? { hits: [], gcAt: now };
  bucket.hits = bucket.hits.filter((t) => t > now - WINDOW_MS);

  if (buckets.size > GC_THRESHOLD) gc(now);

  if (bucket.hits.length >= limit) {
    const oldest = bucket.hits[0] ?? now;
    buckets.set(key, bucket);
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000)) };
  }

  bucket.hits.push(now);
  buckets.set(key, bucket);
  return { allowed: true, retryAfterSeconds: 0 };
}

/** Respons JSON 429 standar. */
export function rateLimitResponse(retryAfterSeconds: number): {
  status: number;
  headers: Record<string, string>;
} {
  return {
    status: 429,
    headers: { "Retry-After": String(retryAfterSeconds), "X-RateLimit-Limit-Per-Minute": "true" },
  };
}
