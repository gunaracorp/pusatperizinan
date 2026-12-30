// ============================================================
// PUSATPERIZINAN.COM — PERF-17: CSS INLINE PATCH (post-build)
// ============================================================
// Masalah yang dilunasi (warisan PERF-15/16):
//   • inlineCss:true  → CSS ter-inline di <head> (paint cepat) TAPI
//     string CSS (±192 KB) TERDUPLIKASI di payload RSC flight setiap
//     halaman — HTML membengkak (beranda 1,78 MB → melewati titik gagal
//     checker token-budget agentic 1,50 MB).
//   • inlineCss:false → flight bersih, TAPI CSS jadi <link> eksternal
//     render-blocking — PSI 22/12 terbukti menambah render delay LCP
//     (HTML besar di-host full-buffer, link CSS baru terlihat setelah
//     seluruh HTML selesai diunduh → chain latency 2.244 ms).
//
// Solusi PERF-17 "keduanya sekaligus":
//   1. next.config inlineCss:false → Next menghasilkan <link
//      rel="stylesheet"> eksternal DAN flight payload BEBAS CSS.
//   2. Script ini (dijalankan SETELAH next build, SEBELUM postbuild)
//      menambal SEMUA HTML prerendered (.next/server/app + salinan
//      .next/standalone): <link rel="stylesheet"> → <style> inline.
//      Hasil: paint tetap diblokir oleh CSS inline (LCP cepat, tidak
//      menunggu unduhan kedua), flight bebas CSS (HTML ramping),
//      checker agentic lolos, dan CSS eksternal tetap ada untuk
//      navigasi client (Next mengelola sendiri di rute non-prerender).
// ============================================================

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TREES = [path.join(ROOT, ".next/server/app"), path.join(ROOT, ".next/standalone/.next/server/app")];

const cssDir = path.join(ROOT, ".next/static/css");
if (!existsSync(cssDir)) {
  console.log("[perf17-css] Tidak ada .next/static/css — dilewati (inlineCss mungkin true).");
  process.exit(0);
}

const cssFiles = readdirSync(cssDir).filter((f) => f.endsWith(".css"));
if (cssFiles.length === 0) {
  console.log("[perf17-css] Tidak ada file CSS — dilewati.");
  process.exit(0);
}

/** Map href CSS → isi <style> lengkap. */
const cssMap = new Map();
for (const f of cssFiles) {
  const css = readFileSync(path.join(cssDir, f), "utf8");
  cssMap.set(`/_next/static/css/${f}`, `<style>${css}</style>`);
}
console.log(`[perf17-css] ${cssFiles.length} file CSS siap (${cssFiles.reduce((a, f) => a + statSync(path.join(cssDir, f)).size, 0) / 1024 | 0} KB raw)`);

let patched = 0;
let totalSaved = 0;

function walkHtml(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(p);
    else if (entry.name.endsWith(".html")) patchFile(p);
  }
}

function patchFile(file) {
  let html = readFileSync(file, "utf8");
  const before = html.length;
  let changed = false;
  for (const [href, styleTag] of cssMap) {
    // <link rel="preload" ... as="style"/> (bila ada) — dihapus.
    const preloadRe = new RegExp(`<link[^>]*rel="preload"[^>]*href="${href}"[^>]*/>`, "g");
    if (preloadRe.test(html)) {
      html = html.replace(preloadRe, "");
      changed = true;
    }
    // <link rel="stylesheet" ... href="..."/> → <style>…</style>
    const linkRe = new RegExp(`<link[^>]*rel="stylesheet"[^>]*href="${href}"[^>]*/>`, "g");
    if (linkRe.test(html)) {
      html = html.replace(linkRe, styleTag);
      changed = true;
    }
    // varian atribut terbalik (href sebelum rel)
    const linkRe2 = new RegExp(`<link[^>]*href="${href}"[^>]*rel="stylesheet"[^>]*/>`, "g");
    if (linkRe2.test(html)) {
      html = html.replace(linkRe2, styleTag);
      changed = true;
    }
  }
  if (changed) {
    writeFileSync(file, html);
    patched++;
    totalSaved += before - html.length;
  }
}

for (const tree of TREES) walkHtml(tree);
console.log(`[perf17-css] ${patched} HTML ditambal (perubahan gabungan ${(totalSaved / 1024).toFixed(1)} KB — link stylesheet diganti style inline).`);
