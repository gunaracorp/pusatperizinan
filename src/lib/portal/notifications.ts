// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · NOTIFIKASI (Task 121)
// ------------------------------------------------------------
// Mengisi menu notifikasi di bilah atas portal (widget navbar
// ala AdminLTE). Setiap butir DITURUNKAN dari data server:
//   • progres kerja  ← OrderEvent yang dicatat admin
//   • tagihan tertunda ← Order PENDING / CHALLENGE
// Tidak ada notifikasi promosi yang menyamar sebagai status pesanan.
// Murni & deterministik — diuji scripts/verify-portal.ts.
// ============================================================

import { STAGE_LABEL } from "./progress";
import { isAwaitingPayment, statusLabel } from "./status";
import type { PortalOrder } from "./types";

export type NotificationKind = "success" | "info" | "warning";

export interface PortalNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  /** ISO string — dipakai untuk urutan & penanda "sudah dilihat". */
  at: string;
  href: string;
}

export function orderDetailPath(orderNo: string): string {
  return `/portal/dashboard/orders/${encodeURIComponent(orderNo)}`;
}

export function rupiahShort(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  if (safe >= 1_000_000_000) return `Rp ${(safe / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  if (safe >= 1_000_000) return `Rp ${(safe / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  if (safe >= 1_000) return `Rp ${Math.round(safe / 1_000)} rb`;
  return `Rp ${safe}`;
}

export function buildPortalNotifications(orders: PortalOrder[], limit = 8): PortalNotification[] {
  const items: PortalNotification[] = [];

  for (const order of orders) {
    const href = orderDetailPath(order.orderNo);

    for (const ev of order.events) {
      const stageLabel = STAGE_LABEL[ev.stage] ?? ev.stage;
      items.push({
        id: `${order.orderNo}:${ev.stage}:${ev.createdAt}`,
        kind: ev.stage === "SELESAI" ? "success" : ev.stage === "CATATAN" ? "warning" : "info",
        title: `${stageLabel} · ${order.orderNo}`,
        body: ev.message,
        at: ev.createdAt,
        href,
      });
    }

    if (isAwaitingPayment(order)) {
      items.push({
        id: `${order.orderNo}:awaiting`,
        kind: "warning",
        title: `Menunggu pembayaran · ${order.orderNo}`,
        body: `${order.serviceName} — ${statusLabel(order.status)}. Selesaikan pembayaran agar pesanan diproses.`,
        at: order.createdAt,
        href,
      });
    }
  }

  // Terbaru dulu; tie-break id agar urutan stabil.
  items.sort((a, b) => (a.at === b.at ? (a.id < b.id ? -1 : 1) : a.at > b.at ? -1 : 1));

  return items.slice(0, Math.max(0, limit));
}

/** Bandingkan sebagai WAKTU (bukan teks) agar aman bila format ISO berbeda. */
function isNewer(iso: string, threshold: string): boolean {
  const a = Date.parse(iso);
  const b = Date.parse(threshold);
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  return a > b;
}

export function countUnseen(notifications: PortalNotification[], seenAt: string | null): number {
  if (!seenAt) return notifications.length;
  return notifications.filter((n) => isNewer(n.at, seenAt)).length;
}
