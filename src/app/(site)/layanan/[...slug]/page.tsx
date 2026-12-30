import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  FileText,
  Globe2,
  ListChecks,
  MapPin,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  getAnyPage,
  getServicePage,
  getCoreSlugs,
  getHubSlugs,
  CATEGORY_META,
  ALL_SERVICE_PAGES,
} from "@/lib/catalog";
import { INDUSTRIES } from "@/lib/seo-pages";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { pickTestimonialsForCatalogCategory, getAverageRating, getTestimonialsByCategory } from "@/lib/testimonials-data";
import { CERT_MAP } from "@/lib/catalog/certifications";
import { TestimonialGrid } from "@/components/testimonials/testimonial-card";
import { Reveal } from "@/components/motion/reveal";
import { HubPage } from "../hub-page";
import { InternalLinkSections } from "@/components/seo/internal-link-sections";
import { buildServicePageLinkGroups } from "@/lib/internal-links";
import { classifyPage } from "@/lib/seo-policy";
import { SITE_URL } from "@/lib/site";
import { langAlternates, pageLikeOf } from "@/lib/seo";
import { geoMetaForSlug } from "@/lib/geo";
import { resolveKatalogV2, KATALOG_V2_SLUGS } from "@/lib/katalog-v2";
import { KatalogV2Detail } from "@/components/catalog/katalog-v2-detail";
import { resolveKatalogV3, KATALOG_V3_SLUGS } from "@/lib/katalog-v3";
import { loadKatalogV5Page, resolveKatalogV5, KATALOG_V5_SLUGS } from "@/lib/katalog-v5";
import { KatalogV5Detail } from "@/components/catalog/katalog-v5-detail";
import { SITE_NAME } from "@/lib/site";
import { safeGetCmsServiceBySlug } from "@/lib/content-cms";
import { CmsServiceDetail } from "@/components/catalog/cms-service-detail";
// OG image dinamis via /api/og — file-convention opengraph-image di
// dalam catch-all ini memicu panic Turbopack 16 (boot mati total),
// sehingga gambar per-halaman kini disuntik lewat generateMetadata.
import { ogImageUrl } from "@/lib/og-template";
import { applyPrerenderLimit, autoSlice } from "@/lib/build-limits";

// ============================================================
// STATIC EXPORT READY — catch-all [...slug]
// Menangani: /layanan/nib, /layanan/nib-jawa-barat,
//            /layanan/kerja-di-jepang-kaigo,
//            /layanan/kategori/pajak, /layanan/wilayah/bali
// ============================================================

// DEV-GUARD (OOM fix): enumerasi 8.873+ path di dev memicu lonjakan memori
// (OOM-killer di sandbox 4GB). Dev → [] (render on-demand, tetap aman karena
// handler memanggil notFound() untuk slug di luar dataset).
export const dynamicParams = true;

// ISR 300 s (Task 77, v1.46.0 — P2 selective prerender): halaman inti yang
// diprerender saat build ikut menyegarkan on-demand, dan halaman matriks
// (layanan × provinsi/kota, VO, negara/sektor PMI — ~6.900 path) yang kini
// TIDAK diprerender digenerate saat permintaan pertama lalu disegarkan
// tiap 5 menit. Edit konten CMS di dashboard tampil tanpa redeploy
// (webhook revalidate + fallback ISR ini). Seo aman: permintaan pertama
// tetap membalas HTML penuh + metadata + JSON-LD.
export const revalidate = 300;

