// ============================================================
// PUSATPERIZINAN.COM — BUILD PRERENDER LIMIT (CI guard)
// ============================================================
// `PP_PRERENDER_LIMIT=<N>` memotong daftar generateStaticParams
// tiap route besar menjadi N entri pertama untuk VERIFIKASI BUILD
// di lingkungan berdisk kecil (CI sandbox, runner gratisan).
//
// Kontrak:
//  - TIDAK di-set (default) → perilaku build PENUH, byte-identik
//    dengan sebelumnya (guard bisa dibilang no-op).
//  - Di-set → hanya jumlah path prerender yang dikurangi; semua
//    slug sisanya tetap hidup on-demand karena `dynamicParams = true`
//    di setiap route catch-all (ISR 300 s), URL/metadata/sitemap
//    tidak berubah. Dipakai ONLY untuk smoke build, bukan rilis.
// ============================================================

/**
 * Potong daftar static params bila PP_PRERENDER_LIMIT di-set.
 * @param paths Daftar static params apa pun bentuknya.
 */
export function applyPrerenderLimit<T>(paths: T[]): T[] {
  const raw = process.env.PP_PRERENDER_LIMIT;
  if (!raw) return paths;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) return paths;
  return paths.slice(0, n);
}
