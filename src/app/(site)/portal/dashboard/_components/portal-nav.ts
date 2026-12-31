import {
  LayoutDashboard,
  PackageSearch,
  User,
  Settings,
  ReceiptText,
  type LucideIcon,
} from "lucide-react";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · NAVIGASI (Task 121, v1.86.0)
// Definisi tunggal menu portal — dipakai bilah samping desktop,
// laci mobile, dan judul halaman di bilah atas. Tanpa state;
// aman diimpor dari server maupun client component.
// ============================================================

export const PORTAL_HOME = "/portal/dashboard";

export interface PortalNavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Cocok persis (untuk /portal/dashboard agar tidak menyalakan menu di semua rute). */
  exact?: boolean;
}

export const PORTAL_NAV: PortalNavItem[] = [
  { href: PORTAL_HOME, label: "Beranda", icon: LayoutDashboard, exact: true },
  { href: `${PORTAL_HOME}/orders`, label: "Pesanan", icon: PackageSearch },
  { href: `${PORTAL_HOME}/profil`, label: "Profil", icon: User },
  { href: `${PORTAL_HOME}/pengaturan`, label: "Pengaturan", icon: Settings },
];

export function isNavActive(pathname: string, item: PortalNavItem): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Judul halaman + label induk untuk breadcrumb bilah atas. */
export function portalPageTitle(pathname: string): { title: string; parent: string | null; icon: LucideIcon } {
  const p = pathname.replace(/\/+$/, "") || PORTAL_HOME;
  if (p === PORTAL_HOME) return { title: "Beranda", parent: null, icon: LayoutDashboard };
  if (p.startsWith(`${PORTAL_HOME}/invoice/`)) return { title: "Invoice pesanan", parent: "Pesanan", icon: ReceiptText };
  if (p.startsWith(`${PORTAL_HOME}/orders/`)) return { title: "Detail pesanan", parent: "Pesanan", icon: PackageSearch };
  const item = PORTAL_NAV.find((n) => isNavActive(p, n));
  if (item) return { title: item.label, parent: null, icon: item.icon };
  return { title: "Portal klien", parent: null, icon: LayoutDashboard };
}
