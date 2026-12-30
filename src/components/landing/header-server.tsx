// ============================================================
// PUSATPERIZINAN.COM — HEADER SERVER (PERF-18, v1.85.0)
// ============================================================
// Replika Header client (header.tsx) dalam bentuk SERVER COMPONENT
// murni — nol React, nol hidrasi, nol chunk JS di jalur kritis beranda.
// Semua interaksi digantikan padanan tanpa-JS:
//   • Dropdown desktop  : CSS :hover + :focus-within (delay anti-flicker)
//   • Menu mobile       : <details> native + delegasi klik anchor (vanilla)
//   • Pencarian         : form GET /pencarian (halaman hasil server)
//   • Ganti bahasa      : form GET ?lang= — boot script di <head> memasang
//                         data-lang + localStorage (30 bahasa tetap hidup)
//   • Mode gelap        : inline onclick vanilla (pp-theme, sama kontrak)
//   • Header solid saat scroll: CSS animation-timeline: scroll()
//                         (degradasi mulus: tetap transparan di atas)
// Label bilingual via <L/> dual-render CSS [data-lang-if] (id+en).
// ============================================================

import { I } from "@/components/icons/icons";
import { L } from "@/lib/i18n/server-text";

const WA_LINK =
  "https://wa.me/6281269999910?text=Halo%20PusatPerizinan%2C%20saya%20ingin%20konsultasi%20gratis";

interface NavItem {
  icon: string;
  label: [string, string];
  href: string;
  desc?: [string, string];
}
interface NavColumn {
  title: [string, string];
  items: NavItem[];
}
interface NavGroup {
  id: string;
  label: [string, string];
  mega?: boolean;
  columns?: NavColumn[];
  items?: NavItem[];
}

