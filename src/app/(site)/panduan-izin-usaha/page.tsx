import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen, Download, Map, Building2, FileCheck2, CalendarClock,
  ShieldAlert, Clock, MessageCircle, ListChecks, ArrowRight, CircleDollarSign,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { SITE_NAME, SITE_URL, CONTACT } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";
import { EbookForm } from "@/components/landing/ebook-form";
import { Header } from "@/components/landing/header";
import { Footer } from "@/components/landing/footer";

// ============================================================
// PUSATPERIZINAN.COM — /panduan-izin-usaha (Task 111, langkah 40)
// Halaman lead magnet utama: E-Book "Panduan Lengkap Izin Usaha
// 2026" (PDF 12 halaman, public/download/panduan-izin-usaha-2026.pdf,
// generator scripts/gen-ebook-panduan-izin.py).
// Angka harga & aturan = server-truth (pricing.ts + obligations.ts)
// — konsisten dengan sisa situs. Form → /api/subscribe
// (anti-duplikat upsert + otomatis masuk kursus email 7 hari).
// ============================================================

const PAGE_META = {
  title: "E-Book Gratis: Panduan Lengkap Izin Usaha 2026 (PDF 12 Halaman)",
  description:
    "Peta legalitas usaha Indonesia dari nol sampai beroperasi: OSS-RBA & NIB, memilih PT/CV/PT Perorangan, izin sektoral (Halal, BPOM/PIRT, PBG/SLF, PSE, PPIU), kewajiban pasca-terbit LKPM & pajak, kalender kepatuhan, harga server-truth — unduh gratis.",
  canonical: "/panduan-izin-usaha",
};

export const metadata: Metadata = {
  title: PAGE_META.title,
  description: PAGE_META.description,
  alternates: langAlternates(PAGE_META.canonical),
  robots: { index: true, follow: true },
  openGraph: {
    title: PAGE_META.title,
    description: PAGE_META.description,
    url: `${SITE_URL}${PAGE_META.canonical}`,
    siteName: SITE_NAME,
    images: [{ url: ogImageUrl({ title: "Panduan Lengkap Izin Usaha 2026" }), width: 1200, height: 630 }],
    locale: "id_ID",
    type: "article",
  },
};

const CHAPTERS = [
  {
    icon: Map,
    title: "Bab 1 — Peta Besar: OSS-RBA & Berbasis Risiko",
    desc: "Kenapa NIB bisa langsung berlaku sebagai izin usaha, dan bagaimana tingkat risiko KBLI menentukan seluruh kewajiban Anda (PP 5/2021).",
  },
  {
    icon: Building2,
    title: "Bab 2 — Memilih Bentuk Badan Usaha",
    desc: "Perseorangan vs PT Perorangan vs CV/Firma vs PT — tabel perbandingan + pertanyaan keputusan yang benar.",
  },
  {
    icon: ListChecks,
    title: "Bab 3 — Langkah demi Langkah: dari KBLI ke NIB",
    desc: "Urutan 7 langkah praktis pendaftaran + dokumen yang wajib siap sebelum mulai.",
  },
  {
    icon: FileCheck2,
    title: "Bab 4 — Izin Sektoral Paling Umum",
    desc: "Peta per industri: pangan (Halal/PIRT/BPOM), klinik & farmasi, konstruksi (SBU/PBG/SLF), digital (PSE), ekspor-impor, pariwisata-ibadah, manufaktur, HAKI.",
  },
  {
    icon: ShieldAlert,
    title: "Bab 5 — Kewajiban Pasca-Terbit yang Sering Lupa",
    desc: "LKPM (PP 5/2021), PPh final UMKM 0,5% (UU HPP), PKP, BPJS — pemicu sanksi yang bisa dicegah.",
  },
  {
    icon: CircleDollarSign,
    title: "Bab 6 — Biaya & Waktu Realistis",
    desc: "Tabel harga jasa server-truth (sama persis dengan checkout situs) + catatan jujur biaya resmi pemerintah.",
  },
  {
    icon: ShieldAlert,
    title: "Bab 7 — 9 Kesalahan Paling Mahal",
    desc: "KBLI asal mirip, LKPM bolong, merek didaftarkan terlambat — pelajaran dari ribuan kasus klien.",
  },
  {
    icon: CalendarClock,
    title: "Bab 8 — Kalender Kepatuhan Tahunan",
    desc: "Tenggat pasti: LKPM tgl 10, PPh final tgl 15, BPJS tgl 15, SPT tahunan OP 31 Mar / badan 30 Apr.",
  },
  {
    icon: BookOpen,
    title: "Bab 9 — FAQ 12 Pertanyaan",
    desc: "Jawaban singkat & jujur dari praktik harian tim yang mengurusi ribuan izin.",
  },
];

const FAQ = [
  {
    q: "Apakah e-book ini benar-benar gratis?",
    a: "Ya, 100% gratis tanpa biaya apa pun. Kursus email 7 hari yang menyertainya juga gratis — Anda hanya menyerahkan nama dan email, dan bisa berhenti 1 klik kapan pun.",
  },
  {
    q: "Angka harga di e-book sama dengan di situs?",
    a: "Sama — harga jasa di Bab 6 diambil langsung dari harga resmi yang tampil di halaman checkout PusatPerizinan.com (sumber server), termasuk NIB mulai Rp455.000 dan Pendirian PT mulai Rp4.550.000. Catatan: biaya resmi pemerintah (PNBP, retibusi) dibayar terpisah sesuai tarif instansi.",
  },
  {
    q: "E-book ini bisa jadi pengganti konsultasi hukum?",
    a: "Tidak — e-book ini peta panduan umum edisi 2026, bukan nasihat hukum. Regulasi bisa berubah; untuk keputusan yang mengikat, gunakan audit kepatuhan gratis kami via WhatsApp agar posisi usaha Anda diperiksa langsung.",
  },
  {
    q: "Bagaimana saya menerima e-booknya?",
    a: "Isi form di halaman ini — e-book langsung bisa diunduh (PDF 12 halaman) dan materi kursus Hari 1 dikirim ke email Anda. Tanpa spam, berhenti 1 klik kapan pun.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/panduan-izin-usaha#faq`,
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Beranda", item: SITE_URL },
    { "@type": "ListItem", position: 2, name: "E-Book Panduan Izin Usaha", item: `${SITE_URL}/panduan-izin-usaha` },
  ],
};

