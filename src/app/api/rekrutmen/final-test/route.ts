import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";
import { prisma8 } from "@/prisma/db";
import { getEffectiveSettings, sendTelegram, sendWhatsapp } from "@/lib/notify";

// ============================================================
// PUSATPERIZINAN.COM — /api/rekrutmen/final-test (v1.38.0)
// ------------------------------------------------------------
// Penyimpanan PERMANEN jawaban Final Test rekrutmen Tim WFH
// (batch Selasa 8 Desember 2026) ke database PostgreSQL situs —
// satu rumah dengan seluruh data bisnis (kontrak Prisma 8:
// model FinalTestSubmission di src/prisma/contract.prisma).
//
// Perilaku halaman test (public/lowongan-kerja/final-test.html):
//   POST status DRAFT     → autosave berkala selama pengerjaan
//   POST status SUBMITTED → pengumpulan final (tiket utama HRD)
//   GET  ?resume=1        → pulihkan sesi yang terputus (serial +
//                           nama + WA harus cocok; SUBMITTED tidak
//                           bisa dilanjutkan = cegah double kirim)
//   GET  ?key=...&list=1  → HRD menarik seluruh kandidat dari DB
//                           (kunci: env REKRUTMEN_HRD_KEY — Task 76
//                           v1.45.0 menggantikan literal "PPZ2026" yang
//                           dulu ter-commit di kode publik)
//
// Keamanan proporsional (test 3 kandidat): rate limit per-IP,
// validasi ketat semua field, payload ≤ 300KB, halaman noindex.
// Self-heal: bila tabel belum ada di database (baru pertama kali
// deploy), dibuat otomatis — DDL identik dengan kontrak Prisma 8
// (hanya menambah tabel baru; TIDAK menyentuh tabel existing).
// CORS terbuka agar file backup .html yang dibuka via file://
// tetap bisa menyimpan ke server.
// ============================================================

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "600",
};

const POSITIONS = new Set(["create", "medsos", "cs"]);
const STATUSES = new Set(["DRAFT", "SUBMITTED"]);
const SERIAL_RE = /^PPZ-FT-\d{3,4}-[A-Z0-9]{2,6}$/;
const MAX_PAYLOAD_CHARS = 300_000;

function json(body: unknown, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: CORS });
}

/** Perbandingan string tahan-timing (Task 76 v1.45.0) — node:crypto tanpa dependensi. */
function timingSafeEqualStr(a: string, b: string): boolean {
  const ba = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

// ---------- rate limit in-memory per IP (ringan, tanpa dependensi) ----------
const RL = new Map<string, { n: number; reset: number }>();
function rateLimit(key: string, limit: number): boolean {
  const now = Date.now();
  const r = RL.get(key);
  if (!r || r.reset < now) {
    RL.set(key, { n: 1, reset: now + 60_000 });
    // housekeeping: buang entri kadaluarsa agar Map tidak tumbuh
    if (RL.size > 500) {
      for (const [k, v] of RL) if (v.reset < now) RL.delete(k);
    }
    return true;
  }
  if (r.n >= limit) return false;
  r.n++;
  return true;
}
function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "lokal"
  );
}

// ---------- self-heal DDL (identik dengan kontrak Prisma 8) ----------
// Raw SQL Prisma 8: prisma8.raw.sql`...` + terminal .affectedCount().
// DDL hanya jalan bila tabel belum ada (deploy pertama) — idempoten.
type RawStatement = { affectedCount: () => Promise<unknown> };
type RawRuntime = { raw: { sql: (strings: TemplateStringsArray) => RawStatement } };
let tableEnsured = false;
async function ensureTable(): Promise<void> {
  if (tableEnsured) return;
  const raw = (prisma8 as unknown as RawRuntime).raw;
  await raw.sql`
    CREATE TABLE IF NOT EXISTS "FinalTestSubmission" (
      "id" text PRIMARY KEY,
      "serial" text NOT NULL,
      "accessCode" text NOT NULL,
      "name" text NOT NULL,
      "whatsapp" text NOT NULL,
      "position" text NOT NULL,
      "status" text NOT NULL DEFAULT 'DRAFT',
      "payload" text NOT NULL,
      "score" integer,
      "clientInfo" text,
      "createdAt" timestamptz NOT NULL DEFAULT now(),
      "updatedAt" timestamptz NOT NULL
    )`.affectedCount();
  await raw.sql`CREATE UNIQUE INDEX IF NOT EXISTS "FinalTestSubmission_pkey" ON "FinalTestSubmission" USING btree (id)`.affectedCount();
  await raw.sql`CREATE UNIQUE INDEX IF NOT EXISTS "FinalTestSubmission_serial_key" ON "FinalTestSubmission" USING btree (serial)`.affectedCount();
  await raw.sql`CREATE INDEX IF NOT EXISTS "FinalTestSubmission_createdAt_idx_9575dbd7" ON "FinalTestSubmission" USING btree ("createdAt")`.affectedCount();
  await raw.sql`CREATE INDEX IF NOT EXISTS "FinalTestSubmission_status_idx_e98638ab" ON "FinalTestSubmission" USING btree (status)`.affectedCount();
  tableEnsured = true;
}

