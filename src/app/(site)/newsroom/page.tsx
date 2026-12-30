import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Scale, Rss, BookOpenCheck } from "lucide-react";
import { NewsroomSubscribe } from "@/components/tools/newsroom-subscribe";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /newsroom (ROADMAP-99 langkah 36)
// Newsroom regulasi: peraturan yang PALING MENGENAI klien kami,
// semuanya sudah dikutip & diverifikasi di halaman legal/konten
// situs ini. Tautan mengarah ke PENCARIAN JDIH/BPK (badan
// resmi penyimpan peraturan) — bukan deep-link dokumen yang
// bisa mati/rusak. Alert berkala ke subscriber (redaksi).
// ============================================================

interface Regulasi {
  nama: string;
  ringkas: string;
  /** Dampak praktis untuk pelaku usaha (bahasa awam). */
  dampak: string;
  /** Yang dikutip di situs ini (sumber internal verifikasi). */
  sumberInternal: string;
  /** Pencarian resmi JDIH/BPK — selalu valid walau ID dokumen berubah. */
  search: string;
  kategori: "OSS & Perizinan" | "Perlindungan Data" | "Perdagangan & Perlindungan Konsumen" | "Investasi & Perizinan" | "Klasifikasi Usaha";
}

const JDIH = (q: string) => `https://peraturan.bpk.go.id/Search?keywords=${encodeURIComponent(q)}`;

const REGULASI: Regulasi[] = [
  {
    nama: "UU No. 27 Tahun 2022 — Pelindungan Data Pribadi (UU PDP)",
    ringkas: "Dasar hukum pemrosesan data pribadi oleh sistem elektronik, termasuk kewajiban penjaga data & pelaporan insiden.",
    dampak: "Situs & aplikasimu yang mengumpulkan data pengguna wajib punya dasar pemrosesan yang jelas — mulai dari kebijakan privasi yang benar (kami pakai v2.1 sejak analytics fail-closed).",
    sumberInternal: "/kebijakan-privasi",
    search: JDIH("UU 27 2022 Pelindungan Data Pribadi"),
    kategori: "Perlindungan Data",
  },
  {
    nama: "PP No. 80 Tahun 2019 — Perdagangan Melalui Sistem Elektronik (PMSE)",
    ringkas: "Aturan main PMSE: kewajiban pelaku usaha daring, transparansi harga, penanganan komplain & refund.",
    dampak: "Toko online wajib menyajikan informasi lengkap & proses penyelesaian sengketa yang jelas — dasar Ketentuan Refund kami dibangun di atasnya.",
    sumberInternal: "/ketentuan-refund",
    search: JDIH("PP 80 2019 Perdagangan Sistem Elektronik"),
    kategori: "Perdagangan & Perlindungan Konsumen",
  },
  {
    nama: "UU No. 8 Tahun 1999 — Perlindungan Konsumen",
    ringkas: "Hak & kewajiban dasar pelaku usaha terhadap konsumen — garansi, kebenaran informasi, tanggung gugat.",
    dampak: "Janji 'garansi uang kembali' di halaman mana pun menimbulkan kewajiban hukum — pastikan syaratnya tertulis (lihat halaman garansi kami).",
    sumberInternal: "/garansi",
    search: JDIH("UU 8 1999 Perlindungan Konsumen"),
    kategori: "Perdagangan & Perlindungan Konsumen",
  },
  {
    nama: "UU No. 25 Tahun 2009 — Pelayanan Publik",
    ringkas: "Standar pelayanan instansi: waktu, biaya, dan alur yang harus dipublikasikan — dasar argumentasi estimasi perizinan.",
    dampak: "Kalau instansi melewati standar pelayanan yang diumumkannya, kamu punya dasar untuk menagih kepastian — bukan menunggu tanpa batas.",
    sumberInternal: "/kalkulator",
    search: JDIH("UU 25 2009 Pelayanan Publik"),
    kategori: "OSS & Perizinan",
  },
  {
    nama: "Permeninvest/BKPM No. 5 Tahun 2025 — Tata Cara Pengendalian Investasi (OSS-RBA)",
    ringkas: "Prosedur terbaru pengurusan perizinan berusaha via OSS-RBA — berlaku bagi PMDN/PMA baru.",
    dampak: "Proses NIB & izin berbasis risiko mengikuti prosedur ini — katalog layanan NIB kami selalu mengikuti alur terkini.",
    sumberInternal: "/layanan/pendaftaran-nib-pt-perseroan-pp-bu-002",
    search: JDIH("Permeninvest BKPM 5 2025 Pengendalian Investasi"),
    kategori: "Investasi & Perizinan",
  },
  {
    nama: "Lampiran Peraturan BPS No. 7 Tahun 2025 — KBLI 2025",
    ringkas: "Klasifikasi lapangan usaha baru (penyempurnaan KBLI 2020, mengacu ISIC Rev. 5) — 1.559 kode, 21 seksi.",
    dampak: "KBLI menentukan izin & pajak usahamu. Database kami sudah penuh 1.559 kode KBLI 2025 — lama (KBLI 2020) bisa jadi tidak relevan lagi.",
    sumberInternal: "/kbli",
    search: JDIH("Peraturan BPS 7 2025 Klasifikasi Baku Lapangan Usaha Indonesia"),
    kategori: "Klasifikasi Usaha",
  },
  {
    nama: "Permendag No. 19 Tahun 2026 — Penyelenggaraan PMSE",
    ringkas: "Regulasi terbaru perdagangan elektronik — pembaruan kewajiban pelaku PMSE setelah PP 80/2019.",
    dampak: "Pelaku toko online & marketplace perlu menyesuaikan kepatuhan administrasi — pemantauannya ada di newsroom ini.",
    sumberInternal: "/ketentuan-refund",
    search: JDIH("Permendag 19 2026 Penyelenggaraan Perdagangan Melalui Sistem Elektronik"),
    kategori: "Perdagangan & Perlindungan Konsumen",
  },
  {
    nama: "UU No. 6 Tahun 2023 — Cipta Kerja (Penetapan Perpu)",
    ringkas: "Payung besar reformasi perizinan berbasis risiko, OSS-RBA, dan kemudahan berusaha.",
    dampak: "Kerangka seluruh perizinan modern — risiko rendah cukup NIB, menengah pakai sertifikat standar, tinggi butuh izin penuh.",
    sumberInternal: "/kbli",
    search: JDIH("UU 6 2023 Cipta Kerja"),
    kategori: "OSS & Perizinan",
  },
];

