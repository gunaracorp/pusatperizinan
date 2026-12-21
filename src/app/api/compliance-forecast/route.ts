import { NextRequest, NextResponse } from "next/server";
import { buildRadar, parseRadarInput } from "@/lib/compliance-forecast";
import { enforceRateLimit } from "@/lib/api-rate-limit";

// ============================================================
// POST /api/compliance-forecast — RADAR KEPATUHAN
// (ROADMAP-99 langkah 89, Task 113 — v1.80.0 "Radar")
// Profil usaha → prediksi kewajiban & izin berikutnya
// (deterministik, server-truth dari compliance-forecast.ts —
// sama persis dengan tool MCP predict_compliance_forecast).
// ============================================================

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/compliance-forecast");
  if (guard) return guard;

  try {
    const body = (await req.json().catch(() => null)) as unknown;
    const input = parseRadarInput(body);
    const radar = buildRadar(input, new Date());
    return NextResponse.json({ ...radar, input }); // radar sudah memuat ok:true
  } catch (e) {
    console.error("[compliance-forecast] error:", e);
    return NextResponse.json({ ok: false, error: "Gagal menghitung radar kepatuhan" }, { status: 500 });
  }
}
