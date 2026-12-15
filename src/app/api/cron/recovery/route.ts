import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyToken } from "@/lib/admin-auth";
import { sweepAbandonedCheckouts } from "@/lib/recovery";

// ============================================================
// GET/POST /api/cron/recovery — pemicu sweep pemulihan checkout
// terbengkalai (langkah 12 ROADMAP-99)
//
// Pola identik /api/cron/followup (langkah 6):
// Autentikasi (salah satu):
//   1. Cron eksternal: header `Authorization: Bearer <CRON_SECRET>`
//      (P-02: pilihan utama); `?secret=` kompatibilitas cron lama
//      (deprecation di log — migrasi ke Bearer).
//   2. Cookie admin (tombol "Jalankan Sweep" di Mission Control → Pesanan).
//   3. P-01 (Task 77): CRON_SECRET kosong → FAIL-CLOSED 401 (dulu terbuka).
//
// Detak jantung internal (scheduler.ts) juga menjalankan sweep ini
// otomatis — endpoint ini untuk infrastruktur dengan cron luar.
// Respons: ringkasan sweep (scanned/sent/failed) tanpa PII.
// ============================================================

async function authorize(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET || "";
  if (!secret) {
    console.warn("[cron/recovery] CRON_SECRET kosong — endpoint ditolak (fail-closed, P-01)");
    return false;
  }
  const auth = req.headers.get("authorization") || "";
  if (auth === `Bearer ${secret}`) return true;
  if (req.nextUrl.searchParams.get("secret") === secret) {
    console.warn("[cron/recovery] secret via query string — DEPRECATED, migrasi ke header Bearer (P-02)");
    return true;
  }
  return false;
}

async function run(req: NextRequest) {
  const viaCron = await authorize(req);
  if (!viaCron) {
    // Fallback terakhir: cookie admin (tombol Jalankan Sweep di Mission Control)
    const store = await cookies();
    if (!verifyToken(store.get(ADMIN_COOKIE)?.value)) {
      return NextResponse.json(
        { success: false, error: "Tidak terautentikasi — pasang CRON_SECRET (Bearer) atau login admin" },
        { status: 401 }
      );
    }
  }
  const result = await sweepAbandonedCheckouts();
  return NextResponse.json({
    success: true,
    data: {
      scanned: result.scanned,
      adminSent: result.adminSent,
      adminFailed: result.adminFailed,
      leadSent: result.leadSent,
      leadFailed: result.leadFailed,
      skippedNoChannel: result.skippedNoChannel,
    },
  });
}

export async function GET(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/cron/recovery");
  if (guard) return guard;

  return run(req);
}

export async function POST(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/cron/recovery");
  if (guard) return guard;

  return run(req);
}
