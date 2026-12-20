import { NextResponse } from "next/server";
import { v5AllSlim } from "@/lib/katalog-v5-hubs";

// ============================================================
// PUSATPERIZINAN.COM — API Data Slim Katalog v5 (Task 103, v1.71.0)
// ------------------------------------------------------------
// Pola terbukti katalog-merger-data (Task 77): index.json ±1,3 MB
// TIDAK dilewatkan sebagai props RSC /layanan (dulu membuat halaman
// katalog terberat situs). Kini browser client mengambil versi slim
// (±400 KB raw / ±90 KB gzip) ON-DEMAND saat interaksi pertama
// (fokus pencarian / pilih kategori / pilih provinsi) — shell halaman
// /layanan tetap server-rendered penuh dgn 24 item unggulan untuk
// SEO & LCP, nol gram JS data ekstra di muatan awal.
//
// force-static: diprerender sekali saat build → dilayani sebagai
// aset statis (immutable 1 hari + stale-while-revalidate 7 hari).
// Sumber data = KATALOG_V5_INDEX (index.json) — build berikutnya
// otomatis mengikuti isi Excel terbaru, nol drift.
// ============================================================

export const dynamic = "force-static";
export const revalidate = 86400;

export function GET(): NextResponse {
  return NextResponse.json(v5AllSlim(), {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