export default function PanduanIzinUsahaPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([faqJsonLd, breadcrumbJsonLd]) }} />

      {/* Hero */}
      <section className="border-b bg-gradient-to-b from-emerald-50 to-background">
        <div className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-muted-foreground">
            <Link href="/" className="hover:underline">Beranda</Link>
            <span aria-hidden="true"> / </span>
            <span className="font-semibold text-foreground">E-Book Panduan Izin Usaha</span>
          </nav>
          <div className="grid items-start gap-10 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <Badge className="mb-4 border-amber-200 bg-amber-50 text-amber-800" variant="outline">
                E-Book Gratis — Edisi 2026
              </Badge>
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
                Panduan Lengkap Izin Usaha — Peta Legalitas dari Nol sampai Beroperasi
              </h1>
              <p className="mt-4 text-lg text-muted-foreground">
                Satu PDF 12 halaman yang menggabungkan pengalaman mengurusi ribuan izin: kerangka OSS-RBA,
                memilih badan usaha, izin sektoral per industri, kewajiban rutin pasca-terbit, sampai
                kalender kepatuhan tahunan — dengan angka harga yang{" "}
                <strong className="text-foreground">identik dengan harga resmi di situs ini</strong>.
              </p>
              <ul className="mt-6 grid gap-2.5 text-sm">
                {[
                  "9 bab ringkas — dibaca 30 menit, dipakai bertahun-tahun",
                  "Tabel harga server-truth + catatan jujur biaya pemerintah",
                  "Kalender kepatuhan: LKPM, PPh final 0,5%, BPJS, SPT tahunan",
                  "Gratis + otomatis dapat Kursus Perizinan 7 Hari via email",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <Download className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lg:sticky lg:top-6">
              <EbookForm />
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Sudah terdaftar kursus sebelumnya?{" "}
                <a href="/download/panduan-izin-usaha-2026.pdf" download className="font-semibold text-primary hover:underline">
                  Unduh langsung di sini
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Isi e-book */}
      <section className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="isi-ebook">
        <h2 id="isi-ebook" className="text-2xl font-bold md:text-3xl">Apa isi 12 halamannya?</h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Setiap bab berdiri sendiri — lompat ke bab yang sedang Anda butuhkan, atau baca urut sebagai kelas ringkas.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CHAPTERS.map((c) => (
            <div key={c.title} className="rounded-2xl border bg-card p-5 shadow-sm">
              <c.icon className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-3 font-bold leading-snug">{c.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t bg-muted/30" aria-labelledby="faq-ebook">
        <div className="mx-auto max-w-3xl px-4 py-14">
          <h2 id="faq-ebook" className="text-2xl font-bold md:text-3xl">Pertanyaan soal e-book ini</h2>
          <Accordion type="single" collapsible className="mt-6">
            {FAQ.map((f, i) => (
              <AccordionItem key={f.q} value={`faq-${i}`}>
                <AccordionTrigger className="text-left font-semibold">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA lanjutan */}
      <section className="mx-auto max-w-6xl px-4 py-14" aria-labelledby="cta-ebook">
        <div className="rounded-3xl border bg-gradient-to-br from-emerald-600 to-emerald-800 p-8 text-white md:p-12">
          <h2 id="cta-ebook" className="text-2xl font-bold md:text-3xl">Sudah baca e-booknya? Langkah berikutnya:</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Link href="/kalkulator-kebutuhan" className="rounded-2xl bg-white/10 p-5 backdrop-blur transition hover:bg-white/15">
              <Map className="h-6 w-6" aria-hidden="true" />
              <p className="mt-3 font-bold">Petakan izin usaha Anda</p>
              <p className="mt-1 text-sm text-white/80">Jawab 4 pertanyaan — rekomendasi layanan + harga muncul langsung.</p>
            </Link>
            <Link href="/kalender-kepatuhan" className="rounded-2xl bg-white/10 p-5 backdrop-blur transition hover:bg-white/15">
              <CalendarClock className="h-6 w-6" aria-hidden="true" />
              <p className="mt-3 font-bold">Cek kalender kepatuhan</p>
              <p className="mt-1 text-sm text-white/80">Tenggat LKPM, pajak & BPJS bulan ini dengan tanggal konkret.</p>
            </Link>
            <Link href="/katalog" className="rounded-2xl bg-white/10 p-5 backdrop-blur transition hover:bg-white/15">
              <Clock className="h-6 w-6" aria-hidden="true" />
              <p className="mt-3 font-bold">Lihat katalog layanan</p>
              <p className="mt-1 text-sm text-white/80">NIB, PT, Halal, BPOM, PBG/SLF — harga server-truth, garansi 100%.</p>
            </Link>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={`https://wa.me/${CONTACT.whatsapp.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-800 shadow active:scale-[0.98] transition"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" /> Audit Kepatuhan Gratis via WhatsApp
            </a>
            <Link
              href="/layanan"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/30 px-6 py-3 text-sm font-bold text-white active:scale-[0.98] transition"
            >
              Jelajahi Semua Layanan <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
