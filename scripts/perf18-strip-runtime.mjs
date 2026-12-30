#!/usr/bin/env node
// ============================================================
// PERF-18 (v1.85.0) — STRIP RUNTIME: beranda jadi HTML 100% statis
// ============================================================
// Beranda kini ZERO-JS (tidak ada satu pun "use client"). Next tetap
// menyuntikkan bootstrap app-router + payload flight (±418 KB / 28
// script) untuk hidrasi yang tidak pernah dibutuhkan — memakan
// jaringan & main-thread di jendela TBT/FCP/LCP/SI.
//
// Script ini membuang dari HTML prerender beranda:
//   1. <script src="/_next/...">  (bootstrap, framework, runtime)
//   2. <script>self.__next_f…</script>  (payload flight RSC)
//   3. <link rel="preload|prefetch" as="script" href="/_next/...">
// Font preload & CSS inline dibiarkan (dibutuhkan render).
// Hasil: dokumen murni statis — MPA sejati, TBT 0, tanpa hidrasi.
//
// HANYA file yang di-strip terdaftar di ZERO_JS_PAGES (beranda).
// Halaman lain tetap normal (mereka memakai React di (site)).
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TARGETS = [
  // (source) HTML prerender beranda
  path.join(ROOT, ".next/server/app/index.html"),
  // (standalone) yang disajikan server produksi
  path.join(ROOT, ".next/standalone/.next/server/app/index.html"),
];

const ZERO_JS_PAGES = new Set(["index.html"]);
let stripped = 0;

for (const file of TARGETS) {
  if (!existsSync(file)) continue;
  const base = path.basename(file);
  if (!ZERO_JS_PAGES.has(base)) continue;

  let html = readFileSync(file, "utf-8");
  const before = html.length;

  // 1. script eksternal _next (async/defer/module)
  html = html.replace(/<script\s+(?:[^>]*\s)?src="\/_next\/[^"]*"[^>]*>\s*<\/script>\s*/g, "");
  // 2. flight payload inline
  html = html.replace(/<script>[^<]*self\.__next_f[^<]*<\/script>\s*/g, "");
  // 3. preload/prefetch/preflight script _next
  html = html.replace(
    /<link\s+(?:[^>]*\s)?(?:rel="(preload|prefetch|modulepreload)"[^>]*href="\/_next\/[^"]*"|href="\/_next\/[^"]*"[^>]*rel="(preload|prefetch|modulepreload)")[^>]*>\s*/g,
    ""
  );

  const after = html.length;
  writeFileSync(file, html);
  stripped++;
  console.log(
    `[perf18-strip] ${path.relative(ROOT, file)}: ${before.toLocaleString()} → ${after.toLocaleString()} byte (-${(before - after).toLocaleString()}, -${Math.round(((before - after) / before) * 100)}%)`
  );
}

if (stripped === 0) {
  console.warn("[perf18-strip] tidak ada file diproses (index.html prerender tidak ditemukan?)");
} else {
  console.log(`[perf18-strip] ${stripped} file → beranda 100% statis (zero-JS).`);
}
