// ============================================================
// PUSATPERIZINAN.COM — API RATE LIMIT BERSAMA
// ------------------------------------------------------------
// Task 76 (v1.45.0): throttle in-memory per-IP untuk 5 endpoint
// berbiaya (AI chat/roadmap/license-checker/document-checker) dan
// IndexNow.
// ROADMAP-99 langkah 70 (v1.48.0 "Perisai API Total"): diperluas
// jadi PERISAI SEMUA /api/* — tabel tier terpusat + enforceRateLimit()
// yang dipasang di SETIAP route dinamis (route force-static dieksekusi
// saat build, tidak berjalan per-request → tidak dipasangi guard).
// Tanpa dependency; server standalone Node.js tunggal per VPS —
// state proses-lokal memadai (bila nanti multi-replika → Redis).
//
// Pola: sliding window sederhana per key "endpoint|ip".
// Saat melewati batas: HTTP 429 + header Retry-After.
// ============================================================

import { NextResponse } from "next/server";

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

// ============================================================
// LANGKAH 70 — TABEL TIER TERPUSAT + GUARD SATU BARIS
// ============================================================
// Tier menentukan limit per menit per IP. Endpoint yang sudah
// punya guard lama (Task 76) kini memakai tier yang sama persis
// (tidak ada dobel hitung — guard lama DIGANTI tier, bukan
// ditumpuk).

export const API_TIER_LIMITS = {
  /** AI berbiaya (chat/roadmap/license-checker/document-checker). */
  ai: 10,
  /** Endpoint terbatas ketat (rekrutmen final-test — data PII). */
  restricted: 10,
  /** IndexNow (kuota pihak ketiga). */
  indexnow: 10,
  /** Tulisan mahal: buat order, pembayaran, klaim refund, tanda tangan. */
  write: 12,
  /** Endpoint cron internal (fail-closed CRON_SECRET). */
  cron: 120,
  /** Webhook gateway pembayaran (signature-verified, retry gateway). */
  webhook: 120,
  /** Sinkronisasi lintas-app dashboard. */
  internal: 120,
  /** Endpoint MCP remote read-only publik (POST /mcp — Task 112). */
  mcp: 120,
  /** Bacaan ringan dinamis (config, resolve, status, activity, stats). */
  read: 60,
  /** Beacon browser (web-vitals) — NAT kantor ramai. */
  beacon: 300,
} as const;

export type ApiTier = keyof typeof API_TIER_LIMITS;

/** Rute → tier. Rute tak terdaftar = fallback `read` (aman default). */
const ROUTE_TIERS: Record<string, ApiTier> = {
  "/api/chat": "ai",
  "/api/roadmap": "ai",
  "/api/license-checker": "ai",
  "/api/document-checker": "ai",
  "/api/rekrutmen/final-test": "restricted",
  "/api/indexnow": "indexnow",
  "/api/coupon/validate": "write",
  "/api/payment/create": "write",
  "/api/payment/demo-pay": "write",
  "/api/refund": "write",
  "/api/subscribe": "write",
  "/api/unsubscribe": "read",
  "/api/signature/[id]": "write",
  "/api/leads": "write",
  "/api/portal/register": "write",
  "/api/portal/login": "write",
  "/api/portal/me": "read",
  // Task 121 (v1.86.0): ubah nama / ganti password portal — tulisan sensitif.
  "/api/portal/profile": "write",
  "/api/order/track": "read",
  "/api/payment/config": "read",
  "/api/payment/service-resolve": "read",
  "/api/payment/status/[orderNo]": "read",
  "/api/compliance-forecast": "read",
  "/api/activity": "read",
  "/api/stats": "read",
  "/api/og": "read",
  "/api/health": "read",
  "/api/cron/followup": "cron",
  "/api/cron/onboarding": "cron",
  "/api/cron/client-notify": "cron",
  "/api/cron/recovery": "cron",
  "/api/cron/reminders": "cron",
  "/api/cron/seo-ping": "cron",
  "/api/cron/uptime": "cron",
  "/api/internal/revalidate": "internal",
  "/mcp": "mcp",
  "/api/payment/webhook/midtrans": "webhook",
  "/api/payment/webhook/tripay": "webhook",
  "/api/vitals": "beacon",
};

/** Resolusi tier dari pathname — rute dinamis `[x]` dicocokkan prefix. */
export function tierForApiPath(pathname: string): { tier: ApiTier; limit: number } {
  if (ROUTE_TIERS[pathname]) {
    const tier = ROUTE_TIERS[pathname];
    return { tier, limit: API_TIER_LIMITS[tier] };
  }
  // Cocokkan rute berparameter: /api/payment/status/INV-1 → /api/payment/status/[orderNo]
  for (const [route, tier] of Object.entries(ROUTE_TIERS)) {
    if (!route.includes("[") ) continue;
    const base = route.slice(0, route.indexOf("["));
    if (pathname.startsWith(base)) return { tier, limit: API_TIER_LIMITS[tier] };
  }
  return { tier: "read", limit: API_TIER_LIMITS.read };
}

/**
 * Guard satu baris untuk semua route dinamis:
 *   const guard = enforceRateLimit(req, "/api/payment/create");
 *   if (guard) return guard;
 * @returns NextResponse 429 bila melewati batas, atau null bila lolos.
 */
export function enforceRateLimit(
  req: { headers: { get(name: string): string | null } },
  pathname: string
): NextResponse | null {
  const { limit } = tierForApiPath(pathname);
  const rl = rateLimit(req, pathname, limit);
  if (rl.allowed) return null;
  return NextResponse.json(
    {
      ok: false,
      error: "Terlalu banyak permintaan — coba lagi beberapa saat (rate limit per menit).",
    },
    { status: 429, headers: rateLimitResponse(rl.retryAfterSeconds).headers }
  );
}