function isMissingTable(e: unknown): boolean {
  const msg = String((e as { message?: unknown })?.message ?? e);
  return (
    (e as { code?: string })?.code === "P2021" ||
    /relation .* does not exist|table .* does not exist/i.test(msg)
  );
}

type SubData = {
  serial: string;
  accessCode: string;
  name: string;
  whatsapp: string;
  position: string;
  status: string;
  payload: string;
  clientInfo: string | null;
};

async function upsertSubmission(
  d: SubData
): Promise<{ status: string; freshSubmit: boolean }> {
  const existing = await db.finalTestSubmission.findUnique({
    where: { serial: d.serial },
  });
  if (existing) {
    // Kunci final: setelah SUBMITTED, autosave DRAFT yang telat datang
    // TIDAK boleh menimpa payload final dengan jawaban yang lebih lama.
    if (existing.status === "SUBMITTED" && d.status !== "SUBMITTED") {
      return { status: "SUBMITTED", freshSubmit: false };
    }
    // Jangan turunkan status: SUBMITTED tetap SUBMITTED walau autosave telat datang
    const wasSubmitted = existing.status === "SUBMITTED";
    const nextStatus = wasSubmitted ? "SUBMITTED" : d.status;
    await db.finalTestSubmission.update({
      where: { serial: d.serial },
      data: { ...d, status: nextStatus },
    });
    // freshSubmit=false saat retry (kirim ulang) → notifikasi tidak dobel
    return { status: nextStatus, freshSubmit: nextStatus === "SUBMITTED" && !wasSubmitted };
  }
  await db.finalTestSubmission.create({ data: d });
  return { status: d.status, freshSubmit: d.status === "SUBMITTED" };
}

// ---------- notifikasi owner (fire-and-forget, tidak memblokir respons) ----------
async function notifyOwner(name: string, position: string, serial: string): Promise<void> {
  try {
    const s = await getEffectiveSettings();
    const text =
      `📨 FINAL TEST TERKUMPUL — PusatPerizinan.com\n\n` +
      `Kandidat : ${name}\n` +
      `Jalur    : ${position}\n` +
      `No. Ujian: ${serial}\n` +
      `Status   : SUBMITTED — tersimpan permanen di database\n` +
      `Waktu    : ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB\n\n` +
      `Buka halaman test → Mode Penilai (HRD) → "Tarik dari Server" untuk menilai langsung.`;
    if (s.telegramEnabled && s.telegramBotToken && s.telegramChatId) {
      void sendTelegram(s.telegramBotToken, s.telegramChatId, text);
    }
    if (s.whatsappEnabled && s.whatsappApiToken && s.whatsappTarget) {
      void sendWhatsapp(
        s.whatsappProvider === "wablas" ? "wablas" : "fonnte",
        s.whatsappApiToken,
        s.whatsappTarget,
        text
      );
    }
  } catch (e) {
    console.error("[API /rekrutmen/final-test] notify error:", e);
  }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(req: NextRequest) {
  if (!rateLimit("post:" + clientIp(req), 60)) {
    return json({ success: false, error: "Terlalu sering. Tunggu satu menit." }, 429);
  }
  try {
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") {
      return json({ success: false, error: "Body tidak valid" }, 400);
    }

    const serial = String(body.serial ?? "").trim().toUpperCase();
    const accessCode = String(body.accessCode ?? "").trim().slice(0, 32);
    const name = String(body.name ?? "").trim().slice(0, 120);
    const wa = String(body.whatsapp ?? "").replace(/[^0-9]/g, "").slice(0, 16);
    const position = String(body.position ?? "").trim();
    const status = String(body.status ?? "DRAFT").trim().toUpperCase();
    const payload =
      typeof body.payload === "string" ? body.payload : JSON.stringify(body.payload ?? null);
    const clientInfo = String(body.clientInfo ?? "").slice(0, 200) || null;

    if (!SERIAL_RE.test(serial)) {
      return json({ success: false, error: "Nomor ujian tidak valid" }, 400);
    }
    if (name.length < 2) {
      return json({ success: false, error: "Nama kandidat tidak valid" }, 400);
    }
    if (wa.length < 9 || wa.length > 15) {
      return json({ success: false, error: "Nomor WhatsApp tidak valid" }, 400);
    }
    if (!POSITIONS.has(position)) {
      return json({ success: false, error: "Posisi tidak dikenali" }, 400);
    }
    if (!STATUSES.has(status)) {
      return json({ success: false, error: "Status tidak dikenali" }, 400);
    }
    if (!payload || payload.length > MAX_PAYLOAD_CHARS) {
      return json({ success: false, error: "Payload jawaban tidak valid atau terlalu besar" }, 413);
    }
    try {
      JSON.parse(payload);
    } catch {
      return json({ success: false, error: "Payload bukan JSON yang sah" }, 400);
    }

    const data: SubData = { serial, accessCode, name, whatsapp: wa, position, status, payload, clientInfo };
    let saved: { status: string; freshSubmit: boolean };
    try {
      saved = await upsertSubmission(data);
    } catch (e) {
      if (isMissingTable(e)) {
        // Deploy pertama: tabel belum ada di database produksi → buat otomatis
        await ensureTable();
        saved = await upsertSubmission(data);
      } else {
        throw e;
      }
    }

    // Notifikasi owner hanya untuk kirim final BARU (retry tidak menyalakan WA/Telegram lagi)
    if (saved.status === "SUBMITTED" && saved.freshSubmit)
      void notifyOwner(name, position, serial);

    return json({
      success: true,
      data: { serial, status: saved.status, savedAt: new Date().toISOString() },
      message:
        saved.status === "SUBMITTED"
          ? "Jawaban tersimpan permanen di server PusatPerizinan.com."
          : "Progres tersimpan di server.",
    });
  } catch (e) {
    console.error("[API /rekrutmen/final-test] POST error:", e);
    return json(
      { success: false, error: "Terjadi kesalahan server. Tetap kirim file .json via WhatsApp sebagai cadangan." },
      500
    );
  }
}

