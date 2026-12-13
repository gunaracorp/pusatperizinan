import { NextResponse } from "next/server";
import { KBLI_PAGES } from "@/lib/kbli-catalog";

// ============================================================
// PUSATPERIZINAN.COM — API Index KBLI ringkas (Task 77, v1.46.0)
// ------------------------------------------------------------
// P1 rencana optimasi: /kbli tidak lagi mengirim 1.559 kartu
// sebagai props RSC (payload HTML+RSC dobel, ±700 KB per muat).
// Data berat kini dilayani on-demand dari endpoint statis ini —
// diprerender sekali saat build (force-static), di-cache browser
// 1 hari, dan KbliBrowser mengambilnya saat mount dengan skeleton.
// SEO tetap terjaga: seluruh /kbli/<slug> tetap diprerender penuh
// dan terdaftar di sitemap; halaman /kbli menyertakan link seksi
// server-rendered untuk jalur crawl.
// ============================================================

export const dynamic = "force-static";
export const revalidate = 86400;

export function GET(): NextResponse {
  const items = KBLI_PAGES.map((p) => ({
    code: p.code,
    slug: p.slug,
    title: p.h1.replace(/^KBLI \d+ — /, ""),
    category: p.category.id,
    categoryIcon: p.category.icon,
    risk: p.risk,
    // Truncate agar payload JSON tetap ramping (grid hanya butuh teaser)
    desc: p.desc.length > 90 ? p.desc.slice(0, 90).trimEnd() + "…" : p.desc,
  }));

  return NextResponse.json(
    { total: items.length, items },
    {
      headers: {
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      },
    }
  );
}
