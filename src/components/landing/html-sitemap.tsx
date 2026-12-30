// PERF-17/18 (v1.84.0 → v1.85.0): peta situs HTML di beranda kini
// SERVER COMPONENT RINGKAS. Versi lama merender SELURUH daftar
// (36 layanan + 16 panduan + 8 artikel + 38 provinsi ≈ 126 KB HTML,
// 39% beranda) — menghambat FCP/LCP/SI di jaringan lambat. Kini
// direktori berbasis HUB: tautan ke halaman direktori lengkap
// (/peta-situs, /layanan, /panduan, /blog, /wilayah, /kbli) + pilihan
// utama. Ribuan tautan internal tetap ada: halaman /peta-situs penuh,
// footer sitewide, dan sitemap.xml.
// Interaksi "open-guide" DIHAPUS dari beranda — link panduan kini
// navigasi nyata ke /panduan/[id] (SEO & UX lebih baik, nol JS).
import { I } from "@/components/icons/icons";
import { Badge } from "@/components/ui/badge";
import { SERVICES } from "@/lib/landing-data";
import { PERMIT_GUIDES } from "@/lib/seo-content";
import Link from "next/link";
import { BLOG_ARTICLES } from "@/lib/blog-content";
import { KBLI_PAGES_COUNT } from "@/lib/kbli-count";
import { T } from "@/lib/i18n/server-text";

// ============================================================
// PUSATPERIZINAN.COM — Peta Situs HTML (ringkas, hub-first)
// ============================================================

const TOOLS = [
  { label: "AI Roadmap 12 Bulan", href: "/roadmap" },
  { label: "Kalkulator Pajak", href: "/kalkulator-pajak" },
  { label: "Database KBLI", href: "/kbli" },
  { label: "AI Cek Dokumen (Foto)", href: "/cek-dokumen" },
  { label: "Perbandingan Badan Usaha", href: "/bandingkan" },
  { label: "Lowongan Kerja", href: "/lowongan-kerja" },
  { label: "Testimoni Klien 4,9/5", href: "/testimoni" },
  { label: "Virtual Office 48 Lokasi", href: "/virtual-office" },
  { label: "Direktori Kanal Resmi", href: "/kanal-resmi" },
  { label: "Cek Izin AI", href: "/cek-izin" },
  { label: "Kursus Email 7 Hari", href: "/#kursus" },
  { label: "Konsultasi Gratis", href: "/#konsultasi" },
];

