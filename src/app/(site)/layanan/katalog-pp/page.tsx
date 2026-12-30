import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Globe2,
  Landmark,
  LayoutGrid,
  MapPin,
  PhoneCall,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";
import {
  V5_KATEGORI_HUBS,
  V5_LOKASI_HUBS,
  V5_NASIONAL_COUNT,
  V5_PRICE_MIN,
  V5_TOTAL,
  v5ItemsForKategori,
} from "@/lib/katalog-v5-hubs";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /layanan/katalog-pp (Task 103, v1.71.0)
// ------------------------------------------------------------
// Indeks MASTER menu layanan baru: satu halaman yang memuat seluruh
// 25 kategori + 39 lokasi katalog v5 (2.306 halaman, kode PP-XXXX)
// — titik masuk resmi dari header mega-menu, footer & sitemap.
// Server component murni: SEO aman, nol client JS.
// ============================================================

const fmtIdr = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

/** Harga jasa terendah satu kategori — cache Map agar Math.min tak diulang per render. */
const KATEGORI_PRICE_MIN: Map<string, number> = new Map(
  V5_KATEGORI_HUBS.map((k) => [
    k.folder,
    Math.min(...v5ItemsForKategori(k.folder).map((e) => e.price)),
  ]),
);

const PAGE_TITLE = `Katalog PP — ${V5_TOTAL.toLocaleString("id-ID")} Layanan per Kategori & Provinsi`;
const PAGE_DESC = `Jelajahi ${V5_TOTAL.toLocaleString("id-ID")} layanan pengurusan perizinan & legalitas (kode PP-XXXX) ${SITE_NAME} per ${V5_KATEGORI_HUBS.length} kategori dan ${V5_LOKASI_HUBS.length - 1} provinsi + nasional — harga mulai ${fmtIdr(V5_PRICE_MIN)}, pilih lokasi Anda, konsultasi gratis.`;

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  keywords: [
    "katalog layanan perizinan",
    "jasa perizinan per provinsi",
    "layanan per kategori",
    "kode pp-xxxx",
    "konsultan perizinan 38 provinsi",
  ],
  alternates: langAlternates("/layanan/katalog-pp"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: `Katalog ${V5_TOTAL.toLocaleString("id-ID")} Layanan ${SITE_NAME}` }), width: 1200, height: 630, alt: PAGE_TITLE }],
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: "/layanan/katalog-pp",
    type: "website",
    siteName: SITE_NAME,
    locale: "id_ID",
  },
};

