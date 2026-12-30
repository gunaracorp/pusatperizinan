import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, PhoneCall, Search, Sparkles, ArrowRight, TrendingDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { KBLI_PAGES, KBLI_CATEGORIES, KBLI_TOTAL } from "@/lib/kbli-catalog";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { KbliBrowser } from "./kbli-browser";
import { KbliRecommender } from "@/components/catalog/kbli-recommender";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Database KBLI 2025 — Kode Bidang Usaha, Izin & Pajak",
    description: `Database ${KBLI_TOTAL}+ KBLI terlengkap: arti kode, tingkat risiko, izin yang dibutuhkan, kewajiban pajak & cara pengurusan via OSS-RBA. Cari KBLI untuk usaha Anda — konsultasi gratis.`,
    keywords: [
      "kbli 2025",
      "database kbli",
      "kbli berapa untuk",
      "kode kbli usaha",
      "kbli dan izinnya",
      "kbli pajak",
    ],
    // M04: canonical absolut + hreflang id-ID/x-default
    alternates: langAlternates("/kbli"),
    openGraph: {
    images: [{ url: ogImageUrl({ title: "Database KBLI 2025 — PusatPerizinan.com" }), width: 1200, height: 630, alt: "Database KBLI 2025 — PusatPerizinan.com" }],
  
      title: "Database KBLI 2025 — PusatPerizinan.com",
      description: `${KBLI_TOTAL}+ KBLI dengan izin, risiko & pajak lengkap per kode. Cari bidang usaha Anda sekarang.`,
      url: "/kbli",
    },
  };
}

export default function KbliCatalogPage() {
  // P1 (Task 77): 1.559 kartu TIDAK lagi dikirim sebagai props RSC —
  // data berat diambil KbliBrowser on-demand dari /api/kbli-index.
  // Jalur crawl tetap ada: seksi di bawah merender link halaman KBLI
  // per seksi secara server-side (diprerender penuh di HTML awal).
  const seksiEntries = KBLI_CATEGORIES.map((c) => {
    const first = KBLI_PAGES.find((p) => p.category.id === c.id);
    return first ? { id: c.id, name: c.name, icon: c.icon, slug: first.slug, code: first.code } : null;
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Kembali ke beranda">
            <img src="/logo-icon.png" alt="Logo PusatPerizinan.com" width={32} height={32} className="h-8 w-8" />
            <span className="font-bold text-[15px] tracking-tight">
              Pusat<span className="text-primary">Perizinan</span>
              <span className="text-gold">.com</span>
            </span>
          </Link>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Halo, saya ingin konsultasi pemilihan KBLI untuk usaha saya")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:shadow-md min-h-[44px]"
          >
            <PhoneCall className="h-4 w-4" aria-hidden />
            Konsultasi Gratis
          </a>
        </div>
      </div>

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/5 via-transparent to-gold/5 border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">KBLI</span>
          </nav>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <Badge className="bg-primary/10 text-primary border border-primary/20">
              <BookOpen className="h-3 w-3 mr-1" aria-hidden /> Database Terlengkap
            </Badge>
            <Badge variant="outline" className="border-primary/20 text-primary">
              {KBLI_TOTAL} Kode · {KBLI_CATEGORIES.length} Seksi A–U · Resmi Peraturan BPS No. 7/2025
            </Badge>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-balance max-w-3xl leading-tight">
            Database KBLI 2025 — {KBLI_TOTAL} Kode Bidang Usaha
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Cari kode KBLI usaha Anda: arti, tingkat risiko, izin yang dibutuhkan, kewajiban pajak, dan insentif UMKM — semua dalam satu halaman per kode.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/roadmap"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:shadow-lg"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Bingung KBLI apa? Coba AI Roadmap
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/kbli/benchmark-harga"
              className="inline-flex items-center gap-2 rounded-full border-2 border-primary/30 bg-card px-5 py-2.5 text-sm font-semibold shadow-sm transition-all hover:border-primary"
            >
              <TrendingDown className="h-4 w-4 text-primary" aria-hidden /> Benchmark Harga Konsultan 2026
            </Link>
            <Link
              href="/kalkulator-pajak"
              className="inline-flex items-center gap-2 rounded-full border-2 border-primary/30 bg-card px-5 py-2.5 text-sm font-semibold shadow-sm transition-all hover:border-primary"
            >
              <Search className="h-4 w-4 text-primary" aria-hidden /> Hitung Pajak Usaha
            </Link>
          </div>
        </div>
      </section>

      {/* ROADMAP-99 langkah 55 — rekomendasi KBLI cerdas (deskripsi bebas → kode cocok) */}
      <section aria-labelledby="rekom-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10">
        <h2 id="rekom-heading" className="sr-only">Rekomendasi KBLI dari deskripsi usaha</h2>
        <KbliRecommender />
      </section>

      {/* Browser (data 1.559 kode via fetch on-demand /api/kbli-index) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <KbliBrowser categories={KBLI_CATEGORIES.map((c) => ({ id: c.id, name: c.name, icon: c.icon }))} />
      </section>

      {/* Peta seksi server-rendered — jalur crawl ke halaman per kode tetap hidup di HTML awal */}
      <section aria-labelledby="seksi-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10">
        <h2 id="seksi-heading" className="text-lg font-bold mb-3">
          Jelajah {KBLI_CATEGORIES.length} Seksi KBLI 2025
        </h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {seksiEntries.map((s) => (
            <Link
              key={s.id}
              href={`/kbli/${s.slug}`}
              className="group flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm transition-all hover:border-primary/40 hover:shadow-sm"
            >
              <span aria-hidden className="text-base">{s.icon}</span>
              <span className="font-mono text-xs font-bold text-primary shrink-0">{s.code}</span>
              <span className="truncate text-muted-foreground group-hover:text-foreground">Seksi {s.name}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
