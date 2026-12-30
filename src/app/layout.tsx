import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { SeoJsonLd } from "@/components/landing/seo-jsonld";
import { Analytics } from "@/components/landing/analytics";
import { FloatingWhatsApp } from "@/components/landing/floating-whatsapp";
import { ActivityFeed } from "@/components/landing/activity-feed";
import { CookieConsent } from "@/components/landing/cookie-consent";
import { BottomNav } from "@/components/landing/bottom-nav";
import { SwRegister } from "@/components/seo/sw-register";
import { RefCapture } from "@/components/seo/ref-capture";
import { THEME_INIT_SCRIPT } from "@/lib/theme-init";
import { ScrollProgress } from "@/components/seo/scroll-progress";
import VitalsReporter from "@/components/seo/vitals-reporter";
import { WebMcpTools } from "@/components/webmcp/webmcp-tools";
import { LanguageProvider } from "@/lib/i18n/language-provider";
import { SITE_URL, LEGAL_ENTITY } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// PERF-13 (Task 109): Geist Mono hanya dipakai 5 halaman internal
// (tanda-tangan order, pelacakan, tools afiliasi, wizard, chart admin) —
// preload:false menghapus <link rel=preload> font mono dari HEAD SEMUA
// halaman publik (homepage tidak pernah memakainya). Font tetap terload
// on-demand di halaman yang benar-benar pakai (CSS var tetap terdefinisi).
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// ============================================================
// GOOGLE ANALYTICS 4 — G-KMZRQJQXCB (ROADMAP-99 langkah 72, v1.49.0)
// Loader gtag.js PINDAH ke <Analytics /> (client) yang kini berada
// DI BELAKANG persetujuan cookie UU PDP — tanpa consent, script
// pihak ketiga tidak dimuat (fail-closed). Fallback hardcode
// G-KMZRQJQXCB dipindah ke Analytics; NEXT_PUBLIC_GA_ID bisa menimpa.
// Event konversi yang mengalir otomatis dari komponen situs:
//   generate_lead  (hero, lead-form, final-cta, kalkulator, kontak)
//   sign_up        (kursus email)
//   chat_message   (AI chat RIZKI)
//   whatsapp_click (tombol WhatsApp mengambang)
// ============================================================

// ============================================================
// PUSATPERIZINAN.COM — Metadata SEO Supercharged
// Dibangun untuk mendominasi pencarian perizinan Indonesia
// ============================================================



