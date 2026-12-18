import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifyToken } from "@/lib/admin-auth";
import { sweepMonthlyReminders, reminderChannelReady } from "@/lib/obligations";

// ============================================================
// GET/POST /api/cron/reminders — pemicu sweep reminder kewajiban
// bulanan via WhatsApp (langkah 19 ROADMAP-99, Task 100)
//
// Autentikasi (identik pola /api/cron/onboarding — P-01/P-02):
//   1. Cron eksternal: header `Authorization: Bearer <CRON_SECRET>`
//      (`?secret=` masih diterima sebagai kompatibilitas, deprecated);
//   2. Cookie admin (tombol/panggilan dari Mission Control);
//   3. P-01: CRON_SECRET kosong → FAIL-CLOSED (ditolak — ikut
//      konvensi Task 77; sweep tetap jalan via detak jantung).
//
// Sweep hanya benar-benar mengirim tanggal 1–10 bulan berjalan dan
// hanya bila gateway WA terpasang (Mission Control → Notifikasi).
// Tanpa gateway: rencana dihitung, skippedNoChannel dilaporkan,
// NOL attempt kirim (fail-closed). Respons: ringkasan TANPA PII.
// ============================================================

async function authorize(req: NextRequest): Promise<boolean> {
  const secret = process.env.CRON_SECRET || "";
  if (!secret) {
    console.warn("[cron/reminders] CRON_SECRET kosong — endpoint ditolak (fail-closed, P-01)");
    return false;
  }
  const auth = req.headers.get("authorization") || "";
  if (auth === `Bearer ${secret}`) return true;
  if (req.nextUrl.searchParams.get("secret") === secret) {
    console.warn("[cron/reminders] secret via query string — DEPRECATED, migrasi ke header Bearer (P-02)");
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
  const result = await sweepMonthlyReminders();
  return NextResponse.json({
    success: true,
    data: {
      scanned: result.scanned,
      sent: result.sent,
      failed: result.failed,
      skippedNoChannel: result.skippedNoChannel,
      skippedWindow: result.skippedWindow,
      skippedConcurrent: result.skippedConcurrent,
      channelReady: await reminderChannelReady(),
    },
  });
}

export async function GET(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/cron/reminders");
  if (guard) return guard;

  return run(req);
}

export async function POST(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/cron/reminders");
  if (guard) return guard;

  return run(req);
}
