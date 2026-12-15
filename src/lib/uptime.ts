// ============================================================
// PUSATPERIZINAN.COM — UPTIME / HEALTH CHECK ENGINE
// (ROADMAP-99 langkah 71, v1.49.0 "Transparansi Patuh PDP")
// ------------------------------------------------------------
// Sumber kebenaran tunggal kesehatan sistem — dipakai 3 konsumen:
//   1. GET /api/health  → JSON untuk uptime monitor eksternal
//      (UptimeRobot/Better Stack/panel VPS) — poling pasif
//   2. /status          → halaman status publik (render hasil live)
//   3. GET /api/cron/uptime → cron fail-closed; komponen berubah
//      merah → alert Telegram/WA (env-gated, dedup 30 menit)
//
// ATURAN PRIVASI: hasil check HANYA boolean/enum — tidak ada
// kredensial, host DB, atau token yang bocor ke respons publik.
// ============================================================

import { db } from "@/lib/db";
import { getPaymentConfig } from "@/lib/payment/config";
import { APP_VERSION, RELEASE_NAME } from "@/lib/version";

export interface ComponentStatus {
  /** Kunci stabil untuk UI & alert. */
  key: string;
  label: string;
  ok: boolean;
  /** Ringkasan pendek aman-publik (tanpa detail internal). */
  detail: string;
  /** boolean konfigurasi env (komponen "opsional" bisa false = belum aktif). */
  optional?: boolean;
}

export interface HealthReport {
  ok: boolean;
  timestamp: string;
  /** Uptime proses Node (detik). */
  uptimeSeconds: number;
  /** RSS proses (MB) — indikasi memori kasar. */
  memoryMb: number;
  version: string;
  releaseName: string;
  components: ComponentStatus[];
}

/** Komponen WAJIB — false = sistem terdegradasi (memicu alert). */
const CRITICAL_KEYS = new Set(["database", "payment"]);

async function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return await Promise.race([
    p,
    new Promise<T>((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)),
  ]);
}

/** Jalankan seluruh pemeriksaan. Selalu selesai — error per komponen ditangkap. */
export async function runHealthChecks(): Promise<HealthReport> {
  const components: ComponentStatus[] = [];

  // 1. Database (Prisma ORM 8 + PostgreSQL) — query termurah yang
  //    membuktikan konektivitas (runtime 8 ini tanpa $queryRaw).
  let dbOk = false;
  let dbDetail = "Tidak terhubung";
  try {
    await withTimeout(db.notificationSetting.findFirst({ select: { id: true } }), 5000);
    dbOk = true;
    dbDetail = "Terkoneksi (query OK)";
  } catch (e) {
    dbDetail = e instanceof Error && e.message === "timeout" ? "Timeout 5 detik" : "Koneksi gagal";
  }
  components.push({ key: "database", label: "Database PostgreSQL", ok: dbOk, detail: dbDetail });

  // 2. Gateway pembayaran (konfigurasi — TIDAK memanggil API gateway)
  let payOk = false;
  let payDetail = "Transfer manual";
  let payOptional = false;
  try {
    const cfg = getPaymentConfig();
    payOk = cfg.provider !== "manual";
    payOptional = !payOk; // manual = sah tapi opsional dianggap "belum aktif"
    payDetail =
      cfg.provider === "manual"
        ? "Mode manual (transfer + WA)"
        : `Gateway aktif: ${cfg.provider}${cfg.provider === "demo" ? " (mode uji coba)" : ""}`;
  } catch {
    payDetail = "Konfigurasi gagal dibaca";
  }
  components.push({ key: "payment", label: "Gateway Pembayaran", ok: payOk, detail: payDetail, optional: payOptional });

  // 3. Notifikasi Telegram/WA (opsional — env-gated)
  const tgOk = Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
  const waOk = Boolean(process.env.FONNTE_TOKEN || process.env.WABLAS_TOKEN);
  components.push({
    key: "notify",
    label: "Notifikasi Ops (Telegram/WA)",
    ok: tgOk || waOk,
    optional: true,
    detail: tgOk || waOk ? "Kanal notifikasi terkonfigurasi" : "Belum dikonfigurasi (opsional)",
  });

  // 4. IndexNow (opsional — ping mesin pencari non-Google)
  const inOk = Boolean(process.env.INDEXNOW_KEY);
  components.push({
    key: "indexnow",
    label: "IndexNow (ping SEO)",
    ok: inOk,
    optional: true,
    detail: inOk ? "Kunci terkonfigurasi" : "Belum dikonfigurasi (opsional)",
  });

  // 5. Cron secret (keamanan — endpoint cron harus fail-closed)
  const cronOk = Boolean(process.env.CRON_SECRET);
  components.push({
    key: "cron",
    label: "Penjaga Endpoint Cron",
    ok: cronOk,
    detail: cronOk ? "CRON_SECRET terpasang (fail-closed)" : "CRON_SECRET kosong — endpoint cron terbuka",
  });

  const critical = components.filter((c) => CRITICAL_KEYS.has(c.key));
  const mem = process.memoryUsage().rss / (1024 * 1024);

  return {
    ok: critical.every((c) => c.ok),
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: Math.round(mem),
    version: APP_VERSION,
    releaseName: RELEASE_NAME,
    components,
  };
}

// ---------- alert dedup (proses-lokal, pola repo: api-rate-limit) ----------

const lastAlertAt = new Map<string, number>();
const ALERT_COOLDOWN_MS = 30 * 60_000;

/**
 * Kirim alert kegagalan komponen ke Telegram (env-gated). Dedup 30 menit
 * per komponen agar cron tiap menit tidak membanjiri grup ops.
 * @returns daftar komponen yang alert-nya benar-benar dikirim.
 */
export async function alertFailures(report: HealthReport): Promise<string[]> {
  const failed = report.components.filter((c) => !c.ok && !c.optional && CRITICAL_KEYS.has(c.key));
  if (failed.length === 0) return [];

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return [];

  const now = Date.now();
  const sent: string[] = [];
  const lines = failed
    .filter((c) => {
      const last = lastAlertAt.get(c.key) ?? 0;
      if (now - last < ALERT_COOLDOWN_MS) return false;
      lastAlertAt.set(c.key, now);
      return true;
    })
    .map((c) => `• ${c.label}: ${c.detail}`);

  if (lines.length === 0) return [];

  const text =
    `🚨 PUSATPERIZINAN.COM — STATUS TERDEGRADASI\n\n` +
    `${lines.join("\n")}\n\n` +
    `Versi: v${report.version} · uptime ${Math.floor(report.uptimeSeconds / 60)} mnt · ${new Date(report.timestamp).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB\n` +
    `Cek: /status · /api/health`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    if (res.ok) {
      sent.push(...failed.map((c) => c.key));
    }
  } catch (e) {
    console.error("[uptime] gagal kirim alert Telegram:", e);
  }
  return sent;
}
