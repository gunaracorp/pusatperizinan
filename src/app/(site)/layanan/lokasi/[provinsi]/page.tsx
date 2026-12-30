import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  Globe2,
  LayoutGrid,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Reveal } from "@/components/motion/reveal";
import {
  V5_KATEGORI_HUBS,
  V5_LOKASI_HUBS,
  v5ItemsForLokasi,
  v5LokasiHub,
} from "@/lib/katalog-v5-hubs";
import { PROVINCE_GEO } from "@/lib/geo";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { LEGAL_ENTITY, SITE_NAME, SITE_URL } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /layanan/lokasi/[provinsi] (Task 103)
// ------------------------------------------------------------
// 39 hub lokasi katalog v5: 38 provinsi + 1 "Nasional (Se-Indonesia)".
// Daftar lengkap layanan per wilayah + JSON-LD Service dengan
// areaServed (State + GeoCoordinates ISO 3166-2:ID) — menyatu dgn
// pola HubPage wilayah (v1.13.0). Statis penuh, nol client JS.
// ============================================================

const fmtIdr = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export function generateStaticParams(): { provinsi: string }[] {
  return V5_LOKASI_HUBS.map((l) => ({ provinsi: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ provinsi: string }>;
}): Promise<Metadata> {
  const { provinsi } = await params;
  const hub = v5LokasiHub(provinsi);
  if (!hub) return {};
  const items = v5ItemsForLokasi(hub.provinsi);
  const priceMin = Math.min(...items.map((e) => e.price));
  const title = hub.provinsi === null
    ? `Layanan Nasional — ${items.length} Layanan Pengurusan Se-Indonesia`
    : `Layanan ${hub.provinsi} — ${items.length} Layanan Pengurusan Resmi 2026`;
  const description = hub.provinsi === null
    ? `${items.length} layanan pengurusan perizinan & legalitas berlaku nasional tanpa batas provinsi — mulai ${fmtIdr(priceMin)}, syarat lengkap, pendampingan hingga terbit oleh ${SITE_NAME}.`
    : `Jasa pengurusan perizinan & legalitas usaha di ${hub.provinsi}: ${items.length} layanan (kode PP-XXXX) mulai ${fmtIdr(priceMin)} — koordinasi DPMPTSP & kementerian teknis, garansi proses 100% oleh ${SITE_NAME}.`;
  return {
    title,
    description,
    keywords: [
      `jasa perizinan ${hub.provinsi === null ? "indonesia" : hub.provinsi.toLowerCase()}`,
      `pengurusan izin usaha ${hub.provinsi === null ? "se-indonesia" : hub.provinsi.toLowerCase()}`,
      "kode pp-xxxx",
      "konsultan perizinan provinsi",
    ],
    alternates: langAlternates(`/layanan/lokasi/${hub.slug}`),
    openGraph: {
      images: [{ url: ogImageUrl({ title: `Layanan ${hub.provinsi === null ? "Nasional" : hub.provinsi} (${items.length} Layanan)`, subtitle: "Koordinasi DPMPTSP & kementerian teknis — garansi proses 100%.", category: "Layanan per Provinsi" }), width: 1200, height: 630, alt: title }],
      title,
      description,
      url: `/layanan/lokasi/${hub.slug}`,
      type: "website",
      siteName: SITE_NAME,
      locale: "id_ID",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl({ title: `Layanan ${hub.provinsi === null ? "Nasional" : hub.provinsi} (${items.length} Layanan)`, category: "Layanan per Provinsi" })],
    },
  };
}

