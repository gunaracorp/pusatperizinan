// ============================================================
// PUSATPERIZINAN.COM — Proxy (middleware Next.js 16)
// (Task 109, v1.76.0 "Kilat" — agent-readiness)
// ============================================================
// Hanya untuk "/" (matcher di bawah):
//   1. Content negotiation: Accept: text/markdown (TANPA text/html)
//      → rewrite ke /api/home-markdown (respons Markdown murni).
//      Permintaan dokumen browser biasa (selalu membawa text/html),
//      prefetch RSC Next.js, dan bot HTML tidak terpengaruh.
//   2. Vary: Accept pada SEMUA respons "/" — HTML & Markdown tidak
//      boleh tertukar di cache (CDN/browser).
//   3. Link header RFC 8288 ke alternat yang benar-benar ada:
//      /llms.txt (text/plain) & /api/home-markdown (text/markdown).
// Header yang sudah ada TIDAK ditimpa (pakai append).
// ============================================================

import { NextRequest, NextResponse } from "next/server";

const LINK_HEADERS = [
  '</>; rel="alternate"; type="text/markdown"',
  '</llms.txt>; rel="alternate"; type="text/plain"',
].join(", ");

export default function proxy(request: NextRequest) {
  const accept = request.headers.get("accept") ?? "";
  const isPrefetch =
    request.headers.has("next-router-prefetch") || request.headers.get("rsc") === "1";
  const wantsMarkdown = accept.includes("text/markdown") && !accept.includes("text/html");

  if (wantsMarkdown && !isPrefetch) {
    const res = NextResponse.rewrite(new URL("/api/home-markdown", request.url));
    res.headers.append("Vary", "Accept");
    res.headers.append("Link", LINK_HEADERS);
    return res;
  }

  const res = NextResponse.next();
  res.headers.append("Vary", "Accept");
  res.headers.append("Link", LINK_HEADERS);
  return res;
}

export const config = {
  matcher: ["/"],
};
