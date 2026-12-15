import { NextRequest, NextResponse } from "next/server";
import { wizardKebutuhan, type WizardAnswer } from "@/lib/wizard-kebutuhan";
import { enforceRateLimit } from "@/lib/api-rate-limit";

// ============================================================
// POST /api/wizard-kebutuhan — rekomendasi layanan dari 4 jawaban
// (ROADMAP-99 langkah 37). Skor deterministik atas KATALOG_V2/V3 —
// harga server-truth, client tidak pernah mengirim angka.
// ============================================================

export const dynamic = "force-dynamic";

const BENTUK = ["perseorangan", "badan", "ragu"] as const;
const SEKTOR = ["dagang", "mamin", "digital", "konstruksi", "kesehatan", "transportasi", "umum"] as const;
const SKALA = ["baru", "berkembang", "bertim"] as const;
const ALAMAT = ["punya", "butuh"] as const;

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/wizard-kebutuhan");
  if (guard) return guard;

  try {
    const body = (await req.json().catch(() => null)) as Partial<WizardAnswer> | null;
    const answer: WizardAnswer = {
      bentuk: BENTUK.includes(body?.bentuk as (typeof BENTUK)[number]) ? (body!.bentuk as WizardAnswer["bentuk"]) : "perseorangan",
      sektor: SEKTOR.includes(body?.sektor as (typeof SEKTOR)[number]) ? (body!.sektor as WizardAnswer["sektor"]) : "umum",
      skala: SKALA.includes(body?.skala as (typeof SKALA)[number]) ? (body!.skala as WizardAnswer["skala"]) : "baru",
      alamat: ALAMAT.includes(body?.alamat as (typeof ALAMAT)[number]) ? (body!.alamat as WizardAnswer["alamat"]) : "punya",
    };
    return NextResponse.json({ ok: true, ...wizardKebutuhan(answer, 3) });
  } catch (e) {
    console.error("[wizard-kebutuhan] error:", e);
    return NextResponse.json({ ok: false, error: "Gagal menghitung rekomendasi" }, { status: 500 });
  }
}
