// ============================================================
// PUSATPERIZINAN.COM — MESIN REMINDER KEWAJIBAN BULANAN VIA WA
// (ROADMAP-99 langkah 19, Task 100 — v1.68.0 "Sinyal Kepatuhan")
// ------------------------------------------------------------
// "Reminder kewajiban bulanan via WhatsApp — nilai nyata tiap
// bulan → retensi MRR naik."
//
// Setiap awal bulan, klien/pendaftar KepatuhanPRO menerima
// KALENDER KEPATUHAN bulan berjalan: daftar kewajiban rutin
// perizinan-pajak-kepegawaian Indonesia beserta tanggal jatuh
// tempo PASTI untuk bulan itu — bukan jualan, tapi nilai nyata
// yang diharapkan tiap bulan (fondasi retensi MRR KepatuhanPRO).
//
// Desain (mengikuti pola teruji yang sudah ada):
//   • KALENDER deterministik (pure): diberi (tahun, bulan) →
//     daftar kewajiban + tanggal jatuh tempo konkret. Hitungan
//     "hari kerja" Mon–Fri TANPA daftar libur nasional — hal
//     itu dinyatakan jujur di pesan ("±, cek kalender DJP").
//   • Penerima (pool): Lead source "trial-kepatuhanpro" (pipeline
//     MRR — v1.54.0) yang belum CLOSED_LOST + Subscriber dgn
//     nomor WA (opt-in kursus). Dedupe per nomor normalisasi
//     (pola recovery.ts normalizeWaDigits) — Lead menang.
//   • Jadwal: kirim tanggal 1–10 bulan berjalan (catch-up),
//     SATU pesan per bulan per nomor — idempoten lintas denyut.
//   • Anti-spam: kap MAX_PER_SWEEP 25 per denyut + stoplist
//     ("BERHENTI" dicatat tim via stopReminder()).
//   • Pengirim: gateway WA (Fonnte/Wablas via getEffectiveSettings,
//     pola recovery.ts) — ENV-GATED fail-closed: tanpa gateway,
//     rencana tetap dihitung & dilaporkan, NOL attempt kirim.
//   • State: file `.data/reminder-bulanan-state.json` atomik
//     tmp+rename (pola onboarding.ts — TANPA model Prisma baru:
//     contract.prisma ter-hash-gate lintas repo).
//   • Audit trail: tiap attempt → NotificationLog (source
//     "reminder-bulanan", channel "whatsapp").
//   • TIDAK PERNAH THROW — denyut lain tak boleh terganggu.
// ============================================================

import { promises as fs } from "node:fs";
import path from "node:path";
import { SITE_URL } from "@/lib/site";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { db } from "@/lib/db";
import { getEffectiveSettings, sendWhatsapp } from "./notify";
import { normalizeWaDigits } from "./recovery";

// ------------------------------------------------------------
// KONSTANTA JADWAL (diekspor untuk QA scripts/verify-reminders.ts)
// ------------------------------------------------------------
/** Hari pertama bulan berjalan yang boleh mengirim (inklusif). */
export const SEND_WINDOW_FROM = 1;
/** Hari terakhir bulan berjalan yang boleh mengirim (inklusif) —
 * lewat ini, kalender bulan itu tidak lagi dikejar (keterlambatan
 * >10 hari tak lagi bernilai sebagai reminder). */
export const SEND_WINDOW_UNTIL = 10;
/** Kap pesan per denyut sweep (anti-flood saat backlog besar). */
export const MAX_PER_SWEEP = 25;

export const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
] as const;

const DATA_DIR = path.join(process.cwd(), ".data");
const STATE_FILE = path.join(DATA_DIR, "reminder-bulanan-state.json");

// ------------------------------------------------------------
// KALENDER KEPATUHAN (pure — deterministik, QA utama menarget ini)
// ------------------------------------------------------------
/** Hari kerja Mon–Fri (tanpa libur nasional — dinyatakan di pesan). */
function isBusinessDay(d: Date): boolean {
  const w = d.getDay();
  return w !== 0 && w !== 6;
}

/**
 * Tanggal hari-ke-n (Mon–Fri) dalam bulan (monthIdx 0-based).
 * "10 hari kerja setelah akhir bulan lalu" ≈ hari kerja ke-10 bulan
 * berjalan — aproksimasi jujur tanpa kalender libur nasional.
 * (Setiap bulan punya ≥ 20 hari kerja Mon–Fri, jadi n ≤ 25 selalu
 * ketemu di bulan yang sama — loop dijamin berhenti.)
 */
