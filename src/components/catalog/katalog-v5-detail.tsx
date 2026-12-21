import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Globe2,
  HelpCircle,
  Info,
  Landmark,
  ListChecks,
  MessageCircle,
  PackageCheck,
  PhoneCall,
  Route,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  XCircle,
} from "lucide-react";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";
import { Reveal } from "@/components/motion/reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { KatalogV5Page, KatalogV5Section } from "@/lib/katalog-v5";
import { relatedV5 } from "@/lib/katalog-v5";
import { SITE_NAME, SITE_URL, absUrl } from "@/lib/site";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { formatLastmodId, stableLastmod } from "@/lib/seo";

// ============================================================
// PUSATPERIZINAN.COM — DETAIL KATALOG v5 (kode PP-XXXX, 2.306 halaman)
// ============================================================
// Migrasi desain dari 2.306 halaman HTML statis (halaman-layanan/,
// arsip) menjadi halaman Next.js TypeScript yang 100% menyatu dengan
// design system situs: emerald/gold oklch, shadcn (Accordion), bahasa
// gerak Reveal (IO + CSS murni, compositor-only), dan FloatingWhatsApp
// global dari layout.
//
// Anatomi 18 blok sumber dipertahankan (B01-B18): SEO head lewat
// generateMetadata di catch-all; JSON-LD @graph
// Organization+BreadcrumbList+Service+FAQPage(+HowTo) di sini.
// Semua blok dirender dari data — tanpa konten hardcode.
// ============================================================

const fmtIdr = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

