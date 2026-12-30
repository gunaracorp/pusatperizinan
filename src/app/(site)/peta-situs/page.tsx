import type { Metadata } from "next";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  BookOpen,
  FileText,
  Globe2,
  Landmark,
  MapPin,
  Wrench,
  Languages,
} from "lucide-react";
import { SERVICES } from "@/lib/landing-data";
import { PERMIT_GUIDES } from "@/lib/seo-content";
import { BLOG_ARTICLES } from "@/lib/blog-content";
import { ISLANDS, PROVINCES } from "@/lib/coverage-data";
import { TAX_ALL } from "@/lib/tax-services";
import { PMI_B2B_SERVICES, PMI_B2C_SERVICES, PMI_COUNTRIES } from "@/lib/pmi-services";
import { slugify } from "@/lib/catalog/utils";
import { KBLI_PAGES_COUNT } from "@/lib/kbli-count";
import { SITE_URL } from "@/lib/site";

// ============================================================
// PUSATPERIZINAN.COM — PETA SITUS HTML (halaman direktori penuh)
// PERF-18 (v1.85.0): direktori internal-link powerhouse pindah dari
// beranda ke halaman ini (URL baru, crawlable, SEO tetap utuh).
// Beranda kini memakai versi ringkas hub-first (html-sitemap.tsx)
// yang menaut ke halaman ini.
// ============================================================

export const metadata: Metadata = {
  title: "Peta Situs — Direktori Lengkap Layanan, Panduan & Wilayah",
  description:
    "Direktori lengkap PusatPerizinan.com: 12.300+ halaman layanan perizinan, jasa pajak, kerja luar negeri, panduan mendalam per izin, artikel blog, dan jangkauan 38 provinsi & 514 kabupaten/kota.",
  alternates: { canonical: "/peta-situs" },
  robots: { index: true, follow: true },
};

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

export default function PetaSitusPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/peta-situs`,
    name: "Peta Situs PusatPerizinan.com",
    description: "Direktori lengkap seluruh halaman layanan, panduan, artikel & wilayah.",
    isPartOf: { "@type": "WebSite", name: "PusatPerizinan.com", url: SITE_URL },
  };

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main className="flex-1">
        <section id="peta-situs" className="py-16 md:py-20 bg-secondary/40 border-t border-border/60" aria-label="Peta situs dan direktori konten">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
                <Globe2 className="h-3.5 w-3.5 mr-1.5" />
                Peta Situs
              </Badge>
              <h1 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
                Direktori <span className="text-gradient-brand">Seluruh Konten</span>
              </h1>
              <p className="mt-4 text-muted-foreground">
                Semua konten tersambung dalam satu klik: layanan, panduan, artikel, wilayah — halaman ini adalah peta situs HTML lengkap untuk manusia &amp; mesin pencari.
              </p>
              <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <Languages className="h-3.5 w-3.5 text-primary" aria-hidden /> Konten tersedia dalam 30 bahasa (pilih via switcher di header).
              </p>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-2.5">
              {[
                { n: `${SERVICES.length + TAX_ALL.length + PMI_B2B_SERVICES.length + PMI_B2C_SERVICES.length}`, l: "Layanan" },
                { n: `${KBLI_PAGES_COUNT}`, l: "KBLI" },
                { n: `${PERMIT_GUIDES.length}`, l: "Panduan" },
                { n: `${BLOG_ARTICLES.length}`, l: "Artikel" },
                { n: `${PMI_COUNTRIES.length}`, l: "Negara Tujuan" },
                { n: "38", l: "Provinsi" },
                { n: "2.830+", l: "Halaman SEO" },
              ].map((s) => (
                <Badge key={s.l} variant="outline" className="rounded-full border-border bg-card px-3.5 py-1.5 text-xs font-semibold">
                  <strong className="text-primary">{s.n}</strong>
                  <span className="ml-1 text-muted-foreground font-normal">{s.l}</span>
                </Badge>
              ))}
            </div>

            <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Kolom 1: Layanan */}
              <nav aria-label="Direktori layanan" className="rounded-2xl border border-border/60 bg-card p-5">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <Landmark className="h-4 w-4 text-primary" aria-hidden />
                  Layanan Perizinan
                </h2>
                <ul className="mt-3.5 space-y-2 max-h-[480px] overflow-y-auto scrollbar-thin pr-2">
                  {SERVICES.map((s) => (
                    <li key={s.id}>
                      <Link href={`/layanan/${s.id}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                        {s.title}
                      </Link>
                    </li>
                  ))}
                  {TAX_ALL.map((s) => (
                    <li key={s.id}>
                      <Link href={`/layanan/${s.id}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                        {s.title}
                      </Link>
                    </li>
                  ))}
                  {[...PMI_B2B_SERVICES, ...PMI_B2C_SERVICES].map((s) => (
                    <li key={s.id}>
                      <Link href={`/layanan/${s.id}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                        {s.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Kolom 2: Panduan */}
              <nav aria-label="Direktori panduan" className="rounded-2xl border border-border/60 bg-card p-5">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <FileText className="h-4 w-4 text-primary" aria-hidden />
                  Panduan Mendalam
                </h2>
                <ul className="mt-3.5 space-y-2 max-h-[480px] overflow-y-auto scrollbar-thin pr-2">
                  {PERMIT_GUIDES.map((g) => (
                    <li key={g.id}>
                      <Link href={`/panduan/${g.id}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                        {g.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/panduan" className="text-[13px] font-semibold text-primary hover:underline">
                      Semua panduan →
                    </Link>
                  </li>
                </ul>
              </nav>

              {/* Kolom 3: Artikel */}
              <nav aria-label="Direktori artikel blog" className="rounded-2xl border border-border/60 bg-card p-5">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden />
                  Artikel Blog
                </h2>
                <ul className="mt-3.5 space-y-2 max-h-[480px] overflow-y-auto scrollbar-thin pr-2">
                  {BLOG_ARTICLES.map((a) => (
                    <li key={a.slug}>
                      <Link href={`/blog/${a.slug}`} className="text-[13px] text-foreground/75 hover:text-primary transition-colors">
                        {a.title}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/blog" className="text-[13px] font-semibold text-primary hover:underline">
                      Semua artikel →
                    </Link>
                  </li>
                </ul>
              </nav>

              {/* Kolom 4: Wilayah */}
              <nav aria-label="Direktori wilayah" className="rounded-2xl border border-border/60 bg-card p-5">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <MapPin className="h-4 w-4 text-primary" aria-hidden />
                  Jangkauan 38 Provinsi
                </h2>
                <div className="mt-3.5 max-h-[480px] overflow-y-auto scrollbar-thin pr-2">
                  {ISLANDS.map((island) => (
                    <div key={island} className="mb-3 last:mb-0">
                      <h3 className="text-[10px] font-extrabold uppercase tracking-wider text-primary">{island}</h3>
                      <ul className="mt-1.5 space-y-1.5">
                        {PROVINCES.filter((p) => p.island === island).map((p) => (
                          <li key={p.name}>
                            <Link href={`/layanan/wilayah/${slugify(p.name)}`} className="text-xs text-foreground/70 hover:text-primary transition-colors">
                              {p.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </nav>
            </div>

            {/* Alat gratis */}
            <div className="mt-8 flex flex-col sm:flex-row flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/5 to-gold/5 p-5">
              <p className="flex items-center gap-2 text-sm font-bold">
                <Wrench className="h-4.5 w-4.5 text-primary" aria-hidden />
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
      </main>
      <Footer />
    </div>
  );
}