export const metadata: Metadata = {
  title: "Newsroom Regulasi — Peraturan Baru yang Mengenai Usahamu (OSS-RBA, PDP, PMSE)",
  description:
    "Pantau peraturan yang paling mengenai pelaku usaha Indonesia: UU PDP, PP PMSE, OSS-RBA, KBLI 2025, dan pembaruan lainnya — dengan dampak praktis dalam bahasa awam + tautan JDIH resmi. Langganan alert gratis.",
  keywords: [
    "newsroom regulasi",
    "peraturan baru oss rba",
    "uu pdp pelaku usaha",
    "regulasi pmse terbaru",
    "peraturan perizinan usaha 2026",
  ],
  alternates: langAlternates("/newsroom"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Newsroom Regulasi — PusatPerizinan.com" }), width: 1200, height: 630, alt: "Newsroom Regulasi — PusatPerizinan.com" }],
    title: "Newsroom Regulasi — PusatPerizinan.com",
    description: "Peraturan baru yang mengenai usahamu, diterjemahkan ke dampak praktis + alert gratis.",
    url: "/newsroom",
  },
};

export default function NewsroomPage() {
  const kategori = Array.from(new Set(REGULASI.map((r) => r.kategori)));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: "Newsroom Regulasi",
        url: "/newsroom",
        description: "Peraturan yang mengenai pelaku usaha Indonesia dengan dampak praktis dan tautan JDIH resmi.",
      },
      {
        "@type": "ItemList",
        itemListElement: REGULASI.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "Article", name: r.nama, description: r.ringkas, url: r.search },
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">Newsroom Regulasi</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <Scale className="h-3.5 w-3.5" aria-hidden /> Regulasi → Bahasa Awam
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Peraturan baru yang <span className="text-gradient-brand">mengenai usahamu</span> — tanpa jargon
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Daftar regulasi yang paling memengaruhi pelaku usaha — setiap entri punya ringkasan, dampak praktis, tautan ke pencarian JDIH/BPK resmi, dan halaman internal tempat kami menerapkannya.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        <NewsroomSubscribe />
      </section>

      <section aria-labelledby="reg-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-10">
        <h2 id="reg-heading" className="sr-only">Daftar regulasi</h2>
        <div className="space-y-5">
          {kategori.map((k) => (
            <div key={k}>
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wide text-muted-foreground">
                <BookOpenCheck className="h-4 w-4 text-primary" aria-hidden /> {k}
              </h3>
              <div className="space-y-3">
                {REGULASI.filter((r) => r.kategori === k).map((r) => (
                  <article key={r.nama} className="rounded-2xl border bg-card p-5">
                    <h4 className="text-sm font-bold leading-snug md:text-base">{r.nama}</h4>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{r.ringkas}</p>
                    <p className="mt-2 rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-foreground/85">
                      <strong className="font-bold text-primary">Dampak buatmu:</strong> {r.dampak}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold">
                      <a href={r.search} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                        <ExternalLink className="h-3 w-3" aria-hidden /> Baca di JDIH/BPK (pencarian resmi)
                      </a>
                      <Link href={r.sumberInternal} className="text-muted-foreground hover:text-primary">
                        Kami terapkan di: {r.sumberInternal}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 flex items-start gap-1.5 rounded-xl border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
          <Rss className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden />
          Redaksi memverifikasi setiap regulasi ke sumber resmi sebelum dipublikasikan. Ringkasan ini edukatif — bukan nasihat hukum untuk kasus spesifik. {" "}
          <Link href="/konsultasi" className="font-semibold text-primary hover:underline">Konsultasikan kasusmu</Link>.
        </p>
      </section>
    </main>
  );
}
