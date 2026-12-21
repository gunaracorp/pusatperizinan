// ============================================================
// PUSATPERIZINAN.COM — ORDER HELPERS (transisi status & notifikasi)
// ============================================================
// Aturan transisi (idempoten — webhook boleh datang berkali-kali):
//   PENDING → PAID | FAILED | EXPIRED | CANCELLED | CHALLENGE
//   PAID    → REFUNDED (satu-satunya jalur keluar dari PAID)
// Bila status lama = PAID dan payload bukan REFUNDED, update
// DIABAIKAN (dilindungi) — mencegah penipuan via replay webhook.
// ============================================================

import { db } from "@/lib/db";
import { notifyOrder } from "@/lib/notify";
import { notifyClientOrderPaid } from "@/lib/client-notify";
export interface Order {
  id: string;
  orderNo: string;
  serviceId: string;
  serviceName: string;
  amount: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  notes: string | null;
  provider: string;
  paymentMethod: string | null;
  paymentRef: string | null;
  checkoutUrl: string | null;
  status: string;
  rawPayload: string | null;
  paidAt: Date | null;
  expiresAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const FINAL_SUCCESS = "PAID";

/** Bentuk order yang aman dikirim ke client (tanpa payload mentah). */
export function publicOrder(order: Order) {
  return {
    orderNo: order.orderNo,
    serviceName: order.serviceName,
    amount: order.amount,
    customerName: order.customerName,
    customerPhone: order.customerPhone,
    provider: order.provider,
    paymentMethod: order.paymentMethod,
    checkoutUrl: order.checkoutUrl,
    status: order.status,
    paidAt: order.paidAt,
    expiresAt: order.expiresAt,
    createdAt: order.createdAt,
    notes: order.notes,
  };
}

export type PublicOrder = ReturnType<typeof publicOrder>;

/**
 * Terapkan status baru pada order dengan aturan idempoten.
 * Mengembalikan order terbaru + apakah status berubah.
 *
 * FIX Task 76 (v1.45.0) — race condition webhook ditutup: pola lama
 * findUnique → cek → update TIDAK atomik; dua webhook yang datang
 * hampir bersamaan (mis. PAID dan EXPIRED) bisa saling menimpa
 * (lost-update) karena keduanya lolos cek berdasarkan status lama
 * yang sama. Kini update bersifat Compare-And-Set: hanya dieksekusi
 * bila status di DB MASIH SAMA dengan yang baru dibaca (WHERE
 * status = lama); bila 0 baris berubah, baca ulang dan ulangi
 * maksimum 3 kali.
 */
export async function applyOrderStatus(
  orderNo: string,
  next: string,
  extra?: { paymentMethod?: string; rawPayload?: string; providerRef?: string }
): Promise<{ ok: boolean; changed: boolean; order?: Order; error?: string }> {
  const MAX_CAS_RETRIES = 3;
  try {
    for (let attempt = 0; attempt <= MAX_CAS_RETRIES; attempt++) {
      const order = await db.order.findUnique({ where: { orderNo } });
      if (!order) return { ok: false, changed: false, error: "Order tidak ditemukan" };

      // Lindungi status sukses: PAID hanya boleh berubah jadi REFUNDED
      if (order.status === FINAL_SUCCESS && next !== "REFUNDED") {
        return { ok: true, changed: false, order };
      }
      // Status identik → tidak perlu update
      if (order.status === next) {
        return { ok: true, changed: false, order };
      }
      // REFUNDED hanya valid dari PAID (aturan transisi)
      if (next === "REFUNDED" && order.status !== FINAL_SUCCESS) {
        return { ok: true, changed: false, order };
      }

      // CAS: update hanya bila status DB masih persis seperti yang dibaca.
      // Pemenang tunggal — webhook yang kalah membaca ulang status baru.
      const result = await db.order.updateMany({
        where: { orderNo, status: order.status },
        data: {
          status: next,
          paymentMethod: extra?.paymentMethod ?? order.paymentMethod,
          paymentRef: extra?.providerRef ?? order.paymentRef,
          rawPayload: extra?.rawPayload ?? order.rawPayload,
          paidAt: next === "PAID" ? new Date() : order.paidAt,
        },
      });
      const affected = typeof result?.count === "number" ? result.count : result ? 1 : 0;

      if (affected > 0) {
        const updated = await db.order.findUnique({ where: { orderNo } });
        // Notifikasi pemilik usaha pada momen penting (hanya pemenang transisi)
        if (next === "PAID" && order.status !== "PAID") {
          void notifyOrder(
            {
              orderNo: updated?.orderNo ?? order.orderNo,
              serviceName: updated?.serviceName ?? order.serviceName,
              amount: updated?.amount ?? order.amount,
              customerName: updated?.customerName ?? order.customerName,
              customerPhone: updated?.customerPhone ?? order.customerPhone,
              provider: updated?.provider ?? order.provider,
              paymentMethod: updated?.paymentMethod ?? order.paymentMethod,
            },
            "PAID"
          );
          // Langkah 52 (Task 111) — notifikasi KLIEN: email/WA otomatis
          // "pembayaran diterima" ke nomor & email klien (env-gated
          // fail-closed, idempoten per orderNo via NotificationLog).
          void notifyClientOrderPaid({
            orderNo: updated?.orderNo ?? order.orderNo,
            serviceName: updated?.serviceName ?? order.serviceName,
            amount: updated?.amount ?? order.amount,
            customerName: updated?.customerName ?? order.customerName,
            customerPhone: updated?.customerPhone ?? order.customerPhone,
            customerEmail: updated?.customerEmail ?? order.customerEmail,
            paymentMethod: updated?.paymentMethod ?? order.paymentMethod,
          });
        }
        return { ok: true, changed: true, order: updated };
      }
      // affected = 0 → ada webhook lain menang lebih dulu; baca ulang & coba lagi
    }
    // Gagal CAS 3 kali → baca status akhir (hampir pasti sudah final)
    const latest = await db.order.findUnique({ where: { orderNo } });
    return { ok: true, changed: false, order: latest };
  } catch (e) {
    console.error("[orders] applyOrderStatus error:", e);
    return { ok: false, changed: false, error: e instanceof Error ? e.message : "Gagal update order" };
  }
}

/** Ambil appUrl dari request headers (aman di VPS Hostinger/Caddy & lokal). */
export function appUrlFromHeaders(h: Headers): string {
  const host = h.get("x-forwarded-host") || h.get("host") || "";
  if (!host) return process.env.NEXT_PUBLIC_SITE_URL || "https://pusatperizinan.com";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
