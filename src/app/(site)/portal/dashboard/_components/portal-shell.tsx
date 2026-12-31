"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Settings,
  Sun,
  User,
  X,
} from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChatWidgetLazy } from "@/components/landing/chat-widget-lazy";
import { CONTACT, SITE_NAME } from "@/lib/site";
import { formatPhoneId, initials } from "@/lib/portal/format";
import type { PortalNotification } from "@/lib/portal/notifications";
import type { PortalUser } from "@/lib/portal/types";
import { applyAppearance, readAppearance, toggleDark } from "./appearance";
import { AppearanceSettings } from "./appearance-settings";
import { NotificationsMenu } from "./notifications-menu";
import { PORTAL_HOME, PORTAL_NAV, isNavActive, portalPageTitle } from "./portal-nav";
import { cn } from "@/lib/utils";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · KERANGKA DASHBOARD (Task 121, v1.86.0)
// Cangkang ala AdminLTE v4 / Gentelella:
//   • bilah samping kiri — tetap (fixed), bisa "mini" (ikon saja)
//   • bilah atas — breadcrumb, mode gelap, notifikasi, akun
//   • panel samping kanan (control sidebar) — pengaturan tampilan
//   • chat langsung (direct chat) — widget AI RIZKI yang sudah ada
//   • mobile: bilah samping menjadi laci (sheet) kiri
// Saat MENCETAK (invoice) seluruh cangkang disembunyikan.
// ============================================================

const NAV_ITEM =
  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
