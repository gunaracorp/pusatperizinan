// ============================================================
// PUSATPERIZINAN.COM — BUILD PRERENDER LIMIT + AUTO CAP (CI guard)
// ============================================================
// Tiga lapis kontrol jumlah path yang DIPRERENDER saat build:
//
// 1) PP_PRERENDER_LIMIT=<N> (legacy, lapis terakhir)
//    Memotong daftar generateStaticParams tiap route besar menjadi
//    N entri pertama untuk VERIFIKASI BUILD di lingkungan berdisk
//    kecil (CI sandbox, runner gratisan, smoke build).
//
// 2) PP_FULL_PRERENDER=1 (opt-out AUTO)
//    Mematikan AUTO cap → prerender PENUH byte-identik kontrak lama.
//    Dipakai di mesin lokal/VPS dengan disk lega.
//
// 3) AUTO CAP (default v1.74.0 — anti-EDQUOT "Nafas Lega")
//    Insiden Task 105 + retry panel (build mati di 5.289/7.053,
//    errno -122/EDQUOT) membuktikan prerender PENUH 7.053 halaman
//    (±23 GB peak, tiap halaman v5 ≈ HTML 678 KB + rsc 153 KB +
//    segments 667 KB ×2 salinan standalone) TIDAK MUAT di kuota
//    per-akun hosting. Default build kini memangkas dataset BESAR
//    per kelas dengan cap aman; halaman di luar cap TETAP HIDUP
//    on-demand dengan ISR 300 s (kontrak Task 77 — `dynamicParams
//    = true` di setiap route catch-all), URL/metadata/sitemap tak
//    berubah, permintaan pertama tetap membalas HTML penuh.
//
//    Hasil terukur: ±3.200 halaman diprerender (peak ±6-7 GB) vs
//    7.053 (±23 GB) — kuota panel lega ±16 GB per build.
//
//    Matikan dengan PP_AUTO_PRERENDER=0 atau naikkan per kelas:
//    PP_AUTO_V2_CAP / PP_AUTO_V3_CAP / PP_AUTO_V5_CAP /
//    PP_AUTO_KBLI_CAP (angka halaman).
// ============================================================

/** Cap default AUTO per kelas dataset besar (anti-EDQUOT v1.74.0). */
const AUTO_DEFAULTS = {
  "katalog-v2": 150, // dari 500 Katalog Premium PP-XXX
  "katalog-v3": 150, // dari 500 Katalog Pro PP3-XXX
  "katalog-v5": 300, // dari 2.306 layanan Excel PP-XXXX
  kbli: 450, // dari 1.580 kode KBLI (halaman matriks inti SEO)
} as const;

export type AutoCapKind = keyof typeof AUTO_DEFAULTS;

function autoDisabled(): boolean {
  return (
    process.env.PP_FULL_PRERENDER === "1" ||
    process.env.PP_AUTO_PRERENDER === "0"
  );
}

/**
 * Cap AUTO untuk satu kelas dataset, atau null bila AUTO mati
 * (PP_FULL_PRERENDER=1 / PP_AUTO_PRERENDER=0).
 */
export function autoCap(kind: AutoCapKind): number | null {
  if (autoDisabled()) return null;
  // "katalog-v2" → PP_AUTO_V2_CAP … "kbli" → PP_AUTO_KBLI_CAP
  const raw = process.env[`PP_AUTO_${kind.replace("katalog-", "").toUpperCase()}_CAP`];
  const n = Number(raw);
  if (raw !== undefined && Number.isInteger(n) && n > 0) return n;
  return AUTO_DEFAULTS[kind];
}

/**
 * Potong daftar static params sesuai cap AUTO per kelas.
 * Log singkat dicetak sekali per pemanggilan agar laporan build
 * menunjukkan berapa yang dibakar vs diserahkan ke ISR on-demand.
 * @param paths Daftar slug (string) apa pun bentuknya.
 */
export function autoSlice<T>(paths: T[], kind: AutoCapKind): T[] {
  const cap = autoCap(kind);
  if (cap === null || paths.length <= cap) return paths;
  console.log(
    `[build-limits] AUTO cap ${kind}: ${cap}/${paths.length} diprerender — sisanya on-demand ISR 300 s (PP_FULL_PRERENDER=1 untuk prerender penuh)`,
  );
  return paths.slice(0, cap);
}

/**
 * Potong daftar static params bila PP_PRERENDER_LIMIT di-set
 * (legacy CI guard — berlaku DI ATAS hasil AUTO).
 * @param paths Daftar static params apa pun bentuknya.
 */
export function applyPrerenderLimit<T>(paths: T[]): T[] {
  const raw = process.env.PP_PRERENDER_LIMIT;
  if (!raw) return paths;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return paths;
  return paths.slice(0, n);
}
