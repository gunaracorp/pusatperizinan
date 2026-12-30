// PERF-18 (v1.85.0): BottomNav versi SERVER untuk beranda — markup
// identik dengan bottom-nav.tsx (client, dipakai halaman lain) minus
// usePathname (di beranda item pertama selalu aktif) minus trackEvent
// (dilayani dataLayer native). Nol JS.
import { I } from "@/components/icons/icons";

const WA_HREF =
  "https://wa.me/6281269999910?text=" +
  encodeURIComponent("Halo PusatPerizinan, saya ingin konsultasi");

const ITEMS = [
  { href: "/", label: "Beranda", icon: "Home", active: true },
  { href: "/katalog-merger", label: "Katalog", icon: "LayoutGrid" },
  { href: "/paket", label: "Paket", icon: "Wallet" },
  { href: "/konsultasi", label: "Konsultasi", icon: "MessagesSquare" },
];

export function BottomNavStatic() {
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
          {ITEMS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition-colors motion-reduce:transition-none ${
                  item.active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <I n={item.icon} className="h-5 w-5" />
                {item.label}
              </a>
            </li>
          ))}
          <li>
            <a
              href={WA_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold text-emerald-700 hover:text-emerald-800"
            >
              <I n="MessageCircle" className="h-5 w-5" />
              WhatsApp
            </a>
          </li>
        </ul>
      </nav>
    </>
  );
}
