// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · STATISTIK DASHBOARD (Task 121)
// ------------------------------------------------------------
// Angka untuk kotak KPI (SmallBox / InfoBox ala AdminLTE). Murni:
// dihitung dari daftar pesanan milik klien — tanpa DB, tanpa jam
// berjalan. Diuji scripts/verify-portal.ts.
// ============================================================

import { deriveOrderProgress } from "./progress";
import { isAwaitingPayment, isClosedOrder } from "./status";
import type { PortalOrder } from "./types";

export interface PortalStats {
  total: number;
  /** Pesanan berstatus PAID. */
  paid: number;
  /** PENDING + CHALLENGE. */
  pending: number;
  /** Gagal / kedaluwarsa / dibatalkan / dikembalikan. */
  closed: number;
  /** Lunas dan sudah mencapai tahap SELESAI. */
  completed: number;
  /** Lunas, belum selesai (sedang dikerjakan tim). */
  inProgress: number;
  /** Total nilai pesanan lunas (Rupiah). */
  totalPaid: number;
  /** Total nilai pesanan yang masih menunggu pembayaran (Rupiah). */
  totalPending: number;
  /** Waktu pesanan terakhir (ISO) atau null bila belum pernah pesan. */
  lastOrderAt: string | null;
}

export function computePortalStats(orders: PortalOrder[]): PortalStats {
  const stats: PortalStats = {
    total: orders.length,
    paid: 0,
    pending: 0,
    closed: 0,
    completed: 0,
    inProgress: 0,
    totalPaid: 0,
    totalPending: 0,
    lastOrderAt: null,
  };

  for (const order of orders) {
    const amount = Number.isFinite(order.amount) ? order.amount : 0;
    if (order.status === "PAID") {
      stats.paid += 1;
      stats.totalPaid += amount;
      if (deriveOrderProgress(order).completed) stats.completed += 1;
      else stats.inProgress += 1;
    } else if (isAwaitingPayment(order)) {
      stats.pending += 1;
      stats.totalPending += amount;
    } else if (isClosedOrder(order)) {
      stats.closed += 1;
    }

    if (stats.lastOrderAt === null || order.createdAt > stats.lastOrderAt) {
      stats.lastOrderAt = order.createdAt;
    }
  }

  return stats;
}
