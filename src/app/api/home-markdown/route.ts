// ============================================================
// PUSATPERIZINAN.COM — /api/home-markdown
// (Task 109, v1.76.0 "Kilat" — agent-readiness)
// ============================================================
// Representasi Markdown beranda untuk agent/crawler yang datang
// dengan Accept: text/markdown (content negotiation di proxy.ts)
// DAN sebagai URL eksplisit yang bisa di-link dari header RFC 8288.
// Konten statis murni dari data publik situs — tanpa HTML wrapper,
// tanpa script, tanpa data internal.
// ============================================================

import { buildHomeMarkdown } from "@/lib/home-markdown";

/** Statis: isi hanya berganti saat build baru. */
export const dynamic = "force-static";

const LINK_HEADERS = [
  '</>; rel="alternate"; type="text/markdown"',
  '</llms.txt>; rel="alternate"; type="text/plain"',
].join(", ");

export function GET(): Response {
  return new Response(buildHomeMarkdown(), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // HTML dan Markdown dilayani dari URL yang sama via negotiation —
      // cache HARUS tahu respons bervariasi berdasarkan Accept.
      Vary: "Accept",
      Link: LINK_HEADERS,
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
