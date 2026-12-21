// ============================================================
// PUSATPERIZINAN.COM — JSON-LD Structured Data (SITEWIDE)
// ============================================================
// M01 REFACTOR: "use client" DIHAPUS — komponen ini kini server
// component biasa yang dipasang di root layout. Manfaat:
//   • Nol JS client untuk structured data (JSON-LD hidup di HTML).
//   • Data 76 testimoni (TESTIMONIALS) TIDAK lagi masuk bundle JS
//     di semua halaman — blok Review sitewide dihapus; halaman
//     /testimoni/* sudah punya skema Review sendiri (tanpa duplikasi).
//   • FAQPage homepage dipindah ke src/app/page.tsx (server) agar
//     hanya dirender di URL yang memang menampilkan section FAQ.
//
// Hasil akhir (Task 109, v1.76.0): SATU blok JSON-LD dengan @graph
// (menggabungkan node yang saling merujuk via @id — pola resmi
// schema.org untuk multi-node, menghindari duplikasi deklarasi
// @context dan memudahkan validasi):
//   1. Organization/ProfessionalService (+hasOfferCatalog, satu
//      aggregateRating tunggal)
//   2. WebSite + SearchAction
//   3. WebPage beranda (baru — isPartOf website, about organization)
//   4. ItemList panduan perizinan
//   5. ItemList sektor usaha
//   6. Blog + BlogPosting
//   7. BreadcrumbList
// ============================================================

import { SERVICES } from "@/lib/landing-data";
import { TAX_ALL } from "@/lib/tax-services";
import { PMI_B2B_SERVICES, PMI_B2C_SERVICES, PMI_COUNTRIES } from "@/lib/pmi-services";
import { FOUNDER, TEAM } from "@/lib/team-data";
import { PERMIT_GUIDES, SECTOR_GUIDES } from "@/lib/seo-content";
import { BLOG_ARTICLES } from "@/lib/blog-content";
import { LANGUAGES } from "@/lib/i18n/languages";
import {
  SITE_URL,
  CONTACT,
  TRUST_METRICS,
  LEGAL_ENTITY,
  priceToIdr,
  SITE_SOCIAL_PROFILES,
} from "@/lib/site";

/** Escape "<" agar JSON-LD tidak bisa membuka tag/script baru di HTML. */
function safeJson(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson(data) }}
    />
  );
}

