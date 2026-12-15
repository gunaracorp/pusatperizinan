// ============================================================
// PUSATPERIZINAN.COM — SEARCH INDEX UNIVERSAL (server-only)
// (ROADMAP-99 langkah 53, v1.50.0 "Temukan & Pahami")
// ------------------------------------------------------------
// Sumber kebenaran pencarian sitewide: paket siap-jual (pricing.ts),
// 1.500+ layanan katalog (KATALOG_V2/V3), dan 1.559 kode KBLI
// (KBLI_PAGES). Index dibangun SEKALI saat module-load — /api/search
// hanya menormalkan query + menilai, tanpa IO/DB (cepat & gratis).
//
// TYPO TOLERANCE: 3 lapis — (1) prefix, (2) substring pada token
// judul, (3) Levenshtein terpotong (distan ≤1 utk token 5-7 huruf,
// ≤2 utk ≥8) sehingga "ptperorangn", "lisesnsi", "kblli" tetap
// ketemu. Tanpa dependency eksternal (pola repo: node murni).
// ============================================================

import { PACKAGES } from "@/lib/pricing";
import { KATALOG_V2 } from "@/lib/katalog-v2";
import { KATALOG_V3 } from "@/lib/katalog-v3";
import { KBLI_PAGES } from "@/lib/kbli-catalog";

export type SearchType = "paket" | "katalog" | "kbli";

export interface SearchDoc {
  id: string;
  type: SearchType;
  title: string;
  /** String ternormalisasi utk pencocokan (lowercase, non-alfanumerik → spasi). */
  norm: string;
  /** Token unik judul utk pencocokan fuzzy. */
  tokens: string[];
  /** Label kelompok (kategori) untuk UI. */
  group: string;
  price?: number;
  url: string;
  /** Teaser singkat (KBLI: deskripsi terpotong). */
  hint?: string;
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function uniqTokens(s: string): string[] {
  return Array.from(new Set(norm(s).split(" ").filter((t) => t.length >= 3)));
}

function buildIndex(): SearchDoc[] {
  const docs: SearchDoc[] = [];

  for (const p of PACKAGES) {
    docs.push({
      id: `paket:${p.id}`,
      type: "paket",
      title: p.name,
      norm: norm(`${p.name} ${p.tagline} ${p.category}`),
      tokens: uniqTokens(`${p.name} ${p.tagline}`),
      group: p.category,
      price: p.price,
      url: `/checkout?paket=${p.id}`,
      hint: p.tagline,
    });
  }

  const catalogLike = (s: {
    code: string; slug: string; name: string; category: string;
    normalPrice: number; discountPrice: number; description: string;
  }, edisi: string): SearchDoc => ({
    id: `katalog:${s.code}`,
    type: "katalog",
    title: `${s.name} (${s.code})`,
    norm: norm(`${s.name} ${s.category} ${s.code} ${s.description.slice(0, 140)}`),
    tokens: uniqTokens(`${s.name} ${s.category}`),
    group: `${edisi} · ${s.category}`,
    price: s.discountPrice,
    url: `/layanan/${s.slug}`,
    hint: s.description.slice(0, 90) + (s.description.length > 90 ? "…" : ""),
  });
  for (const s of KATALOG_V2) docs.push(catalogLike(s, "Katalog Premium"));
  for (const s of KATALOG_V3) docs.push(catalogLike(s, "Katalog Pro"));

  for (const p of KBLI_PAGES) {
    const title = p.h1.replace(/^KBLI \d+ — /, "").toLowerCase();
    docs.push({
      id: `kbli:${p.code}`,
      type: "kbli",
      title: `KBLI ${p.code} — ${p.h1.replace(/^KBLI \d+ — /, "")}`,
      norm: norm(`${p.code} ${title} ${p.category.name} ${p.desc.slice(0, 160)}`),
      tokens: uniqTokens(`${title} ${p.category.name}`),
      group: `KBLI · ${p.category.name}`,
      url: `/kbli/${p.slug}`,
      hint: p.desc.slice(0, 90) + (p.desc.length > 90 ? "…" : ""),
    });
  }

  return docs;
}

export const SEARCH_INDEX: SearchDoc[] = buildIndex();

/** Levenshtein terpotong (kembalikan distan, atau >max bila melewati ambang). */
export function boundedLevenshtein(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = new Array<number>(b.length + 1);
  const cur = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;
  for (let i = 1; i <= a.length; i++) {
    cur[0] = i;
    let rowMin = cur[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
  }
  return prev[b.length];
}

export interface SearchHit {
  doc: SearchDoc;
  score: number;
}

/** Normalisasi query publik (dipakai API & UI). */
export function normalizeQuery(q: string): string {
  return norm(q).slice(0, 120);
}

function fuzzyTokenMatch(qToken: string, tokens: string[]): number {
  let best = 0;
  // Kata-gabung tanpa spasi ("ptperorangn") → token panjang boleh distan 3.
  const max = qToken.length >= 10 ? 3 : qToken.length >= 8 ? 2 : qToken.length >= 5 ? 1 : 0;
  if (max === 0) return 0;
  for (const t of tokens) {
    if (Math.abs(t.length - qToken.length) > max) continue;
    const d = boundedLevenshtein(qToken, t, max);
    if (d <= max) best = Math.max(best, max === 1 ? 14 : max === 2 ? 10 : 7);
  }
  return best;
}

/** Nilai SATU dokumen terhadap query ternormalisasi (0 = tidak relevan). */
export function scoreDoc(qNorm: string, qTokens: string[], doc: SearchDoc): number {
  if (!qNorm) return 0;
  let score = 0;
  if (doc.norm.startsWith(qNorm)) score += 60;
  else if (doc.norm.includes(qNorm)) score += 34;

  let tokenHits = 0;
  for (const qt of qTokens) {
    if (doc.norm.includes(qt)) {
      tokenHits++;
      score += 12;
      if (doc.tokens.some((t) => t.startsWith(qt))) score += 8;
    } else {
      const fz = fuzzyTokenMatch(qt, doc.tokens);
      if (fz > 0) {
        tokenHits++;
        score += fz;
      }
    }
  }
  // Semua token query muncul → naikkan (relevansi multi-kata).
  if (qTokens.length > 1 && tokenHits === qTokens.length) score += 15;
  return score;
}

/** Pencarian utuh: kembalikan hit ber-skor terbaik per tipe. */
export function searchUniversal(rawQuery: string, perType = 6): { q: string; tookMs: number; groups: Record<SearchType, SearchHit[]>; total: number } {
  const started = Date.now();
  const qNorm = normalizeQuery(rawQuery);
  const qTokens = qNorm.split(" ").filter((t) => t.length >= 3);
  const hits: SearchHit[] = [];
  for (const doc of SEARCH_INDEX) {
    const score = scoreDoc(qNorm, qTokens, doc);
    if (score > 0) hits.push({ doc, score });
  }
  hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));

  const groups: Record<SearchType, SearchHit[]> = { paket: [], katalog: [], kbli: [] };
  for (const h of hits) {
    if (groups[h.doc.type].length < perType) groups[h.doc.type].push(h);
  }
  const total = groups.paket.length + groups.katalog.length + groups.kbli.length;
  return { q: qNorm, tookMs: Date.now() - started, groups, total };
}
