import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME } from "@/lib/site";
import { RadarKepatuhanClient } from "@/components/tools/radar-kepatuhan-client";
import { LeadForm } from "@/components/lead-form";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /prediksi-kepatuhan
// (ROADMAP-99 langkah 89, Task 113 — v1.80.0 "Radar")
// Tool lead-magnet: PROFIL USAHA → prediksi kewajiban & izin
// berikutnya ("izin Anda siap; 6 bulan lagi wajib laporan X").
// Deterministik server-truth dari compliance-forecast.ts — mesin
// yang sama dengan tool MCP predict_compliance_forecast.
// Melengkapi /kalender-kepatuhan (jadwal bulan berjalan) dan
// /kalkulator-kebutuhan (rekomendasi izin baru) — bukan pengganti.
// ============================================================

export const metadata: Metadata = {
  title: "Radar Kepatuhan Usaha — Prediksi Kewajiban & Izin Berikutnya Gratis",
  description:
    "Masukkan profil usaha (izin dimiliki, sektor, skala, pegawai) → dapatkan prediksi tenggat berikutnya: LKPM BKPM 5/2024, SPT Tahunan, PPh final 0,5%, BPJS, WLKP, tenggat halal, perpanjangan SLF/PIRT — gratis, tanpa daftar, dalam 60 detik.",
  keywords: [
    "prediksi kewajiban usaha",
    "radar kepatuhan",
    "jadwal lkpm 2026",
    "kewajiban setelah nib terbit",
    "izin apa berikutnya untuk usaha saya",
    "tenggat halal 2026",
    "kapan wajib lapor lkpm",
  ],
  alternates: { canonical: "/prediksi-kepatuhan" },
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Radar Kepatuhan Usaha — Gratis & Instan" }), width: 1200, height: 630, alt: "Radar Kepatuhan Usaha — Gratis & Instan" }],
    title: "Radar Kepatuhan Usaha — Prediksi Kewajiban Berikutnya",
    description: "Izin Anda sudah berdiri — kini tahu kewajiban & izin berikutnya SEBELUM jadi denda. Profil usaha → timeline lengkap, gratis 60 detik.",
    url: "/prediksi-kepatuhan",
    type: "website",
    siteName: SITE_NAME,
    locale: "id_ID",
  },
  robots: { index: true, follow: true },
};

const FAQ = [
  {
    q: "Apa bedanya Radar Kepatuhan dengan Kalender Kepatuhan?",
    a: "Kalender Kepatuhan (/kalender-kepatuhan) menyusun jadwal 12 bulan untuk tanggal-tanggal rutin dari tanggal NIB Anda. Radar Kepatuhan melihat lebih jauh: dari PROFIL usaha (izin yang sudah dimiliki, sektor, skala, pegawai) ia memprediksi kewajiban berikutnya sekaligus IZIN yang belum Anda miliki — misalnya 'produk mamin Anda kena tenggat halal UMK 17 Oktober 2026' atau 'SLF Anda masuk periode perpanjangan 5 tahun'.",
  },
  {
    q: "Dari mana mesin radar menghitung?",
    a: "Deterministik dari tabel aturan yang ditulis konsultan kami — LKPM mengikuti Peraturan BKPM 5/2024 (mikro/kecil semesteran s.d. 20 Januari & 20 Juli; menengah/besar triwulanan s.d. 10 Jan/Apr/Jul/Okt), SPT Tahunan mengikuti UU KUP Pasal 12 (badan 30 April, orang pribadi 31 Maret), PPh final 0,5% mengikuti UU HPP Pasal 15C, dan seterusnya. Tidak ada tebakan AI, tidak ada angka karangan.",
  },
  {
    q: "Apakah hasilnya mengikat atau bisa langsung dipakai?",
    a: "Hasil radar adalah arahan prioritas — bukan putusan hukum. Libur nasional, regulasi baru, dan kondisi khusus sektor bisa menggeser tenggat. Untuk keputusan final, konfirmasikan ke konsultan saat sesi konsultasi gratis 30 menit (tombol WhatsApp di bawah hasil radar sudah terisi ringkasan Anda).",
  },
  {
    q: "Usaha saya belum punya izin sama sekali, bisa pakai?",
    a: "Bisa — radar langsung menunjukkan langkah pertama yang benar (NIB via OSS-RBA, selesai ±1 hari kerja) dan setelah NIB terbit, radar penuh otomatis aktif: LKPM, SPT, dan izin sektoral sesuai profil usaha Anda.",
  },
];