export async function GET(req: NextRequest) {
  if (!rateLimit("get:" + clientIp(req), 60)) {
    return json({ success: false, error: "Terlalu sering. Tunggu satu menit." }, 429);
  }
  const sp = req.nextUrl.searchParams;

  // ---- Mode 1: pulihkan sesi kandidat yang terputus ----
  if (sp.get("resume")) {
    const serial = (sp.get("serial") || "").trim().toUpperCase();
    const name = (sp.get("name") || "").trim().toLowerCase().replace(/\s+/g, " ");
    const wa = (sp.get("wa") || "").replace(/[^0-9]/g, "");
    if (!SERIAL_RE.test(serial) || name.length < 2 || wa.length < 9) {
      return json({ success: false, error: "Data pelengkap sesi tidak lengkap" }, 400);
    }
    let rec: { serial: string; status: string; name: string; whatsapp: string; payload: string } | null = null;
    try {
      rec = await db.finalTestSubmission.findUnique({
        where: { serial },
        select: { serial: true, status: true, name: true, whatsapp: true, payload: true },
      });
    } catch (e) {
      if (isMissingTable(e)) {
        await ensureTable();
        rec = null;
      } else {
        throw e;
      }
    }
    if (!rec || rec.status === "SUBMITTED") {
      return json(
        { success: false, error: "Sesi tidak ditemukan atau sudah final. Silakan mulai sesi baru." },
        404
      );
    }
    const recName = rec.name.trim().toLowerCase().replace(/\s+/g, " ");
    const recWa = rec.whatsapp.replace(/[^0-9]/g, "");
    if (recName !== name || !recWa.endsWith(wa.slice(-9))) {
      return json({ success: false, error: "Nama/WhatsApp tidak cocok dengan sesi tersebut." }, 403);
    }
    return json({ success: true, data: { serial: rec.serial, payload: rec.payload } });
  }

  // ---- Mode 2: HRD menarik seluruh kandidat dari database ----
  // FIX Task 76 (v1.45.0): kredensial literal "PPZ2026" DIHAPUS (dulu
  // ter-commit di kode publik — siapa pun bisa menarik PII kandidat via
  // ?key=PPZ2026). Kini hanya env REKRUTMEN_HRD_KEY (tanpa fallback
  // ADMIN_PASSWORD) + perbandingan timing-safe.
  const key = (sp.get("key") || "").trim();
  const hrdKey = process.env.REKRUTMEN_HRD_KEY || "";
  let validKey = false;
  if (hrdKey.length >= 12 && key.length === hrdKey.length) {
    validKey = timingSafeEqualStr(key, hrdKey);
  }
  if (!validKey) {
    return json({ success: false, error: "Kata sandi HRD salah." }, 403);
  }
  let items: unknown[];
  try {
    items = await db.finalTestSubmission.findMany({
      orderBy: { updatedAt: "desc" },
      take: 30,
    });
  } catch (e) {
    if (isMissingTable(e)) {
      await ensureTable();
      items = [];
    } else {
      throw e;
    }
  }
  return json({
    success: true,
    data: { total: items.length, items },
    message: "Data kandidat ditarik dari database server.",
  });
}
