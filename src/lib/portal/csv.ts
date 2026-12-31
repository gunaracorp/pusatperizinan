// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · EKSPOR CSV (Task 121)
// ------------------------------------------------------------
// Padanan tombol "Export" DataTables ala Gentelella: riwayat
// pesanan klien → file CSV yang rapi dibuka di Excel Indonesia.
// • BOM UTF-8 agar Excel mengenali karakter Indonesia dengan benar.
// • Tanggal diformat dd/mm/yyyy hh:mm (WIB) — bukan ISO.
// • Nilai Rupiah sebagai ANGKA murni (bisa dijumlah di Excel).
// • Pemisah kolom ";" (list separator Excel locale Indonesia).
// • Anti formula-injection (OWASP): sel teks yang diawali
//   = + - @ diprefix tanda kutip agar tidak dieksekusi sebagai rumus.
// Bagian unduh (downloadTextFile) hanya berjalan di browser.
// ============================================================

import { formatWib } from "./format";
import { deriveOrderProgress, STAGE_LABEL } from "./progress";
import { statusLabel } from "./status";
import type { PortalOrder } from "./types";

const CSV_HEADERS = [
  "No. Pesanan",
  "Tanggal Pesanan",
  "Layanan",
  "Status",
  "Jumlah (Rp)",
  "Metode Pembayaran",
  "Tanggal Dibayar",
  "Tahap Terakhir",
  "Jumlah Update Progres",
] as const;

function csvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  let s = String(value);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  if (/[",\n\r;]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Tahap kerja tertinggi yang tercatat (label Indonesia). */
export function latestStageLabel(order: PortalOrder): string {
  const work = order.events.filter((e) => e.stage !== "CATATAN");
  const last = work[work.length - 1];
  if (last) return STAGE_LABEL[last.stage] ?? last.stage;
  return order.status === "PAID" ? "Pembayaran diterima" : "—";
}

/** "dd/mm/yyyy hh:mm" (WIB) — format yang dikenali Excel Indonesia. */
function excelDateTime(iso: string | null): string {
  if (!iso) return "";
  return `${formatWib(iso, "date")} ${formatWib(iso, "time")}`;
}

export function ordersToCsv(orders: PortalOrder[]): string {
  const rows = orders.map((o) => {
    const progress = deriveOrderProgress(o);
    return [
      csvCell(o.orderNo),
      csvCell(excelDateTime(o.createdAt)),
      csvCell(o.serviceName),
      csvCell(statusLabel(o.status)),
      csvCell(Number.isFinite(o.amount) ? o.amount : 0),
      csvCell(o.paymentMethod ? o.paymentMethod.toUpperCase() : ""),
      csvCell(excelDateTime(o.paidAt)),
      csvCell(progress.completed ? "Selesai" : latestStageLabel(o)),
      csvCell(o.events.length),
    ].join(";");
  });
  return "\uFEFF" + [CSV_HEADERS.join(";"), ...rows].join("\r\n") + "\r\n";
}

/** Nama file deterministik: pp-pesanan-YYYYMMDD.csv (tanggal WIB). */
export function csvFilename(now: Date = new Date()): string {
  const y = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", year: "numeric" }).format(now);
  const m = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", month: "2-digit" }).format(now);
  const d = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", day: "2-digit" }).format(now);
  return `pp-pesanan-${y}${m}${d}.csv`;
}

/** Unduh teks sebagai file (browser saja). */
export function downloadTextFile(filename: string, content: string, mime = "text/csv;charset=utf-8"): void {
  if (typeof document === "undefined" || typeof URL === "undefined") return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