export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "PusatPerizinan.com — Jasa Pengurusan Perizinan Usaha #1 Indonesia | NIB, PT, CV, Halal, BPOM, PBG/SLF, AMDAL",
    template: "%s | PusatPerizinan.com",
  },
  description:
    "Konsultan perizinan usaha terbaik Indonesia: NIB 1 hari, pendirian PT 3 hari, sertifikasi halal, izin BPOM/PIRT, PBG & SLF, izin lingkungan, PMA, izin umroh (PPIU) & haji (PPIH), registrasi IATA, izin usaha Arab Saudi (MISA), RKAB tambang. Melayani 38 provinsi & 514 kabupaten/kota. Panduan perizinan terlengkap + AI checker + kalkulator biaya gratis. Kantor SCBD se-lantai Bursa Efek Indonesia. Garansi 100% uang kembali bila gagal karena kesalahan kami.",
  keywords: [
    // inti layanan
    "jasa perizinan usaha", "jasa pengurusan izin usaha", "konsultan perizinan", "konsultan izin usaha",
    "jasa pendirian PT", "biaya pendirian PT", "cara mendirikan PT", "syarat pendirian PT",
    "jasa pendirian CV", "biaya pendirian CV", "syarat pendirian CV",
    "jasa pendirian PMA", "pendirian PMA untuk asing", "syarat PMA Indonesia",
    // NIB & OSS
    "cara membuat NIB", "biaya NIB", "syarat NIB", "NIB online", "NIB tanpa badan usaha",
    "OSS RBA", "cara daftar OSS", "sertifikat standar", "level risiko KBLI", "OSS beli",
    // sertifikasi produk
    "sertifikasi halal", "biaya sertifikasi halal", "cara daftar sertifikat halal", "SEHATI halal",
    "izin BPOM", "cara daftar BPOM", "PIRT online", "biaya PIRT", "izin edar produk",
    "CPPOB", "sertifikat CPPOB home industry",
    // bangunan & lingkungan
    "PBG online", "cara mengurus PBG", "SLF gedung", "biaya SLF", "pengganti IMB",
    "AMDAL", "UKL UPL", "SPPL online", "biaya AMDAL", "izin lingkungan usaha",
    // sektor
    "izin usaha kuliner", "izin kafe", "izin restoran", "izin klinik", "SIA klinik", "izin apotek",
    "TDAU pariwisata", "izin travel", "izin tambang", "IUP", "IUPK", "izin ekspor impor",
    "izin konstruksi", "SBU konstruksi", "izin logistik", "TDUP",
    // travel ibadah & aviasi & internasional
    "izin umroh", "izin haji", "syarat izin umroh", "biaya izin umroh", "PPIU", "PPIH", "SIPU", "SPPU",
    "izin travel umroh", "cara jadi PPIU", "registrasi IATA", "akreditasi IATA", "IATA agent Indonesia",
    // kampanye sertifikasi PPIU (Task 54)
    "sertifikasi PPIU", "sertifikasi PPIU 2026", "biaya sertifikasi PPIU", "harga sertifikasi PPIU",
    "kewajiban sertifikasi PPIU", "PPIU tidak sertifikasi dibekukan", "izin PPIU dibekukan",
    "LSUHK", "sertifikasi LSUHK", "KMA 1251 tahun 2021", "PMHU 2 tahun 2026", "Kemenhaj",
    "konsultan sertifikasi PPIU", "konsultan sertifikasi BPW PPIU", "jasa sertifikasi PPIU",
    "sertifikasi PPIU murah", "cara daftar sertifikasi PPIU", "persyaratan sertifikasi PPIU",
    "pembayaran QRIS sertifikasi PPIU", "izin umrah terkena pembekuan", "daftar PPIU dibekukan",
    "izin usaha arab saudi", "MISA license", "MISA saudi arabia", "buka usaha di arab saudi", "commercial registration saudi",
    "RKAB", "RKAB 3 tahunan", "perpanjangan IUP", "izin jual batubara", "MODI minerba", "izin pertambangan",
    // jangkauan
    "konsultan perizinan se indonesia", "jasa perizinan 38 provinsi", "perizinan 514 kabupaten kota",
    // pajak
    "NPWP usaha", "PPh final 0.5", "pajak UMKM", "SPPKP", "pengukuhan PKP", "LKPM",
    // KBLI & panduan
    "KBLI", "cari KBLI usaha", "daftar KBLI", "KBLI terlaris", "panduan perizinan",
    "izin usaha", "legalitas usaha", "legalitas UMKM", "urus izin murah",
    // blog & content hub
    "blog perizinan", "artikel perizinan usaha", "panduan perizinan lengkap", "kursus email perizinan gratis",
    "panduan NIB 2026", "biaya pendirian PT 2026", "syarat izin usaha 2026", "pusat pengetahuan perizinan",
    // lokasi
    "konsultan perizinan jakarta", "jasa perizinan SCBD", "konsultan izin jakarta selatan",
    "jasa perizinan bandung", "jasa perizinan surabaya", "jasa perizinan bali", "perizinan PMA bali",
    // brand
    "pusat perizinan", "pusatperizinan", "pusatperizinan.com",
  ],
  authors: [{ name: "PusatPerizinan.com", url: SITE_URL }],
  creator: "PusatPerizinan.com",
  publisher: LEGAL_ENTITY,
  alternates: {
    canonical: "/",
    // M04 (audit): hreflang id-ID + x-default — situs satu bahasa (i18n via
    // client-side ?lang=), sinyal ini menegaskan bahasa kanonikal ke mesin
    // pencari tanpa risiko duplikat. Halaman dengan generateMetadata sendiri
    // memakai langAlternates() dari src/lib/seo.ts (pola yang sama).
    languages: {
      "id-ID": SITE_URL,
      "x-default": SITE_URL,
    },
    // RSS feed blog — jalur penemuan konten tambahan (reader, agregator, GNews)
    types: { "application/rss+xml": "/feed.xml" },
  },
  category: "Business Legal Services",
  robots: {
    index: true,
    follow: true,
    // Root max-* dibaca non-Google (Bing, Perplexity, Yandex) — snippet &
    // preview gambar maksimal untuk jawaban AI & kartu berbagi.
    "max-snippet": -1,
    "max-image-preview": "large",
    "max-video-preview": -1,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/logo-icon.png",
    shortcut: "/logo-icon.png",
    apple: "/logo-icon.png",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: SITE_URL,
    siteName: "PusatPerizinan.com",
    title: "PusatPerizinan.com — Urus Semua Izin Usaha, Tinggal Terima Beres",
    description:
      "Konsultan perizinan #1 Indonesia dari kantor SCBD. NIB 1 hari, PT 3 hari, Halal, BPOM, PBG/SLF, AMDAL, PMA, Izin Umroh/Haji (PPIU/PPIH), IATA, Arab Saudi (MISA), RKAB tambang — garansi 100% bila gagal karena kesalahan kami. Melayani 38 provinsi & 514 kabupaten/kota.",
    images: [
      {
        url: "/og-pusatperizinan.png",
        width: 1440,
        height: 736,
        alt: "PusatPerizinan.com — Urus Izin Usaha, Tinggal Beres. Konsultan Perizinan #1 Indonesia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PusatPerizinan.com — Konsultan Perizinan Usaha #1 Indonesia",
    description:
      "NIB 1 hari, PT 3 hari, garansi 100% bila gagal karena kesalahan kami. Panduan perizinan terlengkap Indonesia + Cek Izin AI gratis.",
    images: ["/og-pusatperizinan.png"],
  },
  formatDetection: {
    telephone: true,
    address: true,
    email: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        {/* PERF-10: penanda "js" untuk progressive enhancement — sistem
            scroll-reveal CSS (.io-reveal) hanya menyembunyikan elemen bila
            JS hidup; tanpa JS (reader/crawler mati-JS) konten selalu
            terlihat. Script satu baris, eksekusi sebelum paint pertama. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add("js")`,
          }}
        />
        {/* ROADMAP-99 langkah 56 (v1.60.0): mode gelap tanpa kilatan —
            class .dark + colorScheme dipasang SEBELUM paint pertama,
            dari localStorage pp-theme atau prefers-color-scheme. */}
        <script
          dangerouslySetInnerHTML={{
            __html: THEME_INIT_SCRIPT,
          }}
        />
        {/* PERF-17: pemulihan bahasa tersimpan SEBELUM paint — memasang
            data-lang di <html> dari localStorage pp-lang sehingga teks
            dua bahasa pada section server component (dual-render id+en
            via CSS [data-lang-if]) langsung tampil bahasa yang benar di
            paint pertama tanpa layout shift. Default (tanpa localStorage)
            tetap Indonesia — konsisten dengan PERF-14 (kunjungan pertama
            tidak pernah swap bahasa). */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var l=localStorage.getItem("pp-lang");if(l&&l==="en")document.documentElement.setAttribute("data-lang","en")}catch(e){}`,
          }}
        />
        {/* RESOURCE HINTS — PERF-16 (v1.81.0): preconnect ke
            googletagmanager.com & clarity.ms DIHAPUS. Insight PSI
            "Origin yang dihubungkan sebelumnya — prakoneksi yang tidak
            digunakan": GA4 & Clarity dimuat lazyOnload DI BELAKANG
            persetujuan cookie UU PDP (sering kali tak pernah dimuat
            selama trace), sehingga preconnect-nya sia-sia dan justru
            ditandai audit. Turunkan ke dns-prefetch (murah, tak
            ditandai); koneksi penuh dibuat otomatis saat script benar-
            benar aktif. */}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.clarity.ms" />
        <link rel="dns-prefetch" href="https://wa.me" />
        {/* CATATAN AUDIT: canonical hardcode DIHAPUS — sebelumnya menyebabkan
            canonical GANDA di semua 2.830 halaman (hardcode homepage vs canonical
            per-halaman dari generateMetadata). Homepage kini memakai canonical
            dari alternates.canonical di atas. */}
        {/* M25 (audit): verifikasi Search Console via env — set
            NEXT_PUBLIC_GSC_VERIFICATION=<token> tanpa perlu ubah kode. */}
        {/* WEBMASTER TOOLS MASTER: verifikasi kepemilikan lintas mesin
            pencari (Google #1, lalu Bing/Yandex, Baidu, Naver, Seznam).
            Semua via env — tanpa token, tag tidak dirender.
            Task 107 (v1.75.0 "Pintu Utara"): Yandex kini AKTIF DEFAULT —
            kode fb505a25f403f701 (Yandex Webmaster, properti
            https://pusatperizinan.com) tertanam sebagai fallback sehingga
            meta tag muncul di seluruh halaman tanpa set env panel.
            NEXT_PUBLIC_YANDEX_VERIFICATION tetap bisa menimpa utk rotasi. */}
        {([
          ["google-site-verification", process.env.NEXT_PUBLIC_GSC_VERIFICATION],
          ["msvalidate.01", process.env.NEXT_PUBLIC_BING_VERIFICATION],
          ["yandex-verification", process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || "fb505a25f403f701"],
          ["baidu-site-verification", process.env.NEXT_PUBLIC_BAIDU_VERIFICATION],
          ["naver-site-verification", process.env.NEXT_PUBLIC_NAVER_VERIFICATION],
          ["seznam-wmt", process.env.NEXT_PUBLIC_SEZNAM_VERIFICATION],
        ] as const).map(([name, content]) =>
          content ? <meta key={name} name={name} content={content} /> : null
        )}
        {/* M05 (audit): geo default kantor pusat SCBD — halaman berlokasi
            (/layanan/<layanan>-<provinsi>, dst.) menimpa dengan geoMetaForSlug()
            dari src/lib/geo.ts via metadata.other di generateMetadata masing-masing. */}
        <meta name="geo.region" content="ID-JK" />
        <meta name="geo.placename" content="Jakarta Selatan" />
        <meta name="geo.position" content="-6.2249;106.809" />
        <meta name="ICBM" content="-6.2249, 106.809" />
        {/* GA4 DATA LAYER STUB — tetap INLINE di <head> (±200 byte, biaya
            nol): setiap trackEvent() sebelum gtag.js tiba antre di
            dataLayer dan otomatis di-replay saat script-nya aktif. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}`,
          }}
        />
        {/* Task 110: ARD manifest (Agentic Resource Discovery) — kategori
            "Agentic Browsing" Lighthouse 13.3+ menemukan manifest via
            <link rel="ai-catalog"> / <link rel="ard"> / /.well-known/*.
            File lolos ConformanceTester ARD resmi (7 entri nyata). */}
        <link rel="ai-catalog" href="/.well-known/ai-catalog.json" />
        <link rel="ard" href="/.well-known/ard.json" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {/* ROADMAP-99 langkah 72 (UU PDP): GA4/Clarity kini di-behind
            persetujuan cookie — komponen <Analytics /> (client, di bawah)
            memuat gtag.js lazyOnload HANYA setelah consent "granted";
            tanpa keputusan → tanpa script pihak ketiga (fail-closed).
            Data layer stub di <head> tetap: event trackEvent() yang
            lebih dulu antre & replay otomatis saat script aktif. */}
        <LanguageProvider>
          {/* ROADMAP-99 langkah 56 (WCAG AA): skip-link keyboard-first —
              target #konten-utama; terlihat saat focus, tak mengganggu visual. */}
          <a
            href="#konten-utama"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[70] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-foreground focus:shadow-lg"
          >
            Langsung ke konten utama
          </a>
          {/* v1.60.0 — bar progres baca di puncak halaman (GPU, ringan). */}
          <ScrollProgress />
          <div id="konten-utama" tabIndex={-1}>
            {children}
          </div>
          <SeoJsonLd />
          <Analytics />
          <VitalsReporter />
          <Toaster />
          {/* ROADMAP-99 langkah 5: Floating WhatsApp CTA sitewide —
              komponen menyembunyikan dirinya di /, /admin, /webmaster,
              /checkout (lihat floating-whatsapp.tsx). */}
          <FloatingWhatsApp />
          {/* ROADMAP-99 langkah 46: Live activity feed (data nyata
              ter-anonimkan; sembunyi di /, /admin, /webmaster, /checkout). */}
          <ActivityFeed />
          {/* ROADMAP-99 langkah 72: banner persetujuan cookie UU PDP —
              keputusan pengunjung menentukan pemuatan analytics. */}
          <CookieConsent />
          {/* ROADMAP-99 langkah 60: bottom navigation mobile (sembunyi
              sendiri di /checkout, /admin, /webmaster). */}
          <BottomNav />
          {/* ROADMAP-99 langkah 57: PWA offline shell — SW hanya
              terdaftar di production build. */}
          <SwRegister />
          {/* ROADMAP-99 langkah 77: tangkap ?ref=KODE afiliator —
              atribusi 90 hari di perangkat, tak merender apa pun. */}
          <RefCapture />
          {/* Task 109 (v1.76.0 "Kilat"): WebMCP — daftarkan tool baca-saja
              HANYA bila browser mendukung navigator.modelContext; browser
              lain no-op total (progressive enhancement, tanpa console error). */}
          <WebMcpTools />
        </LanguageProvider>
      </body>
    </html>
  );
}
