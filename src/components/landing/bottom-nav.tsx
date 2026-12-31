"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, LayoutGrid, Wallet, MessagesSquare, MessageCircle } from "lucide-react";
import { trackEvent } from "@/components/landing/analytics";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";

// ============================================================
// PUSATPERIZINAN.COM — BOTTOM NAVIGATION MOBILE
// (ROADMAP-99 langkah 60, v1.51.0 "Navigasi Mobile & Percobaan")
// ------------------------------------------------------------
// Nav ala mobile-app di breakpoint < md: Beranda / Katalog / Paket /
// Konsultasi / WhatsApp. Item "Akun" (langkah 51, portal klien) akan
// masuk ke slot Konsultasi→Akun saat portal dirilis — disiapkan
// struktur datanya.
// Sembunyikan di: /checkout (alur bayar fokus), /admin, /webmaster,
// dan /portal/dashboard/* (Task 121: dashboard klien punya navigasi
// & bilah samping sendiri — bottom-nav akan menutupi isinya).
// Menghormati safe-area iOS & prefers-reduced-motion (transisi warna
// saja, tanpa animasi transform).
// ============================================================

const HIDDEN_PREFIXES = ["/checkout", "/admin", "/webmaster", "/portal/dashboard"];

export function BottomNav() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((p) => pathname?.startsWith(p))) return null;

  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo PusatPerizinan, saya ingin konsultasi")}`;

  const items: { href: string; label: string; icon: typeof Home; external?: boolean }[] = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/katalog-merger", label: "Katalog", icon: LayoutGrid },
    { href: "/paket", label: "Paket", icon: Wallet },
    { href: "/konsultasi", label: "Konsultasi", icon: MessagesSquare },
  ];

  return (
    <>
      {/* Spacer agar konten bawah tidak tertutup bar (nav sendiri fixed). */}
      <div aria-hidden className="h-16 md:hidden" />
      <nav
        aria-label="Navigasi utama mobile"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/85 md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <ul className="grid grid-cols-5">
          {items.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname?.startsWith(href) ?? false;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition-colors motion-reduce:transition-none ${
                    active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
          <li>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("whatsapp_click", { source: "bottom_nav" })}
              className="flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <MessageCircle className="h-5 w-5" aria-hidden />
              WhatsApp
            </a>
          </li>
        </ul>
      </nav>
    </>
  );
}
