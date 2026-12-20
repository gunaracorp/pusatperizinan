# 🩺 RECOVERY-EDQUOT — Panduan Pemulihan Kuota Disk Akun Hosting

> Task 106 · v1.74.0 "Nafas Lega" · Terakhir diperbarui: 2026-12-20 (WIB)
> Untuk siapa: owner pusatperizinan.com saat build panel gagal `Unknown system error -122`,
> `EDQUOT`, `ENOENT mkdir`, atau `UNKNOWN: unknown error, write` (errno -122).

---

## 1. Ini kenapa ya? (diagnosis resmi)

**Bukan bug kode.** Build gagal karena **kuota disk per-akun hosting habis**
(EDQUOT = *disk quota exceeded*, errno -122). Dua bukti dari log panel:

| Bukti | Arti |
|---|---|
| `prebuild-clean` melapor **7,8 TB bebas** tapi build tetap mati | Angka `df` = ruang **filesystem**, bukan kuota **akun**. Kuota akun bisa penuh walau disk server lega. |
| Build #1 mati saat **salin `.next/server` → `.next/standalone`**; retry mati **di tengah prerender halaman 5.289/7.053** (`ENOENT mkdir` + `write errno -122`) | Prerender penuh 7.053 halaman butuh **±23 GB peak** (tiap halaman v5 ≈ HTML 678 KB + rsc 153 KB + segments 667 KB, lalu **diduplikasi** ke standalone). Kuota akun tidak cukup menampung puncaknya. |

Pemakan kuota akun terbesar (urut dugaan):

1. **Build lama panel** di `hbuilds/` — tiap deploy menyimpan clone repo +
   `node_modules` (±150.000 file/inode) + `.next` (±3-6 GB). Dua-tiga build lama
   = puluhan GB.
2. Cache npm global `~/.npm` (±436 MB per install — sejak v1.73.0 dibersihkan
   otomatis di prebuild).
3. Log/error_log, cache tooling (`~/.cache`), file upload tersisa.
4. Artefak `.next` aplikasi berjalan (wajar — ini situsnya).

## 2. Yang sudah diperbaiki dari sisi kode (v1.74.0, otomatis)

- **AUTO CAP prerender (default)**: build panel kini memangkas dataset besar —
  V2 150/500 · V3 150/500 · V5 300/2.306 · KBLI 450/1.580; core (156) + hub
  (559) + ±1.452 halaman kecil tetap penuh → **±3.200 halaman, peak ±7 GB**
  (dari ±23 GB). Halaman di luar cap **tetap hidup on-demand ISR 300 s** —
  URL, metadata, sitemap tidak berubah; permintaan pertama tetap membalas
  HTML penuh + JSON-LD (Google aman).
- **prebuild-clean v2**: melaporkan build lama panel (`hbuilds`) + kuota akun
  (`quota -s` bila tersedia) + inode; gagal-cepat dengan instruksi.
- **hosting-clean.sh v2** (`npm run clean:deep`): kini ikut menyapu build lama
  panel (dengan konfirmasi; folder yang menampung server hidup dilindungi).
- **postbuild**: laporan bobot publish (`.next` server + standalone).

> Full prerender ±7.053 halaman bisa dikembalikan kapan saja dengan
> `PP_FULL_PRERENDER=1` di env panel — **setelah** kuota lega (≥ ±24 GB).

## 3. Langkah pemulihan (urutan resmi)

### Langkah 1 — Lihat kebenaran kuota di panel (bukan df!)
Panel hosting → **detail akun/hosting** → perhatikan **Disk Usage** dan
**Inodes** (file count). Build 7.053 halaman ≈ 300.000+ inode; node_modules
satu build ≈ 150.000 inode. Jika inodes mendekati limit, inilah penyebabnya.

### Langkah 2 — Hapus build lama panel (pemulihan terbesar)
**Via panel — File Manager**, buka `domains/pusatperizinan.com/hbuilds/`:
- Folder `source` yang berisi repo **build aktif jangan dihapus**.
- Folder lain (biasanya bernama UUID per build) = build lama → **hapus semua**.

**Via SSH (alternatif, dari folder repo):**
```bash
cd ~/domains/pusatperizinan.com/hbuilds/source/repository
npm run clean:deep          # tampil rencana + konfirmasi y/N, lalu hapus
```
Script melindungi folder build aktif dan folder yang menampung server hidup.

### Langkah 3 — Bersihkan pelampiasan lain
```bash
npm cache clean --force     # ~/.npm (dibuat ulang otomatis)
rm -rf ~/.cache/*           # cache tooling global (aman)
find ~/domains -maxdepth 3 -name "error_log" -size +10M  # log raksasa → hapus
```
File milikmu sendiri (zip/tar upload, backup manual) dilaporkan `clean:deep`
sebagai "lapor saja" — putuskan sendiri lewat File Manager.

### Langkah 4 — Ulangi deploy
Tidak perlu ubah apa pun — cukup **Deploy** lagi dari panel. Dengan AUTO cap,
build kini butuh **±7 GB peak**. `prebuild-clean` akan mencetak laporan
`BUILD LAMA PANEL terdeteksi` bila masih ada sampai berat.

### Langkah 5 — Kalau kuota tetap sempit (opsional jangka panjang)
- Minta penyedia hosting **menaikkan kuota disk/inode** (atau naikkan plan) →
  lalu set `PP_FULL_PRERENDER=1` untuk kembali prerender penuh.
- Atau biarkan AUTO cap: sisi SEO aman (semua URL hidup + terindeks via ISR;
  Googlebot tidak membedakan halaman prerender-build vs ISR).

## 4. Verifikasi setelah pemulihan

1. Log build: `prebuild-clean` tanpa `GAGAL CEPAT`, tanpa `BUILD LAMA PANEL
   terdeteksi` (atau sisa kecil), lalu `✓ Generating static pages` selesai.
2. `postbuild`: `✅ Standalone bundle validated` + baris `📊 [bobot publish]`.
3. Situs hidup: `curl -s -o /dev/null -w "%{http_code}" https://pusatperizinan.com/` → `200`.
4. Cek halaman di luar cap (contoh v5): status `200` saat pertama diakses
   (dirender on-demand lalu tersimpan cache ISR).

## 5. Jangan lakukan

- ❌ Jangan hapus `hbuilds/source` (repo build aktif) atau folder aplikasi
  yang berjalan.
- ❌ Jangan set `PP_SKIP_DISK_GUARD=1` di panel untuk "memaksa" — hanya
  menunda kegagalan ke tengah build (buang waktu 4 menit per percobaan).
- ❌ Jangan hapus `backups/` 3 file terbaru atau database.
- ❌ Jangan ganti `output: "standalone"` — start command panel
  (`node .next/standalone/server.js`) bergantung padanya.

---

*Dokumen ini bagian dari seri anti-EDQUOT: Task 70 (postbuild prune cache) →
Task 71 (hosting-clean.sh) → Task 105 (cache webpack off + guard jujur) →
**Task 106 (AUTO cap default + pemindai build lama panel)**.*
