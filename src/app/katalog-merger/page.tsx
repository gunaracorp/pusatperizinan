import type { Metadata } from "next";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { langAlternates } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import {
  KATALOG_MERGER_KBLI,
  KATALOG_MERGER_LAYANAN,
  MERGER_KBLI_SLUG_BY_CODE,
  MERGER_KATEGORI,
  MERGER_META,
  MERGER_SEKSI,
  MERGER_STATS,
} from "@/lib/katalog-merger";
import { KatalogMergerBrowser } from "./katalog-merger-browser";

// ============================================================
// PUSATPERIZINAN.COM — /katalog-merger (Task 75, v1.44.0)
// Union 1.559 kode KBLI 2025 × 500 layanan jasa — merger
// "super lengkap" dua katalog dengan pemetaan berprovenance.
// Halaman statis (prerender) — data digenerate dari CSV 500
// + Excel Katalog-WA-1559 + kurasi seksi repo.
// ============================================================

export const metadata: Metadata = {
  title: "Katalog Merger Super Lengkap — 1.559 KBLI 2025 × 500 Layanan Jasa",
  description:
    "Katalog gabungan PusatPerizinan.com: seluruh 1.559 kode KBLI 2025 (harga jasa, kompetitor, izin khusus) digabung 500 layanan jasa konsultan (harga & diskon) — dengan pemetaan berprovenance. Cari, filter per seksi, konsultasi gratis.",
  keywords: [
    "katalog merger KBLI 2025",
    "daftar 1559 kode KBLI",
    "katalog 500 layanan konsultan",
    "harga jasa perizinan lengkap",
    "katalog layanan pusatperizinan",
  ],
  alternates: langAlternates("/katalog-merger"),
  openGraph: {
    title: "Katalog Merger Super Lengkap — 1.559 KBLI × 500 Layanan Jasa",
    description:
      "Katalog gabungan terlengkap: KBLI 2025 resmi + layanan jasa konsultan perizinan, pajak & penempatan PMI — harga transparan, pemetaan berprovenance.",
    url: "/katalog-merger",
    type: "article",
    siteName: "PusatPerizinan.com",
    locale: "id_ID",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "Katalog Merger PusatPerizinan.com — 1.559 KBLI 2025 × 500 Layanan Jasa",
  description:
    "Union katalog: seluruh kode KBLI 2025 (Peraturan BPS No. 7/2025) dengan harga jasa katalog WA + kompetitor, digabung 500 layanan jasa konsultan dengan harga & diskon, dan pemetaan berprovenance antar katalog.",
  url: `${SITE_URL}/katalog-merger`,
  creator: { "@type": "Organization", name: "PusatPerizinan.com", url: SITE_URL },
  temporalCoverage: MERGER_META.generated,
  license: `${SITE_URL}/syarat-ketentuan`,
};

export default function KatalogMergerPage() {
  const st = MERGER_STATS;
  const stats = [
    { label: "Kode KBLI 2025", value: st.kbli.toLocaleString("id-ID") },
    { label: "Layanan jasa", value: st.layanan.toLocaleString("id-ID") },
    { label: "Kategori layanan", value: String(st.kategoriLayanan.length) },
    { label: "Seksi KBLI", value: "21" },
  ];

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Header */}
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Kembali ke beranda">
            <img src="/logo-icon.png" alt="Logo PusatPerizinan.com" className="h-8 w-8" />
            <span className="font-bold text-[15px] tracking-tight">
              Pusat<span className="text-primary">Perizinan</span>
              <span className="text-gold">.com</span>
            </span>
          </Link>
          <Link
            href="/konsultasi"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:shadow-md min-h-[44px]"
          >
            Konsultasi Gratis
          </Link>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-transparent to-gold/5 border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <Link href="/katalog" className="hover:text-primary">Katalog</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">Merger Super Lengkap</span>
          </nav>
          <div className="flex items-center gap-2 mb-3">
            <Badge className="bg-primary/10 text-primary border border-primary/20">Union Katalog Terlengkap</Badge>
            <Badge variant="outline" className="text-muted-foreground">Diperbarui {MERGER_META.generated}</Badge>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-balance max-w-3xl leading-tight">
            Katalog Merger Super Lengkap — {st.kbli.toLocaleString("id-ID")} KBLI 2025 × {st.layanan} Layanan Jasa
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-3xl leading-relaxed">
            Dua katalog menjadi satu: seluruh kode KBLI 2025 resmi (harga jasa, band kompetitor, izin khusus) digabung
            katalog 500 layanan jasa konsultan (harga &amp; diskon) — lengkap dengan pemetaan berprovenance antar katalog
            (eksplisit, kurasi tim, tematik, kandidat nama). Cari di bawah, atau unduh Excel lengkapnya.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Statistik katalog merger" className="border-b bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border bg-card px-4 py-3">
              <p className="text-2xl font-extrabold text-primary">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Browser */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <KatalogMergerBrowser
          kbli={KATALOG_MERGER_KBLI}
          layanan={KATALOG_MERGER_LAYANAN}
          seksi={MERGER_SEKSI.map((s) => ({ letter: s.letter, name: s.name }))}
          kategori={MERGER_KATEGORI}
          slugByCode={MERGER_KBLI_SLUG_BY_CODE}
        />
      </section>

      {/* Metodologi */}
      <section aria-labelledby="metode-heading" className="border-t bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <h2 id="metode-heading" className="text-xl font-bold mb-3">Metodologi Pemetaan (berprovenance)</h2>
          <div className="grid gap-4 md:grid-cols-2 text-sm text-muted-foreground">
            <div className="rounded-xl border bg-card p-4">
              <p className="font-semibold text-foreground mb-1">Sumber data</p>
              <ul className="list-disc pl-4 space-y-1">
                {MERGER_META.sumber.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
            <div className="rounded-xl border bg-card p-4">
              <p className="font-semibold text-foreground mb-1">Metode</p>
              <p>{MERGER_META.metode}</p>
            </div>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Harga jasa adalah rekomendasi/mulai dari — bukan tarif resmi pemerintah. PNBP, notaris, dan biaya pihak
            ketiga ditagihkan terpisah sesuai kebutuhan. Versi Excel lengkap tersedia via tim kami.
          </p>
        </div>
      </section>
    </main>
  );
}
