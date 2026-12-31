import type { Metadata } from "next";
import { Suspense } from "react";
import { formatPhoneId } from "@/lib/portal/format";
import { loadPortalOrders, requirePortalUser } from "@/lib/portal/load-portal";
import { OrdersTable } from "../_components/orders-table";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · DAFTAR PESANAN (Task 121, v1.86.0)
// /portal/dashboard/orders — tabel pesanan lengkap (tab status,
// cari, rentang tanggal, urut, ekspor CSV). Data server dikirim
// sekali sebagai props. Guard sesi + noindex di layout.
// Suspense mengikuti kontrak /lacak (useSearchParams di client).
// ============================================================

export const metadata: Metadata = {
  title: "Pesanan — Portal Klien | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function PortalOrdersPage() {
  const user = await requirePortalUser();
  const orders = await loadPortalOrders(user.phone);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">Pesanan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Semua pesanan dengan nomor {formatPhoneId(user.phone)} — saring, urutkan, atau ekspor ke CSV untuk arsip Anda.
        </p>
      </header>
      <Suspense fallback={null}>
        <OrdersTable orders={orders} />
      </Suspense>
    </div>
  );
}