export default function PrediksiKepatuhanPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex items-center gap-1.5">
            <li><Link href="/" className="hover:text-primary">Beranda</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="font-semibold text-foreground">Radar Kepatuhan</li>
          </ol>
        </nav>

        <header>
          <p className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">GRATIS • TANPA DAFTAR • 60 DETIK</p>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Radar Kepatuhan — Tahu Kewajiban Berikutnya Sebelum Jadi Denda
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Izin Anda sudah berdiri. Yang menentukan bukan izinnya, tapi apa yang datang <strong>setelahnya</strong>:
            LKPM semesteran/triwulanan, SPT Tahunan, BPJS, tenggat halal, perpanjangan SLF & PIRT. Jawab 5 hal di
            bawah — radar menyusun timeline kewajiban <strong>dengan tanggal riil</strong> dan izin berikutnya yang
            belum Anda miliki, per regulasi yang sedang berlaku.
          </p>
        </header>

        <section className="mt-8" aria-label="Radar kepatuhan interaktif">
          <div className="rounded-2xl border bg-card p-5 sm:p-8">
            <RadarKepatuhanClient />
          </div>
        </section>

        <section className="mt-10 grid gap-3 sm:grid-cols-3" aria-label="Cara kerja">
          <div className="rounded-xl border bg-card p-4">
            <p className="text-sm font-bold">1. Profil usaha</p>
            <p className="mt-1 text-xs text-muted-foreground">Izin yang sudah dimiliki, sektor, skala PP 7/2021, pegawai, usia izin.</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-sm font-bold">2. Aturan resmi</p>
            <p className="mt-1 text-xs text-muted-foreground">BKPM 5/2024, UU KUP, UU PPN, UU HPP, PP 42/2024 — tanpa angka karangan.</p>
          </div>
          <div className="rounded-xl border bg-card p-4">
            <p className="text-sm font-bold">3. Timeline + tindakan</p>
            <p className="mt-1 text-xs text-muted-foreground">Tanggal riil tenggat terdekat, risiko bila bolong, dan langkah lanjutannya.</p>
          </div>
        </section>

        <section className="mt-10 rounded-2xl border bg-card p-5 sm:p-8" aria-label="Aktifkan pengingat WhatsApp">
          <h2 className="text-xl font-bold">Mau Diingatkan Setiap Menjelang Tenggat?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tinggalkan kontak — tim kami kirim kalender kepatuhan bulanan via WhatsApp dan bisa langsung membantu mengeksekusi
            kewajiban yang terdeteksi radar.
          </p>
          <div className="mt-5">
            <LeadForm
              source="radar-kepatuhan"
              cta="Aktifkan Radar Bulanan Gratis"
              needs={[
                { value: "Pengingat saja", label: "Pengingat saja (tidak perlu bantuan)" },
                { value: "Rapikan LKPM", label: "Bantu rapikan LKPM saya" },
                { value: "Pajak & SPT", label: "Bantu pajak & SPT" },
                { value: "Izin berikutnya", label: "Bantu urus izin berikutnya dari radar" },
                { value: "Sudah telat", label: "Sudah telat — minta tolong" },
              ]}
            />
          </div>
        </section>

        <section className="mt-10" aria-label="Pertanyaan umum">
          <h2 className="text-2xl font-bold">Pertanyaan yang Sering Diajukan</h2>
          <div className="mt-4 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="rounded-xl border p-4">
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: FAQ.map((f) => ({
                "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Beranda", item: "https://pusatperizinan.com/" },
                { "@type": "ListItem", position: 2, name: "Radar Kepatuhan", item: "https://pusatperizinan.com/prediksi-kepatuhan" },
              ],
            },
          ]) }}
        />
      </div>
    </main>
  );
}
