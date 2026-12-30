import type { Metadata } from "next";
import Link from "next/link";
import { Calculator, ShieldCheck, Info } from "lucide-react";
import { WizardKebutuhanClient } from "@/components/tools/wizard-kebutuhan-client";
import { absUrl, CONTACT } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /kalkulator-kebutuhan (ROADMAP-99 langkah 37)
// Kalkulator interaktif BARU: 4 jawaban → 3 rekomendasi layanan
// katalog + estimasi total fee jasa. Melengkapi /kalkulator (biaya
// single-service) dan /kalkulator-pajak — bukan penggantinya.
// ============================================================

export const metadata: Metadata = {
  title: "Kalkulator Kebutuhan Usaha — 4 Jawaban → Rekomendasi Izin + Estimasi Biaya",
  description:
    "Jawab 4 pertanyaan (bentuk usaha, sektor, skala, alamat) → dapatkan 3 layanan perizinan yang paling cocok plus estimasi total biaya jasa — langsung bisa masuk keranjang dan dibayar. Gratis, tanpa daftar.",
  keywords: [
    "kalkulator izin usaha",
    "kalkulator kebutuhan perizinan",
    "izin untuk usaha saya apa saja",
    "estimasi biaya izin usaha",
    "perizinan umkm apa saja",
  ],
  alternates: langAlternates("/kalkulator-kebutuhan"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Kalkulator Kebutuhan Usaha — PusatPerizinan.com" }), width: 1200, height: 630, alt: "Kalkulator Kebutuhan Usaha — PusatPerizinan.com" }],
    title: "Kalkulator Kebutuhan Usaha — Gratis & Instan",
    description: "4 jawaban → 3 izin paling cocok untuk usahamu + estimasi biaya. Langsung bisa dipesan.",
    url: "/kalkulator-kebutuhan",
  },
};

const faq = [
  {
    q: "Apakah hasil kalkulator ini harga final?",
    a: "Angka estimasi mencakup fee jasa konsultan PusatPerizinan.com untuk layanan yang direkomendasikan. Biaya resmi negara, PNBP, notaris, dan pihak ketiga ditagihkan terpisah sesuai tarif instansi dan zona wilayah — diuraikan transparan sebelum Anda bayar.",
  },
  {
    q: "Bagaimana cara kerja rekomendasinya?",
    a: "Jawaban Anda dipetakan ke profil kebutuhan (bentuk usaha, sektor, skala, alamat) lalu dicocokkan dengan 1.500+ layanan di katalog resmi kami secara deterministik — bukan tebakan iklan. Kombinasi final tetap dikonfirmasi konsultan saat konsultasi gratis.",
  },
  {
    q: "Bisa langsung bayar dari hasil rekomendasi?",
    a: "Bisa. Setiap rekomendasi punya tombol masuk keranjang; setelah semua layanan terkumpul, satu data pemesan dipakai untuk semua pesanan di /checkout (QRIS, VA, e-wallet, retail).",
  },
];

export default function KalkulatorKebutuhanPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Kalkulator Kebutuhan Usaha",
        url: absUrl("/kalkulator-kebutuhan"),
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
        description: "Wizard 4 pertanyaan yang merekomendasikan layanan perizinan paling cocok plus estimasi biaya jasa.",
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({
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

      {/* Hero */}
      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <Link href="/kalkulator" className="hover:text-primary">Kalkulator</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">Kebutuhan Usaha</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <Calculator className="h-3.5 w-3.5" aria-hidden /> Kalkulator Interaktif
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Usahamu butuh <span className="text-gradient-brand">izin apa saja?</span> Jawab 4 pertanyaan, ketemu.
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Tanpa daftar, tanpa jualan keras: pilih bentuk usaha, sektor, skala, dan alamat — kalkulator menyarankan 3 layanan paling relevan beserta estimasi biaya yang bisa langsung dipesan.
          </p>
        </div>
      </section>

      {/* Wizard */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        <div className="rounded-2xl border border-primary/25 bg-card p-5 md:p-7 shadow-sm">
          <WizardKebutuhanClient />
        </div>
        <p className="mt-4 flex items-start gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
          Estimasi ini membantu perencanaan — konsultasi gratis via WhatsApp ({CONTACT.phoneDisplay}) mengonfirmasi kombinasi izin yang paling hemat untuk kasusmu.
        </p>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-16">
        <h2 id="faq-heading" className="text-xl font-bold mb-4">Pertanyaan Umum</h2>
        <div className="space-y-3">
          {faq.map((f) => (
            <details key={f.q} className="group rounded-xl border bg-card p-4">
              <summary className="cursor-pointer text-sm font-bold marker:content-none">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5" aria-hidden /> Kalkulator lain: <Link href="/kalkulator" className="font-semibold text-primary hover:underline">Kalkulator Biaya</Link> · <Link href="/kalkulator-pajak" className="font-semibold text-primary hover:underline">Kalkulator Pajak UMKM</Link>
        </p>
      </section>
    </main>
  );
}
