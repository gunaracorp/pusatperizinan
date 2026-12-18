import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyToken } from "@/lib/admin-auth";
import { sweepOnboarding, onboardingChannelReady } from "@/lib/onboarding";

// ============================================================
// GET/POST /api/cron/onboarding — pemicu sweep onboarding email
// (langkah 18 ROADMAP-99, Task 97)
//
// Autentikasi (identik pola /api/cron/followup — P-01/P-02):
//   1. Cron eksternal: header `Authorization: Bearer <CRON_SECRET>`
//      (`?secret=` masih diterima sebagai kompatibilitas, deprecated);
//   2. Cookie admin (tombol/panggilan dari Mission Control);
//   3. P-01: CRON_SECRET kosong → FAIL-CLOSED (ditolak — ikut
//      konvensi Task 77; sweep tetap jalan via detak jantung).
//
// Tanpa RESEND_API_KEY sweep tetap aman: rencana dihitung,
// skippedNoKey dilaporkan, TIDAK ada attempt kirim.
// Respons: ringkasan sweep TANPA PII.
// ============================================================

async function authorize(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET || "";
  if (!secret) {
    console.warn("[cron/onboarding] CRON_SECRET kosong — endpoint ditolak (fail-closed, P-01)");
    return false;
  }
  const auth = req.headers.get("authorization") || "";
  if (auth === `Bearer ${secret}`) return true;
  if (req.nextUrl.searchParams.get("secret") === secret) {
    console.warn("[cron/onboarding] secret via query string — DEPRECATED, migrasi ke header Bearer (P-02)");
    return true;
  }
  return false;
}

async function run(req: NextRequest) {
  const viaCron = await authorize(req);
  if (!viaCron) {
    // Fallback terakhir: cookie admin
    const store = await cookies();
    if (!verifyToken(store.get(ADMIN_COOKIE)?.value)) {
      return NextResponse.json(
        { success: false, error: "Tidak terautentikasi — pasang CRON_SECRET (Bearer) atau login admin" },
        { status: 401 }
      );
    }
  }
  const result = await sweepOnboarding();
  return NextResponse.json({
    success: true,
    data: {
      scanned: result.scanned,
      sent: result.sent,
      failed: result.failed,
      skippedNoKey: result.skippedNoKey,
      skippedConcurrent: result.skippedConcurrent,
      channelReady: onboardingChannelReady(),
    },
  });
}

export async function GET(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/cron/onboarding");
  if (guard) return guard;

  return run(req);
}

export async function POST(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/cron/onboarding");
  if (guard) return guard;

  return run(req);
}
