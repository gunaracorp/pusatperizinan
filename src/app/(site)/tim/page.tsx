import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck, BookOpenCheck, CalendarDays, MessageCircle, Newspaper,
  ShieldCheck, Users,
} from "lucide-react";
import { SITE_NAME, SITE_URL, CONTACT } from "@/lib/site";
import { FOUNDER, TEAM } from "@/lib/team-data";

// ============================================================
// PUSATPERIZINAN.COM — /tim (Tim & Redaksi — ROADMAP-99 langkah 47)
// Halaman E-E-A-T: siapa mengerjakan order (konsultan senior) dan
// siapa/dengan cara apa konten editorial diproduksi (kebijakan redaksi
// dari fakta editorial.ts — ritme 3×/minggu, horison 12 minggu).
// Transparansi: avatar inisial adalah slot foto asli; profil LinkedIn
// akan ditautkan setiap kartu begitu URL terverifikasi owner.
// Ditaut dari: footer, /dewan-pakar, seksi redaksi.
// ============================================================

export const metadata: Metadata = {
  title: "Tim Konsultan & Redaksi — Tim Senior PusatPerizinan.com",
  description:
    "Kenali tim konsultan senior PusatPerizinan.com — founder 15+ tahun berbasis SCBD Jakarta dan lima spesialis (OSS-RBA, hukum bisnis, halal & BPOM, lingkungan, PMA & aviasi) — beserta kebijakan redaksi konten: ritme 3×/minggu (Panduan, Regulasi, Tips Pajak) dengan dasar hukum yang dicantumkan.",
  alternates: { canonical: "/tim" },
  robots: { index: true, follow: true },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "Tim & Redaksi", item: `${SITE_URL}/tim` },
  ],
};

/** Person schema per anggota — jabatan, bio, bidang kepakaran nyata dari team-data. */
function personJsonLd(m: typeof FOUNDER, id: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE_URL}/tim#${id}`,
    name: m.name,
    jobTitle: m.title.id,
    description: m.bio.id,
    knowsAbout: m.focus.id,
    worksFor: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    url: `${SITE_URL}/tim`,
  };
}

const teamJsonLd = [
  personJsonLd(FOUNDER, FOUNDER.initials.toLowerCase()),
  ...TEAM.map((m) => personJsonLd(m, m.initials.toLowerCase())),
];

const EDITORIAL_PILLARS = [
  {
    icon: BookOpenCheck,
    t: "Panduan — Senin",
    d: "Artikel langkah-demi-langkah menuntaskan satu kebutuhan perizinan, ditautkan ke halaman layanan dan katalog yang relevan.",
  },
  {
    icon: Newspaper,
    t: "Regulasi — Rabu",
    d: "Berita dan analisis perubahan aturan (OSS-RBA, UU Cipta Kerja, perpajakan) dengan dasar hukum yang dicantumkan eksplisit.",
  },
  {
    icon: BadgeCheck,
    t: "Tips Pajak — Jumat",
    d: "Praktik kepatuhan pajak untuk UMKM sampai badan usaha besar: NPWP, PKP, LKPM, hingga PPh final vs normal.",
  },
];

const EDITORIAL_PRINCIPLES = [
  {
    icon: CalendarDays,
    t: "Ritme terjadwal 12 minggu",
    d: "Kalender editorial digulir dari bank topik kurasi — setiap slot melewati siklus rencana → draft → terbit di CMS internal sebelum dipublikasikan.",
  },
  {
    icon: ShieldCheck,
    t: "Satu sumber data, tanpa angka karangan",
    d: "Seluruh statistik dan klaim trust diambil dari satu sumber kebenaran terpusat; konten tidak pernah mencantumkan angka yang tidak bisa dipertanggungjawabkan.",
  },
  {
    icon: BookOpenCheck,
    t: "Dasar hukum selalu dilampirkan",
    d: "Setiap materi regulasi menyebut peraturan yang menjadi rujukannya, dan diperbarui saat regulasinya berubah — bukan disalin lalu ditinggalkan.",
  },
];