export function SeoJsonLd() {
  // 1. Organization + ProfessionalService (local SEO)
  //    (Task 109: @context dipindah ke pembungkus @graph; sameAs hanya
  //    dirender bila SITE_SOCIAL_PROFILES terisi & terverifikasi pemilik)
  //    (Task 112: @type sebagai ARRAY rantai sub-tipe schema.org —
  //    ProfessionalService ⊂ LocalBusiness ⊂ Organization — agar
  //    validator yang mencocokkan nama tipe secara literal (mis.
  //    checker "Organization or LocalBusiness schema is complete")
  //    tetap mengenali entitas ini, sementara Google tetap membaca
  //    tipe paling spesifik. sameAs kini terisi (2 profil terverifikasi).
  const orgSchema = {
    "@type": ["ProfessionalService", "LocalBusiness", "Organization"],
    "@id": `${SITE_URL}/#organization`,
    name: "PusatPerizinan.com",
    legalName: LEGAL_ENTITY,
    alternateName: LEGAL_ENTITY,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    // Foto kantor resmi (bukti fisik E-E-A-T) + logo
    image: [
      `${SITE_URL}/logo.png`,
      `${SITE_URL}/kantor/kantor-resepsionis.jpg`,
      `${SITE_URL}/kantor/kantor-jakarta.jpg`,
      `${SITE_URL}/kantor/kantor-branding-wall.jpg`,
      `${SITE_URL}/kantor/kantor-bandung-lobi.jpg`,
      `${SITE_URL}/kantor/kantor-bandung-fasade.jpg`,
    ],
    description:
      "Konsultan perizinan usaha, perpajakan & penempatan pekerja migran #1 Indonesia. Jasa pengurusan NIB, pendirian PT/CV/PMA, OSS-RBA, sertifikasi halal, izin BPOM, PBG/SLF, AMDAL, pajak pribadi & badan (NPWP, SPT, PKP, Coretax), penempatan PMI ke 17 negara (Jepang, Korea, Saudi, dsb), izin PPTKIS/P3MI, izin umroh (PPIU) & haji (PPIH), registrasi IATA, izin usaha Arab Saudi (MISA), RKAB & perizinan tambang — melayani 38 provinsi & 514 kabupaten/kota dengan garansi 100% uang kembali bila gagal karena kesalahan proses kami.",
    telephone: CONTACT.phoneIntl,
    email: "halo@pusatperizinan.com",
    foundingDate: CONTACT.foundingYear,
    address: [
      {
        "@type": "PostalAddress",
        name: "Kantor Pusat (SCBD)",
        streetAddress: CONTACT.address.street,
        addressLocality: CONTACT.address.city,
        addressRegion: CONTACT.address.region,
        postalCode: CONTACT.address.postalCode,
        addressCountry: CONTACT.address.country,
      },
      {
        "@type": "PostalAddress",
        name: "Kantor Koresponden (Belezza BSA)",
        streetAddress: CONTACT.correspondenceAddress.street,
        addressLocality: CONTACT.correspondenceAddress.city,
        addressRegion: CONTACT.correspondenceAddress.region,
        postalCode: CONTACT.correspondenceAddress.postalCode,
        addressCountry: CONTACT.correspondenceAddress.country,
      },
    ],
    geo: {
      "@type": "GeoCoordinates",
      latitude: CONTACT.geo.lat,
      longitude: CONTACT.geo.lng,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "08:00",
        closes: "20:00",
      },
    ],
    areaServed: [
      { "@type": "Country", name: "Indonesia" },
      ...PMI_COUNTRIES.map((c) => ({ "@type": "Country", name: c.name })),
    ],
    priceRange: "Rp 195.000 - Rp 58.500.000",
    currenciesAccepted: "IDR",
    paymentAccepted: "Bank Transfer",
    // Founder + tim konsultan (branding Task 19)
    founder: {
      "@type": "Person",
      name: FOUNDER.name,
      jobTitle: FOUNDER.title.id,
      description: FOUNDER.bio.id,
      worksFor: { "@id": `${SITE_URL}/#organization` },
    },
    employee: TEAM.map((m) => ({
      "@type": "Person",
      name: m.name,
      jobTitle: m.title.id,
      description: m.bio.id,
      worksFor: { "@id": `${SITE_URL}/#organization` },
    })),
    // 30 bahasa teratas dunia — situs multibahasa (switcher + hreflang)
    availableLanguage: LANGUAGES.map((l) => ({
      "@type": "Language",
      name: l.english,
      alternateName: l.code,
    })),
    // sameAs (Task 109, terisi Task 112): kosong → field TIDAK disertakan
    // sama sekali (schema.org melarang nilai kosong/placeholder). Isi hanya
    // URL profil resmi yang sudah diverifikasi pemilik di src/lib/site.ts.
    ...(SITE_SOCIAL_PROFILES.length > 0
      ? { sameAs: [...SITE_SOCIAL_PROFILES] }
      : {}),
    // contactPoint (Task 112 — kelengkapan LocalBusiness untuk validator
    // agent-readiness; jam konsisten dgn openingHoursSpecification & CONTACT.hours)
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: CONTACT.phoneIntl,
        email: "halo@pusatperizinan.com",
        areaServed: "ID",
        availableLanguage: ["Indonesian", "English"],
        hoursAvailable: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "08:00",
          closes: "20:00",
        },
      },
    ],
    // Satu-satunya aggregateRating sitewide — review detail hanya di /testimoni/*
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: TRUST_METRICS.rating,
      bestRating: "5",
      reviewCount: TRUST_METRICS.reviewCount,
    },
    // hasOfferCatalog (Task 112): 3 sub-katalog per serviceType — kategori
    // cukup dideklarasikan SEKALI pada nama sub-katalog, bukan per-offer
    // (field `position` & `serviceType` per-offer dihapus: hemat ±65 byte
    // × 65 offer di blok JSON-LD yang ikut ter-bundle di SEMUA halaman —
    // bagian dari diet token-budget agent-ready; semantik tetap utuh,
    // harga tetap server-truth). Deskripsi per-offer sudah dihapus sejak
    // PP-BUILD-LEAN v1.73.0 — tetap hidup di halaman masing-masing.
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Layanan Perizinan, Perpajakan & Penempatan PMI",
      itemListElement: [
        {
          "@type": "OfferCatalog",
          name: "Perizinan Usaha",
          itemListElement: SERVICES.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title },
            priceCurrency: "IDR",
            price: String(priceToIdr(s.price) ?? 0),
          })),
        },
        {
          "@type": "OfferCatalog",
          name: "Jasa Perpajakan",
          itemListElement: TAX_ALL.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title },
            priceCurrency: "IDR",
            price: String(priceToIdr(s.price) ?? 0),
          })),
        },
        {
          "@type": "OfferCatalog",
          name: "Penempatan Pekerja Migran Indonesia",
          itemListElement: [...PMI_B2B_SERVICES, ...PMI_B2C_SERVICES].map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title },
            priceCurrency: "IDR",
            price: String(priceToIdr(s.price) ?? 0),
          })),
        },
      ],
    },
  };

  // 2. WebSite + SearchAction
  const websiteSchema = {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "PusatPerizinan.com",
    inLanguage: "id-ID",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  // 3. ItemList panduan izin (knowledge hub)
  const guideSchema = {
    "@type": "ItemList",
    "@id": `${SITE_URL}/#guides`,
    name: "Panduan Lengkap Perizinan Usaha Indonesia",
    description:
      "Panduan mendalam NIB, PT, CV, PMA, Sertifikasi Halal, BPOM, PBG/SLF, Izin Lingkungan, OSS-RBA, Klinik, Pajak Usaha, Izin Umroh (PPIU), Izin Haji (PPIH), Registrasi IATA, Izin Usaha Arab Saudi (MISA), dan RKAB & Kepatuhan Tambang — di Indonesia.",
    itemListElement: PERMIT_GUIDES.map((g, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Article",
        headline: `Panduan Lengkap ${g.name} Indonesia`,
        description: g.short,
        articleSection: "Perizinan Usaha",
        author: { "@id": `${SITE_URL}/#organization` },
        about: { "@type": "Thing", name: g.name },
      },
    })),
  };

  // 4. ItemList sektor
  const sectorSchema = {
    "@type": "ItemList",
    "@id": `${SITE_URL}/#sectors`,
    name: "Perizinan per Bidang Usaha",
    itemListElement: SECTOR_GUIDES.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "Article",
        headline: `Izin Usaha ${s.name} — Lengkap & Terkini`,
        description: s.desc,
      },
    })),
  };

  // 5. Blog + BlogPosting (content hub — 13 artikel panduan)
  const blogSchema = {
    "@type": "Blog",
    "@id": `${SITE_URL}/#blog`,
    name: "Blog PusatPerizinan.com — Wawasan Perizinan Usaha",
    description:
      "Artikel mendalam seputar perizinan usaha Indonesia: NIB, PT, PMA, halal, BPOM, PBG/SLF, tambang (RKAB), travel umroh/haji (PPIU/PPIH), IATA, dan izin usaha Arab Saudi (MISA).",
    url: `${SITE_URL}/blog`,
    inLanguage: "id-ID",
    publisher: { "@id": `${SITE_URL}/#organization` },
    blogPost: BLOG_ARTICLES.map((a) => ({
      "@type": "BlogPosting",
      headline: a.title,
      description: a.excerpt,
      datePublished: a.publishedAt,
      dateModified: a.updatedAt,
      articleSection: a.category,
      keywords: a.keywords.join(", "),
      author: { "@type": "Person", name: a.author, jobTitle: a.authorRole },
      publisher: { "@id": `${SITE_URL}/#organization` },
      mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/blog/${a.slug}` },
    })),
  };

  // 6. BreadcrumbList
  const breadcrumbSchema = {
    "@type": "BreadcrumbList",
    "@id": `${SITE_URL}/#breadcrumb`,
    // CATATAN AUDIT: URL hash (#section) diganti halaman nyata —
    // BreadcrumbList harus menunjuk URL yang benar-benar bisa di-crawl.
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Layanan Perizinan", item: `${SITE_URL}/layanan` },
      { "@type": "ListItem", position: 3, name: "Database KBLI", item: `${SITE_URL}/kbli` },
      { "@type": "ListItem", position: 4, name: "Kalkulator Biaya", item: `${SITE_URL}/kalkulator-pajak` },
      { "@type": "ListItem", position: 5, name: "Panduan Perizinan", item: `${SITE_URL}/panduan/nib` },
      { "@type": "ListItem", position: 6, name: "Blog Perizinan", item: `${SITE_URL}/blog` },
      { "@type": "ListItem", position: 7, name: "Testimoni Klien", item: `${SITE_URL}/testimoni` },
    ],
  };

  // 7. WebPage beranda (baru, Task 109) — node halaman eksplisit
  const webpageSchema = {
    "@type": "WebPage",
    "@id": `${SITE_URL}/`,
    url: `${SITE_URL}/`,
    name: "PusatPerizinan.com — Jasa Pengurusan Perizinan Usaha #1 Indonesia",
    inLanguage: "id-ID",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    breadcrumb: { "@id": `${SITE_URL}/#breadcrumb` },
    primaryImageOfPage: `${SITE_URL}/og-pusatperizinan.png`,
    description:
      "Konsultan perizinan #1 Indonesia dari kantor SCBD: NIB 1 hari, PT 3 hari, Halal, BPOM, PBG/SLF, AMDAL, PMA, PPIU/PPIH, IATA, MISA, RKAB — garansi 100% uang kembali bila gagal karena kesalahan kami.",
  };

  // Pembungkus @graph — satu blok JSON-LD, nol duplikasi @context,
  // seluruh referensi silang {@id} tetap valid di dalam graf yang sama.
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      orgSchema,
      websiteSchema,
      webpageSchema,
      guideSchema,
      sectorSchema,
      blogSchema,
      breadcrumbSchema,
    ],
  };

  return <JsonLd data={graph} />;
}
