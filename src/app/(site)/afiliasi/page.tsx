import type { Metadata } from "next";
import Link from "next/link";
import { Percent, Timer, Banknote, ShieldCheck } from "lucide-react";
import { AffiliateGenerator } from "@/components/tools/affiliate-generator";
import { CONTACT, SITE_URL } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /afiliasi (ROADMAP-99 langkah 77)
// Program afiliasi/referral: komisi 10–15% per transaksi sukses,
// atribusi 90 hari di perangkat pengunjung (?ref=KODE → catatan
// pesanan server), generator tautan, pendaftaran via jalur leads.
// Dashboard komisi penuh menyusul bersama portal akun (langkah 51).
// ============================================================

const KOMISI = [
  { icon: Percent, t: "10–15% per transaksi sukses", d: "10% jasa perizinan & konsultasi; 15% untuk KepatuhanPRO bulanan (komisi berulang 3 bulan pertama)." },
  { icon: Timer, t: "Atribusi 90 hari", d: "Pengunjung yang kamu bawa tetap dihitung milikmu sampai 90 hari — meski mereka checkout di kunjungan lain." },
  { icon: Banknote, t: "Dibayar bulanan", d: "Komisi dikunci saat pesanan BERHASIL (bukan saat ngechat). Transfer awal bulan, laporan rinci per pesanan." },
  { icon: ShieldCheck, t: "Tanpa biaya & tanpa target", d: "Gratis ikut, tanpa kuota penjualan — cocok untuk komunitas UMKM, konsultan pajak swasta, pembuat konten." },
];

export const metadata: Metadata = {
  title: "Program Afiliasi — Komisi 10–15% per Transaksi Sukses | PusatPerizinan.com",
  description:
    "Ajak usaha ke PusatPerizinan.com, dapat komisi 10–15% per transaksi sukses. Atribusi 90 hari, generator tautan, tanpa biaya & tanpa target. Daftar gratis.",
  keywords: ["program afiliasi perizinan", "referral konsultan usaha", "komisi referensi jasa", "afiliasi umkm"],
  alternates: langAlternates("/afiliasi"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Program Afiliasi — Komisi 10–15% — PusatPerizinan.com" }), width: 1200, height: 630, alt: "Program Afiliasi PusatPerizinan.com" }],
    title: "Program Afiliasi — Komisi 10–15%",
    description: "Atribusi 90 hari, generator tautan, dibayar bulanan. Gratis ikut.",
    url: "/afiliasi",
  },
};

export default function AfiliasiPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Program Afiliasi PusatPerizinan.com",
    url: `${SITE_URL}/afiliasi`,
    description: "Komisi 10-15% per transaksi sukses, atribusi 90 hari, dibayar bulanan — gratis ikut.",
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">Program Afiliasi</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <Percent className="h-3.5 w-3.5" aria-hidden /> Afiliasi & Referral
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Bantu usaha lain legal — <span className="text-gradient-brand">komisi 10–15%</span> masukmu
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">
            Punya komunitas UMKM, klien konsultasi, atau audiens yang butuh izin? Bagikan tautan ber-kode, kami catat atribusinya,
            dan kamu dapat komisi setiap pesanan yang berhasil. Tanpa biaya, tanpa target.
          </p>
        </div>
      </section>

      <section aria-labelledby="cara-heading" className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        <h2 id="cara-heading" className="text-xl font-bold">Kenapa program ini adil</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {KOMISI.map((k) => (
            <div key={k.t} className="hover-lift rounded-xl border bg-card p-4">
              <p className="flex items-center gap-1.5 text-sm font-bold">
                <k.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden /> {k.t}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{k.d}</p>
            </div>
          ))}
        </div>
        <ol className="mt-5 grid gap-2.5 sm:grid-cols-3">
          {[
            "Daftar → terima kode afiliator dari tim (1 hari kerja).",
            "Sebar tautan ?ref=KODEMU di konten/grup/komunitasmu.",
            "Komisi dikunci per pesanan sukses & ditransfer tiap awal bulan.",
          ].map((s, i) => (
            <li key={i} className="rounded-xl border bg-muted/30 p-3.5 text-xs leading-relaxed">
              <span className="mr-1.5 font-mono font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>{s}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="gen-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-10">
        <h2 id="gen-heading" className="sr-only">Generator tautan & pendaftaran</h2>
        <AffiliateGenerator />
      </section>

      <section aria-labelledby="faq-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-16">
        <h2 id="faq-heading" className="text-xl font-bold">Pertanyaan afiliator</h2>
        <div className="mt-4 space-y-3">
          {[
            { q: "Bagaimana komisi dihitung?", a: "10% dari nilai transaksi sukses untuk jasa perizinan/badan usaha/sertifikasi; 15% untuk langganan KepatuhanPRO (berulang 3 bulan pertama langganan yang sama). Komisi dikunci saat pembayaran pesanan BERHASIL — bukan saat form diisi." },
            { q: "Di mana saya bisa lihat komisiku?", a: "Saat ini admin mengirim rekap rinci per pesanan (nomor invoice, kode ref, nilai, komisi) via WhatsApp tiap awal bulan. Dashboard afiliator self-service menyusul bersama portal akun klien — atribusi sudah terekam tertulis di setiap pesanan sejak sekarang." },
            { q: "Kalau pengunjung checkout di hari berbeda?", a: "Tetap milikmu. Kode tersimpan di perangkat pengunjung 90 hari; bila ia menemukan kode afiliator lain setelahnya, klik terakhir yang menang (standar industri)." },
            { q: "Boleh pakai iklan berbayar?", a: "Boleh, dengan batasan: tidak mengarang janji di luar halaman kami, tidak memakai nama instansi resmi (OSS/BPOM/Halal) seolah afiliasi adalah pemerintah, dan tidak membidik merek kami di Google Ads. Pelanggaran = pemotongan komisi terkait." },
            { q: "Berapa minimum pencairan?", a: "Rp 250.000. Komisi di bawah itu digulir (carry-over) ke bulan berikutnya tanpa hangus." },
          ].map((f) => (
            <details key={f.q} className="rounded-xl border bg-card p-4">
              <summary className="cursor-pointer text-sm font-bold marker:content-none">{f.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Pertanyaan lain? WhatsApp{" "}
          <a href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Halo, saya mau tanya program afiliasi")}`} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:underline">
            tim afiliasi kami
          </a>{" "}
          — atau baca <Link href="/ketentuan-refund" className="font-semibold text-primary hover:underline">ketentuan refund</Link> untuk memahami alur transaksi yang menghasilkan komisi.
        </p>
      </section>
    </main>
  );
}
