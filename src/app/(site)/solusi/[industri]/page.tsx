import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Building2, CheckCircle2, ShieldCheck, Timer, Sparkles } from "lucide-react";
import { INDUSTRIES, resolveIndustriService } from "@/lib/solusi-industri";
import { fmtRupiah } from "@/lib/pricing";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /solusi/[industri] (ROADMAP-99 langkah 20)
// 5 landing vertikal statis (SSG): pain point khas industri,
// rekomendasi layanan yang DI-RESOLVE dari katalog resmi
// (harga server-truth), kewajiban pasca-terbit, FAQ + JSON-LD.
// ============================================================

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ industri: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ industri: string }> }): Promise<Metadata> {
  const { industri: slug } = await params;
  const ind = INDUSTRIES.find((i) => i.slug === slug);
  if (!ind) return { title: "Solusi industri tidak ditemukan" };
  const title = `Perizinan ${ind.name} — Pain, Layanan & Biaya (Lengkap)`;
  const description = `${ind.pains[0].title} dan ${ind.pains[1].title.toLowerCase()}? Lihat layanan perizinan yang benar-benar dibutuhkan industri ${ind.name.toLowerCase()} beserta estimasi biaya & waktu — langsung bisa dipesan.`;
  return {
    title,
    description,
    keywords: [`perizinan ${ind.name.toLowerCase()}`, `izin usaha ${ind.name.toLowerCase()}`, `surat izin ${ind.name.toLowerCase()}`, "biaya izin industri"],
    alternates: langAlternates(`/solusi/${ind.slug}`),
    openGraph: {
      images: [{ url: ogImageUrl({ title: `Perizinan ${ind.name} — PusatPerizinan.com` }), width: 1200, height: 630, alt: `Perizinan ${ind.name}` }],
      title,
      description,
      url: `/solusi/${ind.slug}`,
    },
  };
}

export default async function SolusiIndustriPage({ params }: { params: Promise<{ industri: string }> }) {
  const { industri: slug } = await params;
  const ind = INDUSTRIES.find((i) => i.slug === slug);
  if (!ind) notFound();

  const services = ind.codes.map((c) => resolveIndustriService(c)).filter((s): s is NonNullable<typeof s> => s !== null);
  const total = services.reduce((acc, s) => acc + s.price, 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: `Perizinan ${ind.name}`,
        url: `/solusi/${ind.slug}`,
        provider: { "@type": "Organization", name: "PusatPerizinan.com", url: "https://pusatperizinan.com" },
        areaServed: "ID",
        description: ind.intro,
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "IDR",
          lowPrice: Math.min(...services.map((s) => s.price), 0),
          highPrice: Math.max(...services.map((s) => s.price), 0),
          offerCount: services.length,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: ind.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <Link href="/solusi" className="hover:text-primary">Solusi Industri</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">{ind.name}</span>
          </nav>
          <span className="text-4xl" aria-hidden>{ind.emoji}</span>
          <h1 className="mt-3 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Perizinan <span className="text-gradient-brand">{ind.name}</span> — yang benar-benar dibutuhkan
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">{ind.intro}</p>
        </div>
      </section>

      {/* PAIN POINTS */}
      <section aria-labelledby="pain-heading" className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        <h2 id="pain-heading" className="text-xl font-bold mb-4">3 pain point yang paling sering kami dengar</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {ind.pains.map((p, idx) => (
            <div key={p.title} className="rounded-xl border bg-card p-4">
              <p className="text-xs font-bold text-primary">{String(idx + 1).padStart(2, "0")}</p>
              <h3 className="mt-1 text-sm font-bold leading-snug">{p.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* REKOMENDASI LAYANAN — harga server-truth dari katalog */}
      <section aria-labelledby="svc-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-10">
        <h2 id="svc-heading" className="text-xl font-bold mb-1">Layanan yang biasanya dibutuhkan {ind.name}</h2>
        <p className="text-xs text-muted-foreground mb-4">Harga = fee jasa konsultan kami, langsung dari katalog resmi — biaya resmi negara/notaris ditagih terpisah.</p>
        <ul className="space-y-2.5">
          {services.map((s) => (
            <li key={s.code}>
              <Link
                href={`/layanan/${s.slug}`}
                className="group flex flex-col gap-2 rounded-xl border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-sm sm:flex-row sm:items-center"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold">{s.name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[11px] text-muted-foreground">
                    <span className="font-mono font-bold text-primary">{s.code}</span>
                    <span className="inline-flex items-center gap-1"><Timer className="h-3 w-3" aria-hidden /> {s.estimate}</span>
                    <span>{s.category}</span>
                  </span>
                </span>
                <span className="shrink-0 sm:text-right">
                  <span className="block text-base font-extrabold text-primary">{fmtRupiah(s.price)}</span>
                  {s.normalPrice > s.price && <span className="text-[11px] text-muted-foreground line-through">{fmtRupiah(s.normalPrice)}</span>}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        {total > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4">
            <p className="text-sm">
              <strong>Estimasi total paket inti {ind.name}:</strong>{" "}
              <span className="font-extrabold text-primary">{fmtRupiah(total)}</span>
              <span className="ml-1 text-xs text-muted-foreground">({services.length} layanan)</span>
            </p>
            <Link href="/kalkulator-kebutuhan" className="text-xs font-bold text-primary hover:underline">
              Sesuaikan dengan kondisimu di kalkulator →
            </Link>
          </div>
        )}
      </section>

      {/* PASCA TERBIT */}
      <section aria-labelledby="after-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-10">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 md:p-6">
          <h2 id="after-heading" className="flex items-center gap-2 text-lg font-bold">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden /> Izin terbit — lalu apa?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{ind.afterLaunch}</p>
          <Link href="/kepatuhan-pro" className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:underline">
            <Sparkles className="h-4 w-4" aria-hidden /> Jaga dengan KepatuhanPRO — trial 7 hari gratis
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-16">
        <h2 id="faq-heading" className="text-xl font-bold mb-4">Pertanyaan umum {ind.name}</h2>
        <div className="space-y-3">
          {ind.faq.map((f) => (
            <details key={f.q} className="rounded-xl border bg-card p-4">
              <summary className="cursor-pointer text-sm font-bold marker:content-none">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 flex items-start gap-1.5 text-xs text-muted-foreground">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
          Kasusmu lebih spesifik? <Link href="/konsultasi" className="font-semibold text-primary hover:underline">Konsultasi gratis 15 menit</Link> — tanpa jualan keras.
        </p>
      </section>

      {/* Nav antar industri */}
      <section className="border-t">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-6">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground">
            <Building2 className="h-3.5 w-3.5" aria-hidden /> Industri lain
          </p>
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.filter((i) => i.slug !== ind.slug).map((i) => (
              <Link key={i.slug} href={`/solusi/${i.slug}`} className="rounded-full border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground">
                {i.emoji} {i.name}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