export default async function LokasiPPPage({
  params,
}: {
  params: Promise<{ provinsi: string }>;
}) {
  const { provinsi } = await params;
  const hub = v5LokasiHub(provinsi);
  if (!hub) notFound();

  const isNasional = hub.provinsi === null;
  const items = v5ItemsForLokasi(hub.provinsi);
  const priceMin = Math.min(...items.map((e) => e.price));
  const priceMax = Math.max(...items.map((e) => e.price));
  const geo = PROVINCE_GEO[hub.slug];

  const breadcrumbs = [
    { name: "Beranda", href: "/" },
    { name: "Layanan", href: "/layanan" },
    { name: "Katalog PP", href: "/layanan/katalog-pp" },
    { name: isNasional ? "Nasional" : hub.provinsi!, href: hub.href },
  ];

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        item: `${SITE_URL}${b.href}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${items.length} layanan ${isNasional ? "nasional" : hub.provinsi}`,
      numberOfItems: items.length,
      itemListElement: items.slice(0, 100).map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: e.name,
        url: `${SITE_URL}/layanan/${e.slug}`,
      })),
    },
  ];

  // Service + OfferCatalog per lokasi — pola HubPage wilayah v1.13.0
  // (areaServed State + GeoCoordinates; nasional memakai Country).
  jsonLd.push({
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}${hub.href}#service`,
    name: `Layanan Pengurusan Perizinan ${isNasional ? "Nasional" : hub.provinsi} — ${SITE_NAME}`,
    serviceType: "Pengurusan perizinan usaha & konsultan legalitas",
    description: isNasional
      ? `${items.length} layanan pengurusan perizinan berlaku nasional — mulai ${fmtIdr(priceMin)}.`
      : `${items.length} layanan pengurusan perizinan di ${hub.provinsi} — mulai ${fmtIdr(priceMin)}.`,
    provider: {
      "@type": "Organization",
      name: LEGAL_ENTITY,
      url: `${SITE_URL}/`,
    },
    areaServed: isNasional
      ? { "@type": "Country", name: "Indonesia" }
      : {
          "@type": "State",
          name: hub.provinsi!,
          ...(geo
            ? {
                identifier: geo.region,
                geo: {
                  "@type": "GeoCoordinates",
                  latitude: geo.lat,
                  longitude: geo.lng,
                },
              }
            : {}),
        },
    url: `${SITE_URL}${hub.href}`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `Katalog layanan ${isNasional ? "nasional" : hub.provinsi}`,
      itemListElement: items.slice(0, 40).map((e) => ({
        "@type": "Offer",
        price: e.price,
        priceCurrency: "IDR",
        url: `${SITE_URL}/layanan/${e.slug}`,
        itemOffered: {
          "@type": "Service",
          name: e.name,
          url: `${SITE_URL}/layanan/${e.slug}`,
        },
      })),
    },
  });

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Mini header */}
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
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Halo, saya ingin konsultasi layanan perizinan ${isNasional ? "nasional" : "di " + hub.provinsi}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:shadow-md min-h-[44px]"
          >
            <PhoneCall className="h-4 w-4" aria-hidden />
            Konsultasi Gratis
          </a>
        </div>
      </div>

      <article className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 md:py-14">
        <Reveal>
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-1.5">
              {breadcrumbs.map((b, i) => {
                const isLast = i === breadcrumbs.length - 1;
                return (
                  <li key={b.href} className="flex items-center gap-1.5">
                    {i > 0 && <ChevronRight className="h-3 w-3 opacity-50" aria-hidden />}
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
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge className="bg-primary/10 text-primary border border-primary/20">
              <Sparkles className="h-3 w-3 mr-1" aria-hidden /> Kode PP-XXXX
            </Badge>
            <Badge variant="outline" className="border-gold/40 bg-gold/10 text-gold text-[11px]">
              {items.length.toLocaleString("id-ID")} layanan
            </Badge>
            {isNasional && (
              <Badge variant="outline" className="border-primary/30 text-[11px]">
                <Globe2 className="h-3 w-3 mr-1" aria-hidden /> Tanpa batas provinsi
              </Badge>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.16}>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-balance leading-tight">
            {isNasional
              ? `Layanan Nasional — ${items.length} Layanan Tanpa Batas Provinsi`
              : `Layanan ${hub.provinsi} — ${items.length} Pilihan Pengurusan Resmi`}
          </h1>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-4 text-base md:text-lg text-muted-foreground max-w-3xl leading-relaxed space-y-3.5">
            <p>
              {isNasional ? (
                <>
                  {items.length.toLocaleString("id-ID")} layanan pengurusan yang prosesnya{" "}
                  <strong className="text-foreground">tidak terikat lokasi usaha</strong> — legalitas diterbitkan
                  kementerian/lembaga pusat (OSS-RBA, DJKI, Kemenag, BSSN, dan seterusnya), sehingga bisa
                  dikerjakan dari provinsi mana pun di Indonesia. Harga jasa mulai {fmtIdr(priceMin)} hingga{" "}
                  {fmtIdr(priceMax)}.
                </>
              ) : (
                <>
                  Untuk usaha yang beroperasi di <strong className="text-foreground">{hub.provinsi}</strong>, kami
                  siap memproses {items.length.toLocaleString("id-ID")} layanan legalitas (kode PP-XXXX) — dari
                  pendirian badan usaha & NIB OSS-RBA sampai izin sektoral daerah. Harga jasa mulai{" "}
                  {fmtIdr(priceMin)} hingga {fmtIdr(priceMax)}, diproses koordinasi DPMPTSP {hub.provinsi} dan
                  kantor kementerian teknis setempat.
                </>
              )}
            </p>
            <p>
              Tanda tangan dokumen bisa <strong className="text-foreground">elektronik</strong> atau kirim-terima
              berkasm — tidak perlu datang ke kantor kami. Setiap layanan memuat syarat lengkap, alur proses,
              dan estimasi waktu terbit; pekerjaan didampingi konsultan hingga dokumen resmi terbit dengan{" "}
              <strong className="text-foreground">garansi 100% bila gagal karena kesalahan proses kami</strong>.
            </p>
          </div>
        </Reveal>

        {/* Daftar layanan lokasi */}
        <h2 className="mt-10 text-xl font-bold mb-5 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" aria-hidden />
          Daftar {items.length} Layanan {isNasional ? "Nasional" : `di ${hub.provinsi}`}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((e, i) => (
            <Reveal key={e.slug} delay={Math.min((i % 9) * 0.05, 0.3)} className="h-full">
              <Link
                href={`/layanan/${e.slug}`}
                className="group flex h-full flex-col rounded-xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[11px] text-muted-foreground shrink-0">{e.kode ?? ""}</span>
                  <Badge variant="secondary" className="text-[10px] uppercase tracking-wide shrink-0 max-w-[60%] truncate">
                    {e.kategori}
                  </Badge>
                </div>
                <h3 className="mt-2 font-semibold text-sm leading-snug group-hover:text-primary transition-colors">
                  {e.name}
                </h3>
                <div className="mt-auto flex items-center justify-between pt-3 text-xs">
                  <span className="font-semibold text-primary">Mulai {fmtIdr(e.price)}</span>
                  <span className="inline-flex items-center gap-1 text-muted-foreground group-hover:text-primary transition-colors">
                    Detail <ArrowRight className="h-3 w-3" aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* Tautan silang kategori */}
        <section className="mt-10" aria-labelledby="lokasi-kategori">
          <Reveal>
            <h2 id="lokasi-kategori" className="flex items-center gap-2 text-lg font-bold mb-4">
              <LayoutGrid className="h-5 w-5 text-primary" aria-hidden />
              Pilih Berdasarkan Kategori ({V5_KATEGORI_HUBS.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {V5_KATEGORI_HUBS.map((k) => (
                <Link
                  key={k.folder}
                  href={k.href}
                  className="rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
                >
                  {k.name} ({k.count})
                </Link>
              ))}
            </div>
          </Reveal>
        </section>

        {/* Tautan silang provinsi lain */}
        <section className="mt-10" aria-labelledby="lokasi-lain">
          <Reveal>
            <h2 id="lokasi-lain" className="text-lg font-bold mb-4">
              Lokasi Lain ({V5_LOKASI_HUBS.length - 1})
            </h2>
            <div className="flex flex-wrap gap-2">
              {V5_LOKASI_HUBS.filter((l) => l.slug !== hub.slug).map((l) => (
                <Link
                  key={l.slug}
                  href={l.href}
                  className="rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
                >
                  {l.name}
                </Link>
              ))}
            </div>
          </Reveal>
        </section>

        {/* CTA */}
        <section className="mt-12 rounded-2xl border bg-gradient-to-br from-primary/5 to-gold/5 p-6 md:p-8 text-center">
          <Reveal>
            <h2 className="text-xl md:text-2xl font-bold text-balance">
              Siap mengurus legalitas {isNasional ? "usaha Anda" : `usaha di ${hub.provinsi}`}?
            </h2>
            <p className="mt-2 text-sm md:text-base text-muted-foreground max-w-xl mx-auto">
              Konsultasi gratis — kami cek izin yang wajib untuk kegiatan usaha Anda, susun roadmap, dan kunci
              estimasi biaya sebelum pengerjaan dimulai.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Halo, saya ingin konsultasi layanan perizinan ${isNasional ? "nasional" : "di " + hub.provinsi}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-md transition-all hover:shadow-lg active:scale-[0.98] min-h-[44px]"
              >
                <PhoneCall className="h-5 w-5" aria-hidden /> Konsultasi Gratis
              </a>
              <Link
                href="/layanan/katalog-pp"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-primary/30 bg-card px-6 py-3 font-semibold shadow-sm transition-all hover:border-primary active:scale-[0.98] min-h-[44px]"
              >
                Lihat Semua Kategori
              </Link>
            </div>
            <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden />
              Harga adalah jasa konsultan — biaya resmi pemerintah dihitung terpisah & dikunci di penawaran resmi.
            </p>
          </Reveal>
        </section>
      </article>
    </main>
  );
}
