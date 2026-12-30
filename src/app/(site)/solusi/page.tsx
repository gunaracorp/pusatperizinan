import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { INDUSTRIES } from "@/lib/solusi-industri";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /solusi (HUB)
// ROADMAP-99 langkah 20: 5 landing vertikal industri — konstruksi,
// F&B, klinik, logistik, digital. Halaman ini jalur crawl ke semua
// detail; tiap industri punya pain & paket khusus.
// ============================================================

export const metadata: Metadata = {
  title: "Solusi Per Industri — Konstruksi, F&B, Klinik, Logistik, Digital",
  description:
    "Perizinan beda tiap industri: lihat pain point khas, layanan yang benar-benar dibutuhkan, dan estimasi biaya untuk konstruksi, F&B, klinik, logistik, dan usaha digital — harga langsung dari katalog resmi.",
  alternates: langAlternates("/solusi"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Solusi Perizinan Per Industri — PusatPerizinan.com" }), width: 1200, height: 630, alt: "Solusi Perizinan Per Industri" }],
    title: "Solusi Perizinan Per Industri",
    description: "Pain & paket khusus per industri — konstruksi, F&B, klinik, logistik, digital.",
    url: "/solusi",
  },
};

export default function SolusiHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Solusi Perizinan Per Industri",
    url: "/solusi",
    hasPart: INDUSTRIES.map((i) => ({ "@type": "WebPage", name: `Perizinan ${i.name}`, url: `/solusi/${i.slug}` })),
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">Solusi Industri</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <Building2 className="h-3.5 w-3.5" aria-hidden /> Per Industri
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Industri beda, <span className="text-gradient-brand">izinnya beda</span> — inilah yang benar-benar dibutuhkan
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Kami rangkum pain point khas tiap industri, layanan yang paling sering dibutuhkan, dan estimasi biayanya — harga langsung dari katalog resmi, bukan kutipan tebak.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((i) => (
            <Link
              key={i.slug}
              href={`/solusi/${i.slug}`}
              className="group flex flex-col rounded-2xl border bg-card p-5 transition-all hover:border-primary/40 hover:shadow-md"
            >
              <span className="text-3xl" aria-hidden>{i.emoji}</span>
              <h2 className="mt-2 text-lg font-bold">{i.name}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">{i.intro}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary">
                Lihat solusi {i.name} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
          <Link
            href="/kalkulator-kebutuhan"
            className="group flex flex-col justify-between rounded-2xl border border-primary/30 bg-primary/5 p-5 transition-all hover:shadow-md"
          >
            <div>
              <h2 className="text-lg font-bold">Industrimu tidak ada?</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                Jawab 4 pertanyaan di Kalkulator Kebutuhan Usaha — rekomendasi izin paling relevan untuk kasus spesifikmu.
              </p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary">
              Buka kalkulator <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
