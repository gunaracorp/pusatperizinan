// PUSATPERIZINAN.COM — [prebuild-clean] Guard kuota disk sebelum build (Task 70 → v2 Task 106).
// Insiden: build produksi mati "Unknown system error -122 (EDQUOT)" — dua kali
// beruntun (Task 105 saat salin standalone; retry Task 105+ di tengah prerender
// 5.289/7.053 dengan ENOENT mkdir + write -122). Akar masalah: KUOTA PER-AKUN
// hosting habis — df bisa melapor ribuan GB bebas, kuota akun tetap penuh.
// Script ini (dipanggil otomatis sebagai npm "prebuild"):
//   1. Menghapus .next lama SELURUHNYA + node_modules/.cache + cache npm global.
//   2. MELAPORKAN pemakan kuota terbesar: build lama panel hosting (folder
//      hbuilds di atas repo) — scan turunan "hbuilds" dari cwd, ukur tiap
//      child, tandai yang bukan build aktif sebagai kandidat penghapusan.
//      TIDAK menghapus otomatis (aman; lihat npm run clean:deep).
//   3. Melaporkan kuota akun bila `quota` tersedia + inode filesystem (df -i).
//   4. GAGAL CEPAT (exit 1) bila ruang bebas filesystem < 10 GB — sejak
//      v1.74.0 mode AUTO memangkas prerender ke ±3.200 halaman (peak ±7 GB),
//      jadi 10 GB bebas + kuota akun yang sehat sudah cukup.
//   5. Bisa dilewati dengan PP_SKIP_DISK_GUARD=1 (CI dengan disk besar berbeda).
// Idempoten dan aman dijalankan berulang.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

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

/** Cari ancestor bernama `name` mulai dari `from` ke atas (maks 6 tingkat). */
function findAncestor(from, name) {
  let cur = from;
  for (let i = 0; i < 6; i++) {
    const parent = path.dirname(cur);
    if (parent === cur) return null;
    if (path.basename(parent) === name) return parent;
    cur = parent;
  }
  return null;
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

// 2. Laporan disk (filesystem)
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

// 2b. PP-NAFAS-LEGA (v1.74.0 — anti-EDQUOT): laporan kuota akun BILA sistem
//     menyediakan CLI quota (CloudLinux/cPanel umumnya punya). Gagal → lewati
//     diam-diam; angka resmi tetap ada di panel hosting (Disk Usage / Inodes).
try {
  const user = execFileSync("id", ["-un"], { encoding: "utf8" }).trim();
  const out = execFileSync("quota", ["-s", "-u", user], { encoding: "utf8", timeout: 5000 }).trim();
  const lines = out.split("\n").filter((l) => l.includes("/") && !l.includes("Filesystem"));
  if (lines.length > 0) {
    console.log("[prebuild-clean] Kuota akun (quota -s):");
    for (const l of lines.slice(0, 3)) console.log(`[prebuild-clean]   ${l.trim()}`);
  }
} catch { /* quota CLI tidak tersedia — panel hosting tetap sumber kebenaran */ }

// 2c. PP-NAFAS-LEGA (v1.74.0): pemindai BUILD LAMA PANEL (pemakan kuota
//     terbesar). Layout panel: /home/<user>/domains/<domain>/hbuilds/<build>/…
//     Tiap build lama menyimpan clone repo + node_modules (±150.000 inode,
//     ±1-2 GB) + .next (±3-6 GB) — dua-tiga build lama saja bisa memakan
//     puluhan GB kuota akun. LAPOR SAJA di sini (aman); penghapusan via
//     File Manager, SSH rm -rf, atau `npm run clean:deep`.
try {
  const hb = findAncestor(root, "hbuilds");
  if (hb && path.basename(hb) === "hbuilds") {
    const children = readdirSync(hb, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => path.join(hb, d.name))
      .filter((p) => !(root + path.sep).startsWith(p + path.sep) && p !== root);
    let oldTotal = 0;
    const reported = [];
    for (const child of children) {
      const size = dirSize(child);
      if (size > 0) {
        oldTotal += size;
        reported.push(`      ${human(size).padStart(9)}  ${path.relative(hb, child)}`);
      }
    }
    if (oldTotal > 0) {
      console.log(`[prebuild-clean] BUILD LAMA PANEL terdeteksi di ${hb} (bukan build aktif ini):`);
      for (const r of reported) console.log(r);
      console.log(`[prebuild-clean]   Total ±${human(oldTotal)} — INI pemakan kuota terbesar.`);
      console.log("[prebuild-clean]   Hapus via File Manager/SSH (folder beranak-unik per build):");
      for (const child of children) console.log(`[prebuild-clean]     rm -rf "${child}"`);
      console.log("[prebuild-clean]   atau jalankan dari repo: npm run clean:deep");
    } else {
      console.log("[prebuild-clean] Tidak ada build lama panel di hbuilds — bagus.");
    }
  }
} catch { /* scan laporan-saja — kegagalannya tidak boleh menghentikan build */ }

// 2d. Inode filesystem (konteks; kuota inode akun ada di panel hosting)
try {
  const out = execFileSync("df", ["-i", "-P", root], { encoding: "utf8" }).trim().split("\n");
  const cols = out[out.length - 1].split(/\s+/);
  // df -P -i: cols[1]=total inode, cols[2]=terpakai, cols[5]=titik-kait
  console.log(`[prebuild-clean] Inode filesystem ${cols[5]}: ${cols[2]} terpakai dari ${cols[1]} (kuota inode akun lihat panel — build 7.053 halaman ≈ 300.000+ file)`);
} catch { /* df -i tidak tersedia — lewati */ }

// 3. Fail cepat bila ruang filesystem tidak cukup
if (process.env.PP_SKIP_DISK_GUARD !== "1" && Number.isFinite(free) && free < MIN_FREE_GB * 1024 ** 3) {
  console.error(`[prebuild-clean] GAGAL CEPAT: ruang bebas ${human(free)} < ${MIN_FREE_GB} GB.`);
  console.error("[prebuild-clean] Sejak v1.74.0 mode AUTO memangkas prerender ke ±3.200 halaman (peak ±7 GB). Pilihan:");
  console.error("[prebuild-clean]   a) Bersihkan kuota akun: npm run clean:deep + hapus build lama panel (lihat laporan BUILD LAMA di atas / docs/RECOVERY-EDQUOT.md)");
  console.error("[prebuild-clean]   b) Kuota masih sempit? Turunkan PP_AUTO_*_CAP atau set PP_PRERENDER_LIMIT di .env panel (mis. 1500) — sisa slug hidup on-demand ISR 300 s, URL & sitemap tak berubah");
  console.error("[prebuild-clean]   c) Atau minta penyedia hosting menaikkan kuota disk/inode akun");
  console.error("[prebuild-clean] Bila tetap ingin memaksa: PP_SKIP_DISK_GUARD=1 npm run build");
  process.exit(1);
}

console.log("[prebuild-clean] Bersih — siap build.");