const GROUPS: NavGroup[] = [
  {
    id: "layanan",
    label: ["Layanan", "Services"],
    mega: true,
    columns: [
      {
        title: ["Perizinan & Legalitas", "Permits & Legal"],
        items: [
          { icon: "ShieldCheck", label: ["KepatuhanPRO — Langganan", "CompliancePRO — Subscription"], href: "/kepatuhan-pro", desc: ["LKPM & pajak dijaga tiap bulan, mulai Rp 499rb", "Monthly LKPM & tax care, from Rp 499k"] },
          { icon: "LayoutGrid", label: ["Semua Layanan", "All Services"], href: "/layanan", desc: ["Jelajah 12.300+ halaman layanan hulu-hilir", "Browse 12,300+ end-to-end service pages"] },
          { icon: "Database", label: ["Katalog Baru — 2.306 Layanan", "New Catalog — 2,306 Services"], href: "/layanan/katalog-pp", desc: ["Kode PP-XXXX · pilih kategori & provinsi", "PP-XXXX codes · pick category & province"] },
          { icon: "MapPin", label: ["Cari Layanan per Provinsi", "Find Services by Province"], href: "/layanan/katalog-pp#lokasi", desc: ["38 provinsi + layanan nasional", "38 provinces + national services"] },
          { icon: "FileText", label: ["Katalog Layanan", "Service Catalog"], href: "/katalog", desc: ["1.500 layanan · 3 edisi katalog", "1,500 services · 3 catalog editions"] },
          { icon: "Compass", label: ["Layanan per Industri", "Services by Industry"], href: "/industri", desc: ["Regulasi khusus sektor usaha", "Sector-specific regulations"] },
          { icon: "Stamp", label: ["Pendaftaran Merek", "Trademark Registration"], href: "/layanan/merek", desc: ["DJKI Kemenkumham", "DJKI Ministry of Law"] },
          { icon: "Award", label: ["Sertifikasi & ISO", "Certifications & ISO"], href: "/layanan/kategori/sertifikasi", desc: ["43+ sertifikasi, halal & SMK3", "43+ certifications, halal & SMK3"] },
        ],
      },
      {
        title: ["Bisnis & Korporasi", "Business & Corporate"],
        items: [
          { icon: "Building2", label: ["Pendirian PT, CV & PT Perorangan", "PT, CV & Sole PT Setup"], href: "/layanan/pt", desc: ["Badan usaha legal & siap operasi", "Legal entities ready to operate"] },
          { icon: "Globe2", label: ["PMA — Investor Asing", "PMA — Foreign Investors"], href: "/pma-company-registration", desc: ["Konsultan berbahasa Inggris", "English-speaking consultants"] },
          { icon: "Landmark", label: ["Solusi Korporat B2B", "Corporate Solutions B2B"], href: "/solusi-korporat", desc: ["Kepatuhan portofolio perusahaan", "Corporate compliance portfolio"] },
          { icon: "MapPin", label: ["Virtual Office", "Virtual Office"], href: "/virtual-office", desc: ["Alamat bergengsi SCBD Jakarta", "Premium SCBD Jakarta address"] },
          { icon: "Users", label: ["BUMDes & Desa", "BUMDes & Village Entities"], href: "/bumdes", desc: ["Legalitas unit usaha desa", "Village business entity legalities"] },
        ],
      },
      {
        title: ["Spesialisasi", "Specializations"],
        items: [
          { icon: "Receipt", label: ["Jasa Pajak", "Tax Services"], href: "/layanan/kategori/pajak", desc: ["NPWP, SPT, PKP, Coretax", "NPWP, SPT, PKP, Coretax"] },
          { icon: "Plane", label: ["Kerja Luar Negeri (PMI)", "Work Abroad (Migrant)"], href: "/layanan/kategori/kerja-luar-negeri", desc: ["Penempatan legal ke 17 negara", "Legal placement to 17 countries"] },
          { icon: "ShieldCheck", label: ["PPTKIS / P3MI", "PPTKIS / P3MI"], href: "/layanan/pptkis", desc: ["Izin perusahaan penempatan PMI", "Migrant placement company permits"] },
          { icon: "Award", label: ["Izin Umroh & Haji", "Umrah & Hajj Licenses"], href: "/layanan/ppi-umroh", desc: ["PPIU & PPIH Kemenag", "PPIU & PPIH Ministry of Religious Affairs"] },
          { icon: "Briefcase", label: ["RPTKA & KITAS Expatriat", "RPTKA & Expatriate KITAS"], href: "/layanan/rptka-kitas", desc: ["Tenaga kerja asing legal penuh", "Fully legal foreign hires"] },
        ],
      },
    ],
  },
  {
    id: "paket",
    label: ["Paket & Biaya", "Packages & Pricing"],
    items: [
      { icon: "Star", label: ["Paket & Harga", "Packages & Pricing"], href: "/paket", desc: ["Transparan, tanpa biaya tersembunyi", "Transparent, no hidden fees"] },
      { icon: "ArrowLeftRight", label: ["Bandingkan Paket", "Compare Packages"], href: "/bandingkan", desc: ["Temukan paket paling efisien", "Find the most efficient plan"] },
      { icon: "Briefcase", label: ["Paket Usaha Siap Jalan", "Ready-to-Run Business Packs"], href: "/paket-usaha", desc: ["Pendirian + izin dalam satu paket", "Incorporation + permits in one pack"] },
      { icon: "Banknote", label: ["Rincian Biaya", "Cost Breakdown"], href: "/biaya", desc: ["Estimasi biaya per layanan", "Cost estimates per service"] },
    ],
  },
  {
    id: "informasi",
    label: ["Informasi", "Resources"],
    items: [
      { icon: "Newspaper", label: ["Blog & Artikel", "Blog & Articles"], href: "/blog", desc: ["Kabar regulasi terbaru", "Latest regulatory updates"] },
      { icon: "FileText", label: ["Panduan Perizinan", "Permit Guides"], href: "/panduan", desc: ["Panduan praktik per jenis izin", "Practical guides per permit type"] },
      { icon: "Database", label: ["Kode KBLI", "KBLI Code Database"], href: "/kbli", desc: ["Cari kode lapangan usaha", "Find your business field code"] },
      { icon: "BookMarked", label: ["Glosarium Perizinan", "Licensing Glossary"], href: "/glosarium", desc: ["Kamus 200+ istilah perizinan", "Dictionary of 200+ licensing terms"] },
      { icon: "MapPin", label: ["Wilayah Layanan 38 Provinsi", "Coverage — 38 Provinces"], href: "/wilayah", desc: ["Jasa perizinan per provinsi & kota", "Licensing services per province & city"] },
      { icon: "Compass", label: ["Syarat & Prosedur", "Requirements & Procedures"], href: "/syarat", desc: ["Dokumen yang perlu disiapkan", "Documents you need to prepare"] },
      { icon: "CalendarCheck", label: ["Kalender Kepatuhan", "Compliance Calendar"], href: "/kalender-kepatuhan", desc: ["Jatuh tempo lapor & pajak", "Filing & tax deadlines"] },
      { icon: "ShieldCheck", label: ["Kanal Resmi Pemerintah", "Official Government Channels"], href: "/kanal-resmi", desc: ["Portal & cek status otentik", "Authentic portals & status checks"] },
      { icon: "MessageSquareQuote", label: ["FAQ", "FAQ"], href: "/faq", desc: ["Pertanyaan yang sering diajukan", "Frequently asked questions"] },
    ],
  },
  {
    id: "alat",
    label: ["Alat", "Tools"],
    items: [
      { icon: "Bot", label: ["Cek Izin AI", "AI License Check"], href: "/cek-izin", desc: ["Analisis kebutuhan izin 60 detik", "60-second permit needs analysis"] },
      { icon: "Calculator", label: ["Kalkulator Biaya", "Cost Calculator"], href: "/kalkulator", desc: ["Hitung estimasi anggaran izin", "Estimate your permit budget"] },
      { icon: "Receipt", label: ["Kalkulator Pajak", "Tax Calculator"], href: "/kalkulator-pajak", desc: ["PPh 21, PPN & PPh final", "Income, VAT & final tax"] },
      { icon: "FileSearch", label: ["Cek Dokumen", "Document Check"], href: "/cek-dokumen", desc: ["Validasi kelengkapan berkas", "Validate document completeness"] },
      { icon: "Route", label: ["AI Roadmap Digitalisasi", "AI Digitalization Roadmap"], href: "/roadmap", desc: ["Peta jalan digital usaha Anda", "Your business digital roadmap"] },
    ],
  },
  {
    id: "perusahaan",
    label: ["Perusahaan", "Company"],
    items: [
      { icon: "Info", label: ["Tentang Kami", "About Us"], href: "/tentang-kami", desc: ["Profil, legalitas & kantor kami", "Profile, licenses & our offices"] },
      { icon: "MapPin", label: ["Kontak", "Contact"], href: "/kontak", desc: ["WhatsApp, telepon, email & SCBD", "WhatsApp, phone, email & SCBD"] },
      { icon: "Quote", label: ["Testimoni Klien", "Client Testimonials"], href: "/testimoni", desc: ["Cerita 2.500+ klien", "Stories from 2,500+ clients"] },
      { icon: "HeartHandshake", label: ["Jadi Mitra", "Become a Partner"], href: "/mitra", desc: ["Buka cabang resmi di kota Anda", "Open an official branch in your city"] },
      { icon: "Briefcase", label: ["Karier", "Careers"], href: "/lowongan-kerja", desc: ["Lowongan khusus wanita — IT & perizinan", "Women-only careers — IT & licensing"] },
    ],
  },
];

