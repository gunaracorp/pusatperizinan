// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · AKTIVITAS BULANAN (Task 121)
// ------------------------------------------------------------
// Deret "sparkline" ala Gentelella untuk kotak KPI: jumlah pesanan
// dan nilai lunas per bulan (12 bulan terakhir, zona WIB). Semua
// dari Order nyata. Murni & deterministik terhadap `now`.
// ============================================================

import type { PortalOrder } from "./types";

export interface MonthBucket {
  /** "YYYY-MM" (WIB). */
  key: string;
  /** "Jan", "Feb", ... (Indonesia). */
  label: string;
  count: number;
  /** Jumlah pesanan berstatus PAID di bulan ini. */
  paid: number;
  /** Nilai pesanan lunas di bulan ini (Rupiah). */
  paidAmount: number;
}

const MONTH_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function monthKeyWib(date: Date): string {
  const y = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", year: "numeric" }).format(date);
  const m = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", month: "2-digit" }).format(date);
  return `${y}-${m}`;
}

export function monthlyActivity(orders: PortalOrder[], months = 12, now: Date = new Date()): MonthBucket[] {
  const n = Math.max(1, Math.min(24, Math.floor(months)));
  const buckets: MonthBucket[] = [];
  // Bulan berjalan menurut WIB (bukan UTC) — hindari selisih di akhir bulan.
  const nowKey = monthKeyWib(now).split("-").map(Number);
  let y = nowKey[0];
  let m = nowKey[1] - 1 - (n - 1); // indeks bulan (0–11) untuk ember pertama
  while (m < 0) {
    y -= 1;
    m += 12;
  }
  for (let i = 0; i < n; i++) {
    const mm = (m + i) % 12;
    const yy = y + Math.floor((m + i) / 12);
    buckets.push({ key: `${yy}-${String(mm + 1).padStart(2, "0")}`, label: MONTH_ID[mm], count: 0, paid: 0, paidAmount: 0 });
  }
  const index = new Map(buckets.map((b, i) => [b.key, i]));
  const order = [...orders].sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
  for (const o of order) {
    const d = new Date(o.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const idx = index.get(monthKeyWib(d));
    if (idx === undefined) continue;
    const b = buckets[idx];
    b.count += 1;
    if (o.status === "PAID") {
      b.paid += 1;
      b.paidAmount += Number.isFinite(o.amount) ? o.amount : 0;
    }
  }
  return buckets;
}
