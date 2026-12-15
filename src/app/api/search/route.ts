import { NextRequest, NextResponse } from "next/server";
import { searchUniversal } from "@/lib/search-index";
import { enforceRateLimit } from "@/lib/api-rate-limit";

// ============================================================
// GET /api/search?q=... — search universal (ROADMAP-99 langkah 53)
// Sumber: pricing.ts + KATALOG_V2/V3 + KBLI_PAGES (index memori,
// tanpa DB). Typos tetap ketemu (prefix/substring/Levenshtein
// terpotong). Respons: hasil terbaik per grup (paket/katalog/kbli).
// ============================================================

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/search");
  if (guard) return guard;

  const q = new URL(req.url).searchParams.get("q") ?? "";
  if (q.trim().length < 2) {
    return NextResponse.json({ ok: true, q, total: 0, groups: { paket: [], katalog: [], kbli: [] } });
  }

  const res = searchUniversal(q, 6);
  const shape = (hits: typeof res.groups.paket) =>
    hits.map(({ doc, score }) => ({
      id: doc.id,
      type: doc.type,
      title: doc.title,
      group: doc.group,
      price: doc.price ?? null,
      url: doc.url,
      hint: doc.hint ?? null,
      score,
    }));

  return NextResponse.json(
    {
      ok: true,
      q: res.q,
      tookMs: res.tookMs,
      total: res.total,
      groups: {
        paket: shape(res.groups.paket),
        katalog: shape(res.groups.katalog),
        kbli: shape(res.groups.kbli),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