export function generateStaticParams(): { slug: string[] }[] {
  if (process.env.NODE_ENV !== "production") return [];
  // P2 SELECTIVE PRERENDER (Task 77): build hanya membakar inti SEO —
  //   · halaman induk layanan + sertifikasi (getCoreSlugs → kind base/hub)
  //   · hub kategori / wilayah / kota (getHubSlugs)
  //   · Katalog Premium v2 (PP-XXX) + Katalog Pro v3 (PP3-XXX)
  // Matriks wilayah/kota/VO/negara (~6.900 path, dulu ±20 GB artefak)
  // kini on-demand + ISR 300 s — URL, metadata & sitemap tidak berubah.
  //
  // AUTO CAP (Task 106, v1.74.0 "Nafas Lega" — anti-EDQUOT default):
  // dataset besar dipotong per kelas (V2 150/500 · V3 150/500 · V5
  // 300/2.306 — knob PP_AUTO_*_CAP); insiden retry panel Task 105+
  // (mati di 5.289/7.053, errno -122) membuktikan prerender penuh
  // ±23 GB tak muat di kuota per-akun hosting. Halaman di luar cap
  // tetap hidup on-demand ISR 300 s — URL, metadata & sitemap tak
  // berubah. PP_FULL_PRERENDER=1 untuk prerender penuh (mesin disk
  // lega). Core (156) + hub (559) TIDAK pernah dipotong — inti SEO.
  const paths = [
    ...getCoreSlugs(),
    ...getHubSlugs(),
    ...autoSlice(KATALOG_V2_SLUGS, "katalog-v2"),
    ...autoSlice(KATALOG_V3_SLUGS, "katalog-v3"),
    // KATALOG v5 (kode PP-XXXX) — 2.306 layanan Excel, konten penuh
    // dimuat on-demand dari src/content/katalog-v5/ saat prerender.
    ...autoSlice(KATALOG_V5_SLUGS, "katalog-v5"),
  ];
  // PP_PRERENDER_LIMIT (CI guard): smoke build di disk kecil memotong
  // daftar prerender; slug sisanya tetap hidup on-demand + ISR 300 s.
  return applyPrerenderLimit(paths).map((path) => ({ slug: path.split("/") }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getAnyPage(slug.join("/"));
  // Katalog Premium v2 (PP-XXX): slug di luar dataset lama → coba dataset v2
  const v2 = page ? undefined : resolveKatalogV2(slug.join("/"));
  if (v2) {
    const title = `${v2.name} — Harga ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v2.discountPrice)} (${v2.code})`;
    const description = `Pengurusan ${v2.name} (${v2.code}) mulai ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(v2.discountPrice)} — estimasi ${v2.estimate}, diterbitkan ${v2.authority}. Syarat lengkap, garansi 100% bila gagal karena kesalahan proses kami, pendampingan hingga terbit oleh PusatPerizinan.com.`;
    return {
      title,
      description,
      alternates: langAlternates(`/layanan/${v2.slug}`),
      openGraph: {
        title, description, url: `/layanan/${v2.slug}`, type: "article", siteName: "PusatPerizinan.com", locale: "id_ID",
        images: [{ url: ogImageUrl({ title: `${v2.name} (${v2.code})`, subtitle: "Harga transparan, syarat lengkap, garansi 100% bila gagal karena kesalahan kami.", category: "Layanan Perizinan" }), width: 1200, height: 630, alt: v2.name }],
      },
      twitter: { card: "summary_large_image", title, description, images: [ogImageUrl({ title: `${v2.name} (${v2.code})`, category: "Layanan Perizinan" })] },
    };
  }
  // Katalog Pro v3 (PP3-XXX): 500 layanan baru — metadata dengan keywords
  const v3 = page ? undefined : resolveKatalogV3(slug.join("/"));
  if (v3) {
    const fmtIdr = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
    const title = `${v3.name} — Harga ${fmtIdr.format(v3.discountPrice)} (${v3.code})`;
    const description = `Jasa pengurusan ${v3.name} (${v3.code}) mulai ${fmtIdr.format(v3.discountPrice)} — estimasi ${v3.estimate}, diterbitkan ${v3.authority}, masa berlaku ${v3.validity}. Syarat lengkap, garansi 100% bila gagal karena kesalahan proses kami, pendampingan hingga terbit oleh PusatPerizinan.com.`;
    return {
      title,
      description,
      keywords: [
        v3.name.toLowerCase(),
        `biaya ${v3.name.toLowerCase()}`,
        `syarat ${v3.name.toLowerCase()}`,
        v3.code,
        v3.authority.toLowerCase(),
        `jasa pengurusan ${v3.authority.toLowerCase()}`,
      ],
      alternates: langAlternates(`/layanan/${v3.slug}`),
      openGraph: {
        title, description, url: `/layanan/${v3.slug}`, type: "article", siteName: "PusatPerizinan.com", locale: "id_ID",
        images: [{ url: ogImageUrl({ title: `${v3.name} (${v3.code})`, subtitle: `Diterbitkan ${v3.authority} — pendampingan penuh hingga terbit.`, category: "Layanan Perizinan" }), width: 1200, height: 630, alt: v3.name }],
      },
      twitter: { card: "summary_large_image", title, description, images: [ogImageUrl({ title: `${v3.name} (${v3.code})`, category: "Layanan Perizinan" })] },
    };
  }

  // KATALOG v5 (kode PP-XXXX, 2.306 layanan dari Excel — eks arsip
  // halaman-layanan/): dataset statis, resolve SETELAH v2/v3 dan
  // SEBELUM CMS agar URL statis selalu menang (konvensi repo).
  // Metadata penuh: judul kurasi (absolute — sudah memuat situs),
  // deskripsi 140-165 char, keywords intent (biaya/syarat/jasa +
  // provinsi), canonical+hreflang, OG/Twitter, index.
  const v5idx = page || v2 || v3 ? undefined : resolveKatalogV5(slug.join("/"));
  if (v5idx) {
    const fmt = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
    const name = v5idx.name;
    const nm = name.toLowerCase();
    const title = v5idx.title || `${name} — Harga ${fmt.format(v5idx.price)} | ${SITE_NAME}`;
    const description = v5idx.desc || `Pengurusan ${nm} mulai ${fmt.format(v5idx.price)} — syarat lengkap, alur jelas, pendampingan hingga terbit oleh ${SITE_NAME}.`;
    const ogSubtitle = "Harga transparan, syarat lengkap, garansi 100% bila gagal karena kesalahan kami.";
    return {
      title: { absolute: title },
      description,
      keywords: [
        nm,
        `jasa ${nm}`,
        `biaya ${nm} 2026`,
        `syarat ${nm}`,
        ...(v5idx.provinsi
          ? [`${nm} ${v5idx.provinsi.toLowerCase()}`, `${nm} di ${v5idx.provinsi}`]
          : []),
        ...(v5idx.kode ? [v5idx.kode] : []),
      ],
      alternates: langAlternates(`/layanan/${v5idx.slug}`),
      openGraph: {
        title,
        description,
        url: `/layanan/${v5idx.slug}`,
        type: "article",
        siteName: SITE_NAME,
        locale: "id_ID",
        images: [
          {
            url: ogImageUrl({
              title: `${name}${v5idx.kode ? ` (${v5idx.kode})` : ""}`,
              subtitle: ogSubtitle,
              category: v5idx.kategori ?? "Layanan Perizinan",
            }),
            width: 1200,
            height: 630,
            alt: name,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [
          ogImageUrl({
            title: `${name}${v5idx.kode ? ` (${v5idx.kode})` : ""}`,
            category: v5idx.kategori ?? "Layanan Perizinan",
          }),
        ],
      },
    };
  }

  if (!page) {
    // PP CONTENT OS Tahap 1 (v1.43.0): layanan CMS (database) — resolver
    // TERAKHIR: dataset statis selalu menang agar URL terindeks Google tak
    // pernah berubah; slug CMS dijamin bebas tabrakan oleh API
    // (layanan-static-slugs.ts). Slug CMS dirender on-demand → tanpa rebuild.
    const cms = await safeGetCmsServiceBySlug(slug.join("/"));
    if (cms) {
      if (cms.status !== "PUBLISHED") {
        // Draft/arsip tidak dapat diakses publik — noindex eksplisit
        return { robots: { index: false, follow: false } };
      }
      const title = cms.metaTitle || cms.title;
      const description = cms.metaDescription || cms.summary;
      return {
        title,
        description,
        keywords: cms.keywords
          ? cms.keywords.split(",").map((k) => k.trim()).filter(Boolean)
          : undefined,
        alternates: langAlternates(`/layanan/${cms.slug}`),
        openGraph: {
          title, description, url: `/layanan/${cms.slug}`, type: "article", siteName: "PusatPerizinan.com", locale: "id_ID",
          images: [{ url: ogImageUrl({ title: cms.title, subtitle: "Dikerjakan konsultan berpengalaman — garansi 100% bila gagal karena kesalahan kami.", category: "Layanan Perizinan" }), width: 1200, height: 630, alt: cms.title }],
        },
        twitter: { card: "summary_large_image", title, description, images: [ogImageUrl({ title: cms.title, category: "Layanan Perizinan" })] },
        robots: cms.noindex ? { index: false, follow: true } : undefined,
      };
    }
    return {};
  }

  // M05: meta geo dinamis — provinsi/kota diekstrak dari slug halaman
  // (base/region/city/hub wilayah); halaman tanpa lokasi → geo undefined.
  const geo = geoMetaForSlug(page.slug);

  return {
    title: page.title,
    description: page.metaDesc,
    keywords: page.keywords,
    // M04: canonical absolut + hreflang id-ID/x-default
    alternates: langAlternates(`/layanan/${page.slug}`),
    ...(geo ? { other: geo } : {}),
    openGraph: {
      title: page.title,
      description: page.metaDesc,
      url: `/layanan/${page.slug}`,
      type: "article",
      siteName: "PusatPerizinan.com",
      locale: "id_ID",
      // Gambar share unik per-halaman (dulunya via file-convention
      // opengraph-image yang memicu panic Turbopack di catch-all).
      images: [{ url: ogImageUrl({ title: page.title, subtitle: "Dikerjakan konsultan berpengalaman — resmi, terverifikasi, garansi 100% bila gagal karena kesalahan kami.", category: "Layanan Perizinan" }), width: 1200, height: 630, alt: page.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.metaDesc,
      images: [ogImageUrl({ title: page.title, category: "Layanan Perizinan" })],
    },
    // P0-03: halaman tipis (tier D/E) dinilai noindex,follow
    robots: { index: classifyPage(pageLikeOf(page)).index, follow: true },
  };
}

// ------------------------------------------------------------
// JSON-LD Structured Data (Service + FAQPage + BreadcrumbList)
// ------------------------------------------------------------

function ServiceJsonLd({ page }: { page: NonNullable<ReturnType<typeof getServicePage>> }) {
  const isHub = page.kind === "hub";
  

  const jsonLd: Record<string, unknown>[] = [];

  // 1. Service schema
  if (!isHub) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "Service",
      name: page.h1,
      description: page.metaDesc,
      serviceType: page.category,
      provider: {
        "@type": "ProfessionalService",
        name: "PusatPerizinan.com",
        url: SITE_URL,
        telephone: "+6281269999910",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Indonesia Stock Exchange Building, Tower 2, Lantai 5, SCBD Lot 13, Jl. Jend. Sudirman Kav. 52-53",
          addressLocality: "Jakarta Selatan",
          addressRegion: "DKI Jakarta",
          postalCode: "12190",
          addressCountry: "ID",
        },
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: "4.9",
          reviewCount: "1247",
          bestRating: "5",
        },
        // Rich result bintang hanya didukung tipe LocalBusiness/ProfessionalService,
        // BUKAN Service — review dipindah ke provider (fix GSC "Jenis objek
        // <parent_node> tidak valid", 328 halaman). Testimoni tampil di halaman
        // ini via ServiceTestimonials, jadi sesuai pedoman review Google.
        review: pickTestimonialsForCatalogCategory(page.category, 3).map((t) => ({
          "@type": "Review",
          name: `${t.name} — ${t.service}`,
          reviewBody: t.content,
          datePublished: t.date,
          author: { "@type": "Person", name: t.name },
          publisher: {
            "@type": "Organization",
            name: "PusatPerizinan.com",
            url: SITE_URL,
          },
          reviewRating: {
            "@type": "Rating",
            ratingValue: String(t.rating),
            bestRating: "5",
            worstRating: "1",
          },
        })),
      },
      areaServed: page.region
        ? { "@type": "Place", name: page.region }
        : page.country
          ? { "@type": "Country", name: page.country }
          : { "@type": "Country", name: "Indonesia" },
      ...(page.priceNumeric > 0
        ? {
            offers: {
              "@type": "Offer",
              price: page.priceNumeric,
              priceCurrency: "IDR",
              description: `Mulai dari ${page.price}`,
            },
          }
        : {}),
      ...(page.legalBasis ? { termsOfService: page.legalBasis } : {}),
    });
  }

  // 2. FAQPage schema
  if (page.faq.length > 0) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  // 2b. HowTo schema (ROADMAP-99 langkah 23) — halaman v1 menyimpan
  //     langkah proses di page.steps tapi belum punya schema-nya.
  //     HowTo memberi peluang rich result "langkah" di SERP.
  if (page.steps.length >= 3) {
    jsonLd.push({
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `Cara Mengurus ${page.h1}`,
      description: page.metaDesc,
      step: page.steps.map((st, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: st.split(/[.:—–]/)[0].slice(0, 80) || `Langkah ${i + 1}`,
        text: st,
      })),
    });
  }

  // 3. BreadcrumbList schema
  jsonLd.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: page.breadcrumbs.map((b, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: b.name,
      item: `${SITE_URL}${b.href}`,
    })),
  });

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

