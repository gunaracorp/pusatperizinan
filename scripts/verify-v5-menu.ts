// ============================================================
// QA — Verifikasi menu layanan & hub katalog v5 (Task 103, v1.71.0)
// Jalankan: npx tsx scripts/verify-v5-menu.ts
// ------------------------------------------------------------
// Menjaga janji rilis "Jelajah Layanan": menu layanan HARUS mampu
// menemukan seluruh 2.306 halaman baru (PP-XXXX) lewat pilihan
// kategori & provinsi — di header, /layanan, /layanan/katalog-pp,
// 26 hub kategori, 39 hub lokasi, /api/katalog-v5 & sitemap.
// ============================================================

import { KATALOG_V5_INDEX } from "../src/lib/katalog-v5";
import {
  V5_INITIAL_PICKS,
  V5_KATEGORI_HUBS,
  V5_LOKASI_HUBS,
  V5_NASIONAL_COUNT,
  V5_PRICE_MIN,
  V5_PRICE_MAX,
  V5_TOTAL,
  v5AllSlim,
  v5ItemsForKategori,
  v5ItemsForLokasi,
  v5KategoriHub,
  v5LokasiHub,
  v5LokasiSlug,
} from "../src/lib/katalog-v5-hubs";
import { PROVINCE_GEO } from "../src/lib/geo";

let errors = 0;
const fail = (msg: string) => {
  errors++;
  console.error("  ✗ " + msg);
};
const ok = (msg: string) => console.log("  ✓ " + msg);
const assert = (cond: boolean, msg: string) => {
  if (cond) ok(msg);
  else fail(msg);
};

// ------------------------------------------------------------
// 1. Total & partisi
// ------------------------------------------------------------
console.log(`TOTAL katalog v5: ${V5_TOTAL.toLocaleString("id-ID")} · nasional: ${V5_NASIONAL_COUNT}`);
assert(KATALOG_V5_INDEX.length === V5_TOTAL, "V5_TOTAL === panjang index");
assert(V5_NASIONAL_COUNT > 0, `Layanan nasional ada (${V5_NASIONAL_COUNT})`);
assert(
  Number.isFinite(V5_PRICE_MIN) && Number.isFinite(V5_PRICE_MAX) && V5_PRICE_MIN > 0,
  `Harga katalog wajar (min ${V5_PRICE_MIN.toLocaleString("id-ID")} — maks ${V5_PRICE_MAX.toLocaleString("id-ID")})`,
);

// ------------------------------------------------------------
// 2. Hub kategori (26) — partisi sempurna atas index
// ------------------------------------------------------------
console.log(`\nHUB KATEGORI: ${V5_KATEGORI_HUBS.length}`);
const folderDiIndex = new Set(KATALOG_V5_INDEX.map((e) => e.folder));
assert(V5_KATEGORI_HUBS.length === folderDiIndex.size, `Jumlah hub kategori (${V5_KATEGORI_HUBS.length}) === folder unik di index (${folderDiIndex.size})`);
const katCountSum = V5_KATEGORI_HUBS.reduce((s, k) => s + k.count, 0);
assert(katCountSum === V5_TOTAL, `Sum count kategori (${katCountSum}) === ${V5_TOTAL} — partisi lengkap, nol item bocor`);
for (const k of V5_KATEGORI_HUBS) {
  assert(k.folder.length > 0 && k.name.length > 0, `Kategori "${k.folder}" punya folder & name`);
  assert(k.href === `/layanan/kategori-pp/${k.folder}`, `Kategori "${k.folder}" href benar`);
  assert(v5KategoriHub(k.folder)?.folder === k.folder, `v5KategoriHub("${k.folder}") resolve`);
  assert(v5ItemsForKategori(k.folder).length === k.count, `Item ${k.folder} = ${k.count} (cocok filter)`);
  assert(k.count > 0, `Kategori "${k.folder}" tidak kosong`);
}