export default function TimRedaksiPage() {
  return (
    <div className="bg-background">
      {/* JSON-LD: Breadcrumb + Person founder & tim */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(teamJsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-emerald-950/5 via-transparent to-amber-500/5">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 md:py-20">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-4 py-1 text-xs font-bold uppercase tracking-wider text-primary">
            <Users className="h-3.5 w-3.5" aria-hidden /> Tim &amp; Redaksi
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight text-balance md:text-4xl">
            Tim Konsultan Senior di Balik Setiap Perizinan &amp; Artikel di {SITE_NAME}
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">
            Order Anda dikerjakan manusia bernama, bukan ticket tanpa wajah: satu founder dengan pengalaman
            lintas industri dan lima konsultan spesialis yang masing-masing menguasai ranah perizinan
            berbeda. Halaman ini juga mendokumentasikan kebijakan redaksi konten kami — siapa dan dengan
            cara apa artikel panduan, regulasi, dan pajak di situs ini diproduksi.
          </p>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Basis operasional kami di SCBD, Jakarta Selatan — melayani klien di 38 provinsi dan
            mendampingi penugasan lintas sektor dari UMKM sampai korporasi.
          </p>
        </div>
      </section>

      {/* Founder — kartu utama */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="founder-heading">
        <div className="mt-12 rounded-2xl border border-primary/25 bg-card p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-extrabold text-primary ring-1 ring-primary/20"
              aria-hidden
            >
              {FOUNDER.initials}
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="founder-heading" className="text-xl font-bold text-stone-900 md:text-2xl">
                {FOUNDER.name}
              </h2>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <span className="font-semibold text-primary">{FOUNDER.title.id}</span>
                <span aria-hidden>·</span>
                <span>{FOUNDER.credentials}</span>
              </p>
              <p className="mt-3 leading-relaxed text-stone-600">{FOUNDER.bio.id}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Bidang fokus founder">
                {FOUNDER.focus.id.map((f) => (
                  <li
                    key={f}
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Tim konsultan senior */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-labelledby="tim-heading">
        <h2 id="tim-heading" className="mt-14 text-2xl font-bold tracking-tight md:text-3xl">
          Konsultan Senior — Spesialisasi Nyata per Ranah Perizinan
        </h2>
        <p className="mt-3 max-w-3xl text-muted-foreground">
          Setiap penugasan dijalankan oleh konsultan yang ranah kepakarannya sesuai persoalan —
          dari legalitas badan usaha sampai izin lingkungan — dengan kerangka analisis 46 domain
          pada{" "}
          <Link href="/dewan-pakar" className="font-semibold text-primary underline-offset-2 hover:underline">
            Dewan Pakar
          </Link>
          .
        </p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TEAM.map((m) => (
            <article
              key={m.initials}
              className="flex flex-col rounded-2xl border bg-card p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg font-extrabold text-primary ring-1 ring-primary/20"
                  aria-hidden
                >
                  {m.initials}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold leading-snug text-stone-900">{m.name}</h3>
                  <p className="mt-0.5 text-sm font-semibold text-primary">{m.title.id}</p>
                </div>
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {m.credentials}
              </p>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{m.bio.id}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`Bidang fokus ${m.name}`}>
                {m.focus.id.map((f) => (
                  <li
                    key={f}
                    className="rounded-full border bg-stone-50 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Transparansi avatar/foto/LinkedIn */}
        <p className="mt-6 max-w-3xl rounded-xl border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm text-muted-foreground">
          <strong className="font-semibold text-stone-800">Catatan transparansi:</strong> avatar inisial
          di atas adalah slot yang akan digantikan foto asli, dan setiap kartu akan menautkan profil
          LinkedIn profesional begitu URL masing-masing anggota terverifikasi — kami tidak memasang
          foto maupun tautan yang belum dikonfirmasi pemiliknya.
        </p>
      </section>

      {/* Kebijakan redaksi */}
      <section
        id="redaksi"
        className="mt-16 border-t bg-card/40 py-14 scroll-mt-20"
        aria-labelledby="redaksi-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="redaksi-heading" className="text-2xl font-bold tracking-tight md:text-3xl">
            Kebijakan Redaksi — Cara Kami Memproduksi Konten
          </h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Artikel di blog dan halaman panduan kami bukan hasil curahan tanpa kontrol. Produksi
            konten berjalan dengan ritme terjadwal, melewati siklus status di CMS internal, dan tunduk
            pada prinsip yang sama dengan pekerjaan klien: akurat, terlacak, dan dapat dipertanggungjawabkan.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {EDITORIAL_PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.t} className="rounded-2xl border bg-card p-6 shadow-sm">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/20">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-3 font-bold text-stone-900">{p.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{p.d}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {EDITORIAL_PRINCIPLES.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.t} className="rounded-2xl border bg-card p-6 shadow-sm">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <h3 className="mt-3 font-bold text-stone-900">{p.t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{p.d}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA — konsultasi */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mt-14 flex flex-col items-start gap-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div>
            <h2 className="text-xl font-bold text-stone-900 md:text-2xl">
              Jadwalkan Konsultasi dengan Tim Kami
            </h2>
            <p className="mt-2 max-w-2xl text-stone-600">
              Konsultasi awal 15 menit gratis — ceritakan rencana usaha Anda, dan konsultan yang
              ranahnya paling relevan yang akan menangani. Tanpa biaya, tanpa komitmen.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <a
              href={`https://wa.me/${CONTACT.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:brightness-110"
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> Konsultasi WhatsApp
            </a>
            <Link
              href="/katalog"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-emerald-300 bg-white px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
            >
              Jelajahi 1.500+ Layanan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
