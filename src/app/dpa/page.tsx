import type { Metadata } from "next";
import Link from "next/link";
import { FileSignature, ShieldCheck, Building2, PenTool } from "lucide-react";
import { CONTACT, LEGAL_ENTITY, SITE_URL, absUrl } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /dpa (ROADMAP-99 langkah 74)
// Perjanjian Perlindungan Data (DPA) — kerangka "pengendali–
// prosesor" UU PDP Art. 20-26 + rincian vendor pihak ketiga yang
// menyentuh data pengguna (semuanya konsisten Kebijakan Privasi
// v2.1 & banner consent fail-closed v1.49.0). Halaman legal; ia
// melengkapi, bukan menggantikan, /privasi.
// ============================================================

export const metadata: Metadata = {
  title: "DPA — Perjanjian Perlindungan Data (Pengendali–Prosesor) | PusatPerizinan.com",
  description:
    "Kerangka Perjanjian Perlindungan Data UU PDP: peran pengendali–prosesor, ruang lingkup pemrosesan, keamanan, sub-prosesor (GA4, Clarity, gateway pembayaran), dan cara mengaktifkan DPA untuk dokumen bisnismu.",
  robots: { index: true, follow: true },
  alternates: langAlternates("/dpa"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Perjanjian Perlindungan Data (DPA) — PusatPerizinan.com" }), width: 1200, height: 630, alt: "DPA PusatPerizinan.com" }],
    title: "Perjanjian Perlindungan Data (DPA)",
    description: "Kerangka pengendali–prosesor UU PDP + daftar sub-prosesor publik.",
    url: "/dpa",
  },
};

const PASAL = [
  {
    n: "1",
    t: "Ruang Lingkup & Peran",
    d: "Pada pemrosesan data pribadi pengguna situs (cookie analytics, formulir, dokumen pesanan), PusatPerizinan.com bertindak sebagai PENGENDALI DATA. Untuk data pribadi klien yang diserahkan khusus untuk keperluan pengurusan perizinan (KTP, akta, dokumen usaha), PusatPerizinan.com memproses SESUAI INSTRUKSI KLIEN sebagai PROSESOR — klien bertindak sebagai pengendali atas data tersebut.",
  },
  {
    n: "2",
    t: "Objek Pemrosesan",
    d: "Data yang diproses: identitas, kontak, dokumen kelembagaan usaha, dan data perizinan yang relevan. Tujuan: pelaksanaan pesanan, kepatuhan regulasi, komunikasi layanan. Durasi: selama pesanan berjalan + masa retensi arsip menurut kebutuhan hukum (Kebijakan Privasi § Retensi).",
  },
  {
    n: "3",
    t: "Keamanan & Kerahasiaan",
    d: "Akses data dibatasi pada konsultan yang menangani pesanan (need-to-know), dilindungi autentikasi & enkripsi in-transit (HTTPS), dan seluruh personel terikat kewajiban kerahasiaan. Insiden keamanan yang berdampak diumumkan kepada pengendali secepatnya dan diuji dampaknya bersama (Art. 46 UU PDP).",
  },
  {
    n: "4",
    t: "Sub-Prosesor",
    d: "Pemrosesan dapat melibatkan sub-prosesor pada tabel di bawah — semuanya berfungsi jelas, dibatasi tujuan, dan dapat diperiksa. Penambahan sub-prosesor baru diumumkan di halaman ini; pengendali berhak keberatan dengan mekanisme di Pasal 7.",
  },
  {
    n: "5",
    t: "Hak Individu Subjek Data",
    d: "Permintaan akses, koreksi, penghapusan, dan penarikan persetujuan dari subjek data diteruskan ke pengendali dalam 3 hari kerja; PusatPerizinan.com membantu pelaksanaannya secara teknis (Art. 5-13 UU PDP).",
  },
  {
    n: "6",
    t: "Akhir Perjanjian & Pengembalian Data",
    d: "Saat pesanan selesai atau DPA berakhir, data pribadi dikembalikan/dihapus sesuai pilihan pengendali, kecuali kewajiban retensi hukum — yang sisanya tetap terlindungi kewajiban kerahasiaan.",
  },
  {
    n: "7",
    t: "Pengaktifan & Keberatan",
    d: "DPA ini otomatis menyertai setiap pesanan berbayar (diterima saat checkout). Untuk kebutuhan DPA khusus (format procurement/korporat), ajukan lewat kontak pers/komersial — versi yang dapat ditandatangani elektronik tersedia via sistem e-signature kami.",
  },
];

