// PUSATPERIZINAN.COM — [prebuild-clean] Guard kuota disk sebelum build (Task 70).
// Insiden: build produksi mati "Unknown system error -122 (EDQUOT)" saat Next.js
// menyalin traced files ke .next/standalone — kuota disk akun hosting habis,
// sebagian besar dimakan artefak build basi (.next lama + cache webpack).
// Script ini (dipanggil otomatis sebagai npm "prebuild"):
//   1. Menghapus .next lama SELURUHNYA (cache webpack, standalone basi, server chunks).
//   2. Melaporkan ruang disk bebas & folder terbesar supaya penyebab terlihat.
//   3. GAGAL CEPAT (exit 1) bila ruang bebas < 10 GB dengan pesan perbaikan yang
//      jelas — build 13.7k halaman butuh ±29 GB; lebih baik mati 1 detik dengan
//      instruksi daripada 30 menit lalu EDQUOT.
//   4. Bisa dilewati dengan PP_SKIP_DISK_GUARD=1 (untuk CI dengan disk besar berbeda).
// Idempoten dan aman dijalankan berulang.
import { existsSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";

const root = process.cwd();
const NEXT_DIR = ".next";
const MIN_FREE_GB = 10;

function human(bytes) {
  const units = ["B", "KB", "MB", "GB", "TB"];
  let v = bytes, u = 0;
  while (v >= 1024 && u < units.length - 1) { v /= 1024; u++; }
  return `${v.toFixed(1)} ${units[u]}`;
}

function dirSize(p) {
  let total = 0;
  try {
    for (const entry of execFileSync("du", ["-sb", p], { encoding: "utf8" }).split("\n")) {
      const m = entry.match(/^(\d+)\t/);
      if (m) total += Number(m[1]);
    }
  } catch { /* du tidak tersedia — abaikan */ }
  return total;
}

function freeBytes(p) {
  try {
    const out = execFileSync("df", ["-B1", "-P", p], { encoding: "utf8" }).trim().split("\n");
    const cols = out[out.length - 1].split(/\s+/);
    return Number(cols[3]); // kolom "available"
  } catch { return NaN; }
}

// 1. Hapus artefak build basi
if (existsSync(NEXT_DIR)) {
  const before = dirSize(NEXT_DIR);
  rmSync(NEXT_DIR, { recursive: true, force: true, maxRetries: 3 });
  console.log(`[prebuild-clean] .next lama dihapus — kuota bebas ${human(before)}`);
} else {
  console.log("[prebuild-clean] .next tidak ada (build pertama) — lanjut");
}
// node_modules/.cache kadang tertinggal dari tooling lain; kecil tapi ikut bersihkan
const nmCache = "node_modules/.cache";
if (existsSync(nmCache)) {
  rmSync(nmCache, { recursive: true, force: true, maxRetries: 3 });
  console.log("[prebuild-clean] node_modules/.cache dihapus");
}

// 1b. PP-BUILD-LEAN (v1.73.0 — anti-EDQUOT): cache npm global (~/.npm) ikut
//     kuota akun hosting dan DIJAMIN terisi besar pada panel build karena
//     npm install selalu berjalan tepat sebelum `npm run build` (terukur
//     ±436 MB per install di lingkungan sandbox). Cache aman dihapus —
//     dibuat ulang otomatis pada install berikutnya.
try {
  execFileSync("npm", ["cache", "clean", "--force"], { stdio: "ignore" });
  console.log("[prebuild-clean] cache npm global (~/.npm) dibersihkan — dibuat ulang otomatis saat install berikutnya");
} catch {
  console.log("[prebuild-clean] npm cache clean dilewati (npm tidak tersedia)");
}

// 2. Laporan disk
const free = freeBytes(root);
if (Number.isFinite(free)) {
  console.log(`[prebuild-clean] Ruang bebas di ${root}: ${human(free)}`);
  // PP-BUILD-LEAN (v1.73.0): angka df TIDAK memperhitungkan kuota per-akun —
  // insiden Task 105 membuktikan build bisa mati EDQUOT (errno -122) walau
  // df melaporkan ribuan GB bebas, karena kuota akun hosting (block/inode)
  // habis duluan sebelum free space. Angka df hanya batas bawah optimis.
  console.log("[prebuild-clean] Catatan: angka di atas adalah ruang FILESYSTEM, bukan kuota akun — EDQUOT bisa terjadi walau df tampak lega.");
} else {
  console.log("[prebuild-clean] df tidak tersedia — lewati pemeriksaan ruang");
}

// 3. Fail cepat bila ruang tidak cukup
if (process.env.PP_SKIP_DISK_GUARD !== "1" && Number.isFinite(free) && free < MIN_FREE_GB * 1024 ** 3) {
  console.error(`[prebuild-clean] GAGAL CEPAT: ruang bebas ${human(free)} < ${MIN_FREE_GB} GB.`);
  console.error("[prebuild-clean] Build rilis penuh ±7.053 halaman butuh ±23 GB (post PP-BUILD-LEAN; sebelumnya ±27 GB). Pilihan:");
  console.error("[prebuild-clean]   a) Bersihkan kuota akun: npm run clean:deep, hapus backup/log/file lapor-saja lewat File Manager");
  console.error("[prebuild-clean]   b) Kuota masih sempit? Set PP_PRERENDER_LIMIT di .env panel (mis. 1500) — sisa slug hidup on-demand ISR 300 s, URL & sitemap tak berubah → peak turun ke ±6-8 GB");
  console.error("[prebuild-clean]   c) Atau minta penyedia hosting menaikkan kuota disk/inode akun");
  console.error("[prebuild-clean] Bila tetap ingin memaksa: PP_SKIP_DISK_GUARD=1 npm run build");
  process.exit(1);
}

console.log("[prebuild-clean] Bersih — siap build.");
