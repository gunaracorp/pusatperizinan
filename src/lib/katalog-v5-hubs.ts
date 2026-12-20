// ============================================================
// PUSATPERIZINAN.COM — KATALOG v5 HUBS & BROWSER DATA (Task 103)
// ============================================================
// Rilis v1.71.0 "Jelajah Layanan" — permintaan owner: "updates menu
// layanan harusnya kan kita bisa pilih dimana mencari layanan yang
// baru kamu buat itu, tolong syncronkan menu".
//
// File ini SATU SUMBER KEBENARAN untuk seluruh permukaan "menu layanan"
// atas katalog v5 (2.306 halaman, kode PP-XXXX):
//   · /layanan/katalog-pp            → indeks master (25 kategori + 39 lokasi)
//   · /layanan/kategori-pp/<folder>  → 25 hub kategori (statis, SEO)
//   · /layanan/lokasi/<slug>         → 38 provinsi + 1 nasional (statis, SEO)
//   · /layanan#katalog-pp            → browser interaktif (client, lazy)
//   · /api/katalog-v5                → data slim untuk browser client
//   · header mega-menu + footer      → tautan tersinkron
//   · sitemap seksi "layanan-v5-hubs"→ 66 URL baru
//
// ATURAN (lanjutan konvensi katalog-v5.ts):
//  - Semua angka (count/harga) DERIVED dari KATALOG_V5_INDEX saat
//    import — nol duplikasi data, nol drift; ubah index.json → semua
//    hub, menu, sitemap & browser ikut otomatis.
//  - Tanpa fs, tanpa side-effect: aman diimpor server & client.
// ============================================================

import { KATALOG_V5_INDEX, KATALOG_V5_KATEGORI, type KatalogV5IndexEntry } from "./katalog-v5";

// ------------------------------------------------------------
// Slug & konstanta dasar
// ------------------------------------------------------------

/**
 * Slug Indonesia — algoritma identik dengan `slugify` lib/catalog
 * (lowercase → spasi jadi "- Buah" → buang non [a-z0-9-]). Nama provinsi
 * v5 ASCII murni sehingga hasil selalu cocok dgn PROVINCE_GEO (lib/geo)
 * dan chip wilayah /layanan.
 */
export function v5Slug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

/** Slug halaman lokasi: provinsi → slug nama; null (nasional) → "nasional". */
export function v5LokasiSlug(provinsi: string | null): string {
  return provinsi ? v5Slug(provinsi) : "nasional";
}

/** Total halaman katalog v5 (2.306). */
export const V5_TOTAL = KATALOG_V5_INDEX.length;

/** Jumlah halaman ber-prefiks wilayah (provinsi tercantum). */
export const V5_NASIONAL_COUNT = KATALOG_V5_INDEX.filter(
  (e) => e.provinsi === null,
).length;

/** Rentang harga jasa (tanpa biaya resmi pemerintah) utk copy hub. */
export const V5_PRICE_MIN = Math.min(...KATALOG_V5_INDEX.map((e) => e.price));
export const V5_PRICE_MAX = Math.max(...KATALOG_V5_INDEX.map((e) => e.price));

// ------------------------------------------------------------
// Hub KATEGORI — 26 folder (turunan KATALOG_V5_KATEGORI, urut jumlah)
// ------------------------------------------------------------

export interface V5KategoriHub {
  /** Kunci folder (juga path param): mis. "badan-usaha-pendirian". */
  folder: string;
  /** Nama kategori resmi dari data: mis. "Badan Usaha & Pendirian". */
  name: string;
  count: number;
  /** href halaman hub kategori. */
  href: string;
}

export const V5_KATEGORI_HUBS: V5KategoriHub[] = KATALOG_V5_KATEGORI.map(
  (k) => ({
    folder: k.folder,
    name: k.name,
    count: k.count,
    href: `/layanan/kategori-pp/${k.folder}`,
  }),
);

const KATEGORI_BY_FOLDER: Map<string, V5KategoriHub> = new Map(
  V5_KATEGORI_HUBS.map((k) => [k.folder, k]),
);

/** Validasi param route [folder] + ambil meta (null → notFound). */
export function v5KategoriHub(folder: string): V5KategoriHub | null {
  return KATEGORI_BY_FOLDER.get(folder) ?? null;
}

/** Semua item satu kategori (urut indeks sumber — stabil & deterministik). */
export function v5ItemsForKategori(folder: string): KatalogV5IndexEntry[] {
  return KATALOG_V5_INDEX.filter((e) => e.folder === folder);
}

// ------------------------------------------------------------
// Hub LOKASI — 39 (Nasional pertama, lalu 38 provinsi alfabetis)
// ------------------------------------------------------------

