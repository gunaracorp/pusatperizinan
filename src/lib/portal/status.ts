// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · STATUS & FILTER (Task 121)
// ------------------------------------------------------------
// Satu sumber label Indonesia + nada warna untuk setiap status
// pesanan, dan pencocokan tab filter tabel pesanan. Status tak
// dikenal ditampilkan apa adanya (artinya tidak pernah diubah).
// ============================================================

import { deriveOrderProgress } from "./progress";
import type { PortalOrder } from "./types";

export type StatusTone = "success" | "warning" | "danger" | "muted";

export const ORDER_STATUS_META: Record<string, { label: string; tone: StatusTone }> = {
  PAID: { label: "Lunas", tone: "success" },
  PENDING: { label: "Menunggu bayar", tone: "warning" },
  CHALLENGE: { label: "Diperiksa", tone: "warning" },
  FAILED: { label: "Gagal", tone: "danger" },
  EXPIRED: { label: "Kedaluwarsa", tone: "muted" },
  CANCELLED: { label: "Dibatalkan", tone: "muted" },
  REFUNDED: { label: "Dikembalikan", tone: "muted" },
};

export function statusLabel(status: string): string {
  return ORDER_STATUS_META[status]?.label ?? status;
}

export function statusTone(status: string): StatusTone {
  return ORDER_STATUS_META[status]?.tone ?? "muted";
}

/** Status yang masih menunggu pembayaran (perlu tindakan klien). */
export function isAwaitingPayment(order: Pick<PortalOrder, "status">): boolean {
  return order.status === "PENDING" || order.status === "CHALLENGE";
}

/** Status yang sudah ditutup tanpa bisa dilanjutkan. */
export function isClosedOrder(order: Pick<PortalOrder, "status">): boolean {
  return order.status === "FAILED" || order.status === "EXPIRED" || order.status === "CANCELLED" || order.status === "REFUNDED";
}

/** Kelompok tab filter di tabel pesanan. */
export type OrderFilter = "ALL" | "PENDING" | "ACTIVE" | "PAID" | "CLOSED";

export const ORDER_FILTERS: Array<{ key: OrderFilter; label: string }> = [
  { key: "ALL", label: "Semua" },
  { key: "PENDING", label: "Menunggu bayar" },
  { key: "ACTIVE", label: "Sedang dikerjakan" },
  { key: "PAID", label: "Lunas" },
  { key: "CLOSED", label: "Ditutup" },
];

export function matchesOrderFilter(order: PortalOrder, filter: OrderFilter): boolean {
  switch (filter) {
    case "ALL":
      return true;
    case "PENDING":
      return isAwaitingPayment(order);
    case "PAID":
      return order.status === "PAID";
    case "ACTIVE":
      return order.status === "PAID" && !deriveOrderProgress(order).completed;
    case "CLOSED":
      return isClosedOrder(order);
    default:
      return true;
  }
}
