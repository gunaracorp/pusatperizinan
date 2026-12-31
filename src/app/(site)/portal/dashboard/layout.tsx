import type { Metadata } from "next";
import Script from "next/script";
import { APPEARANCE_INIT_SCRIPT } from "./_components/appearance";
import { PortalShell } from "./_components/portal-shell";
import { buildPortalNotifications } from "@/lib/portal/notifications";
import { loadPortalOrders, requirePortalUser } from "@/lib/portal/load-portal";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · LAYOUT DASHBOARD (Task 121, v1.86.0)
// Cangkang dashboard untuk seluruh rute /portal/dashboard/*:
// bilah samping, bilah atas, panel tampilan, chat langsung.
// Guard: cookie sesi invalid → redirect /portal (di layout, sehingga
// semua halaman di bawahnya otomatis terlindungi). noindex.
// ============================================================

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portal Klien — PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function PortalDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePortalUser();
  const orders = await loadPortalOrders(user.phone);
  const notifications = buildPortalNotifications(orders);

  return (
    <>
      {/* Pulihkan preferensi tampilan SEBELUM paint pertama (tanpa kedip sidebar).
          <Script> Next.js (bukan <script> mentah): dieksekusi saat pemuatan penuh MAUPUN
          saat navigasi client masuk ke layout ini — tanpa peringatan React. */}
      <Script id="pp-portal-appearance" strategy="afterInteractive">
        {APPEARANCE_INIT_SCRIPT}
      </Script>
      <PortalShell user={user} notifications={notifications}>
        {children}
      </PortalShell>
    </>
  );
}
