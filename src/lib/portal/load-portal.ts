// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · PEMUAT DATA SERVER (Task 121)
// ------------------------------------------------------------
// HANYA untuk Server Component / Route Handler (memakai cookies()
// dan db). Satu pintu untuk seluruh halaman portal:
//   requirePortalUser()  → pengguna sesi atau redirect /portal
//   loadPortalOrders()   → pesanan + event milik pengguna
//   loadPortalOrder()    → satu pesanan (kepemilikan dijaga oleh
//                          filter customerPhone — orang lain tidak
//                          bisa membuka invoice/pesanan bukan miliknya)
// Tidak ada statistik yang dihitung di sini — lihat lib/portal/*.
// ============================================================

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { CLIENT_COOKIE, currentUser } from "@/lib/client-auth";
import type { PortalEvent, PortalOrder, PortalUser } from "./types";

type Row = Record<string, unknown>;

/** Batas pesanan per klien yang dimuat (urut terbaru dulu). */
export const PORTAL_ORDER_LIMIT = 200;

function iso(value: unknown): string | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (typeof value === "string" && value) {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  return null;
}

function amount(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function str(value: unknown): string {
  return value === null || value === undefined ? "" : String(value);
}

function toEvents(rows: Row[]): PortalEvent[] {
  return rows
    .map((e) => ({
      stage: str(e.stage),
      message: str(e.message),
      actor: str(e.actor) || "admin",
      createdAt: iso(e.createdAt) ?? "",
    }))
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0));
}

function toPortalOrder(row: Row, events: PortalEvent[]): PortalOrder {
  return {
    orderNo: str(row.orderNo),
    serviceId: str(row.serviceId),
    serviceName: str(row.serviceName),
    amount: amount(row.amount),
    customerName: str(row.customerName),
    customerPhone: str(row.customerPhone),
    customerEmail: typeof row.customerEmail === "string" ? row.customerEmail : null,
    notes: typeof row.notes === "string" ? row.notes : null,
    provider: str(row.provider) || "manual",
    paymentMethod: typeof row.paymentMethod === "string" ? row.paymentMethod : null,
    status: str(row.status) || "PENDING",
    paidAt: iso(row.paidAt),
    expiresAt: iso(row.expiresAt),
    createdAt: iso(row.createdAt) ?? new Date(0).toISOString(),
    events,
  };
}

/** Pengguna dari cookie sesi; redirect ke /portal bila sesi tidak valid. */
export async function requirePortalUser(): Promise<PortalUser> {
  const token = (await cookies()).get(CLIENT_COOKIE)?.value;
  const user = await currentUser(token);
  if (!user) redirect("/portal");
  return {
    id: str(user.id),
    name: str(user.name),
    phone: str(user.phone),
    createdAt: iso(user.createdAt) ?? new Date(0).toISOString(),
  };
}

/**
 * Pesanan + event milik pengguna. Dibungkus cache() React agar layout
 * (menu notifikasi) dan halaman yang memuat data yang sama DALAM SATU
 * request hanya melakukan satu kali kueri.
 */
export const loadPortalOrders = cache(async (phone: string, take = PORTAL_ORDER_LIMIT): Promise<PortalOrder[]> => {
  const orders = (await db.order.findMany({
    where: { customerPhone: phone },
    orderBy: { createdAt: "desc" },
    take,
  })) as unknown as Row[];
  if (orders.length === 0) return [];

  const orderNos = orders.map((o) => str(o.orderNo));
  const eventRows = (await db.orderEvent.findMany({
    where: { orderNo: { in: orderNos } },
    orderBy: { createdAt: "asc" },
    take: 2000,
  })) as unknown as Row[];

  const byOrder = new Map<string, Row[]>();
  for (const e of eventRows) {
    const no = str(e.orderNo);
    const list = byOrder.get(no);
    if (list) list.push(e);
    else byOrder.set(no, [e]);
  }

  return orders.map((o) => toPortalOrder(o, toEvents(byOrder.get(str(o.orderNo)) ?? [])));
});

/** Satu pesanan milik pengguna; null bila nomor tidak ada / bukan miliknya. */
export async function loadPortalOrder(phone: string, orderNo: string): Promise<PortalOrder | null> {
  const safeNo = orderNo.trim().slice(0, 64);
  if (!safeNo) return null;
  const row = (await db.order.findFirst({
    where: { orderNo: safeNo, customerPhone: phone },
  })) as Row | null;
  if (!row) return null;
  const eventRows = (await db.orderEvent.findMany({
    where: { orderNo: safeNo },
    orderBy: { createdAt: "asc" },
    take: 500,
  })) as unknown as Row[];
  return toPortalOrder(row, toEvents(eventRows));
}