const NAV_IDLE = "text-muted-foreground hover:bg-accent hover:text-foreground";
const NAV_ACTIVE = "bg-primary/10 text-primary";
const ICON_BTN =
  "inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-background shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Menu portal" className="space-y-1">
      {PORTAL_NAV.map((item) => {
        const active = isNavActive(pathname, item);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={item.label}
            className={cn(NAV_ITEM, "pp-nav-item", active ? NAV_ACTIVE : NAV_IDLE)}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden />
            <span className="pp-sidebar-label truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href={PORTAL_HOME}
      onClick={onClick}
      className="flex h-16 items-center gap-3 border-b border-border/60 px-4"
      aria-label={`${SITE_NAME} — beranda portal klien`}
    >
      <img src="/logo-icon.webp" alt="" width={32} height={32} className="h-8 w-8 shrink-0" />
      <span className="pp-sidebar-label min-w-0">
        <span className="block truncate text-sm font-extrabold leading-tight">Portal Klien</span>
        <span className="block truncate text-[11px] text-muted-foreground">{SITE_NAME}</span>
      </span>
    </Link>
  );
}

function UserMenu({ user }: { user: PortalUser }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/portal/logout", { method: "POST" });
    router.refresh();
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border border-border/80 bg-background py-1 pr-2 pl-1 shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={`Menu akun — ${user.name}`}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground" aria-hidden>
            {initials(user.name)}
          </span>
          <span className="hidden max-w-28 truncate text-xs font-bold sm:inline">{user.name}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate text-sm font-bold">{user.name}</p>
          <p className="text-xs text-muted-foreground">{formatPhoneId(user.phone)}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`${PORTAL_HOME}/profil`}><User className="h-4 w-4" aria-hidden /> Profil saya</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`${PORTAL_HOME}/pengaturan`}><Settings className="h-4 w-4" aria-hidden /> Pengaturan</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href="/" target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" aria-hidden /> Buka situs utama</a>
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onSelect={logout}>
          <LogOut className="h-4 w-4" aria-hidden /> Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PortalShell({
  user,
  notifications,
  children,
}: {
  user: PortalUser;
  notifications: PortalNotification[];
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const page = portalPageTitle(pathname);

  // Tutup laci mobile setiap pindah halaman.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Pastikan atribut tampilan di <html> sesuai preferensi tersimpan (idempoten) —
  // menutup jalur navigasi client di mana skrip pre-paint tidak berjalan lagi.
  useEffect(() => {
    applyAppearance(readAppearance());
  }, []);

  const waHelp = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
    `Halo PusatPerizinan, saya ${user.name} — butuh bantuan terkait akun portal saya. Mohon dibantu.`,
  )}`;

  return (
    <div className="min-h-screen bg-background transition-[padding] duration-200 md:pl-[var(--pp-sb-w)] print:bg-white print:pl-0">
      {/* ---------- Bilah samping (desktop) ---------- */}
      <aside className="pp-sidebar fixed inset-y-0 left-0 z-40 hidden w-[var(--pp-sb-w)] flex-col border-r border-border/60 bg-card transition-[width] duration-200 md:flex print:hidden">
        <Brand />
        <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
          <SidebarNav />
        </div>
        <div className="border-t border-border/60 p-3">
          <a
            href="/"
            className={cn(NAV_ITEM, "pp-nav-item", NAV_IDLE)}
            title="Kembali ke situs utama"
          >
            <ExternalLink className="h-5 w-5 shrink-0" aria-hidden />
            <span className="pp-sidebar-label truncate">Kembali ke situs</span>
          </a>
          <div className="mt-2 flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground" aria-hidden>
              {initials(user.name)}
            </span>
            <span className="pp-sidebar-label min-w-0">
              <span className="block truncate text-xs font-bold">{user.name}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{formatPhoneId(user.phone)}</span>
            </span>
          </div>
        </div>
      </aside>

      {/* ---------- Bilah atas ---------- */}
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border/60 bg-background/95 px-3 backdrop-blur sm:px-4 md:gap-3 md:px-6 print:hidden">
        <button
          type="button"
          className={cn(ICON_BTN, "md:hidden")}
          onClick={() => setMobileOpen(true)}
          aria-label="Buka menu navigasi"
          aria-controls="portal-mobile-nav"
        >
          <Menu className="h-4 w-4" aria-hidden />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-center gap-1.5 text-sm">
          {page.parent ? (
            <>
              <Link href={`${PORTAL_HOME}/orders`} className="hidden truncate text-muted-foreground hover:text-foreground sm:inline">
                {page.parent}
              </Link>
              <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:inline" aria-hidden />
            </>
          ) : (
            <span className="hidden truncate text-muted-foreground sm:inline">Portal</span>
          )}
          {page.parent === null && <ChevronRight className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground sm:inline" aria-hidden />}
          <span className="truncate font-bold" aria-current="page">{page.title}</span>
        </nav>

        <a
          href="/"
          className={cn(ICON_BTN, "hidden sm:inline-flex")}
          title="Buka situs utama"
          aria-label="Buka situs utama"
        >
          <ExternalLink className="h-4 w-4" aria-hidden />
        </a>
        <button
          type="button"
          onClick={() => toggleDark()}
          className={ICON_BTN}
          aria-label="Ganti mode gelap/terang"
        >
          <Moon className="h-4 w-4 dark:hidden" aria-hidden />
          <Sun className="hidden h-4 w-4 dark:inline" aria-hidden />
        </button>
        <NotificationsMenu notifications={notifications} />
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className={cn(ICON_BTN, "hidden sm:inline-flex")}
          aria-label="Pengaturan tampilan"
          aria-haspopup="dialog"
        >
          <Settings className="h-4 w-4" aria-hidden />
        </button>
        <UserMenu user={user} />
      </header>

      {/* ---------- Konten ---------- */}
      <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8">{children}</main>
      <footer className="border-t border-border/60 px-4 py-4 text-xs text-muted-foreground md:px-6 print:hidden">
        <p>
          © {new Date().getFullYear()} {SITE_NAME} · Portal klien · Butuh bantuan?{" "}
          <a href={waHelp} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
            WhatsApp {CONTACT.phoneDisplay}
          </a>{" "}
          · <Link href="/sla" className="font-semibold text-primary hover:underline">SLA layanan</Link>
        </p>
      </footer>

      {/* ---------- Laci navigasi (mobile) ---------- */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" id="portal-mobile-nav" className="w-72 gap-0 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu navigasi portal</SheetTitle>
            <SheetDescription>Navigasi utama portal klien</SheetDescription>
          </SheetHeader>
          <Brand onClick={() => setMobileOpen(false)} />
          <div className="flex-1 overflow-y-auto p-3">
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </div>
          <div className="border-t border-border/60 p-3">
            <a href="/" className={cn(NAV_ITEM, NAV_IDLE)}>
              <ExternalLink className="h-5 w-5 shrink-0" aria-hidden /> Kembali ke situs utama
            </a>
          </div>
        </SheetContent>
      </Sheet>

      {/* ---------- Panel pengaturan tampilan (control sidebar) ---------- */}
      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent className="z-[70] w-full gap-0 overflow-y-auto p-0 sm:max-w-md">
          <SheetHeader className="border-b border-border/60 px-5 py-4">
            <SheetTitle>Pengaturan tampilan</SheetTitle>
            <SheetDescription>Preferensi ini tersimpan di perangkat Anda dan berlaku di portal saja.</SheetDescription>
          </SheetHeader>
          <div className="space-y-6 p-5">
            <AppearanceSettings />
            <div className="border-t border-border/60 pt-5">
              <p className="text-sm font-extrabold">Pintasan bantuan</p>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <a href={waHelp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-primary hover:underline">
                    <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp {CONTACT.phoneDisplay}
                  </a>
                </li>
                <li><Link href="/faq" className="flex items-center gap-2 font-semibold text-primary hover:underline">Pertanyaan umum (FAQ)</Link></li>
                <li><Link href="/sla" className="flex items-center gap-2 font-semibold text-primary hover:underline">SLA layanan</Link></li>
                <li><Link href="/ketentuan-refund" className="flex items-center gap-2 font-semibold text-primary hover:underline">Ketentuan refund</Link></li>
                <li><a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 font-semibold text-primary hover:underline break-all">{CONTACT.email}</a></li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border bg-background text-sm font-bold shadow-xs hover:bg-accent"
            >
              <X className="h-4 w-4" aria-hidden /> Tutup panel
            </button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Chat langsung (direct chat) — widget AI yang sudah ada, dimuat saat interaksi pertama */}
      <ChatWidgetLazy />
    </div>
  );
}