// ------------------------------------------------------------
// 3. Hub lokasi (39: 38 provinsi + nasional) — partisi sempurna
// ------------------------------------------------------------
console.log(`\nHUB LOKASI: ${V5_LOKASI_HUBS.length} (38 provinsi + nasional)`);
const provDiIndex = new Set(KATALOG_V5_INDEX.map((e) => e.provinsi));
assert(V5_LOKASI_HUBS.length === provDiIndex.size, `Jumlah hub lokasi (${V5_LOKASI_HUBS.length}) === provinsi unik + nasional di index (${provDiIndex.size})`);
const lokCountSum = V5_LOKASI_HUBS.reduce((s, l) => s + l.count, 0);
assert(lokCountSum === V5_TOTAL, `Sum count lokasi (${lokCountSum}) === ${V5_TOTAL}`);
assert(V5_LOKASI_HUBS[0].provinsi === null, "Hub pertama = Nasional");
const lokSlugs = V5_LOKASI_HUBS.map((l) => l.slug);
assert(new Set(lokSlugs).size === lokSlugs.length, "Slug lokasi unik");
for (const l of V5_LOKASI_HUBS) {
  const expectedSlug = v5LokasiSlug(l.provinsi);
  assert(l.slug === expectedSlug, `Slug lokasi "${l.name}" konsisten (v5LokasiSlug)`);
  assert(l.href === `/layanan/lokasi/${l.slug}`, `Lokasi "${l.name}" href benar`);
  assert(v5LokasiHub(l.slug)?.slug === l.slug, `v5LokasiHub("${l.slug}") resolve`);
  assert(v5ItemsForLokasi(l.provinsi).length === l.count, `Item lokasi ${l.slug} = ${l.count}`);
  // Geo schema: setiap provinsi non-nasional punya entri PROVINCE_GEO (ISO + koordinat)
  if (l.provinsi !== null) {
    const g = PROVINCE_GEO[l.slug];
    assert(!!g && typeof g.lat === "number" && typeof g.lng === "number", `PROVINCE_GEO["${l.slug}"] ada (Service JSON-LD areaServed)`);
  }
}

// ------------------------------------------------------------
// 4. Item unggulan (props awal browser) — deterministik & valid
// ------------------------------------------------------------
console.log(`\nITEM UNGGULAN: ${V5_INITIAL_PICKS.length}`);
assert(V5_INITIAL_PICKS.length === 24, "24 item unggulan");
const pickSlugs = V5_INITIAL_PICKS.map((p) => p.slug);
assert(new Set(pickSlugs).size === pickSlugs.length, "Slug unggulan unik");
assert(V5_INITIAL_PICKS.every((p) => KATALOG_V5_INDEX.some((e) => e.slug === p.slug)), "Semua unggulan ada di index");
assert(V5_INITIAL_PICKS.every((p) => p.provinsi === null), "Semua unggulan nasional (tanpa batas provinsi)");

// ------------------------------------------------------------
// 5. Data slim /api/katalog-v5 — bentuk & ukuran
// ------------------------------------------------------------
console.log("\nDATA SLIM /api/katalog-v5:");
const slim = v5AllSlim();
assert(slim.length === V5_TOTAL, "Slim mencakup seluruh index");
assert(slim.every((i) => typeof i.s === "string" && i.s.length > 0), "Field s (slug) valid semua");
assert(slim.every((i) => typeof i.n === "string" && i.n.length > 0), "Field n (nama) valid semua");
assert(slim.every((i) => folderDiIndex.has(i.c)), "Field c (folder) valid semua");
assert(slim.every((i) => i.p === null || typeof i.p === "string"), "Field p (provinsi) valid semua");
assert(slim.every((i) => Number.isFinite(i.h) && i.h > 0), "Field h (harga) valid semua");
const slimRaw = JSON.stringify(slim);
assert(slimRaw.length < 600_000, `Ukuran slim wajar (${Math.round(slimRaw.length / 1024)} KB raw — lazy fetch, bukan muatan awal)`);

// Simulasi filter client (kode identik dgn KatalogV5Browser):
const katTest = V5_KATEGORI_HUBS[0];
const slimKat = slim.filter((i) => i.c === katTest.folder);
assert(slimKat.length === katTest.count, `Filter slim kategori "${katTest.folder}" = ${katTest.count}`);
const lokTest = V5_LOKASI_HUBS.find((l) => l.provinsi !== null)!;
const slimLok = slim.filter((i) => i.p === lokTest.provinsi);
assert(slimLok.length === lokTest.count, `Filter slim lokasi "${lokTest.provinsi}" = ${lokTest.count}`);
const slimNas = slim.filter((i) => i.p === null);
assert(slimNas.length === V5_NASIONAL_COUNT, `Filter slim nasional = ${V5_NASIONAL_COUNT}`);

// ------------------------------------------------------------
// 6. Anti-tabrakan route: slug v5 rata (tanpa "/") — hub aman
// ------------------------------------------------------------
assert(KATALOG_V5_INDEX.every((e) => !e.slug.includes("/")), "Slug v5 rata tanpa slash — tidak menabrak /layanan/kategori-pp/* & /layanan/lokasi/*");
assert(!v5LokasiHub("katalog-pp") && !v5KategoriHub("katalog-pp"), "Path /layanan/katalog-pp tidak tertelan resolver hub");

console.log("\n==============================");
console.log(
  errors === 0
    ? `PASS — menu layanan tersinkron penuh: ${V5_KATEGORI_HUBS.length} kategori + ${V5_LOKASI_HUBS.length} lokasi + 1 indeks master menjangkau ${V5_TOTAL.toLocaleString("id-ID")} layanan (partisi 100%, nol bocor)`
    : `FAIL — ${errors} error`
);
process.exit(errors === 0 ? 0 : 1);