// ------------------------------------------------------------
// KOMPONEN KECIL
// ------------------------------------------------------------

function Breadcrumbs({ page }: { page: NonNullable<ReturnType<typeof getServicePage>> }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        {page.breadcrumbs.map((b, i) => {
          const isLast = i === page.breadcrumbs.length - 1;
          return (
            <li key={b.href} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-50" aria-hidden />}
              {isLast ? (
                <span className="font-medium text-foreground" aria-current="page">
                  {b.name}
                </span>
              ) : (
                <Link href={b.href} className="hover:text-primary transition-colors">
                  {b.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function LeadForm({ page }: { page: NonNullable<ReturnType<typeof getServicePage>> }) {
  return (
    <div className="rounded-2xl border-2 border-primary/15 bg-gradient-to-br from-primary/5 to-gold/5 p-6 md:p-8">
      <div className="flex items-center gap-2 mb-1.5">
        <Sparkles className="h-5 w-5 text-primary" aria-hidden />
        <h2 className="text-xl font-bold">Konsultasi Gratis — Balas Cepat</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-5">
        Ceritakan kebutuhan {page.kind === "country" || page.kind === "sector" ? "profil & negara tujuan" : "kondisi usaha"} Anda. Tim kami balas dalam hitungan menit (jam kerja) dengan roadmap lengkap — biaya & timeline transparan.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            `Halo PusatPerizinan.com, saya ingin konsultasi tentang: ${page.h1}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 font-semibold text-white shadow-md transition-all hover:shadow-lg hover:brightness-105 active:scale-[0.98] min-h-[44px]"
        >
          <PhoneCall className="h-5 w-5" aria-hidden />
          Chat WhatsApp Sekarang
        </a>
        <a
          href="/konsultasi"
          className="flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 font-semibold text-primary-foreground shadow-md transition-all hover:shadow-lg hover:brightness-110 active:scale-[0.98] min-h-[44px]"
        >
          <FileText className="h-5 w-5" aria-hidden />
          Form Konsultasi Lengkap
        </a>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden /> Garansi 100% — bila gagal karena kesalahan kami
        </span>
        <span className="flex items-center gap-1">
          <BadgeCheck className="h-3.5 w-3.5 text-primary" aria-hidden /> Jalur resmi pemerintah
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5 text-primary" aria-hidden /> Konsultasi tanpa komitmen
        </span>
      </div>
    </div>
  );
}

// RegionLinks lama (8 provinsi, 2 kategori saja) digantikan mesin
// internal-linking terpusat — lihat ServiceInternalLinks di bawah.
// GSC 2026-10: ±8.700 halaman wilayah kurang diterima link masuk;
// mesin baru menghubungkan SEMUA kind (base/region/city) ke silo
// wilayah, hub, biaya/syarat, dan glosarium.

function RelatedSection({ page }: { page: NonNullable<ReturnType<typeof getServicePage>> }) {
  const related = page.related
    .map((slug) => ALL_SERVICE_PAGES.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (related.length === 0) return null;

  return (
    <section className="mt-12" aria-labelledby="related-heading">
      <h2 id="related-heading" className="flex items-center gap-2 text-xl font-bold mb-5">
        <Globe2 className="h-5 w-5 text-primary" aria-hidden />
        Layanan Terkait
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((r) => (
          <Link
            key={r.slug}
            href={`/layanan/${r.slug}`}
            className="group rounded-xl border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-md"
          >
            <Badge variant="secondary" className="mb-2 text-[10px] uppercase tracking-wide">
              {CATEGORY_META[r.category].label.split(" ")[0]}
            </Badge>
            <h3 className="font-semibold leading-snug group-hover:text-primary transition-colors">
              {r.h1}
            </h3>
            <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2">{r.metaDesc}</p>
          </Link>
        ))}
      </div>
      <div className="mt-4">
        <Link
          href="/layanan"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Lihat semua layanan
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}

/**
 * Deep-link ekspansi (Task 25): dari halaman layanan dasar →
 * /biaya/{slug}, /syarat/{slug}, dan matriks industri relevan.
 * Hanya tampil untuk kind "base" (110 halaman induk).
 */
function DeepLinksSection({ page }: { page: NonNullable<ReturnType<typeof getServicePage>> }) {
  if (page.kind !== "base") return null;
  const industryLinks = INDUSTRIES.flatMap((i) =>
    i.services.some((s) => s.id === page.slug)
      ? [{ label: `${page.h1} untuk ${i.name}`, href: `/industri/${i.slug}/${page.slug}` }]
      : []
  ).slice(0, 3);
  const links = [
    { label: `Biaya ${page.h1} — rincian & cara hemat`, href: `/biaya/${page.slug}` },
    { label: `Syarat ${page.h1} — checklist dokumen`, href: `/syarat/${page.slug}` },
    ...industryLinks,
  ];
  return (
    <section className="mt-12" aria-labelledby="deep-links-heading">
      <h2 id="deep-links-heading" className="flex items-center gap-2 text-xl font-bold mb-5">
        <Compass className="h-5 w-5 text-primary" aria-hidden />
        Panduan Detail Layanan Ini
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="group rounded-xl border bg-card p-4 transition-all hover:border-primary/40 hover:shadow-md"
          >
            <h3 className="font-semibold leading-snug group-hover:text-primary transition-colors">{l.label}</h3>
            <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary">
              Buka halaman <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * Mesin internal linking programatik (GSC Discovered-661 fix):
 * silo vertikal wilayah + hub + deep-link biaya/syarat + jembatan
 * glosarium/kbli/kalkulator — untuk SEMUA kind (base/region/city).
 */
function ServiceInternalLinks({ page }: { page: NonNullable<ReturnType<typeof getServicePage>> }) {
  const groups = buildServicePageLinkGroups(page);
  return <InternalLinkSections groups={groups} ariaPrefix="Layanan terkait" />;
}

/**
 * Section testimoni klien — 3 ulasan relevan per kategori layanan.
 * Tampil di 1.300+ halaman programatik (E-E-A-T + interlink ke /testimoni).
 */
function ServiceTestimonials({ page }: { page: NonNullable<ReturnType<typeof getServicePage>> }) {
  // Kelompok sertifikasi (untuk label & testimoni yang relevan)
  const certGroup =
    page.category === "sertifikasi"
      ? CERT_MAP.get(page.kind === "region" ? page.parent ?? "" : page.slug)?.group ?? null
      : null;
  const testimonials =
    certGroup === "travel-ibadah"
      ? getTestimonialsByCategory("umroh-haji-travel").slice(0, 3)
      : pickTestimonialsForCatalogCategory(page.category, 3);
  const catLabel =
    page.category === "pajak"
      ? "Perpajakan"
      : page.category === "pmi"
        ? "PMI & Kerja Luar Negeri"
        : page.category === "virtual-office"
          ? "Virtual Office & Alamat Bisnis"
          : certGroup
            ? "Sertifikasi & ISO"
            : "Perizinan";
  const catSlug =
    page.category === "pajak"
      ? "perpajakan-coretax"
      : page.category === "pmi"
        ? "kerja-luar-negeri-pmi"
        : page.category === "virtual-office"
          ? "perizinan-usaha"
          : certGroup === "travel-ibadah"
            ? "umroh-haji-travel"
            : "sertifikasi-halal";

  return (
    <section className="mt-12" aria-labelledby="testi-heading">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h2 id="testi-heading" className="flex items-center gap-2 text-xl font-bold">
            <Star className="h-5 w-5 text-amber-400" aria-hidden />
            Testimoni Klien untuk Layanan {catLabel}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Rating rata-rata {getAverageRating().toFixed(1).replace(".", ",")} dari 5 — ulasan klien terverifikasi.
          </p>
        </div>
        <Link
          href={`/testimoni/${catSlug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Lihat semua testimoni
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <TestimonialGrid items={testimonials} truncateTo={220} />
    </section>
  );
}

// ------------------------------------------------------------
// PAGE
// ------------------------------------------------------------

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const page = getAnyPage(slug.join("/"));
  // Katalog Premium v2 (PP-XXX) — branch sebelum notFound()
  const v2 = page ? undefined : resolveKatalogV2(slug.join("/"));
  if (v2) return <KatalogV2Detail service={v2} />;
  // Katalog Pro v3 (PP3-XXX) — komponen detail bersama (v2/v3)
  const v3 = page ? undefined : resolveKatalogV3(slug.join("/"));
  if (v3) return <KatalogV2Detail service={v3} />;
  // Katalog v5 (PP-XXXX) — 2.306 layanan Excel dengan design system situs
  const v5 = !page && !v2 && !v3 ? await loadKatalogV5Page(slug.join("/")) : undefined;
  if (v5) return <KatalogV5Detail p={v5} />;
  // PP CONTENT OS Tahap 1: layanan CMS (resolver terakhir — statis menang)
  const cms = page || v2 || v3 || v5 ? undefined : await safeGetCmsServiceBySlug(slug.join("/"));
  if (cms) {
    if (cms.status !== "PUBLISHED") notFound();
    return <CmsServiceDetail service={cms} />;
  }
  if (!page) notFound();

  const isHub = page.kind === "hub";

  if (isHub) {
    return <HubPage page={page} />;
  }

  return (
    <main className="min-h-screen bg-background">
      <ServiceJsonLd page={page} />

      {/* Header mini (konsisten dengan situs) */}
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Kembali ke beranda">
            <img src="/logo-icon.png" alt="Logo PusatPerizinan.com" width={32} height={32} className="h-8 w-8" />
            <span className="font-bold text-[15px] tracking-tight">
              Pusat<span className="text-primary">Perizinan</span>
              <span className="text-gold">.com</span>
            </span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Beranda
          </Link>
        </div>
      </div>

      <article className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <Breadcrumbs page={page} />

        {/* Hero */}
        <header className="mb-8">
          <Reveal>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge className="bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15">
                {CATEGORY_META[page.category].label}
              </Badge>
              {page.region && (
                <Badge variant="outline" className="gap-1">
                  <MapPin className="h-3 w-3" aria-hidden /> {page.region}
                </Badge>
              )}
              {page.country && (
                <Badge variant="outline" className="gap-1">
                  <Globe2 className="h-3 w-3" aria-hidden /> {page.country}
                </Badge>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight text-balance">
              {page.h1}
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed max-w-3xl">
              {page.intro}
            </p>
          </Reveal>

          {/* Quick info bar */}
          <Reveal delay={0.24}>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border bg-card p-3.5">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold">Mulai dari</p>
                <p className="mt-0.5 text-lg font-bold text-primary">{page.price}</p>
              </div>
              <div className="rounded-xl border bg-card p-3.5">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold">Durasi</p>
                <p className="mt-0.5 text-sm font-semibold leading-snug">{page.duration}</p>
              </div>
              <div className="rounded-xl border bg-card p-3.5">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold">Untuk</p>
                <p className="mt-0.5 text-sm font-semibold leading-snug">{page.audience.slice(0, 2).join(" & ")}</p>
              </div>
              <div className="rounded-xl border bg-card p-3.5">
                <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold">Garansi</p>
                <p className="mt-0.5 text-sm font-semibold leading-snug text-primary">100% uang kembali bila gagal karena kesalahan kami</p>
              </div>
            </div>
          </Reveal>
        </header>

        {/* Konten utama + sidebar CTA */}
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-8 min-w-0">
            {/* Deskripsi panjang */}
            <section aria-labelledby="tentang">
              <Reveal>
                <h2 id="tentang" className="flex items-center gap-2 text-xl font-bold mb-4">
                  <FileText className="h-5 w-5 text-primary" aria-hidden />
                  {isHub ? "Kenapa PusatPerizinan.com" : `Tentang ${page.kind === "base" ? "Layanan Ini" : "Layanan di Wilayah Ini"}`}
                </h2>
              </Reveal>
              <Reveal className="space-y-3.5 text-[15px] leading-relaxed text-foreground/90">
                {page.longDesc.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </Reveal>
              {page.legalBasis && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-muted/60 p-4 text-sm">
                  <ShieldCheck className="h-4 w-4 mt-0.5 shrink-0 text-primary" aria-hidden />
                  <p>
                    <strong>Dasar hukum:</strong> {page.legalBasis}
                    {page.authority && (
                      <>
                        {" "}· <strong>Instansi:</strong> {page.authority}
                      </>
                    )}
                  </p>
                </div>
              )}
            </section>

            {/* Fitur */}
            {page.features.length > 0 && (
              <section aria-labelledby="fitur">
                <Reveal>
                  <h2 id="fitur" className="flex items-center gap-2 text-xl font-bold mb-4">
                    <ListChecks className="h-5 w-5 text-primary" aria-hidden />
                    Yang Anda Dapatkan
                  </h2>
                </Reveal>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {page.features.map((f, i) => (
                    <Reveal key={i} as="li" delay={Math.min((i % 6) * 0.08, 0.4)} className="h-full">
                      <div className="flex h-full items-start gap-2.5 rounded-xl border bg-card p-3.5 text-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                        <CheckCircle2 className="h-4.5 w-4.5 shrink-0 mt-0.5 text-primary" aria-hidden />
                        <span className="leading-snug">{f}</span>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </section>
            )}

            {/* Persyaratan */}
            {page.requirements.length > 0 && (
              <section aria-labelledby="syarat">
                <Reveal>
                  <h2 id="syarat" className="flex items-center gap-2 text-xl font-bold mb-4">
                    <FileText className="h-5 w-5 text-primary" aria-hidden />
                    Persyaratan Dokumen
                  </h2>
                </Reveal>
                <ol className="space-y-2">
                  {page.requirements.map((r, i) => (
                    <Reveal key={i} as="li" delay={Math.min(i * 0.06, 0.35)} className="h-full">
                      <div className="flex h-full items-start gap-3 rounded-xl border bg-card p-3.5 text-sm transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {i + 1}
                        </span>
                        <span className="leading-snug">{r}</span>
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </section>
            )}

            {/* Proses */}
            {page.steps.length > 0 && (
              <section aria-labelledby="proses">
                <Reveal>
                  <h2 id="proses" className="flex items-center gap-2 text-xl font-bold mb-4">
                    <Clock className="h-5 w-5 text-primary" aria-hidden />
                    Proses Pengurusan
                  </h2>
                </Reveal>
                <div className="relative space-y-0 pl-1">
                  {page.steps.map((s, i) => (
                    <Reveal key={i} delay={Math.min(i * 0.06, 0.35)}>
                      <div className="relative flex gap-4 pb-5 last:pb-0">
                        {/* Timeline line */}
                        {i < page.steps.length - 1 && (
                          <div className="absolute left-[15px] top-8 h-full w-0.5 bg-primary/15" aria-hidden />
                        )}
                        <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {i + 1}
                        </span>
                        <p className="pt-1.5 text-sm leading-relaxed">{s}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </section>
            )}

            {/* FAQ */}
            {page.faq.length > 0 && (
              <section aria-labelledby="faq">
                <h2 id="faq" className="flex items-center gap-2 text-xl font-bold mb-4">
                  <Users className="h-5 w-5 text-primary" aria-hidden />
                  Pertanyaan yang Sering Diajukan
                </h2>
                <Accordion type="single" collapsible className="w-full">
                  {page.faq.map((f, i) => (
                    <AccordionItem key={i} value={`faq-${i}`}>
                      <AccordionTrigger className="text-left text-[15px] font-semibold hover:text-primary hover:no-underline">
                        {f.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                        {f.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </section>
            )}

            <ServiceInternalLinks page={page} />
            <ServiceTestimonials page={page} />
            <RelatedSection page={page} />
            <DeepLinksSection page={page} />
          </div>

          {/* Sidebar sticky */}
          <aside className="lg:sticky lg:top-24 lg:self-start space-y-4">
            <Reveal>
              <LeadForm page={page} />
            </Reveal>

            <div className="rounded-2xl border bg-card p-5">
              <h3 className="text-sm font-bold mb-3 flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-primary" aria-hidden />
                Info Cepat
              </h3>
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Kategori</dt>
                  <dd className="font-medium text-right">{CATEGORY_META[page.category].label.split(" & ")[0]}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Biaya mulai</dt>
                  <dd className="font-medium text-primary">{page.price}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Estimasi</dt>
                  <dd className="font-medium text-right">{page.duration}</dd>
                </div>
                {page.authority && (
                  <div className="pt-1 border-t">
                    <dt className="text-muted-foreground mt-2">Instansi resmi</dt>
                    <dd className="font-medium mt-0.5 leading-snug">{page.authority}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="rounded-2xl bg-[oklch(0.23_0.03_165)] p-5 text-emerald-50">
              <p className="text-sm leading-relaxed">
                <strong className="text-emerald-300">1.247+ klien</strong> di 38 provinsi sudah kami bantu dengan rating{" "}
                <strong className="text-emerald-300">4,9/5</strong>.
              </p>
              <p className="mt-2 text-xs text-emerald-100/70 leading-relaxed">
                3.899+ izin terbit · Garansi 100% (kesalahan kami) · Support WhatsApp setelah selesai
              </p>
            </div>
          </aside>
        </div>
      </article>
    </main>
  );
}
