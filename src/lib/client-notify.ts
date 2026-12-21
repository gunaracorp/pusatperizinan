// ============================================================
// PUSATPERIZINAN.COM — NOTIFIKASI KLIEN OTOMATIS
// (ROADMAP-99 langkah 52, Task 111 — v1.78.0)
// ------------------------------------------------------------
// "Dashboard klien + notifikasi dokumen jadi (email/WA otomatis)."
// Dashboard klien sudah hidup sejak Task 94 (/portal). Sisi yang
// belum pernah ada: pesan OTOMATIS ke KLIEN saat pesanan lunas dan
// saat progres kerja baru tercatat (VERIFIKASI → DIPROSES →
// DOKUMEN "dokumen jadi" → SELESAI). Selama ini notifikasi PAID
// hanya menggatel OWNER (notify.ts → Telegram/WA owner).
//
// Dua pemicu:
//   1. notifyClientOrderPaid(order) — dipanggil dari jalur transisi
//      PAID di src/lib/payment/orders.ts (hanya pemenang transisi,
//      idempoten bawaan).
//   2. sweepClientOrderEvents() — denyut detak jantung / cron
//      /api/cron/client-notify memindai OrderEvent baru (≤14 hari)
//      pada pesanan PAID yang klien-nya belum dinotifikasi, lalu
//      mengirim email/WA update progres.
//
// Kanal — ENV-GATED FAIL-CLOSED (NOL attempt tanpa kredensial):
//   • Email → Resend (RESEND_API_KEY), pola onboarding.ts;
//     hanya bila Order.customerEmail ada.
//   • WhatsApp → gateway settings (getEffectiveSettings — Fonnte/
//     Wablas, token milik owner di Mission Control) dengan TARGET
//     = nomor klien (62xxx, pola normalizeWaDigits).
//
// Idempotensi & audit: NotificationLog (source "client-order")
//   • Kunci dedupe di leadId: `order:${orderNo}:${eventId|PAID}`
//     — satu pesan per momen, cek ulang tepat sebelum kirim
//     (menutup jendela sweep paralel lintas proses).
//   • Tiap attempt (sukses/gagal/skip) → baris NotificationLog —
//     feed riwayat Mission Control tetap utuh.
// TIDAK PERNAH THROW — penelepon (orders.ts / scheduler / cron)
// tidak boleh terganggu oleh kegagalan notifikasi.
// TANPA model Prisma baru — contract.prisma ter-hash-gate lintas
// repo (pola Task 100/101).
// ============================================================

import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { getEffectiveSettings, sendWhatsapp } from "./notify";

/** Kap pesan per denyut sweep (anti-flood backlog besar). */
export const MAX_PER_SWEEP = 30;
/** Jendela pemindaian OrderEvent (hari ke belakang). */
export const WINDOW_DAYS = 14;

/** Label stage konsisten dengan /lacak (track-client STAGE_META). */
export const STAGE_LABELS: Record<string, string> = {
  VERIFIKASI: "Verifikasi Dokumen",
  DIPROSES: "Diproses",
  DOKUMEN: "Dokumen Terbit",
  SELESAI: "Selesai",
  CATATAN: "Catatan",
};

export type ClientChannel = { email: boolean; wa: boolean };

/** Kanaal siap kirim (env-gated) — untuk QA & cron ringkasan. */
export function clientChannelReady(): ClientChannel {
  return {
    email: Boolean(process.env.RESEND_API_KEY),
    wa: true, // WA dicek per pesanan (getEffectiveSettings async) — lihat kirim()
  };
}

export interface ClientNotifyResult {
  email: "sent" | "failed" | "skippedNoEmail" | "skippedNoKey" | "deduped";
  wa: "sent" | "failed" | "skippedNoChannel" | "deduped";
}

export interface SweepResult {
  scanned: number;
  sent: number;
  failed: number;
  deduped: number;
  skippedNoKey: number;
  skippedNoChannel: number;
  skippedConcurrent: boolean;
}

// ------------------------------------------------------------
// util
// ------------------------------------------------------------

function rupiah(n: number | null | undefined): string {
  if (!n || n <= 0) return "Rp -";
  return "Rp " + n.toLocaleString("id-ID");
}

