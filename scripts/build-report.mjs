// ============================================================
// PUSATPERIZINAN.COM — Build Report (Task 77, v1.46.0 — P0 baseline)
// ------------------------------------------------------------
// P0 rencana optimasi arsitektur: semua keputusan berbasis angka.
// Script ini dibaca otomatis pasca `next build` (npm run build) dan
// menulis .next/build-report.json berisi:
//   · total halaman diprerender (jumlah entri prerender-manifest)
//   · distribusi per segmen rute pertama (mana yang paling berat)
//   · ukuran .next dan .next/cache (KB/MB)
// Bandingkan antar build untuk memverifikasi efek selective
// prerender P2 (target: dari ±13.700 halaman turun ke ±4.000).
// ============================================================
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const NEXT = path.join(ROOT, ".next");
const MANIFEST = path.join(NEXT, "prerender-manifest.json");

function dirSize(p) {
  let total = 0;
  const walk = (dir) => {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      try {
        if (e.isDirectory()) walk(full);
        else total += statSync(full).size;
      } catch {
        /* file hilang saat berjalan — abaikan */
      }
    }
  };
  if (existsSync(p)) walk(p);
  return total;
}

function human(bytes) {
  const units = ["B", "KB", "MB", "GB"];
  let v = bytes, u = 0;
  while (v >= 1024 && u < units.length - 1) { v /= 1024; u++; }
  return `${v.toFixed(1)} ${units[u]}`;
}

if (!existsSync(MANIFEST)) {
  console.log("[build-report] prerender-manifest.json tidak ditemukan — laporan dilewati");
  process.exit(0);
}

let manifest;
try {
  manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
} catch (e) {
  console.log(`[build-report] manifest tidak terbaca: ${e.message}`);
  process.exit(0);
}

const routes = Object.keys(manifest.routes ?? {});
const perTop = {};
for (const r of routes) {
  const seg = r === "/" ? "/" : `/${r.replace(/^\//, "").split("/")[0]}`;
  perTop[seg] = (perTop[seg] ?? 0) + 1;
}
const top10 = Object.entries(perTop).sort((a, b) => b[1] - a[1]).slice(0, 10);

const nextSize = dirSize(NEXT);
const cacheSize = dirSize(path.join(NEXT, "cache"));

const report = {
  generatedAt: new Date().toISOString(),
  prerenderedTotal: routes.length,
  prerenderedPerTopSegment: Object.fromEntries(top10),
  nextSizeBytes: nextSize,
  nextSizeHuman: human(nextSize),
  cacheSizeBytes: cacheSize,
  cacheSizeHuman: human(cacheSize),
};

writeFileSync(path.join(NEXT, "build-report.json"), JSON.stringify(report, null, 2));
console.log("[build-report] =============== BASELINE BUILD ===============");
console.log(`[build-report] Halaman diprerender : ${report.prerenderedTotal}`);
for (const [seg, n] of top10) console.log(`[build-report]   ${seg.padEnd(22)} ${n}`);
console.log(`[build-report] Ukuran .next        : ${report.nextSizeHuman} (cache ${report.cacheSizeHuman})`);
console.log("[build-report] Rincian: .next/build-report.json");
