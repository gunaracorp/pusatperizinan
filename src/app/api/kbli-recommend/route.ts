import { NextRequest, NextResponse } from "next/server";
import { recommendKbli } from "@/lib/kbli-recommend";
import { enforceRateLimit } from "@/lib/api-rate-limit";

// ============================================================
// POST /api/kbli-recommend — rekomendasi KBLI cerdas (langkah 55)
// Body: { deskripsi: string } (≤600 karakter, bahasa bebas).
// Deterministik (tokenizer + sinonim + overlap 1.559 kode) —
// nol biaya AI. AI penuh tetap tersedia via /api/chat RIZKI.
// ============================================================

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/kbli-recommend");
  if (guard) return guard;

  try {
    const body = (await req.json().catch(() => null)) as { deskripsi?: string } | null;
    const deskripsi = String(body?.deskripsi || "").trim();
    if (deskripsi.length < 5) {
      return NextResponse.json(
        { ok: false, error: "Tulis deskripsi usaha minimal 5 karakter (cth: jualan kopi kecil-kecilan di Bandung)" },
        { status: 400 }
      );
    }

    const result = recommendKbli(deskripsi, 5);
    return NextResponse.json(
      { ...result, error: undefined },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("[kbli-recommend] error:", e);
    return NextResponse.json({ ok: false, error: "Gagal memproses rekomendasi" }, { status: 500 });
  }
}