export function nthBusinessDayOfMonth(year: number, monthIdx: number, n: number): Date {
  const d = new Date(Date.UTC(year, monthIdx, 1, 12, 0, 0));
  let count = 0;
  for (;;) {
    if (isBusinessDay(d)) {
      count += 1;
      if (count === n) return d;
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
}

/** Hari terakhir bulan (monthIdx 0-based). */
export function lastDayOfMonth(year: number, monthIdx: number): Date {
  return new Date(Date.UTC(year, monthIdx + 1, 0, 12, 0, 0));
}

export interface ObligationItem {
  /** Kunci stabil utk QA (mis. "lkpm-bulanan"). */
  key: string;
  /** Judul kewajiban. */
  title: string;
  /** Tanggal jatuh tempo konkret utk bulan tsb (UTC tengah hari). */
  dueDate: Date;
  /** Label tenggat utk pesan (mis. "tgl 10", "±tgl 15 (10 hari kerja)"). */
  dueLabel: string;
  /** Untuk siapa (segmen ringkas). */
  appliesTo: string;
  /** Dasar hukum ringkas. */
  legalBasis: string;
  /** Catatan praktis 1 baris. */
  note: string;
}

/** Format tanggal Indonesia: "Senin, 10 Februari 2026". */
export function dueDateId(d: Date): string {
  const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTH_NAMES_ID[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/**
 * Bangun kalender kewajiban bulanan untuk bulan (year, monthIdx 0-based).
 * Kewajiban di sini = yang berlaku rutin TIAP BULAN untuk usaha umum —
 * pesan WA menyebut eksplisit "yang relevan dgn skema usaha Kakak"
 * supaya tidak menggurui usaha yang tidak kena kewajiban tertentu.
 */
export function buildMonthlyCalendar(year: number, monthIdx: number): ObligationItem[] {
  const items: ObligationItem[] = [];

  // 1. LKPM — laporan kegiatan penanaman modal (OSS-RBA).
  //    ⚠️ FIX Task 113 (v1.80.0): jadwal lama (menengah bulanan,
  //    mikro/kecil kuartalan tgl 10 per SE BKPM 6/2021) sudah STALE —
  //    Peraturan BKPM No. 5 Tahun 2024 (Pasal 18) mengubah frekuensi:
  //    • UMK mikro & kecil  : SEMESTERAN — s.d. 20 Januari (laporan
  //       Jul–Des) & 20 Juli (laporan Jan–Jun)
  //    • UMK menengah, besar & pengusaha non-UMK: TRIWULANAN — s.d.
  //       10 Januari, 10 April, 10 Juli, 10 Oktober
  //    Sinkron dengan FAQ /kalender-kepatuhan & mesin radar kepatuhan
  //    (compliance-forecast.ts) — sebelumnya situs saling bertentangan.
  const triwulan = monthIdx === 0 || monthIdx === 3 || monthIdx === 6 || monthIdx === 9;
  if (triwulan) {
    items.push({
      key: "lkpm-triwulanan",
      title: "LKPM triwulanan (UMK menengah, besar & non-UMK)",
      dueDate: new Date(Date.UTC(year, monthIdx, 10, 12, 0, 0)),
      dueLabel: "s.d. tgl 10",
      appliesTo: "usaha menengah/besar & non-UMK terdaftar OSS",
      legalBasis: "PP 5/2021 Pasal 39 + Peraturan BKPM 5/2024",
      note: "Laporan kegiatan 3 bulan terakhir via OSS-RBA — diabaikan lama-lama bisa berujung sanksi sampai pembekuan NIB.",
    });
  }
  const semesteran = monthIdx === 0 || monthIdx === 6;
  if (semesteran) {
    items.push({
      key: "lkpm-semesteran",
      title: "LKPM semesteran (UMK mikro & kecil)",
      dueDate: new Date(Date.UTC(year, monthIdx, 20, 12, 0, 0)),
      dueLabel: "s.d. tgl 20",
      appliesTo: "UMK mikro & kecil terdaftar OSS",
      legalBasis: "PP 5/2021 Pasal 39 + Peraturan BKPM 5/2024",
      note: "Cukup SATU laporan per 6 bulan: s.d. 20 Juli (kegiatan Jan–Jun) & s.d. 20 Januari (kegiatan Jul–Des).",
    });
  }

  // 2. Setor PPh Unsur 21/23/4(2) — 10 hari kerja setelah akhir masa pajak.
  const setorPph = nthBusinessDayOfMonth(year, monthIdx, 10);
  items.push({
    key: "setor-pph-bulanan",
    title: "Setor PPh 21/23/4(2) masa bulan lalu",
    dueDate: setorPph,
    dueLabel: `±tgl ${setorPph.getUTCDate()} (10 hari kerja)`,
    appliesTo: "yang memotong PPh (gaji pegawai, sewa, jasa)",
    legalBasis: "UU PPh (PPh 15A/18/23B)",
    note: "Hari kerja Mon–Fri tanpa kalender libur — cek kalender pajak DJP untuk libur nasional/cuti bersama.",
  });

  // 3. SPT Masa PPh Unsur 21/23/4(2) — 20 hari kerja setelah akhir masa pajak.
  const sptMasaPph = nthBusinessDayOfMonth(year, monthIdx, 20);
  items.push({
    key: "spt-masa-pph",
    title: "SPT Masa PPh 21/23/4(2) masa bulan lalu",
    dueDate: sptMasaPph,
    dueLabel: `±tgl ${sptMasaPph.getUTCDate()} (20 hari kerja)`,
    appliesTo: "yang memotong PPh",
    legalBasis: "UU PPh + PER-1/PJ/2015 dsb.",
    note: "Lapor via e-Bupot — setor di jalan, lapor menyusul; keduanya punya tenggat berbeda.",
  });

  // 4. SPT Masa PPN — PKP: s.d. akhir bulan berikutnya.
  const sptMasaPpn = lastDayOfMonth(year, monthIdx);
  items.push({
    key: "spt-masa-ppn",
    title: "SPT Masa PPN masa bulan lalu",
    dueDate: sptMasaPpn,
    dueLabel: "s.d. akhir bulan ini",
    appliesTo: "PKP (pengusaha kena pajak)",
    legalBasis: "UU PPN Pasal 16B",
    note: "Lapor via e-Faktur — sinkronkan FP & bukti setor SSP dulu supaya tidak dibetulkan dua kali.",
  });

  // 5. PPh Final UMKM 0,5% — setor s.d. 15 bulan berikutnya.
  items.push({
    key: "pph-final-umkm",
    title: "Setor PPh Final UMKM 0,5% masa bulan lalu",
    dueDate: new Date(Date.UTC(year, monthIdx, 15, 12, 0, 0)),
    dueLabel: "s.d. tgl 15",
    appliesTo: "skema tarif final 0,5% (UU HPP) — OP & badan",
    legalBasis: "UU HPP Pasal 15C + PP 55/2022",
    note: "Omzet ≤ Rp 4,8 M/tahun; cek kelayakan skema bulan lalu vs pembayaran PPh wajib biasa.",
  });

  // 6. Iuran BPJS Kesehatan — s.d. tgl 15 bulan berikutnya.
  items.push({
    key: "bpjs-kesehatan",
    title: "Iuran BPJS Kesehatan masa bulan lalu",
    dueDate: new Date(Date.UTC(year, monthIdx, 15, 12, 0, 0)),
    dueLabel: "s.d. tgl 15",
    appliesTo: "yang punya pegawai terdaftar BPJS",
    legalBasis: "Peraturan BPJS Kesehatan No. 1/2014",
    note: "BPJS Ketenagakerjaan mengikuti ketentuan program/kartu iuran — jangan tunggu akhir bulan supaya layanan pegawai tak tertahan.",
  });

  // 7. SPT Tahunan PPh — hanya muncul di Maret (OP) & April (badan).
  if (monthIdx === 2) {
    items.push({
      key: "spt-tahunan-op",
      title: "SPT Tahunan PPh Orang Pribadi (tahun pajak lalu)",
      dueDate: new Date(Date.UTC(year, 2, 31, 12, 0, 0)),
      dueLabel: "s.d. 31 Maret",
      appliesTo: "seluruh wajib pajak orang pribadi",
      legalBasis: "UU KUP Pasal 12 (3 bulan setelah akhir tahun pajak)",
      note: "Bulan terakhir! e-Filing djponline — kosong pun wajib dilaporkan (SPT nihil).",
    });
  }
  if (monthIdx === 3) {
    items.push({
      key: "spt-tahunan-badan",
      title: "SPT Tahunan PPh Badan (tahun pajak lalu)",
      dueDate: new Date(Date.UTC(year, 3, 30, 12, 0, 0)),
      dueLabel: "s.d. 30 April",
      appliesTo: "seluruh badan usaha (PT/CV/koperasi)",
      legalBasis: "UU KUP Pasal 12 (4 bulan setelah akhir tahun pajak)",
      note: "Bulan terakhir! SPT badan wajib lapor meski tahun lalu tidak beroperasi.",
    });
  }

  return items;
}

// ------------------------------------------------------------
// RENDER — pesan WA (text murni, pola recovery.ts)
// ------------------------------------------------------------
function firstName(name: string): string {
  const f = name.trim().split(/\s+/)[0] || "Sahabat Usaha";
  return f.charAt(0).toUpperCase() + f.slice(1);
}

/** CTA audit kepatuhan gratis — pola onboarding (wa.me ter-prefill). */
export function auditWaHref(prefill?: string): string {
  const text = prefill ?? "Halo, saya menerima Kalender Kepatuhan bulanan. Saya ingin minta audit kepatuhan gratis untuk usaha saya.";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** Pesan kalender utk satu penerima — pure (QA asersi penuh di sini). */
export function renderReminderWa(
  items: ObligationItem[],
  opts: { name: string; year: number; monthIdx: number }
): string {
  const label = `${MONTH_NAMES_ID[opts.monthIdx]} ${opts.year}`;
  const nama = firstName(opts.name);
  const list = items.map((it) => `• ${it.dueLabel} — ${it.title}\n   ${it.appliesTo} · ${it.legalBasis}`);
  return [
    `Halo Kak ${nama} 👋`,
    "",
    `🗓️ KALENDER KEPATUHAN ${label.toUpperCase()} — ${items.length} tenggat bulan ini`,
    "",
    ...list,
    "",
    "Ini kalender kewajiban RUTIN usaha di Indonesia — tidak semua berlaku untuk usaha Kakak. Yang pasti: setiap kewajiban punya tanggal, dan tanggal yang lewat selalu lebih mahal dari yang dijalani tepat waktu.",
    "",
    `Mau tahu kewajiban yang WAJIB untuk KBLI & skema usaha Kakak saja (bukan daftar umum)? Audit kepatuhan gratis kami memetakan persis itu — 30 menit, langsung peta lengkapnya:`,
    auditWaHref(),
    "",
    "— PusatPerizinan.com",
    `Detail layanan & paket kepatuhan: ${SITE_URL}/kepatuhan-pro`,
    "",
    "Tidak ingin menerima kalender bulanan ini lagi? Balas \"BERHENTI\" ya 🙏",
  ].join("\n");
}

// ------------------------------------------------------------
// STATE — file JSON atomik (pola onboarding.ts)
// ------------------------------------------------------------
export interface ReminderState {
  version: 1;
  /** Nomor WA normalisasi → "YYYY-MM" terakhir terkirim sukses. */
  sent: Record<string, string>;
  /** Stoplist: nomor → tanggal minta berhenti (ISO). */
  stopped: Record<string, string>;
}

export const EMPTY_STATE: ReminderState = { version: 1, sent: {}, stopped: {} };

let writeChain: Promise<void> = Promise.resolve();

function monthKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** Muat state (diekspor utk QA). */
export async function loadStateFile(file = STATE_FILE): Promise<ReminderState> {
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw) as Partial<ReminderState>;
    if (!parsed || parsed.version !== 1 || typeof parsed.sent !== "object" || !parsed.sent) {
      return EMPTY_STATE;
    }
    return {
      version: 1,
      sent: parsed.sent,
      stopped: typeof parsed.stopped === "object" && parsed.stopped ? parsed.stopped : {},
    };
  } catch {
    return EMPTY_STATE;
  }
}

/** Tulis atomik tmp+rename (diekspor utk QA). */
export async function persistStateFile(state: ReminderState, file = STATE_FILE): Promise<void> {
  writeChain = writeChain.then(async () => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(state, null, 2), "utf8");
    await fs.rename(tmp, file);
  }).catch((e) => {
    console.error("[reminder-bulanan] gagal menyimpan state:", e);
  });
  return writeChain;
}

// ------------------------------------------------------------
// PLAN (pure — tanpa IO)
// ------------------------------------------------------------
export interface RecipientLite {
  /** Nomor WA apa adanya (akan dinormalisasi & dedupe). */
  wa: string;
  name: string;
  /** "lead-mrr" (trial KepatuhanPRO) diprioritaskan di atas "subscriber". */
  kind: "lead-mrr" | "subscriber";
}

export interface PlanItem {
  wa: string;
  name: string;
  kind: RecipientLite["kind"];
  monthKey: string;
}

const KIND_ORDER: Record<RecipientLite["kind"], number> = { "lead-mrr": 0, subscriber: 1 };

/**
 * Pilih penerima yang jatuh tempo di denyut ini (pure):
 *   • tanggal dalam jendela kirim 1–10
 *   • belum menerima bulan ini (sent[wa] ≠ monthKey)
 *   • tidak di stoplist
 * Urutan: lead-MRR dulu (retensi), lalu nama A–Z; dikap MAX_PER_SWEEP.
 */
export function planReminders(
  recipients: RecipientLite[],
  sent: Record<string, string>,
  stopped: Record<string, string>,
  now: Date = new Date(),
  opts?: { maxPerSweep?: number; from?: number; until?: number }
): PlanItem[] {
  const day = now.getUTCDate();
  const from = opts?.from ?? SEND_WINDOW_FROM;
  const until = opts?.until ?? SEND_WINDOW_UNTIL;
  if (day < from || day > until) return [];
  const mk = monthKey(now);
  const seen = new Set<string>();
  const plan: PlanItem[] = [];
  for (const r of recipients) {
    const wa = normalizeWaDigits(r.wa || "");
    if (!wa || wa.length < 8) continue;
    if (seen.has(wa)) continue;
    if (stopped[wa]) continue;
    if (sent[wa] === mk) continue;
    seen.add(wa);
    plan.push({ wa, name: r.name, kind: r.kind, monthKey: mk });
  }
  plan.sort((a, b) => {
    const ka = KIND_ORDER[a.kind], kb = KIND_ORDER[b.kind];
    if (ka !== kb) return ka - kb;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  });
  return plan.slice(0, opts?.maxPerSweep ?? MAX_PER_SWEEP);
}

// ------------------------------------------------------------
// PENGIRIM — gateway WA (pola recovery.ts), ENV-GATED fail-closed
// ------------------------------------------------------------
export async function reminderChannelReady(): Promise<boolean> {
  try {
    const s = await getEffectiveSettings();
    return Boolean(s.whatsappEnabled && s.whatsappApiToken);
  } catch {
    return false;
  }
}

async function writeAuditLog(
  r: { wa: string; name: string; kind: RecipientLite["kind"] },
  message: string,
  ok: boolean,
  error?: string
): Promise<void> {
  try {
    await db.notificationLog.create({
      data: {
        leadId: null,
        leadName: `${r.name} (${r.kind})`.slice(0, 120),
        leadWa: r.wa.slice(0, 20),
        source: "reminder-bulanan",
        channel: "whatsapp",
        status: ok ? "sent" : "failed",
        message: message.slice(0, 4000),
        error: ok ? null : (error ?? "").slice(0, 400),
      },
    });
  } catch (e) {
    console.error("[reminder-bulanan] gagal menulis NotificationLog:", e);
  }
}

// ------------------------------------------------------------
// SWEEP
// ------------------------------------------------------------
export interface ReminderSweepResult {
  /** Penerima aktif yang di-scan (dedupe, di luar stoplist). */
  scanned: number;
  sent: number;
  failed: number;
  /** Jatuh tempo tapi gateway WA belum terpasang — tidak dikirim. */
  skippedNoChannel: number;
  /** Di luar jendela tanggal 1–10 — tidak ada yang dikirim. */
  skippedWindow: boolean;
  /** Denyut lain sedang berjalan. */
  skippedConcurrent: boolean;
}

let sweepInFlight = false;

async function loadRecipients(): Promise<RecipientLite[]> {
  const out: RecipientLite[] = [];
  try {
    const leads = await db.lead.findMany({
      where: { source: "trial-kepatuhanpro", NOT: { status: "CLOSED_LOST" } },
      select: { name: true, whatsapp: true },
      orderBy: { createdAt: "desc" },
      take: 500,
    });
    for (const l of leads) out.push({ wa: l.whatsapp, name: l.name, kind: "lead-mrr" });
  } catch (e) {
    console.error("[reminder-bulanan] gagal membaca Lead trial KepatuhanPRO:", e);
  }
  try {
    const subs = await db.subscriber.findMany({
      where: { whatsapp: { not: null } },
      select: { name: true, whatsapp: true },
      orderBy: { createdAt: "asc" },
      take: 500,
    });
    for (const s of subs) out.push({ wa: s.whatsapp ?? "", name: s.name, kind: "subscriber" });
  } catch (e) {
    console.error("[reminder-bulanan] gagal membaca Subscriber:", e);
  }
  return out;
}

/**
 * Denyut sweep reminder bulanan. Idempoten (state + satu pesan per
 * bulan per nomor) — aman dipanggil dari detak jantung DAN cron
 * eksternal berdampingan. Hasil TIDAK memuat PII.
 */
export async function sweepMonthlyReminders(): Promise<ReminderSweepResult> {
  const result: ReminderSweepResult = {
    scanned: 0,
    sent: 0,
    failed: 0,
    skippedNoChannel: 0,
    skippedWindow: false,
    skippedConcurrent: false,
  };
  if (sweepInFlight) {
    result.skippedConcurrent = true;
    return result;
  }
  sweepInFlight = true;
  try {
    const now = new Date();
    const day = now.getUTCDate();
    if (day < SEND_WINDOW_FROM || day > SEND_WINDOW_UNTIL) {
      result.skippedWindow = true;
      return result;
    }
    const state = await loadStateFile();
    const recipients = await loadRecipients();
    const mk = monthKey(now);
    const items = buildMonthlyCalendar(now.getUTCFullYear(), now.getUTCMonth());

    // Hitung penerima aktif (tanpa PII di result — hanya angka)
    const stopped = state.stopped;
    const sentMap = state.sent;
    const active = recipients.filter((r) => {
      const wa = normalizeWaDigits(r.wa || "");
      return wa && wa.length >= 8 && !stopped[wa] && sentMap[wa] !== mk;
    });
    result.scanned = active.length;

    const plan = planReminders(recipients, sentMap, stopped, now);
    if (plan.length === 0) return result;

    const ready = await reminderChannelReady();
    if (!ready) {
      result.skippedNoChannel = plan.length;
      return result;
    }

    const settings = await getEffectiveSettings();
    for (const item of plan) {
      const msg = renderReminderWa(items, { name: item.name, year: now.getUTCFullYear(), monthIdx: now.getUTCMonth() });
      const r = await sendWhatsapp(
        settings.whatsappProvider as "fonnte" | "wablas",
        settings.whatsappApiToken ?? "",
        item.wa,
        msg
      );
      await writeAuditLog(item, msg, r.ok, r.error);
      if (r.ok) {
        result.sent += 1;
        state.sent[item.wa] = item.monthKey;
      } else {
        result.failed += 1;
      }
    }
    if (result.sent > 0) await persistStateFile(state);
    return result;
  } catch (e) {
    console.error("[reminder-bulanan] sweep gagal (denyut berikutnya lanjut):", e);
    return result;
  } finally {
    sweepInFlight = false;
  }
}

// ------------------------------------------------------------
// BERHENTI & STATISTIK (tanpa PII)
// ------------------------------------------------------------

/** Catat permintaan berhenti ("BERHENTI" di WA — dicatat tim). */
export async function stopReminder(waRaw: string, file = STATE_FILE): Promise<boolean> {
  const wa = normalizeWaDigits(waRaw || "");
  if (!wa || wa.length < 8) return false;
  const state = await loadStateFile(file);
  if (!state.stopped[wa]) {
    state.stopped[wa] = new Date().toISOString();
    await persistStateFile(state, file);
  }
  return true;
}

/** Statistik tanpa PII — untuk verify script & panel menyusul. */
export async function reminderCounts(file = STATE_FILE): Promise<{
  totalSentKeys: number;
  stopped: number;
  monthActive: number;
}> {
  const state = await loadStateFile(file);
  const mk = monthKey(new Date());
  let monthActive = 0;
  for (const [, v] of Object.entries(state.sent)) {
    if (v === mk) monthActive += 1;
  }
  return {
    totalSentKeys: Object.keys(state.sent).length,
    stopped: Object.keys(state.stopped).length,
    monthActive,
  };
}