const MEGA_RAIL = (
  <div className="flex h-full flex-col justify-between gap-4 rounded-xl border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5">
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
        <L id="Butuh arahan?" en="Not sure where to start?" />
      </p>
      <p className="mt-2 text-sm leading-relaxed text-foreground/80">
        <L
          id="Konsultasi gratis 15 menit — tim kami pilihkan jalur izin paling efisien untuk bisnis Anda."
          en="Free 15-minute consultation — our team picks the most efficient licensing route for your business."
        />
      </p>
    </div>
    <div className="flex flex-col gap-2">
      <a
        href={WA_LINK}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 hover:shadow-lg transition-shadow"
      >
        <I n="PhoneCall" className="h-4 w-4" />
        <L id="Konsultasi Gratis" en="Free Consultation" />
      </a>
      <a
        href="/cek-izin"
        className="inline-flex items-center justify-center gap-1 text-[13px] font-semibold text-primary hover:text-primary/80 transition-colors"
      >
        <L id="Coba Cek Izin AI" en="Try AI License Check" />
        <I n="ArrowRight" className="h-3.5 w-3.5" />
      </a>
    </div>
  </div>
);

export function HeaderServer() {
  return (
    <header className="hdr-server fixed top-0 inset-x-0 z-50" data-hdr>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-[72px]">
          {/* Logo */}
          <a href="/#beranda" className="flex items-center gap-2.5 shrink-0" aria-label="PusatPerizinan.com - Beranda">
            <img
              src="/logo-icon.webp"
              alt="Logo PusatPerizinan.com"
              width={36}
              height={36}
              className="h-9 w-9"
              fetchPriority="high"
            />
            <div className="leading-tight">
              <span className="font-bold text-[15px] md:text-base tracking-tight text-foreground">
                Pusat<span className="text-primary">Perizinan</span>
                <span className="text-gold">.com</span>
              </span>
              <p className="text-[10px] text-muted-foreground font-medium hidden sm:block">
                <L id="Konsultan Perizinan #1 Indonesia" en="Indonesia's #1 Licensing Consultant" />
              </p>
            </div>
          </a>

          {/* Desktop Nav — CSS hover/focus-within dropdown */}
          <nav className="hidden xl:flex items-center gap-0.5 h-full" aria-label="Navigasi utama">
            {GROUPS.map((group) => (
              <div key={group.id} className="nav-group relative h-full flex items-center">
                <button
                  type="button"
                  aria-haspopup="true"
                  className="px-2.5 py-2 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap inline-flex items-center gap-1 text-foreground/75 hover:text-primary hover:bg-accent"
                >
                  <L id={group.label[0]} en={group.label[1]} />
                  <I n="ChevronDown" className="h-3.5 w-3.5 transition-transform duration-200" />
                </button>

                <div className="nav-p absolute left-0 top-full pt-2 z-50">
                  <div
                    className={
                      "rounded-2xl border border-border/70 bg-background/95 backdrop-blur-xl shadow-2xl shadow-black/5 p-5 " +
                      (group.mega ? "w-[860px] max-w-[calc(100vw-2rem)]" : "w-[330px]")
                    }
                  >
                    {group.mega && group.columns ? (
                      <div className="grid grid-cols-[1fr_1fr_1fr_224px] gap-6">
                        {group.columns.map((col) => (
                          <div key={col.title[0]}>
                            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground px-2 pb-2">
                              <L id={col.title[0]} en={col.title[1]} />
                            </p>
                            <ul className="space-y-0.5">
                              {col.items.map((item) => (
                                <li key={item.href + item.label[0]}>
                                  <a
                                    href={item.href}
                                    className="group/item flex items-start gap-2.5 rounded-lg px-2 py-2 hover:bg-accent transition-colors"
                                  >
                                    <I
                                      n={item.icon}
                                      className="mt-0.5 h-4 w-4 shrink-0 text-primary/80 group-hover/item:text-primary transition-colors"
                                    />
                                    <span className="min-w-0">
                                      <span className="block text-[13px] font-semibold leading-snug">
                                        <L id={item.label[0]} en={item.label[1]} />
                                      </span>
                                      {item.desc && (
                                        <span className="mt-0.5 block text-[11.5px] leading-snug text-muted-foreground">
                                          <L id={item.desc[0]} en={item.desc[1]} />
                                        </span>
                                      )}
                                    </span>
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        <div>{MEGA_RAIL}</div>
                      </div>
                    ) : (
                      <ul className="space-y-0.5">
                        {group.items?.map((item) => (
                          <li key={item.href + item.label[0]}>
                            <a
                              href={item.href}
                              className="group/item flex items-start gap-3 rounded-lg px-2.5 py-2 hover:bg-accent transition-colors"
                            >
                              <I
                                n={item.icon}
                                className="mt-0.5 h-4 w-4 shrink-0 text-primary/80 group-hover/item:text-primary transition-colors"
                              />
                              <span className="min-w-0">
                                <span className="block text-[13px] font-semibold leading-snug">
                                  <L id={item.label[0]} en={item.label[1]} />
                                </span>
                                {item.desc && (
                                  <span className="mt-0.5 block text-[11.5px] leading-snug text-muted-foreground">
                                    <L id={item.desc[0]} en={item.desc[1]} />
                                  </span>
                                )}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </nav>

          {/* CTA */}
          <div className="hidden lg:flex items-center gap-2.5">
            {/* Switcher bahasa — native form GET ?lang= (tanpa JS) */}
            <form action="/" method="get" className="flex items-center" aria-label="Ganti bahasa">
              <div className="relative">
                <I n="Globe" className="h-4 w-4 text-primary absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  name="lang"
                  aria-label="Pilih bahasa"
                  className="h-9 rounded-full border border-border/80 bg-background shadow-sm pl-8 pr-6 text-xs font-semibold appearance-none cursor-pointer"
                >
                  <option value="id">ID</option>
                  <option value="en">EN</option>
                  <option disabled>─────</option>
                  <option value="ar">العربية</option>
                  <option value="zh">中文</option>
                  <option value="es">Español</option>
                  <option value="fr">Français</option>
                  <option value="hi">हिन्दी</option>
                  <option value="ja">日本語</option>
                  <option value="ko">한국어</option>
                  <option value="pt">Português</option>
                  <option value="ru">Русский</option>
                  <option value="th">ไทย</option>
                  <option value="tr">Türkçe</option>
                  <option value="vi">Tiếng Việt</option>
                </select>
                <I n="ChevronsUpDown" className="h-3 w-3 opacity-50 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <noscript><button type="submit" className="ml-1 text-xs font-bold">OK</button></noscript>
            </form>
            {/* Mode gelap — inline vanilla (kontrak pp-theme sama) */}
            <button
              type="button"
              aria-label="Ganti mode gelap/terang"
              data-theme-toggle
              className="h-9 w-9 rounded-full border border-border/80 bg-background shadow-sm inline-flex items-center justify-center hover:bg-accent transition-colors"
            >
              <I n="Moon" className="h-4 w-4" />
            </button>
            <a
              href={WA_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden 2xl:flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
            >
              <I n="PhoneCall" className="h-4 w-4" />
              0812-6999-9910
            </a>
            <a
              href="/checkout"
              className="inline-flex items-center gap-1.5 h-9 rounded-full border border-primary/40 px-4 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
            >
              <I n="Wallet" className="h-4 w-4" />
              <L id="Pesan & Bayar" en="Order & Pay" />
            </a>
            <a
              href="/konsultasi"
              className="inline-flex items-center gap-1.5 h-9 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/25 hover:shadow-lg transition-shadow"
            >
              <I n="Sparkles" className="h-4 w-4" />
              <L id="Konsultasi Gratis" en="Free Consultation" />
            </a>
          </div>

          {/* Pencarian — form GET /pencarian (tanpa JS) */}
          <form action="/pencarian" method="get" role="search" className="hidden xl:flex items-center">
            <div className="relative">
              <I n="Search" className="h-4 w-4 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                name="q"
                placeholder="Cari izin, KBLI, panduan…"
                aria-label="Cari layanan, panduan, dan kode KBLI"
                className="h-9 w-44 focus:w-56 rounded-full border border-border/80 bg-background shadow-sm pl-8 pr-3 text-xs transition-[width] duration-200"
              />
            </div>
          </form>

          {/* Mobile toggle — <details> native (tanpa JS) */}
          <details className="mnav xl:hidden relative">
            <summary
              className="xl:hidden p-2 rounded-md hover:bg-accent transition-colors cursor-pointer list-none [&::-webkit-details-marker]:hidden"
              aria-label="Buka menu navigasi"
            >
              <I n="Menu" className="mnav-open h-6 w-6" />
              <I n="X" className="mnav-close hidden h-6 w-6" />
            </summary>
            <div className="absolute right-0 top-full mt-1 w-[min(92vw,420px)] border border-border rounded-2xl bg-background/95 backdrop-blur-md shadow-2xl max-h-[calc(100vh-6rem)] overflow-y-auto scrollbar-thin">
              <nav className="px-4 py-4 flex flex-col gap-1" aria-label="Navigasi mobile">
                <div className="flex items-center justify-between gap-3 pb-3 mb-2 border-b">
                  <form action="/" method="get" className="flex items-center" aria-label="Ganti bahasa">
                    <select name="lang" aria-label="Pilih bahasa" className="h-8 rounded-full border border-border/80 bg-background pl-3 pr-2 text-xs font-semibold">
                      <option value="id">ID — Indonesia</option>
                      <option value="en">EN — English</option>
                      <option value="ar">AR — العربية</option>
                      <option value="zh">ZH — 中文</option>
                      <option value="es">ES — Español</option>
                      <option value="fr">FR — Français</option>
                      <option value="hi">HI — हिन्दी</option>
                      <option value="ja">JA — 日本語</option>
                      <option value="ko">KO — 한국어</option>
                      <option value="pt">PT — Português</option>
                      <option value="ru">RU — Русский</option>
                      <option value="th">TH — ไทย</option>
                      <option value="tr">TR — Türkçe</option>
                      <option value="vi">VI — Tiếng Việt</option>
                    </select>
                    <noscript><button type="submit" className="ml-1 text-xs font-bold">OK</button></noscript>
                  </form>
                  <a href={WA_LINK} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm font-medium text-primary">
                    <I n="PhoneCall" className="h-4 w-4" />
                    0812-6999-9910
                  </a>
                </div>

                {GROUPS.map((group) => (
                  <details key={group.id} className="group/m border-b border-border/60 last:border-b-0">
                    <summary className="px-3 py-3 text-sm font-semibold cursor-pointer list-none flex items-center justify-between [&::-webkit-details-marker]:hidden">
                      <L id={group.label[0]} en={group.label[1]} />
                      <I n="ChevronDown" className="h-4 w-4 text-muted-foreground group-open/m:rotate-180 transition-transform" />
                    </summary>
                    <ul className="flex flex-col gap-0.5 pb-2">
                      {(group.columns
                        ? group.columns.flatMap((c) => c.items)
                        : group.items ?? []
                      ).map((item) => (
                        <li key={item.href + item.label[0]}>
                          <a href={item.href} className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent transition-colors">
                            <I n={item.icon} className="mt-0.5 h-4 w-4 shrink-0 text-primary/80" />
                            <span><L id={item.label[0]} en={item.label[1]} /></span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </details>
                ))}

                <form action="/pencarian" method="get" role="search" className="mt-3">
                  <div className="relative">
                    <I n="Search" className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      name="q"
                      placeholder="Cari izin, KBLI, panduan…"
                      aria-label="Cari layanan, panduan, dan kode KBLI"
                      className="h-10 w-full rounded-full border border-border/80 bg-background pl-9 pr-3 text-sm"
                    />
                  </div>
                </form>

                <div className="mt-4 flex flex-col gap-2.5">
                  <a href="/checkout" className="flex items-center justify-center gap-1.5 h-10 rounded-full border border-primary/40 text-primary font-semibold text-sm">
                    <I n="Wallet" className="h-4 w-4" />
                    <L id="Pesan & Bayar Langsung" en="Order & Pay Now" />
                  </a>
                  <a href="/konsultasi" className="flex items-center justify-center gap-1.5 h-10 rounded-full bg-primary text-primary-foreground font-semibold text-sm">
                    <I n="Sparkles" className="h-4 w-4" />
                    <L id="Konsultasi Gratis" en="Free Consultation" />
                  </a>
                </div>
              </nav>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