function waktuWIB(d: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function lacakUrl(orderNo: string): string {
  return `${SITE_URL}/lacak?no=${encodeURIComponent(orderNo)}`;
}

function normalizeClientWa(raw: string): string | null {
  const digits = raw.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return digits; // sudah tanpa awalan — biarkan (62-xxx implisit)
}

async function alreadySent(key: string): Promise<boolean> {
  const prior = await db.notificationLog.findFirst({
    where: { leadId: key, source: "client-order", status: "sent" },
    select: { id: true },
  });
  return Boolean(prior);
}

/** Status audit per kunci+kanal — dasar dedupe tiga arah:
 *  sent → final (jangan kirim ulang) · skipped → idempoten (jangan
 *  tulis ulang) · failed/tak-ada → coba kirim. */
async function priorChannelState(key: string, channel: "email" | "whatsapp"): Promise<"sent" | "skipped" | null> {
  const prior = await db.notificationLog.findFirst({
    where: { leadId: key, source: "client-order", channel },
    orderBy: { createdAt: "desc" },
    select: { status: true },
  });
  if (prior?.status === "sent") return "sent";
  if (prior?.status === "skipped") return "skipped";
  return null;
}

async function auditLog(entry: {
  key: string;
  name: string;
  wa: string;
  channel: "email" | "whatsapp";
  ok: boolean;
  message: string;
  error?: string | null;
  skipped?: string;
}): Promise<void> {
  try {
    await db.notificationLog.create({
      data: {
        leadId: entry.key,
        leadName: entry.name.slice(0, 120),
        leadWa: entry.wa.slice(0, 20),
        source: "client-order",
        channel: entry.channel,
        status: entry.skipped ? "skipped" : entry.ok ? "sent" : "failed",
        message: entry.message.slice(0, 4000),
        error: entry.ok ? null : (entry.error ?? entry.skipped ?? "").slice(0, 400) || null,
      },
    });
  } catch (e) {
    console.error("[client-notify] gagal menulis NotificationLog:", e);
  }
}

// ------------------------------------------------------------
// email (Resend — pola onboarding.ts)
// ------------------------------------------------------------

const RESEND_FROM = (process.env.RESEND_FROM || "PusatPerizinan.com <noreply@pusatperizinan.com>").trim();

async function sendClientEmail(
  to: string,
  subject: string,
  text: string,
  html: string
): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "RESEND_API_KEY belum diisi di environment" };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: RESEND_FROM, to: [to], subject, text, html }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      return { ok: false, error: `HTTP ${res.status}: ${err.message ?? "gagal kirim email"}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Jaringan gagal" };
  }
}

function emailHtml(title: string, lines: string[], lacak: string): string {
  const rows = lines
    .map((l) => `<tr><td style="padding:6px 0;font-size:14px;color:#1f2937;">${esc(l)}</td></tr>`)
    .join("");
  return `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
  <div style="background:#059669;padding:18px 24px;">
    <p style="margin:0;color:#fff;font-weight:700;font-size:18px;">PusatPerizinan.com</p>
    <p style="margin:2px 0 0;color:#d1fae5;font-size:12px;">Notifikasi Pesanan — ${esc(title)}</p>
  </div>
  <table style="width:100%;padding:20px 24px;">${rows}</table>
  <div style="padding:14px 24px 22px;border-top:1px solid #eef2f0;">
    <a href="${lacak}" style="display:inline-block;background:#059669;color:#fff;font-weight:700;font-size:14px;padding:11px 20px;border-radius:10px;text-decoration:none;">Pantau Progres Pesanan</a>
    <p style="margin:12px 0 0;font-size:12px;color:#6b7f77;line-height:1.5;">Pesanan ini mengikuti layanan resmi PusatPerizinan.com. Pertanyaan? WhatsApp 0812-6999-9910.</p>
  </div>
</div>`;
}

// ------------------------------------------------------------
// pesan
// ------------------------------------------------------------

export interface ClientOrderPayload {
  orderNo: string;
  serviceName: string;
  amount: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  paymentMethod?: string | null;
}

function paidText(o: ClientOrderPayload): { subject: string; text: string; lines: string[] } {
  const lines = [
    `Halo ${o.customerName}, pembayaran pesanan Anda sudah kami terima.`,
    `Pesanan: ${o.orderNo}`,
    `Layanan: ${o.serviceName}`,
    `Nilai: ${rupiah(o.amount)}${o.paymentMethod ? ` — via ${o.paymentMethod}` : ""}`,
    `Waktu: ${waktuWIB(new Date())} WIB`,
    "",
    "Tim kami langsung memulai proses. Setiap tahap kerja (verifikasi, diproses, dokumen terbit) akan kami kabarkan otomatis lewat pesan ini juga.",
  ];
  return {
    subject: `Pembayaran diterima — pesanan ${o.orderNo} mulai diproses`,
    text: [...lines, `Pantau progres: ${lacakUrl(o.orderNo)}`].join("\n"),
    lines,
  };
}

function eventText(o: ClientOrderPayload, stage: string, message: string): { subject: string; text: string; lines: string[] } {
  const label = STAGE_LABELS[stage] ?? "Update Progres";
  const lines = [
    `Halo ${o.customerName}, ada update pesanan ${o.orderNo}.`,
    `Layanan: ${o.serviceName}`,
    `Tahap: ${label}`,
    `Catatan: ${message || "-"}`,
    `Waktu: ${waktuWIB(new Date())} WIB`,
  ];
  return {
    subject: `${label} — pesanan ${o.orderNo}`,
    text: [...lines, `Pantau progres: ${lacakUrl(o.orderNo)}`].join("\n"),
    lines,
  };
}

// ------------------------------------------------------------
// kirim inti — dedupe → email → WA → audit
// ------------------------------------------------------------

async function dispatch(
  o: ClientOrderPayload,
  rendered: { subject: string; text: string; lines: string[] },
  dedupeKey: string
): Promise<ClientNotifyResult> {
  const result: ClientNotifyResult = {
    email: "skippedNoEmail",
    wa: "skippedNoChannel",
  };

  // Dedupe global — pesan per momen per pesanan maksimal sekali TERKIRIM.
  if (await alreadySent(dedupeKey)) {
    return { email: "deduped", wa: "deduped" };
  }

  // Email ke klien (bila ada email + kunci env ada).
  // skipped → idempoten (menunggu kredensial, tanpa baris audit baru);
  // ketika RESEND_API_KEY terpasang nanti, kiriman dicoba lagi.
  if (o.customerEmail) {
    const priorEmail = await priorChannelState(dedupeKey, "email");
    if (priorEmail === "sent") {
      result.email = "deduped";
    } else if (!process.env.RESEND_API_KEY) {
      result.email = "skippedNoKey";
      if (priorEmail !== "skipped") {
        await auditLog({ key: dedupeKey, name: o.customerName, wa: o.customerPhone, channel: "email", ok: false, message: rendered.subject, skipped: "skippedNoKey" });
      }
    } else {
      const r = await sendClientEmail(
        o.customerEmail,
        rendered.subject,
        rendered.text,
        emailHtml(rendered.subject, rendered.lines, lacakUrl(o.orderNo))
      );
      result.email = r.ok ? "sent" : "failed";
      await auditLog({ key: dedupeKey, name: o.customerName, wa: o.customerPhone, channel: "email", ok: r.ok, message: rendered.subject, error: r.error });
    }
  }

  // WA ke nomor klien via gateway settings (target = nomor klien).
  // Semantik dedupe identik dengan email.
  try {
    const s = await getEffectiveSettings();
    const wa = normalizeClientWa(o.customerPhone);
    const priorWa = await priorChannelState(dedupeKey, "whatsapp");
    if (priorWa === "sent") {
      result.wa = "deduped";
    } else if (s.whatsappEnabled && s.whatsappApiToken && wa) {
      const r = await sendWhatsapp(s.whatsappProvider as "fonnte" | "wablas", s.whatsappApiToken, wa, rendered.text);
      result.wa = r.ok ? "sent" : "failed";
      await auditLog({ key: dedupeKey, name: o.customerName, wa: o.customerPhone, channel: "whatsapp", ok: r.ok, message: rendered.text, error: r.error });
    } else {
      result.wa = "skippedNoChannel";
      if (priorWa !== "skipped") {
        await auditLog({ key: dedupeKey, name: o.customerName, wa: o.customerPhone, channel: "whatsapp", ok: false, message: rendered.text, skipped: "skippedNoChannel" });
      }
    }
  } catch (e) {
    result.wa = "failed";
    await auditLog({
      key: dedupeKey,
      name: o.customerName,
      wa: o.customerPhone,
      channel: "whatsapp",
      ok: false,
      message: rendered.text,
      error: e instanceof Error ? e.message : "Gateway gagal",
    });
  }

  return result;
}

// ------------------------------------------------------------
// pemicu 1 — pesanan LUNAS (dipanggil dari orders.ts)
// ------------------------------------------------------------

export async function notifyClientOrderPaid(o: ClientOrderPayload): Promise<ClientNotifyResult> {
  try {
    const key = `order:${o.orderNo}:PAID`;
    return await dispatch(o, paidText(o), key);
  } catch (e) {
    console.error("[client-notify] notifyClientOrderPaid error:", e);
    return { email: "failed", wa: "failed" };
  }
}

// ------------------------------------------------------------
// pemicu 2 — sweep progres kerja baru (OrderEvent)
// ------------------------------------------------------------

/** Guard denyut paralel dalam satu proses. */
let sweeping = false;

export async function sweepClientOrderEvents(): Promise<SweepResult> {
  const result: SweepResult = {
    scanned: 0,
    sent: 0,
    failed: 0,
    deduped: 0,
    skippedNoKey: 0,
    skippedNoChannel: 0,
    skippedConcurrent: false,
  };
  if (sweeping) {
    result.skippedConcurrent = true;
    return result;
  }
  sweeping = true;
  try {
    const since = new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60 * 1000);
    const events = await db.orderEvent.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
    result.scanned = events.length;
    if (events.length === 0) return result;

    // Pesanan hanya yang LUNAS — kewajiban kerja nyata; pesanan
    // belum lunas tidak punya janji progres kerja.
    const orderNos = [...new Set(events.map((e) => e.orderNo))];
    const orders = await db.order.findMany({
      where: { orderNo: { in: orderNos }, status: "PAID" },
      select: {
        orderNo: true,
        serviceName: true,
        amount: true,
        customerName: true,
        customerPhone: true,
        customerEmail: true,
        paymentMethod: true,
      },
    });
    const byNo = new Map(orders.map((o) => [String(o.orderNo), o as unknown as ClientOrderPayload & { orderNo: string }]));

    // Dedupe massal: baris NotificationLog terkunci sejak sedini mungkin.
    const keys = events.map((e) => `order:${e.orderNo}:${e.id}`);
    const sentRows = await db.notificationLog.findMany({
      where: { leadId: { in: keys }, source: "client-order", status: "sent" },
      select: { leadId: true },
    });
    const sentKeys = new Set(sentRows.map((r) => r.leadId));

    for (const ev of events) {
      if (result.sent + result.failed >= MAX_PER_SWEEP) break;
      const o = byNo.get(ev.orderNo);
      if (!o) continue; // pesanan bukan PAID / tidak ada → skip tanpa audit
      const key = `order:${o.orderNo}:${ev.id}`;
      if (sentKeys.has(key)) {
        result.deduped += 1;
        continue;
      }
      const r = await dispatch(o, eventText(o, ev.stage, ev.message), key);
      if (r.email === "skippedNoKey") result.skippedNoKey += 1;
      if (r.wa === "skippedNoChannel") result.skippedNoChannel += 1;
      const adaKirim = r.email === "sent" || r.wa === "sent";
      const adaGagal = r.email === "failed" || r.wa === "failed";
      if (adaKirim) result.sent += 1;
      if (adaGagal) result.failed += 1;
      // Tidak ada kirim & tidak ada gagal = sudah tertangani sebelumnya
      // (sent → deduped global, atau skipped → idempoten tanpa baris baru).
      if (!adaKirim && !adaGagal) result.deduped += 1;
    }
    return result;
  } catch (e) {
    console.error("[client-notify] sweepClientOrderEvents error:", e);
    return result;
  } finally {
    sweeping = false;
  }
}
