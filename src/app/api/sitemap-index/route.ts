import { SITE_URL } from "@/lib/site";
import { SITEMAP_SECTION_IDS, buildSection, type SitemapSectionId } from "@/lib/sitemap-sections";

// ============================================================
// PUSATPERIZINAN.COM — SITEMAP INDEX (disajikan di /sitemap.xml)
// ============================================================
// M03: sitemap 10.201 URL dipecah 12 seksi /sitemap/<id>.xml
// (lihat src/app/sitemap/[id]/route.ts + src/lib/sitemap-sections.ts).
// Route ini menghasilkan sitemap INDEX standar protokol
// (sitemapindex) — satu pintu masuk untuk Search Console.
//
// Task 112 (v1.79.0 "Gerbang"): setiap entri <sitemap> kini MEMBAWA
// <lastmod> = tanggal konten TERBARU di seksi tersebut (hasil nyata
// buildSection, bukan tanggal file) — agen & mesin pencari bisa tahu
// seksi mana yang berubah tanpa mengunduh 12 child sitemap. Fail-safe:
// bila seksi gagal dihitung, entri tetap terbit TANPA lastmod (schema
// sitemapindex melarang nilai kosong/palsu).
// CATATAN DEV-GUARD: di mode dev perhitungan 12 seksi dilewati (OOM
// sandbox — lihat catatan dev-guard di app/sitemap/[id]/route.ts);
// produksi tetap menghitung penuh saat build (force-static).
//
// CATATAN ARSITEKTUR (fix konflik route-tree):
// Sebelumnya handler ini hidup di app/sitemap.xml/route.ts. Next.js
// memperlakukan folder bernama "sitemap.xml" sebagai METADATA ROUTE
// yang dinormalisasi menjadi segmen dinamis internal
// ("sitemap", [__metadata_id__]) — bentrokan slug dengan
// app/sitemap/[id]/route.ts ("sitemap", [id]) membuat SELURUH
// route tree gagal dikompilasi (HTTP 500 sitewide:
// "You cannot use different slug names for the same dynamic path").
// Solusi: handler biasa di /api/sitemap-index + rewrite
// /sitemap.xml → /api/sitemap-index (lihat next.config.ts —
// rewrite dikondisikan OFF pada BUILD_STATIC=1/output:export
// karena fitur rewrite tidak didukung mode export).
// ============================================================

export const dynamic = "force-static";

function xmlEscape(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function GET(): Promise<Response> {
  const isProduction = process.env.NODE_ENV === "production";

  const rows: string[] = [];
  for (const id of SITEMAP_SECTION_IDS) {
    let lastmodTag = "";
    if (isProduction) {
      try {
        const entries = await buildSection(id as SitemapSectionId);
        const newest = entries.reduce<Date>(
          (max, e) => (e.lastModified > max ? e.lastModified : max),
          new Date(0)
        );
        if (newest.getTime() > 0) {
          lastmodTag = `<lastmod>${newest.toISOString()}</lastmod>`;
        }
      } catch {
        // Fail-safe: indeks tetap hidup tanpa lastmod utk seksi ini.
        lastmodTag = "";
      }
    }
    rows.push(
      `  <sitemap><loc>${xmlEscape(`${SITE_URL}/sitemap/${id}.xml`)}</loc>${lastmodTag}</sitemap>`
    );
  }

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    rows.join("\n") +
    `\n</sitemapindex>\n`;

  return new Response(body, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