const VENDORS = [
  { nama: "Google Analytics 4", peran: "Analitik penggunaan situs", data: "Event halaman (IP dianonimkan)", status: "Aktif HANYA setelah persetujuan cookie (fail-closed)" },
  { nama: "Microsoft Clarity", peran: "Rekaman interaksi halaman", data: "Interaksi UI, tanpa input nilai tersembunyi", status: "Aktif HANYA setelah persetujuan cookie (fail-closed)" },
  { nama: "Gateway pembayaran (Midtrans/Tripay)", peran: "Proses pembayaran", data: "Data transaksi & token — kartu TIDAK pernah disimpan di sistem kami", status: "Aktif saat pembayaran" },
  { nama: "IndexNow (Bing/Yandex/Naver)", peran: "Ping indeks mesin pencari", data: "URL halaman saja (kunci publik)", status: "Tanpa data pribadi" },
  { nama: "WhatsApp Business", peran: "Kanal komunikasi layanan", data: "Kontak & isi percakapan yang kamu kirim", status: "Inisiatifmu — bisa berhenti kapan saja" },
];

export default function DpaPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Perjanjian Perlindungan Data (DPA)",
    url: `${SITE_URL}/dpa`,
    description: "Kerangka DPA UU PDP: peran pengendali-prosesor, sub-prosesor, keamanan, dan hak subjek data.",
    isPartOf: { "@type": "WebSite", name: "PusatPerizinan.com", url: SITE_URL },
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">DPA</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> UU PDP Art. 20–26
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Perjanjian Perlindungan <span className="text-gradient-brand">Data (DPA)</span>
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">
            Kerangka komitmen pengendali–prosesor untuk seluruh layanan {LEGAL_ENTITY} — disusun mengacu UU No. 27/2022 (UU PDP) dan konsisten dengan {" "}
            <Link href="/kebijakan-privasi" className="font-semibold text-primary hover:underline">Kebijakan Privasi</Link> yang berlaku di situs ini.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10 space-y-4">
        {PASAL.map((p) => (
          <article key={p.n} className="rounded-2xl border bg-card p-5">
            <h2 className="text-sm font-bold">
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs font-bold text-primary">{p.n}</span>
              {p.t}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.d}</p>
          </article>
        ))}
      </section>

      <section aria-labelledby="vendor-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-10">
        <h2 id="vendor-heading" className="flex items-center gap-2 text-xl font-bold">
          <Building2 className="h-5 w-5 text-primary" aria-hidden /> Daftar Sub-Prosesor Aktif
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="p-3 font-bold">Vendor</th>
                <th className="p-3 font-bold">Peran</th>
                <th className="p-3 font-bold">Data yang tersentuh</th>
                <th className="p-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {VENDORS.map((v) => (
                <tr key={v.nama} className="border-b last:border-b-0">
                  <td className="p-3 font-bold">{v.nama}</td>
                  <td className="p-3 text-muted-foreground">{v.peran}</td>
                  <td className="p-3 text-muted-foreground">{v.data}</td>
                  <td className="p-3 text-xs text-muted-foreground">{v.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Tabel ini diperbarui bersama perubahan teknologi (mengikuti janji Kebijakan Privasi v2.1 § Cookie).
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 pb-16">
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 md:p-6">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <PenTool className="h-5 w-5 text-primary" aria-hidden /> Butuh DPA yang ditandatangani?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Untuk kebutuhan procurement/korporat, kami menyediakan DPA dalam format dokumen yang dapat ditandatangani elektronik
            ( sistem e-signature resmi kami ) — atau sesuaikan dengan template legal timmu.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Halo, saya perlu DPA yang ditandatangani untuk kerja sama perizinan")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:shadow-md"
            >
              <FileSignature className="h-4 w-4" aria-hidden /> Minta DPA Tertandatangani
            </a>
            <Link href="/kebijakan-privasi" className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-card px-5 py-2.5 text-sm font-bold text-primary hover:bg-primary/10">
              Baca Kebijakan Privasi
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
