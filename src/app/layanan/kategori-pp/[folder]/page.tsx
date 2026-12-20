import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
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
  V5_TOTAL,
  v5ItemsForKategori,
  v5KategoriHub,
  v5LokasiSlug,
} from "@/lib/katalog-v5-hubs";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /layanan/kategori-pp/[folder] (Task 103)
// ------------------------------------------------------------
// 25 hub kategori katalog v5 (kode PP-XXXX): daftar lengkap layanan
// satu bidang legalitas + tautan silang ke 25 kategori & 39 lokasi.
// Statis penuh (generateStaticParams), server component, nol client JS.
// ============================================================

const fmtIdr = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export function generateStaticParams(): { folder: string }[] {
  return V5_KATEGORI_HUBS.map((k) => ({ folder: k.folder }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ folder: string }>;
}): Promise<Metadata> {
  const { folder } = await params;
  const hub = v5KategoriHub(folder);
  if (!hub) return {};
  const items = v5ItemsForKategori(hub.folder);
  const priceMin = Math.min(...items.map((e) => e.price));
  const nProv = new Set(items.map((e) => e.provinsi).filter(Boolean)).size;
  const title = `Layanan ${hub.name} — ${hub.count} Pilihan Pengurusan Resmi`;
  const description = `Jasa pengurusan ${hub.name.toLowerCase()} oleh ${SITE_NAME}: ${hub.count} layanan (kode PP-XXXX) mulai ${fmtIdr(priceMin)}${nProv > 0 ? `, tersedia di ${nProv} provinsi` : ""} — syarat lengkap, pendampingan hingga terbit, garansi proses 100%.`;
  return {
    title,
    description,
    keywords: [
      hub.name.toLowerCase(),
      `jasa ${hub.name.toLowerCase()}`,
      `pengurusan ${hub.name.toLowerCase()}`,
      "kode pp-xxxx",
      `biaya ${hub.name.toLowerCase()}`,
    ],
    alternates: langAlternates(`/layanan/kategori-pp/${hub.folder}`),
    openGraph: {
      images: [{ url: ogImageUrl({ title: `${hub.name} (${hub.count} Layanan)`, subtitle: "Harga transparan · pendampingan hingga terbit · garansi proses 100%.", category: "Katalog PP" }), width: 1200, height: 630, alt: title }],
      title,
      description,
      url: `/layanan/kategori-pp/${hub.folder}`,
      type: "website",
      siteName: SITE_NAME,
      locale: "id_ID",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl({ title: `${hub.name} (${hub.count} Layanan)`, category: "Katalog PP" })],
    },
  };
}

