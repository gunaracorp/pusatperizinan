import { NextResponse } from "next/server";
import { KATALOG_MERGER_KBLI, KATALOG_MERGER_LAYANAN } from "@/lib/katalog-merger";

// ============================================================
// PUSATPERIZINAN.COM — API Data Katalog Merger (Task 77, v1.46.0)
// ------------------------------------------------------------
// P1 rencana optimasi: JSON ±1,3 MB (1.559 KBLI × 500 layanan)
// tidak lagi dilewatkan sebagai props RSC /katalog-merger —
// dulu halaman terberat di situs (HTML + RSC payload dobel).
// Kini dilayani on-demand dari endpoint statis ini: diprerender
// sekali saat build, cache browser 1 hari, diambil KatalogMerger-
// Browser saat mount. Shell halaman (hero, stats, metodologi,
// JSON-LD Dataset) tetap server-rendered penuh untuk SEO.
// ============================================================

export const dynamic = "force-static";
export const revalidate = 86400;

export function GET(): NextResponse {
  return NextResponse.json(
    {
      kbli: KATALOG_MERGER_KBLI,
      layanan: KATALOG_MERGER_LAYANAN,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    }
  );
}