export interface V5LokasiHub {
  /** Nama provinsi persis seperti di index (utk filter client); null = nasional. */
  provinsi: string | null;
  /** Label tampil: "Nasional (Se-Indonesia)" utk null, else nama provinsi. */
  name: string;
  /** Slug halaman: v5LokasiSlug(provinsi). */
  slug: string;
  count: number;
  href: string;
}

export const V5_LOKASI_HUBS: V5LokasiHub[] = (() => {
  const acc = new Map<string | null, number>();
  for (const e of KATALOG_V5_INDEX) {
    acc.set(e.provinsi, (acc.get(e.provinsi) ?? 0) + 1);
  }
  const list: V5LokasiHub[] = [...acc.entries()].map(([provinsi, count]) => ({
    provinsi,
    name: provinsi ?? "Nasional (Se-Indonesia)",
    slug: v5LokasiSlug(provinsi),
    count,
    href: `/layanan/lokasi/${v5LokasiSlug(provinsi)}`,
  }));
  // Nasional selalu baris pertama; provinsi alfabetis Indonesia (stabil).
  return list.sort((a, b) => {
    if (a.provinsi === null) return -1;
    if (b.provinsi === null) return 1;
    return a.name.localeCompare(b.name, "id");
  });
})();

const LOKASI_BY_SLUG: Map<string, V5LokasiHub> = new Map(
  V5_LOKASI_HUBS.map((l) => [l.slug, l]),
);

/** Validasi param route [provinsi] + ambil meta (null → notFound). */
export function v5LokasiHub(slug: string): V5LokasiHub | null {
  return LOKASI_BY_SLUG.get(slug) ?? null;
}

/** Semua item satu lokasi (nasional = provinsi null). */
export function v5ItemsForLokasi(provinsi: string | null): KatalogV5IndexEntry[] {
  return KATALOG_V5_INDEX.filter((e) => e.provinsi === provinsi);
}

// ------------------------------------------------------------
// Item unggulan awal (props default browser sebelum data slim termuat)
// ------------------------------------------------------------

/**
 * Kurasi deterministik "paling dicari": 24 layanan NASIONAL dipilih
 * berurutan lewat keyword populer (NIB, PT, CV, Merek, Halal, SPT, NPWP,
 * PIRT, BPOM, OSS, KBLI, dsb.), sisanya diisi dari urutan indeks.
 * Deterministik → aman untuk props RSC (nol hydration mismatch).
 */
const PICK_KEYWORDS = [
  "NIB",
  "Perseroan Perorangan",
  "Pendirian PT",
  "Pendirian CV",
  "Merek",
  "Halal",
  "SPT",
  "NPWP",
  "PIRT",
  "BPOM",
  "OSS",
  "KBLI",
  "Sertifikat Standar",
  "Virtual Office",
  "PBG",
  "SLF",
  "Izin Usaha",
] as const;

export const V5_INITIAL_PICKS: KatalogV5IndexEntry[] = (() => {
  const nasional = KATALOG_V5_INDEX.filter((e) => e.provinsi === null);
  const picks: KatalogV5IndexEntry[] = [];
  for (const kw of PICK_KEYWORDS) {
    for (const e of nasional) {
      if (picks.length >= 24) break;
      if (e.name.includes(kw) && !picks.includes(e)) picks.push(e);
    }
    if (picks.length >= 24) break;
  }
  for (const e of nasional) {
    if (picks.length >= 24) break;
    if (!picks.includes(e)) picks.push(e);
  }
  return picks;
})();

// ------------------------------------------------------------
// Mapper slim — satu bentuk utk props RSC & endpoint /api/katalog-v5
// ------------------------------------------------------------

/** Bentuk slim per item: kunci pendek → JSON ringan (±400 KB raw, gzip ±90 KB). */
export interface V5SlimItem {
  /** slug halaman (/layanan/<s>). */
  s: string;
  /** nama layanan resmi. */
  n: string;
  /** folder kategori. */
  c: string;
  /** provinsi (null = nasional). */
  p: string | null;
  /** harga jasa (IDR). */
  h: number;
  /** kode item (PP-XXXX…) atau null. */
  k: string | null;
}

export function v5ToSlim(e: KatalogV5IndexEntry): V5SlimItem {
  return { s: e.slug, n: e.name, c: e.folder, p: e.provinsi, h: e.price, k: e.kode };
}

/** Seluruh index dalam bentuk slim (dipakai endpoint statis API). */
export function v5AllSlim(): V5SlimItem[] {
  return KATALOG_V5_INDEX.map(v5ToSlim);
}