const BREADCRUMBS = [
  { name: "Beranda", href: "/" },
  { name: "Layanan", href: "/layanan" },
  { name: "Katalog PP", href: "/layanan/katalog-pp" },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: BREADCRUMBS.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.name,
      item: `${SITE_URL}${b.href}`,
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: PAGE_TITLE,
    description: PAGE_DESC,
    url: `${SITE_URL}/layanan/katalog-pp`,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  },
  {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${V5_KATEGORI_HUBS.length} Kategori Katalog PP — ${SITE_NAME}`,
    numberOfItems: V5_KATEGORI_HUBS.length,
    itemListElement: V5_KATEGORI_HUBS.map((k, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: k.name,
      url: `${SITE_URL}${k.href}`,
    })),
  },
];

const STATS = [
  { label: "Halaman layanan baru", value: V5_TOTAL.toLocaleString("id-ID"), icon: Landmark },
  { label: "Kategori lengkap", value: `${V5_KATEGORI_HUBS.length}`, icon: LayoutGrid },
  { label: "Provinsi + nasional", value: `${V5_LOKASI_HUBS.length}`, icon: MapPin },
  { label: "Layanan tanpa batas provinsi", value: V5_NASIONAL_COUNT.toLocaleString("id-ID"), icon: Globe2 },
];

export default function KatalogPPIndexPage() {
  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Mini header — menyatu dgn /layanan */}
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Kembali ke beranda">
            <img src="/logo-icon.png" alt={`Logo ${SITE_NAME}`} width={32} height={32} className="h-8 w-8" />
            <span className="font-bold text-[15px] tracking-tight">
              Pusat<span className="text-primary">Perizinan</span>
              <span className="text-gold">.com</span>
            </span>
          </Link>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo, saya ingin konsultasi layanan Katalog PP PusatPerizinan.com")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:shadow-md min-h-[44px]"
          >
            <PhoneCall className="h-4 w-4" aria-hidden />
            Konsultasi Gratis
          </a>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-transparent to-gold/5 border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
              <ol className="flex flex-wrap items-center gap-1.5">
                {BREADCRUMBS.map((b, i) => {
                  const isLast = i === BREADCRUMBS.length - 1;
                  return (
                    <li key={b.href} className="flex items-center gap-1.5">
                      {i > 0 && <span aria-hidden>/</span>}
                      {isLast ? (
                        <span className="font-medium text-foreground" aria-current="page">{b.name}</span>
                      ) : (
                        <Link href={b.href} className="hover:text-primary transition-colors">{b.name}</Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="flex items-center gap-2 mb-3">
              <Badge className="bg-primary/10 text-primary border border-primary/20">
                <Sparkles className="h-3 w-3 mr-1" aria-hidden /> Katalog Terbaru — Kode PP-XXXX
              </Badge>
            </div>
          </Reveal>
          <Reveal delay={0.16}>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-balance max-w-3xl leading-tight">
              Katalog {V5_TOTAL.toLocaleString("id-ID")} Layanan — Pilih Kategori & Provinsi Anda
            </h1>
          </Reveal>
          <Reveal delay={0.24}>
            <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-3xl leading-relaxed">
              Menu layanan terlengkap situs ini: {V5_TOTAL.toLocaleString("id-ID")} halaman layanan pengurusan perizinan,
              legalitas & sertifikasi yang baru saja diterbitkan — dari pendirian badan usaha, NIB & OSS-RBA, pajak,
              pangan-halal-BPOM, sampai transportasi & kepabeanan. Pilih kategorinya di bawah, lalu pilih provinsi tempat
              usaha Anda beroperasi — harga jasa mulai {fmtIdr(V5_PRICE_MIN)} dan tercantum transparan di tiap halaman.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Statistik katalog PP" className="border-b bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <s.icon className="h-5 w-5 text-primary" aria-hidden />
              </div>
              <div>
                <p className="text-xl font-extrabold leading-none">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Kategori */}
      <section id="kategori" aria-labelledby="kategori-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 scroll-mt-24">
        <Reveal>
          <h2 id="kategori-heading" className="flex items-center gap-2 text-xl md:text-2xl font-bold mb-2">
            <LayoutGrid className="h-6 w-6 text-primary" aria-hidden />
            Jelajah per Kategori ({V5_KATEGORI_HUBS.length} Kategori)
          </h2>
          <p className="text-sm md:text-base text-muted-foreground mb-6 max-w-3xl">
            Setiap kategori menghimpun seluruh layanan sejenis beserta harga jasa & kode item resmi —
            klik untuk melihat daftar lengkapnya.
          </p>
        </Reveal>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {V5_KATEGORI_HUBS.map((k, i) => (
            <Reveal key={k.folder} delay={Math.min((i % 9) * 0.06, 0.36)} className="h-full">
              <Link
                href={k.href}
                className="group flex h-full flex-col rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary" className="text-[10px] uppercase tracking-wide shrink-0">
                    {k.count.toLocaleString("id-ID")} layanan
                  </Badge>
                  <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-primary" aria-hidden />
                </div>
                <h3 className="mt-2.5 font-semibold leading-snug group-hover:text-primary transition-colors">
                  {k.name}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Mulai {fmtIdr(KATEGORI_PRICE_MIN.get(k.folder) ?? 0)}
                </p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Lokasi */}
      <section id="lokasi" aria-labelledby="lokasi-heading" className="border-t bg-card/30 scroll-mt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <Reveal>
            <h2 id="lokasi-heading" className="flex items-center gap-2 text-xl md:text-2xl font-bold mb-2">
              <MapPin className="h-6 w-6 text-primary" aria-hidden />
              Jelajah per Provinsi ({V5_LOKASI_HUBS.length} Lokasi)
            </h2>
            <p className="text-sm md:text-base text-muted-foreground mb-6 max-w-3xl">
              Layanan diserahkan koordinasi {V5_LOKASI_HUBS.length - 1} DPMPTSP provinsi & kementerian teknis —
              pilih lokasi usaha Anda, tanda tangan bisa elektronik tanpa datang ke kantor. Pada tiap halaman provinsi
              tersedia {V5_KATEGORI_HUBS.length} kategori layanan siap pilih.
            </p>
          </Reveal>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {V5_LOKASI_HUBS.map((l, i) => (
              <Reveal key={l.slug} delay={Math.min((i % 8) * 0.05, 0.3)} className="h-full">
                <Link
                  href={l.href}
                  className="group flex h-full items-center justify-between gap-2 rounded-xl border bg-card px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold leading-snug group-hover:text-primary transition-colors">
                      {l.name}
                    </span>
                    <span className="text-xs text-muted-foreground">{l.count.toLocaleString("id-ID")} layanan</span>
                  </span>
                  {l.provinsi === null && (
                    <Badge className="bg-gold/15 text-gold border border-gold/30 text-[10px] shrink-0">
                      Se-Indonesia
                    </Badge>
                  )}
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Cara memakai */}
      <section aria-labelledby="cara-heading" className="border-t">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <Reveal>
            <h2 id="cara-heading" className="text-xl md:text-2xl font-bold mb-6">
              Cara Menemukan Layanan yang Tepat
            </h2>
          </Reveal>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                t: "1 · Pilih kategori",
                d: "Tentukan bidang legalitas Anda — badan usaha, pajak, pangan, transportasi, dst. Tiap kategori punya halaman daftar lengkap dengan harga jasa.",
              },
              {
                t: "2 · Pilih provinsi",
                d: "Buka halaman provinsi usaha Anda untuk melihat layanan yang diproses bersama DPMPTSP & kantor kementerian setempat — atau pilih Nasional untuk layanan tanpa batas wilayah.",
              },
              {
                t: "3 · Cari cepat",
                d: "Tahu nama layanannya? Gunakan pencarian di Katalog Layanan — filter kategori & provinsi bekerja seketika tanpa memuat ulang halaman.",
              },
            ].map((c, i) => (
              <Reveal key={c.t} delay={i * 0.08} className="h-full">
                <div className="flex h-full flex-col rounded-xl border bg-card p-5">
                  <h3 className="font-bold text-primary">{c.t}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{c.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-gradient-to-br from-primary/5 to-gold/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 text-center">
          <Reveal>
            <h2 className="text-2xl md:text-3xl font-bold text-balance">
              Sudah tahu layanan yang dibutuhkan? Kami proses sampai terbit.
            </h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
              Konsultasi gratis 15 menit — tim kami cek kelengkapan syarat, kunci estimasi biaya, dan
              mendampingi seluruh proses. Garansi 100% bila gagal karena kesalahan proses kami.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo, saya ingin konsultasi layanan Katalog PP")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 font-semibold text-primary-foreground shadow-md transition-all hover:shadow-lg active:scale-[0.98] min-h-[44px]"
              >
                <PhoneCall className="h-5 w-5" aria-hidden /> Konsultasi Gratis Sekarang
              </a>
              <Link
                href="/layanan#katalog-pp"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-primary/30 bg-card px-6 py-3.5 font-semibold shadow-sm transition-all hover:border-primary active:scale-[0.98] min-h-[44px]"
              >
                <Search className="h-5 w-5 text-primary" aria-hidden /> Buka Pencarian Interaktif
              </Link>
            </div>
            <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden />
              Harga pada katalog adalah jasa konsultan — biaya resmi pemerintah dihitung terpisah & dikunci di penawaran resmi.
            </p>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

