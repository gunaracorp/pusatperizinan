// ============================================================
// PUSATPERIZINAN.COM — DETAK JANTUNG FOLLOW-UP (v1.14.1, Task 37)
// ============================================================
// Mesin follow-up (v1.14.0 "Kejar Order") kini BERDENYUT SENDIRI:
//   • 25 detik setelah server hidup → sweep pertama
//   • tiap N menit (default 15)     → sweep berkala
// TIDAK BUTUH CRON EKSTERNAL — server memicu dirinya sendiri.
// Cron /api/cron/followup tetap tersedia untuk infrastruktur
// yang punya scheduler luar; kirim ganda mustahil karena sweep
// idempoten per (lead, step, lane).
//
// Kendali (env):
//   FOLLOWUP_SWEEP_MINUTES=15  → default, denyut tiap 15 menit
//   FOLLOWUP_SWEEP_MINUTES=0   → matikan detak jantung (pakai cron)
//
// Dipanggil dari src/instrumentation.ts register() — hanya
// runtime Node.js (guard edge ada di pemanggil).
// ============================================================

import { sweepFollowUps } from "./followup";
import { sweepAbandonedCheckouts } from "./recovery";
import { sweepOnboarding } from "./onboarding";
import { sweepMonthlyReminders } from "./obligations";
import { sweepClientOrderEvents } from "./client-notify";

/** Guard proses panjang: interval hanya pernah dipasang sekali. */
let started = false;

export function startFollowUpScheduler(): void {
  if (started) return;
  started = true;

  // Jangan pernah menyala saat proses build / prerender statis.
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const raw = Number(process.env.FOLLOWUP_SWEEP_MINUTES ?? "15");
  const minutes = Number.isFinite(raw) ? raw : 15;
  if (minutes <= 0) {
    console.log(
      "[detak-jantung] OFF (FOLLOWUP_SWEEP_MINUTES=0) — sweep hanya via tombol Mission Control atau cron eksternal /api/cron/followup"
    );
    return;
  }

  const tick = async (): Promise<void> => {
    try {
      const r = await sweepFollowUps();
      const adaAktivitas =
        r.scanned > 0 ||
        r.adminSent > 0 ||
        r.adminFailed > 0 ||
        r.leadSent > 0 ||
        r.leadFailed > 0;
      if (adaAktivitas) {
        const kanal = r.skippedNoChannel
          ? " (kanal belum terpasang — isi token Telegram/WA di Mission Control → Notifikasi)"
          : "";
        console.log(
          `[detak-jantung] sweep follow-up: scan=${r.scanned} admin=${r.adminSent} sukses/${r.adminFailed} gagal · lead=${r.leadSent} sukses/${r.leadFailed} gagal${kanal}`
        );
      }
      // Tanpa aktivitas = sunyi (normal: tidak ada lead jatuh tempo).
    } catch (e) {
      // Detak jantung TIDAK PERNAH MATI — error satu denyut dilalui saja.
      console.error("[detak-jantung] sweep follow-up gagal (denyut berikutnya lanjut):", e);
    }

    // ---- Sweep pemulihan checkout terbengkalai (langkah 12) — denyut sama,
    //      kegagalan tidak pernah mengganggu sweep follow-up maupun denyut
    //      berikutnya. ----
    try {
      const r = await sweepAbandonedCheckouts();
      const adaAktivitas =
        r.scanned > 0 ||
        r.adminSent > 0 ||
        r.adminFailed > 0 ||
        r.leadSent > 0 ||
        r.leadFailed > 0;
      if (adaAktivitas) {
        const kanal = r.skippedNoChannel
          ? " (kanal belum terpasang — isi token Telegram/WA di Mission Control → Notifikasi)"
          : "";
        console.log(
          `[detak-jantung] sweep recovery: scan=${r.scanned} admin=${r.adminSent} sukses/${r.adminFailed} gagal · lead=${r.leadSent} sukses/${r.leadFailed} gagal${kanal}`
        );
      }
    } catch (e) {
      console.error("[detak-jantung] sweep recovery gagal (denyut berikutnya lanjut):", e);
    }

    // ---- Sweep onboarding email (langkah 18, Task 97) — denyut sama,
    //      kegagalan tidak pernah mengganggu sweep lain / denyut berikutnya.
    //      Tanpa RESEND_API_KEY = menunggu (fail-closed, nol attempt). ----
    try {
      const r = await sweepOnboarding();
      if (r.sent > 0 || r.failed > 0 || r.skippedNoKey > 0) {
        console.log(
          `[detak-jantung] sweep onboarding: scan=${r.scanned} sent=${r.sent} gagal=${r.failed} no-key=${r.skippedNoKey}${r.skippedConcurrent ? " (denyut lain sedang jalan)" : ""}`
        );
      }
    } catch (e) {
      console.error("[detak-jantung] sweep onboarding gagal (denyut berikutnya lanjut):", e);
    }

    // ---- Sweep reminder kewajiban bulanan via WA (langkah 19, Task 100) —
    //      denyut sama; sendiri hanya berjalan tgl 1-10, satu pesan per
    //      bulan per nomor; tanpa gateway WA = menunggu (fail-closed). ----
    try {
      const r = await sweepMonthlyReminders();
      if (r.sent > 0 || r.failed > 0 || r.skippedNoChannel > 0) {
        console.log(
          `[detak-jantung] sweep reminder-bulanan: scan=${r.scanned} sent=${r.sent} gagal=${r.failed} no-channel=${r.skippedNoChannel}${r.skippedConcurrent ? " (denyut lain sedang jalan)" : ""}`
        );
      }
    } catch (e) {
      console.error("[detak-jantung] sweep reminder-bulanan gagal (denyut berikutnya lanjut):", e);
    }
    // ---- Sweep notifikasi klien (langkah 52, Task 111) — denyut sama;
    //      update progres pesanan (verifikasi → dokumen terbit → selesai)
    //      dikabarkan ke klien via email/WA. Idempoten per OrderEvent
    //      (NotificationLog); tanpa kredensial = menunggu (fail-closed). ----
    try {
      const r = await sweepClientOrderEvents();
      if (r.sent > 0 || r.failed > 0 || r.skippedNoKey > 0 || r.skippedNoChannel > 0) {
        console.log(
          `[detak-jantung] sweep client-notify: scan=${r.scanned} sent=${r.sent} gagal=${r.failed} deduped=${r.deduped} no-key=${r.skippedNoKey} no-channel=${r.skippedNoChannel}${r.skippedConcurrent ? " (denyut lain sedang jalan)" : ""}`
        );
      }
    } catch (e) {
      console.error("[detak-jantung] sweep client-notify gagal (denyut berikutnya lanjut):", e);
    }
  };

  // Denyut pertama 25 detik pasca-boot — beri waktu Prisma/DB siap.
  setTimeout(() => void tick(), 25_000);
  setInterval(() => void tick(), Math.round(minutes * 60_000));

  console.log(
    `[detak-jantung] ON — sweep follow-up + pemulihan checkout + onboarding email + reminder kewajiban bulanan + notifikasi klien otomatis tiap ${minutes} menit (idempoten, tanpa cron eksternal)`
  );
}
