import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";
import { startOnboarding } from "@/lib/onboarding";

// ============================================================
// PUSATPERIZINAN.COM — API Kursus Email 7 Hari (lead nurturing)
// POST: daftar subscriber baru (anti-duplikat via email upsert)
//       + mesin onboarding otomatis mengirim Materi Hari 1 segera
//       (langkah 18 ROADMAP-99 — fire-and-forget, tak pernah
//       menunda/gagal-kan pendaftaran)
// GET : jumlah subscriber (social proof)
// ============================================================

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BASELINE = 1200;

/** Normalisasi nomor WA Indonesia: 0xxx / 62xxx / +62xxx → 62xxxxxxxxxx */
function normalizeWa(raw: string): string | null {
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  if (!digits.startsWith("62")) digits = "62" + digits;
  return /^62\d{8,13}$/.test(digits) ? digits : null;
}

export async function POST(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/subscribe");
  if (guard) return guard;

  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const waRaw = String(body?.whatsapp ?? "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Nama minimal 2 karakter." },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Format email tidak valid. Contoh: nama@perusahaan.com" },
        { status: 400 }
      );
    }

    let whatsapp: string | null = null;
    if (waRaw) {
      whatsapp = normalizeWa(waRaw);
      if (!whatsapp) {
        return NextResponse.json(
          { ok: false, error: "Nomor WhatsApp tidak valid (contoh: 081234567890)." },
          { status: 400 }
        );
      }
    }

    const subscriber = await db.subscriber.upsert({
      where: { email },
      update: { name, ...(whatsapp ? { whatsapp } : {}) },
      create: { name, email, whatsapp, source: "email-course" },
    });

    // Langkah 18 ROADMAP-99 — janji UI "Materi Hari 1 sedang meluncur"
    // kini BENAR-BENAR dikirim. Fire-and-forget: kegagalan email tidak
    // boleh menggagalkan pendaftaran (dijamin try/catch di dalam).
    void startOnboarding({
      id: subscriber.id,
      name,
      email,
      whatsapp,
    });

    return NextResponse.json({
      ok: true,
      message: `Terima kasih, ${name}! Materi Hari 1 sedang meluncur ke ${email}.`,
      id: subscriber.id,
    });
  } catch (e) {
    console.error("[subscribe] error:", e);
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan server. Silakan coba lagi." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
    const guard = enforceRateLimit(req, "/api/subscribe");
    if (guard) return guard;
  try {
    const count = await db.subscriber.count();
    return NextResponse.json({ ok: true, count: BASELINE + count });
  } catch {
    return NextResponse.json({ ok: true, count: BASELINE });
  }
}
