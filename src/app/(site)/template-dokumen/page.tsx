import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";
import { TemplateDokumenClient, type TemplateLayanan } from "@/components/tools/template-dokumen-client";
import { KATALOG_V2 } from "@/lib/katalog-v2";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /template-dokumen (ROADMAP-99 langkah 42)
// Template dokumen gratis auto-fill: checklist dokumen per layanan
// (data resmi katalog), surat pernyataan, kuitansi jasa. Diproses
// 100% di perangkat pengguna — tanpa upload, tanpa daftar.
// ============================================================

export const metadata: Metadata = {
  title: "Template Dokumen Gratis — Checklist Pengurusan, Surat Pernyataan & Kuitansi",
  description:
    "3 template dokumen usaha gratis dengan auto-fill: checklist dokumen pengurusan per layanan (dari katalog resmi), surat pernyataan kepemilikan usaha, dan kuitansi jasa dengan terbilang otomatis. Salin atau cetak langsung — data tidak dikirim ke server.",
  keywords: [
    "template dokumen usaha gratis",
    "checklist dokumen izin",
    "contoh surat pernyataan usaha",
    "template kuitansi jasa",
    "syarat pengurusan izin",
  ],
  alternates: langAlternates("/template-dokumen"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Template Dokumen Usaha Gratis — PusatPerizinan.com" }), width: 1200, height: 630, alt: "Template Dokumen Usaha Gratis — PusatPerizinan.com" }],
    title: "Template Dokumen Usaha Gratis — Auto-fill & Siap Cetak",
    description: "Checklist pengurusan, surat pernyataan, kuitansi jasa — isi form, salin atau cetak. Gratis, tanpa daftar.",
    url: "/template-dokumen",
  },
};

/** 4 layanan per kategori (24 item) — terkurasi server-side, hanya nama + syarat. */
const LAYANAN_TERKURASI: TemplateLayanan[] = (() => {
  const byCategory = new Map<string, typeof KATALOG_V2>();
  for (const s of KATALOG_V2) {
    const arr = byCategory.get(s.category) ?? [];
    if (arr.length < 4 && s.requirements) byCategory.set(s.category, [...arr, s]);
  }
  return Array.from(byCategory.values())
    .flat()
    .map((s) => ({
      code: s.code,
      name: s.name,
      category: s.category,
      requirements: s.requirements
        .split(/[;\n]|, (?=[A-Z0-9])/)
        .map((r) => r.trim().replace(/^[-•\s]+/, ""))
        .filter((r) => r.length >= 3)
        .slice(0, 10),
    }));
})();

export default function TemplateDokumenPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Template Dokumen Usaha Gratis",
    url: "/template-dokumen",
    description: "Checklist dokumen pengurusan, surat pernyataan, dan kuitansi jasa dengan auto-fill — gratis dan diproses di perangkat pengguna.",
    isPartOf: { "@type": "WebSite", name: "PusatPerizinan.com", url: "https://pusatperizinan.com" },
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">Template Dokumen</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <FileText className="h-3.5 w-3.5" aria-hidden /> Gratis · Tanpa Daftar
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Template dokumen usaha — <span className="text-gradient-brand">isi, cetak, beres</span>
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Checklist dokumen pengurusan per layanan (dari katalog resmi kami), surat pernyataan kepemilikan usaha, dan kuitansi jasa dengan terbilang otomatis. Data diproses di perangkatmu — tidak ada yang dikirim ke server.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        <div className="rounded-2xl border border-primary/25 bg-card p-5 md:p-7 shadow-sm">
          <TemplateDokumenClient layananList={LAYANAN_TERKURASI} />
        </div>
        <p className="mt-6 flex items-start gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
          Butuh dokumen yang diajukan langsung ke instansi (surat kuota notaris, akta, permohonan resmi)? Konsultan kami yang mengurus —{" "}
          <Link href="/konsultasi" className="font-semibold text-primary hover:underline">konsultasi gratis dulu</Link>.
        </p>
      </section>
    </main>
  );
}
