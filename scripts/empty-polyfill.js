// PERF-17 (v1.84.0) — polyfill-module Next.js DI-STUB.
// Isi asli: polyfill Array.prototype.at/flat/flatMap, Object.fromEntries,
// Object.hasOwn, String.trimStart/trimEnd — SEMUA sudah didukung native
// oleh target browserslist modern di package.json (chrome/edge/firefox >= 90,
// safari/ios >= 14, android >= 90). Chunk polyfills ±38.7 KB gzip tidak
// lagi dibutuhkan → dihapus dari jalur kritis (audit PSI "Legacy JavaScript").
// Bila suatu saat target browser diturunkan, hapus penggantian ini di
// next.config.ts (NormalModuleReplacementPlugin polyfill-module).