const waHref = (teks: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(teks)}`;

/** Ikon per-kategori kartu — rotasi deterministik (variasi visual tanpa data tambahan). */
const CARD_ICONS = [BadgeCheck, FileText, ShieldCheck, Sparkles, CheckCircle2, Clock, Star, Globe2];

/** Ikon judul seksi berdasarkan id blok sumber. */
const SECTION_ICONS: Record<string, typeof Info> = {
  tentang: Info,
  "untuk-siapa": Users,
  regulasi: Landmark,
  kbli: Compass,
  syarat: ListChecks,
  alur: Route,
  deliverables: PackageCheck,
  harga: Banknote,
  estimasi: Clock,
  keunggulan: Star,
  faq: HelpCircle,
  cta: MessageCircle,
  terkait: Globe2,
};

/** Ikon kartu harga/keunggulan/deliverables (tampilan kaya). */
const RICH_ICON_SETS: Record<string, typeof CheckCircle2[]> = {
  deliverables: [FileText, BadgeCheck, ShieldCheck, CheckCircle2, PackageCheck, Clock],
  keunggulan: [MessageCircle, ListChecks, ShieldCheck, Clock, Star, BadgeCheck],
  "untuk-siapa": [Users, Building2, Briefcase, Compass, FileText, Sparkles],
  regulasi: [Landmark, Building2, FileText, BadgeCheck, Globe2, ShieldCheck],
};

function SectionHeading({
  id,
  icon: Icon,
  title,
  lead,
}: {
  id: string;
  icon: typeof Info;
  title: string;
  lead?: string | null;
}) {
  return (
    <Reveal className="mb-6">
      <h2 id={id} className="flex items-center gap-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        {title}
      </h2>
      {lead ? <p className="mt-3 max-w-3xl text-muted-foreground">{lead}</p> : null}
    </Reveal>
  );
}

function CardGrid({
  cards,
  iconSet,
  cols = "sm:grid-cols-2 lg:grid-cols-3",
}: {
  cards: { t: string; d: string }[];
  iconSet?: typeof CheckCircle2[];
  cols?: string;
}) {
  return (
    <div className={`grid gap-4 ${cols}`}>
      {cards.map((c, i) => {
        const Icon = iconSet ? iconSet[i % iconSet.length] : CARD_ICONS[i % CARD_ICONS.length];
        return (
          <Reveal key={`${c.t}-${i}`} delay={Math.min(i * 0.08, 0.4)} className="h-full">
            <article className="group flex h-full flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md">
              <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-primary">
                <Icon className="h-4.5 w-4.5" aria-hidden />
              </span>
              <h3 className="font-semibold leading-snug">{c.t}</h3>
              {c.d ? <p className="mt-1.5 text-sm text-muted-foreground">{c.d}</p> : null}
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}

function DataTable({ table }: { table: NonNullable<KatalogV5Section["table"]> }) {
  return (
    <Reveal>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[480px] border-collapse text-sm">
          <thead>
            <tr className="bg-secondary/60 text-left">
              {table.head.map((h) => (
                <th key={h} className="px-4 py-3 font-semibold text-secondary-foreground">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, ri) => (
              <tr key={ri} className="border-t transition-colors hover:bg-muted/40">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-4 py-3 align-top">
                    <span className="flex items-start gap-2">
                      {ci === 0 ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      ) : null}
                      <span>{cell}</span>
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  );
}

/** B12 — kartu harga: ribbon hemat, harga coret, harga diskon besar, termasuk/terpisah. */
function PriceBlock({ p }: { p: KatalogV5Page }) {
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Reveal className="lg:col-span-2">
        <div className="relative flex h-full flex-col rounded-2xl border bg-card p-6 shadow-md">
          {p.hematPct && p.hematPct > 0 ? (
            <span className="absolute -top-3 right-5 rounded-full bg-gold px-3 py-1 text-xs font-bold text-gold-foreground shadow">
              Hemat {p.hematPct}%
            </span>
          ) : null}
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Biaya jasa pendampingan
          </h3>
          <div className="mt-3 flex items-baseline gap-3">
            {p.priceOld ? (
              <span className="text-lg text-muted-foreground line-through">{fmtIdr(p.priceOld)}</span>
            ) : null}
            <span className="text-4xl font-extrabold tracking-tight text-primary">
              {fmtIdr(p.price)}
            </span>
          </div>
          {p.priceBasis ? (
            <p className="mt-1.5 text-sm text-muted-foreground">{p.priceBasis}</p>
          ) : null}
          <div className="mt-5 grid gap-2.5">
            <a
              href={waHref(`Halo ${SITE_NAME}, saya ingin konsultasi tentang: ${p.h1}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B7A3B] px-5 py-3 font-semibold text-white shadow-md transition-all hover:brightness-105 hover:shadow-lg active:scale-[0.98]"
            >
              <PhoneCall className="h-5 w-5" aria-hidden />
              Konsultasi WhatsApp
            </a>
            <Link
              href="/konsultasi"
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-md transition-all hover:brightness-110 hover:shadow-lg active:scale-[0.98]"
            >
              <FileText className="h-5 w-5" aria-hidden />
              Form Konsultasi Lengkap
            </Link>
          </div>
          {p.disclaimers.map((d) => (
            <p key={d.slice(0, 40)} className="mt-4 text-xs leading-relaxed text-muted-foreground">
              {d}
            </p>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.08} className="lg:col-span-3">
        <div className="grid h-full gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border bg-card p-5">
            <h3 className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden />
              Termasuk dalam jasa
            </h3>
            <ul className="mt-3 grid gap-2 text-sm">
              {p.termasuk.map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border bg-card p-5">
            <h3 className="flex items-center gap-2 font-semibold">
              <XCircle className="h-5 w-5 text-muted-foreground" aria-hidden />
              Ditagih terpisah bila perlu
            </h3>
            <ul className="mt-3 grid gap-2 text-sm text-muted-foreground">
              {p.terpisah.map((t) => (
                <li key={t} className="flex items-start gap-2">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

function SectionRenderer({ p, s }: { p: KatalogV5Page; s: KatalogV5Section }) {
  const Icon = SECTION_ICONS[s.id] ?? Info;
  const anchor = s.id === "harga" ? "harga" : s.id;
  return (
    <section aria-labelledby={`${anchor}-heading`} className="scroll-mt-24" id={anchor}>
      <SectionHeading id={`${anchor}-heading`} icon={Icon} title={s.h2} lead={s.lead} />

      {s.id === "harga" ? (
        <PriceBlock p={p} />
      ) : s.id === "faq" ? (
        <Reveal>
          <Accordion type="single" collapsible className="w-full rounded-xl border bg-card px-5">
            {p.faq.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-base font-semibold hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      ) : s.id === "terkait" ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(p.related.length > 0
              ? p.related.map((r) => ({
                  slug: r.u.replace(/^\/layanan\//, ""),
                  name: r.t,
                  desc: (r.tag || "Layanan se-kategori") as string,
                  isSelf: r.u === `/layanan/${p.slug}`,
                }))
              : relatedV5(p.slug, p.folder).map((r) => ({
                  slug: r.slug,
                  name: r.name,
                  desc: r.desc,
                  isSelf: false,
                }))
            )
              .filter((r) => !r.isSelf)
              .map((r, i) => (
                <Reveal key={r.slug} delay={Math.min(i * 0.08, 0.4)}>
                  <Link
                    href={`/layanan/${r.slug}`}
                    className="group flex h-full flex-col rounded-xl border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                  >
                    <span className="mb-2 inline-flex w-fit items-center rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-secondary-foreground">
                      Layanan Terkait
                    </span>
                    <h3 className="font-semibold leading-snug transition-colors group-hover:text-primary">
                      {r.name}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                      Lihat detail <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>
                </Reveal>
              ))}
          </div>
          {p.regionNote ? (
            <Reveal>
              <p className="mt-6 rounded-xl bg-secondary/50 p-4 text-sm leading-relaxed text-secondary-foreground">
                {p.regionNote}
              </p>
            </Reveal>
          ) : null}
          <Reveal>
            <Link
              href="/katalog"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              Jelajahi katalog lengkap {SITE_NAME}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>
        </>
      ) : (
        <>
          {s.paras.length > 0 ? (
            <Reveal className="grid gap-3">
              {s.paras.map((t, i) => (
                <p key={i} className="max-w-3xl leading-relaxed text-foreground/90">
                  {t}
                </p>
              ))}
            </Reveal>
          ) : null}

          {s.id === "alur" && s.steps.length > 0 ? (
            <ol className="mt-2 grid gap-3">
              {s.steps.map((st, i) => (
                <Reveal as="li" key={i} delay={Math.min(i * 0.06, 0.4)}>
                  <article className="flex gap-4 rounded-xl border bg-card p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-semibold leading-snug">{st.t}</h3>
                      {st.d ? <p className="mt-1 text-sm text-muted-foreground">{st.d}</p> : null}
                      {st.tags.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {st.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </article>
                </Reveal>
              ))}
            </ol>
          ) : null}

          {s.id === "cta" && s.list.length > 0 ? (
            <Reveal>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-emerald-900 p-6 text-white sm:p-8">
                <div className="v5-blob v5-blob-2 -right-16 -top-16 h-56 w-56 bg-white/10" aria-hidden />
                <h3 className="text-xl font-bold sm:text-2xl">Tiga langkah menuju {p.name}</h3>
                <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                  {s.list.map((t, i) => (
                    <li key={i} className="flex items-start gap-2 rounded-xl bg-white/10 p-3">
                      <span className="font-extrabold text-gold">{i + 1}.</span>
                      <span>{t}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-5">
                  <a
                    href={waHref(`Halo ${SITE_NAME}, saya siap mulai pengurusan: ${p.h1}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B7A3B] px-6 py-3 font-bold text-white shadow-lg transition-all hover:brightness-105 active:scale-[0.98]"
                  >
                    <PhoneCall className="h-5 w-5" aria-hidden />
                    Konsultasi WhatsApp Sekarang
                  </a>
                </div>
              </div>
            </Reveal>
          ) : null}

          {s.cards.length > 0 && s.id !== "alur" ? (
            <div className={s.paras.length > 0 ? "mt-6" : ""}>
              <CardGrid
                cards={s.cards}
                iconSet={RICH_ICON_SETS[s.id]}
                cols={s.id === "keunggulan" ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2"}
              />
            </div>
          ) : null}

          {s.table ? <div className="mt-6"><DataTable table={s.table} /></div> : null}

          {s.chips.length > 0 ? (
            <Reveal className="mt-4 flex flex-wrap gap-2">
              {s.chips.map((c) => (
                <span
                  key={c}
                  className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                >
                  {c}
                </span>
              ))}
            </Reveal>
          ) : null}
        </>
      )}
    </section>
  );
}

// ============================================================
// JSON-LD — @graph: Organization + BreadcrumbList + Service(+Offer)
// + FAQPage + HowTo. Satu <script> per halaman, pola sama dengan
// Katalog v2/v3.
// ============================================================
export function katalogV5JsonLd(p: KatalogV5Page) {
  const url = `${absUrl("/layanan")}/${p.slug}`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: "Layanan pendampingan perizinan berusaha Indonesia",
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_URL}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: p.kategori ?? "Katalog Layanan",
          item: `${SITE_URL}/katalog`,
        },
        { "@type": "ListItem", position: 3, name: p.name, item: url },
      ],
    },
    {
      "@type": "Service",
      name: p.name,
      serviceType: p.serviceType ?? "Pengurusan perizinan berusaha",
      description: p.metaDesc ?? undefined,
      provider: { "@id": `${SITE_URL}/#org` },
      areaServed: p.areaServed.map((a) =>
        a === "Indonesia"
          ? { "@type": "Country", name: "Indonesia" }
          : { "@type": "AdministrativeArea", name: a },
      ),
      url,
      offers: {
        "@type": "Offer",
        price: p.price,
        priceCurrency: "IDR",
        availability: "https://schema.org/InStock",
        url,
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: p.faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  const alur = p.sections.find((s) => s.id === "alur");
  if (alur && alur.steps.length > 0) {
    graph.push({
      "@type": "HowTo",
      name: `Cara Mengurus ${p.name}`,
      description: `Langkah-langkah pengurusan ${p.name} bersama ${SITE_NAME}.`,
      step: alur.steps.map((st, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: st.t,
        text: st.d || st.t,
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function KatalogV5Detail({ p }: { p: KatalogV5Page }) {
  const lastmod = formatLastmodId(stableLastmod(`/layanan/${p.slug}`));
  const terkait = p.sections.find((s) => s.id === "terkait");
  const cta = p.sections.find((s) => s.id === "cta");

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(katalogV5JsonLd(p)) }}
      />
      <Header />
      <main className="flex-1">
        {/* B02 — mini-header sticky + breadcrumb */}
        <div className="sticky top-16 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
            <nav aria-label="Breadcrumb" className="min-w-0 text-sm text-muted-foreground">
              <ol className="flex items-center gap-1.5">
                <li className="shrink-0">
                  <Link href="/" className="hover:text-primary">Beranda</Link>
                </li>
                <li aria-hidden>/</li>
                <li className="shrink-0">
                  <Link href="/katalog" className="hover:text-primary">
                    {p.kategori ?? "Katalog"}
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li aria-current="page" className="truncate font-semibold text-foreground">
                  {p.name}
                </li>
              </ol>
            </nav>
            <a
              href={waHref(`Halo ${SITE_NAME}, saya ingin konsultasi tentang: ${p.h1}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[#0B7A3B] px-4 py-1.5 text-sm font-semibold text-white shadow transition-all hover:brightness-105 sm:inline-flex"
            >
              <PhoneCall className="h-4 w-4" aria-hidden />
              Konsultasi
            </a>
          </div>
        </div>

        {/* B03 — hero aurora */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary via-teal-800 to-emerald-950 text-white">
          <div className="v5-blob -left-20 top-10 h-72 w-72 bg-white/10" aria-hidden />
          <div className="v5-blob v5-blob-2 right-0 top-40 h-80 w-80 bg-gold/25" aria-hidden />
          <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2">
                {p.kode ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
                    {p.kode}
                  </span>
                ) : null}
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                  {p.kicker ?? "Layanan Perizinan 2026"}
                </span>
                {p.provinsi ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-gold/90 px-3 py-1 text-xs font-bold text-gold-foreground">
                    <Globe2 className="h-3.5 w-3.5" aria-hidden />
                    {p.provinsi}
                  </span>
                ) : null}
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
                {p.h1}
              </h1>
            </Reveal>
            {p.val ? (
              <Reveal delay={0.16}>
                <p className="mt-4 max-w-2xl text-lg text-white/85">{p.val}</p>
              </Reveal>
            ) : null}
            <Reveal delay={0.24}>
              <ul className="mt-5 flex flex-wrap gap-2">
                {p.badges.map((b) => (
                  <li
                    key={b}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-medium"
                  >
                    <CheckCircle2 className="h-4 w-4 text-gold" aria-hidden />
                    {b}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.32}>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={waHref(`Halo ${SITE_NAME}, saya ingin konsultasi tentang: ${p.h1}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0B7A3B] px-6 py-3 font-bold text-white shadow-lg transition-all hover:brightness-105 active:scale-[0.98]"
                >
                  <PhoneCall className="h-5 w-5" aria-hidden />
                  Chat WhatsApp Sekarang
                </a>
                <Link
                  href="/konsultasi"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white/15 px-6 py-3 font-semibold text-white ring-1 ring-white/30 backdrop-blur transition-all hover:bg-white/25"
                >
                  <FileText className="h-5 w-5" aria-hidden />
                  Form Konsultasi Lengkap
                </Link>
              </div>
            </Reveal>
            <Reveal delay={0.4}>
              <p className="mt-5 text-xs text-white/70">
                Diperbarui {lastmod} — Ditinjau tim perizinan {SITE_NAME}
              </p>
            </Reveal>
          </div>
        </section>

        {/* B04 — tiga keunggulan proses */}
        <section aria-label="Keunggulan proses" className="border-b bg-secondary/40">
          <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 sm:grid-cols-3 sm:px-6">
            {(p.stats.length > 0
              ? p.stats
              : [
                  { t: "Pendampingan Hingga Tuntas", d: "Tim memandu seluruh tahapan sampai dokumen terbit." },
                  { t: "Jalur Resmi Pemerintah", d: "Semua pengajuan lewat kanal resmi instansi terkait." },
                  { t: "Dokumen Lengkap Diperiksa", d: "Checklist dokumen dipastikan sebelum diajukan." },
                ]
            ).map((st, i) => {
              const I = [ShieldCheck, Clock, BadgeCheck][i % 3];
              return (
                <Reveal key={st.t} delay={i * 0.08}>
                  <article className="flex items-start gap-3 rounded-xl border bg-card p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <I className="h-5 w-5" aria-hidden />
                    </span>
                    <div>
                      <h3 className="font-semibold leading-snug">{st.t}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{st.d}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* B05-B17 — blok konten mengikuti urutan sumber */}
        <div className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6">
          {p.sections
            .filter((s) => s.id !== "cta" && s.id !== "terkait")
            .map((s) => (
              <SectionRenderer key={s.id} p={p} s={s} />
            ))}

          {cta ? <SectionRenderer p={p} s={cta} /> : null}
          {terkait ? <SectionRenderer p={p} s={terkait} /> : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}
