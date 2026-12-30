// ============================================================
// PUSATPERIZINAN.COM — Jumlah Halaman KBLI (konstanta ringan)
// PERF-17 (v1.84.0): komponen client (peta situs beranda) hanya butuh
// ANGKA jumlah halaman KBLI untuk strip statistik. Mengimpor
// KBLI_PAGES dari kbli-catalog menarik seluruh database 1.559 KBLI
// (kbli2025-data ±117 KB + kbli-database ±40 KB) plus CASCADE
// catalog/generators (±500 KB: detail layanan, sertifikasi, VO) ke
// dalam bundle client — hanya untuk .length.
// Nilai dijaga sinkron dengan KBLI_PAGES.length (terverifikasi 1559
// saat rilis v1.84.0). Bila database KBLI bertambah, perbarui angka
// ini + jalankan verifikasi: npx tsx -e "import {KBLI_PAGES} from
// './src/lib/kbli-catalog'; console.log(KBLI_PAGES.length)"
// ============================================================
export const KBLI_PAGES_COUNT = 1559;