export function HtmlSitemap() {
  const topServices = SERVICES.slice(0, 8);
  const topGuides = PERMIT_GUIDES.slice(0, 8);
  const topArticles = BLOG_ARTICLES.slice(0, 5);

  return (
    <section
      id="peta-situs"
      className="cv-fold py-16 md:py-20 bg-secondary/40 scroll-mt-20 border-t border-border/60"
      aria-label="Peta situs dan direktori konten"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
            <I n="Globe2" className="h-3.5 w-3.5 mr-1.5" />
            Peta Situs
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <T k="sitemapT1" /> <span className="text-gradient-brand"><T k="sitemapTHigh" /></span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            <T k="sitemapSub" />
          </p>
        </div>

        {/* Stat strip */}
        <div className="mt-7 flex flex-wrap justify-center gap-2.5">
          {[
            { n: "12.300+", l: "Halaman" },
            { n: `${KBLI_PAGES_COUNT}`, l: "KBLI" },
            { n: `${PERMIT_GUIDES.length}`, l: "Panduan" },
            { n: `${BLOG_ARTICLES.length}`, l: "Artikel" },
            { n: "38", l: "Provinsi" },
            { n: "2.830+", l: "Halaman SEO" },
          ].map((s) => (
            <Badge
              key={s.l}
              variant="outline"
              className="rounded-full border-border bg-card px-3.5 py-1.5 text-xs font-semibold"
            >
              <strong className="text-primary">{s.n}</strong>
              <span className="ml-1 text-muted-foreground font-normal">{s.l}</span>
            </Badge>
          ))}
        </div>

        {/* Grid direktori — hub-first */}
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Kolom 1: Layanan */}
          <nav aria-label="Direktori layanan" className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold">
              <I n="Landmark" className="h-4 w-4 text-primary" />
              Layanan Perizinan
            </h3>
            <ul className="mt-3.5 space-y-2">
              {topServices.map((s) => (
                <li key={s.id}>
                  <a href={`/layanan/${s.id}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                    {s.title}
                  </a>
                </li>
              ))}
              <li><a href="/layanan/kategori/pajak" className="text-[13px] font-semibold text-primary hover:underline">Jasa Pajak &amp; Perpajakan →</a></li>
              <li><a href="/layanan/kategori/kerja-luar-negeri" className="text-[13px] font-semibold text-primary hover:underline">Kerja Luar Negeri (PMI) →</a></li>
              <li><a href="/layanan" className="text-[13px] font-semibold text-primary hover:underline">Semua layanan (direktori penuh) →</a></li>
              <li><a href="/layanan/katalog-pp" className="text-[13px] font-semibold text-primary hover:underline">Katalog PP — 2.306 layanan →</a></li>
            </ul>
          </nav>

          {/* Kolom 2: Panduan */}
          <nav aria-label="Direktori panduan" className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold">
              <I n="FileText" className="h-4 w-4 text-primary" />
              Panduan Mendalam
            </h3>
            <ul className="mt-3.5 space-y-2">
              {topGuides.map((g) => (
                <li key={g.id}>
                  <Link href={`/panduan/${g.id}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                    {g.name}
                  </Link>
                </li>
              ))}
              <li><Link href="/panduan" className="text-[13px] font-semibold text-primary hover:underline">Semua panduan (direktori penuh) →</Link></li>
              <li><Link href="/kbli" className="text-[13px] font-semibold text-primary hover:underline">Database kode KBLI →</Link></li>
            </ul>
          </nav>

          {/* Kolom 3: Artikel */}
          <nav aria-label="Direktori artikel blog" className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold">
              <I n="BookOpen" className="h-4 w-4 text-primary" />
              Artikel Blog
            </h3>
            <ul className="mt-3.5 space-y-2">
              {topArticles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                    {a.title}
                  </Link>
                </li>
              ))}
              <li><Link href="/blog" className="text-[13px] font-semibold text-primary hover:underline">Semua artikel →</Link></li>
              <li><Link href="/glosarium" className="text-[13px] font-semibold text-primary hover:underline">Glosarium 200+ istilah →</Link></li>
            </ul>
          </nav>

          {/* Kolom 4: Wilayah + situs penuh */}
          <nav aria-label="Direktori wilayah" className="rounded-2xl border border-border/60 bg-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-extrabold">
              <I n="MapPin" className="h-4 w-4 text-primary" />
              Jangkauan 38 Provinsi
            </h3>
            <ul className="mt-3.5 space-y-2">
              <li><a href="/wilayah" className="text-[13px] text-foreground/75 hover:text-primary transition-colors">Direktori 38 provinsi &amp; 514 kab/kota</a></li>
              <li><a href="/layanan/katalog-pp#lokasi" className="text-[13px] text-foreground/75 hover:text-primary transition-colors">Cari layanan per provinsi</a></li>
              <li><a href="/layanan/wilayah/jakarta" className="text-[13px] text-foreground/75 hover:text-primary transition-colors">DKI Jakarta</a></li>
              <li><a href="/layanan/wilayah/jawa-barat" className="text-[13px] text-foreground/75 hover:text-primary transition-colors">Jawa Barat (Bandung)</a></li>
              <li><a href="/layanan/wilayah/jawa-timur" className="text-[13px] text-foreground/75 hover:text-primary transition-colors">Jawa Timur (Surabaya)</a></li>
              <li><a href="/layanan/wilayah/bali" className="text-[13px] text-foreground/75 hover:text-primary transition-colors">Bali</a></li>
              <li><a href="/peta-situs" className="text-[13px] font-semibold text-primary hover:underline">Peta situs lengkap (semua URL) →</a></li>
            </ul>
          </nav>
        </div>

        {/* Alat gratis */}
        <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/5 to-gold/5 p-5">
          <p className="flex items-center gap-2 text-sm font-bold">
            <I n="Wrench" className="h-4.5 w-4.5 text-primary" />
            Alat Gratis untuk Anda:
          </p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {TOOLS.map((t) => (
              <a
                key={t.href}
                href={t.href}
                className="rounded-full bg-primary px-4.5 py-2 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 hover:shadow-primary/40 transition-shadow"
              >
                {t.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