export default async function KategoriPPPage({
  params,
}: {
  params: Promise<{ folder: string }>;
}) {
  const { folder } = await params;
  const hub = v5KategoriHub(folder);
  if (!hub) notFound();

  const items = v5ItemsForKategori(hub.folder);
  const priceMin = Math.min(...items.map((e) => e.price));
  const priceMax = Math.max(...items.map((e) => e.price));
  const provinsiList = [
    ...new Set(items.map((e) => e.provinsi).filter((p): p is string => p !== null)),
  ].sort((a, b) => a.localeCompare(b, "id"));
  const nasionalCount = items.filter((e) => e.provinsi === null).length;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { name: "Beranda", href: "/" },
        { name: "Layanan", href: "/layanan" },
        { name: "Katalog PP", href: "/layanan/katalog-pp" },
        { name: hub.name, href: hub.href },
      ].map((b, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: b.name,
        item: `${SITE_URL}${b.href}`,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `Layanan ${hub.name} — Katalog PP ${SITE_NAME}`,
      url: `${SITE_URL}${hub.href}`,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${hub.count} layanan ${hub.name}`,
      numberOfItems: items.length,
      itemListElement: items.slice(0, 100).map((e, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: e.name,
        url: `${SITE_URL}/layanan/${e.slug}`,
      })),
    },
  ];

  const breadcrumbs = [
    { name: "Beranda", href: "/" },
    { name: "Layanan", href: "/layanan" },
    { name: "Katalog PP", href: "/layanan/katalog-pp" },
    { name: hub.name, href: hub.href },
  ];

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
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Halo, saya ingin konsultasi layanan ${hub.name}`)}`}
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
              {hub.count.toLocaleString("id-ID")} layanan
            </Badge>
          </div>
        </Reveal>

        <Reveal delay={0.16}>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-balance leading-tight">
            Layanan {hub.name} — {hub.count} Pilihan Pengurusan Resmi
          </h1>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-4 text-base md:text-lg text-muted-foreground max-w-3xl leading-relaxed space-y-3.5">
            <p>
              Kategori <strong className="text-foreground">{hub.name}</strong> adalah bagian dari katalog{" "}
              {V5_TOTAL.toLocaleString("id-ID")} layanan PusatPerizinan.com (kode item PP-XXXX) —{" "}
              {hub.count.toLocaleString("id-ID")} layanan pengurusan siap proses dengan harga jasa mulai{" "}
              {fmtIdr(priceMin)} hingga {fmtIdr(priceMax)}. Setiap halaman layanan memuat syarat lengkap,
              alur proses bertahap, estimasi waktu, rincian dokumen yang kami serahkan, serta penjelasan
              instansi penerbit resminya.
            </p>
            <p>
              {provinsiList.length > 0
                ? `${nasionalCount} layanan di kategori ini berlaku nasional tanpa batas provinsi, dan ${items.length - nasionalCount} lainnya diserahkan per wilayah — tersedia untuk ${provinsiList.length} provinsi dari Aceh sampai Papua Pegunungan.`
                : `Seluruh ${items.length} layanan di kategori ini berlaku nasional tanpa batas provinsi — diproses koordinasi kementerian/lembaga pusat.`}{" "}
              Pekerjaan didampingi konsultan berpengalaman: dokumen disusun, di-follow-up, dan diverifikasi
              sampai dokumen resmi terbit. Garansi kami tegas —{" "}
              <strong className="text-foreground">100% bila gagal karena kesalahan proses kami</strong>.
            </p>
          </div>
        </Reveal>

        {/* Daftar layanan kategori */}
        <h2 className="mt-10 text-xl font-bold mb-5 flex items-center gap-2">
          <LayoutGrid className="h-5 w-5 text-primary" aria-hidden />
          Daftar {hub.count} Layanan {hub.name}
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
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-foreground shrink-0">
                    <MapPin className="h-3 w-3" aria-hidden />
                    {e.provinsi ?? "Nasional"}
                  </span>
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

        {/* Tautan silang provinsi */}
        {provinsiList.length > 0 && (
          <section className="mt-10" aria-labelledby="kategori-lokasi">
            <Reveal>
              <h2 id="kategori-lokasi" className="flex items-center gap-2 text-lg font-bold mb-4">
                <MapPin className="h-5 w-5 text-primary" aria-hidden />
                Layanan {hub.name} per Provinsi
              </h2>
              <div className="flex flex-wrap gap-2">
                {provinsiList.map((p) => (
                  <Link
                    key={p}
                    href={`/layanan/lokasi/${v5LokasiSlug(p)}`}
                    className="rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
                  >
                    {p}
                  </Link>
                ))}
              </div>
            </Reveal>
          </section>
        )}

        {/* Tautan silang kategori lain */}
        <section className="mt-10" aria-labelledby="kategori-lain">
          <Reveal>
            <h2 id="kategori-lain" className="text-lg font-bold mb-4">
              Jelajah Kategori Lain ({V5_KATEGORI_HUBS.length - 1})
            </h2>
            <div className="flex flex-wrap gap-2">
              {V5_KATEGORI_HUBS.filter((k) => k.folder !== hub.folder).map((k) => (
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

        {/* CTA */}
        <section className="mt-12 rounded-2xl border bg-gradient-to-br from-primary/5 to-gold/5 p-6 md:p-8 text-center">
          <Reveal>
            <h2 className="text-xl md:text-2xl font-bold text-balance">
              Butuh {hub.name} tapi ragu pilih yang mana?
            </h2>
            <p className="mt-2 text-sm md:text-base text-muted-foreground max-w-xl mx-auto">
              Ceritakan kondisi usaha Anda via WhatsApp — kami petakan izin yang wajib, estimasi biaya,
              dan urutan proses yang paling efisien. Tanpa komitmen.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Halo, saya ingin konsultasi layanan ${hub.name}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground shadow-md transition-all hover:shadow-lg active:scale-[0.98] min-h-[44px]"
              >
                <PhoneCall className="h-5 w-5" aria-hidden /> Konsultasi Gratis
              </a>
              <Link
                href="/layanan#katalog-pp"
                className="inline-flex items-center gap-2 rounded-xl border-2 border-primary/30 bg-card px-6 py-3 font-semibold shadow-sm transition-all hover:border-primary active:scale-[0.98] min-h-[44px]"
              >
                Cari dengan Filter Interaktif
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
