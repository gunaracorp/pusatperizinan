import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { clientChannelReady, sweepClientOrderEvents } from "@/lib/client-notify";

// ============================================================
// GET/POST /api/cron/client-notify — pemicu sweep notifikasi klien
// (langkah 52 ROADMAP-99, Task 111)
//
// Autentikasi (identik pola /api/cron/onboarding — P-01/P-02):
//   1. Cron eksternal: header `Authorization: Bearer <CRON_SECRET>`
//      (`?secret=` masih diterima sebagai kompatibilitas, deprecated);
//   2. P-01: CRON_SECRET kosong → FAIL-CLOSED (ditolak — sweep tetap
//      jalan via detak jantung scheduler).
//
// Tanpa RESEND_API_KEY / gateway WA sweep tetap aman: peristiwa
// dihitung, skippedNoKey/skippedNoChannel dilaporkan, TIDAK ada
// attempt kirim (fail-closed) — rencana menunggu kredensial.
// Respons: ringkasan sweep TANPA PII (identitas klien tidak pernah
// keluar dari server).
// ============================================================

async function authorize(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET || "";
  if (!secret) {
    console.warn("[cron/client-notify] CRON_SECRET kosong — endpoint ditolak (fail-closed, P-01)");
    return false;
  }
  const auth = req.headers.get("authorization") || "";
  if (auth === `Bearer ${secret}`) return true;
  if (req.nextUrl.searchParams.get("secret") === secret) {
    console.warn("[cron/client-notify] secret via query string — DEPRECATED, migrasi ke header Bearer (P-02)");
    return true;
  }
  return false;
}

async function run(req: NextRequest) {
  const viaCron = await authorize(req);
  if (!viaCron) {
    return NextResponse.json(
      { success: false, error: "Unauthorized — kirim header Authorization: Bearer <CRON_SECRET>" },
      { status: 401 }
    );
  }
  void req;
  try {
    const r = await sweepClientOrderEvents();
    const channels = clientChannelReady();
    return NextResponse.json({
      success: true,
      data: {
        scanned: r.scanned,
        sent: r.sent,
        failed: r.failed,
        deduped: r.deduped,
        skippedNoKey: r.skippedNoKey,
        skippedNoChannel: r.skippedNoChannel,
        skippedConcurrent: r.skippedConcurrent,
        channels: { emailReady: channels.email, waReady: channels.wa },
        windowDays: 14,
      },
    });
  } catch (e) {
    console.error("[cron/client-notify] sweep error:", e);
    return NextResponse.json({ success: false, error: "Sweep gagal — cek log server" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/cron/client-notify");
  if (guard) return guard;
  return run(req);
}

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/cron/client-notify");
  if (guard) return guard;
  return run(req);
}
