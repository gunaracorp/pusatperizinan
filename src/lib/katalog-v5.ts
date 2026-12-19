// ============================================================
// PUSATPERIZINAN.COM — KATALOG v5 (kode PP-XXXX, 2.306 layanan)
// ============================================================
// Sumber: Katalog-Layanan-2000plus-v5.xlsx (2.337 baris aktif) yang
// sebelumnya dirender sebagai 2.306 halaman HTML statis di
// halaman-layanan/ (arsip). Migrasi desain: konten diparse utuh ke
// src/content/katalog-v5/<folder>/<slug>.json oleh
// scripts/parse-katalog-v5.py, lalu dirender halaman Next.js
// TypeScript (src/components/catalog/katalog-v5-detail.tsx) dengan
// design system situs (emerald/gold oklch + shadcn).
//
// ATURAN:
//  - Konten penuh per halaman DIMUAT ON-DEMAND via fs (satu file
//    ±20 KB) — build tetap ringan; prerender produksi + ISR 300 s.
//  - Indeks slim (src/content/katalog-v5/index.json) adalah satu
//    sumber kebenaran daftar slug/harga/provinsi untuk resolver,
//    generateStaticParams, dan sitemap.
//  - Semua konsumen (catch-all /layanan/*, sitemap) WAJIB lewat
//    helper di file ini — jangan baca fs manual.
// ============================================================

import rawIndex from "@/content/katalog-v5/index.json";

export interface KatalogV5IndexEntry {
  slug: string;
  /** Path relatif konten penuh, mis. "nib-oss-rba-kbli/perubahan-data-nib.json". */
  file: string;
  kode: string | null;
  /** Nama layanan resmi (JSON-LD Service.name), bebas suffix marketing H1. */
  name: string;
  kategori: string | null;
  folder: string;
  price: number;
  /** Nama provinsi untuk halaman wilayah; null = halaman nasional. */
  provinsi: string | null;
  title: string | null;
  /** Meta description kurasi 140-165 karakter (dari JSON-LD sumber). */
  desc: string;
  words: number;
}

export const KATALOG_V5_INDEX: KatalogV5IndexEntry[] =
  rawIndex as KatalogV5IndexEntry[];

export const KATALOG_V5_SLUGS: string[] = KATALOG_V5_INDEX.map((e) => e.slug);

const INDEX_BY_SLUG: Map<string, KatalogV5IndexEntry> = new Map(
  KATALOG_V5_INDEX.map((e) => [e.slug, e]),
);

/** Resolver indeks (tanpa fs) — untuk generateMetadata & sitemap. */
export function resolveKatalogV5(slug: string): KatalogV5IndexEntry | null {
  return INDEX_BY_SLUG.get(slug) ?? null;
}

// ------------------------------------------------------------
// Konten penuh per halaman
// ------------------------------------------------------------

export interface KatalogV5Section {
  id: string;
  h2: string;
  lead: string | null;
  paras: string[];
  cards: { t: string; d: string }[];
  steps: { t: string; d: string; tags: string[] }[];
  table: { head: string[]; rows: string[][] } | null;
  chips: string[];
  list: string[];
}

export interface KatalogV5Page {
  kode: string | null;
  slug: string;
  folder: string;
  kategori: string | null;
  title: string | null;
  name: string;
  h1: string;
  kicker: string | null;
  val: string | null;
  badges: string[];
  stats: { t: string; d: string }[];
  metaDesc: string | null;
  serviceType: string | null;
  areaServed: string[];
  provinsi: string | null;
  price: number;
  priceOld: number | null;
  hematPct: number | null;
  priceBasis: string | null;
  termasuk: string[];
  terpisah: string[];
  disclaimers: string[];
  sections: KatalogV5Section[];
  faq: { q: string; a: string }[];
  related: { t: string; u: string; tag: string }[];
  regionNote: string | null;
  assumptions: string | null;
  words: number;
}

/**
 * Muat konten penuh satu halaman v5 (on-demand). Prerender produksi
 * memanggil ini saat build; ISR 300 s memanggil ulang saat revalidasi.
 * Tracing file untuk output standalone didaftarkan di next.config.ts
 * (outputFileTracingIncludes).
 */
export async function loadKatalogV5Page(
  slug: string,
): Promise<KatalogV5Page | null> {
  const entry = INDEX_BY_SLUG.get(slug);
  if (!entry) return null;
  try {
    const [{ readFile }, path] = await Promise.all([
      import("fs/promises"),
      import("path"),
    ]);
    const fp = path.join(
      process.cwd(),
      "src",
      "content",
      "katalog-v5",
      entry.file,
    );
    const raw = await readFile(fp, "utf8");
    return JSON.parse(raw) as KatalogV5Page;
  } catch {
    return null;
  }
}

// ------------------------------------------------------------
// Kategori (folder) — meta untuk breadcrumb & tab kategori
// ------------------------------------------------------------

export const KATALOG_V5_KATEGORI: {
  folder: string;
  name: string;
  count: number;
}[] = (() => {
  const acc = new Map<string, { name: string | null; count: number }>();
  for (const e of KATALOG_V5_INDEX) {
    const cur = acc.get(e.folder) ?? { name: e.kategori, count: 0 };
    cur.count += 1;
    if (!cur.name && e.kategori) cur.name = e.kategori;
    acc.set(e.folder, cur);
  }
  return [...acc.entries()]
    .map(([folder, v]) => ({
      folder,
      name: v.name ?? folder,
      count: v.count,
    }))
    .sort((a, b) => b.count - a.count);
})();

// ------------------------------------------------------------
// Related — 6 layanan: 3 se-kategori (folder sama, deterministik
// berurutan setelah slug aktif) + 3 lintas kategori (hash FNV-1a)
// ------------------------------------------------------------

function fnv1a32(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function relatedV5(
  slug: string,
  folder: string,
  n = 6,
): KatalogV5IndexEntry[] {
  const same = KATALOG_V5_INDEX.filter(
    (e) => e.folder === folder && e.slug !== slug,
  );
  const cross = KATALOG_V5_INDEX.filter((e) => e.folder !== folder);
  const i0 = fnv1a32(slug);
  const picks: KatalogV5IndexEntry[] = [];
  const perGroup = Math.ceil(n / 2);
  for (let i = 0; i < perGroup && i < same.length; i++) {
    picks.push(same[(i0 + i * 7) % same.length]);
  }
  for (let i = 0; picks.length < n && i < cross.length; i++) {
    const c = cross[(i0 + i * 13) % cross.length];
    if (!picks.includes(c)) picks.push(c);
  }
  return picks.slice(0, n);
}
