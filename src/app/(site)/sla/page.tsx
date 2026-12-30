import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ClipboardCheck, AlertTriangle, PhoneCall, FileCheck2, CalendarClock } from "lucide-react";
import { CONTACT, LEGAL_ENTITY, SITE_URL } from "@/lib/site";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /sla (ROADMAP-99 langkah 63)
// SOP & SLA TERUKUR per layanan + checklist QA serah terima.
// Prinsip: semua angka di halaman ini SAMA dengan yang dijanjikan
// di halaman lain (checkout ≤15 mnt, kepatuhan ≤30 mnt, konsultasi
// ≤24 jam, garansi 100%, enterprise ≤15 mnt) — tidak ada janji
// baru yang berbeda. Publik = komitmen, bukan pemasaran.
// ============================================================

/** Jam kerja resmi — basis hitung semua SLA di halaman ini. */
const JAM_KERJA = "Senin–Sabtu, 08.00–20.00 WIB (hari kerja nasional bukan hari layanan)";

interface SlaRow {
  layanan: string;
  respons: string;
  deliverable: string;
  update: string;
}

const SLA_TABEL: SlaRow[] = [
  { layanan: "Konsultasi & penawaran (semua layanan)", respons: "≤ 15 menit jam kerja (WA)", deliverable: "Penawaran & roadmap ≤ 1 hari kerja", update: "— sampai onboarding selesai" },
  { layanan: "Perizinan dasar & badan usaha (NIB, PT, CV)", respons: "≤ 15 menit jam kerja", deliverable: "Mulai kerja ≤ 1 hari kerja setelah bayar & data lengkap", update: "Per tahap T (lihat bawah) + tiap perubahan status instansi" },
  { layanan: "Sertifikasi (Halal, BPOM, ISO)", respons: "≤ 15 menit jam kerja", deliverable: "Checklist dokumen ≤ 1 hari kerja; audit/submit sesuai jadwal lembaga", update: "Mingguan (lulis) + instan saat ada status" },
  { layanan: "KepatuhanPRO (langganan bulanan)", respons: "≤ 30 menit jam kerja (admin) · ≤ 15 menit (Growth & Scale)", deliverable: "Aktivasi dashboard & alarm hari itu juga setelah onboarding", update: "Reminder otomatis + admin 1×/minggu" },
  { layanan: "PayrollPRO Bulanan", respons: "≤ 30 menit jam kerja", deliverable: "Slip & rekap ≤ 1 hari sebelum tanggal gajian yang disepakati", update: "Bulanan + saat ada koreksi data" },
  { layanan: "HR Retainer & Legal Retainer", respons: "≤ 15 menit jam kerja (jalur prioritas)", deliverable: "Dokumen pertama ≤ 5 hari kerja; review kontrak ≤ 2 hari kerja/dokumen", update: "Per dokumen + kalender legal bulanan" },
  { layanan: "Enterprise", respons: "≤ 15 menit jam kerja (kontrak, bukan janji)", deliverable: "Sesuai kontrak + eskalasi berjenjang", update: "Laporan bulanan tertulis siap-audit" },
];

const TAHAP = [
  { t: "T0 — Brief & penawaran", d: "Kebutuhan dipahami, ruang lingkup & harga dikunci tertulis." },
  { t: "T1 — Dokumen & validasi", d: "Checklist data dikirim, dokumen klien divalidasi 1× (yang kurang diberi tahu SEKALI lengkap, bukan bertahap)." },
  { t: "T2 — Pengajuan ke instansi", d: "Permohonan disubmit; nomor pengajuan diteruskan ke klien." },
  { t: "T3 — Monitoring", d: "Status dipantau aktif; setiap perubahan status instansi diinformasikan hari itu juga." },
  { t: "T4 — Terbit", d: "Dokumen resmi diterima dari instansi & diverifikasi keasliannya." },
  { t: "T5 — Serah terima", d: "Checklist QA di bawah dijalankan SEMUA, lalu dokumen + kalender kewajiban diserahkan." },
];

const QA_CHECKLIST = [
  { t: "Cocokkan hasil vs pesanan", d: "Jenis, jumlah, dan masa berlaku dokumen sesuai invoice — tidak lebih, tidak kurang." },
  { t: "Verifikasi keaslian", d: "Nomor dokumen dicek di portal resmi instansi (OSS, BPS, BPOM, dst.) sebelum diserahkan." },
  { t: "Kelengkapan berkas", d: "Asli + salinan digital (PDF) tersusun rapi & bisa dibuka semua halamannya." },
  { t: "Kalender kewajiban dibuat", d: "Jatuh tempo laporan/perpanjangan dari dokumen ini masuk dashboard/reminder klien." },
  { t: "Akses portal diberikan", d: "Kredensial portal (bila dibuatkan) dioperasikan & ganti kata sandi oleh klien didampingi." },
  { t: "Briefing penggunaan", d: "Dokumen apa dipakai kapan (buka rekening, kontrak, tender) dijelaskan — 5 menit via WA/Zoom." },
  { t: "Garansi & refund diulang", d: "Syarat garansi 100% dan jendela refund dibacakan ulang — tanpa teks halus." },
  { t: "Kepuasan ditanya", d: "Pertanyaan 'apakah masih ada yang kurang?' WAJIB — tidak dianggap selesai bila belum." },
  { t: "Arsip 90 hari", d: "Salinan seluruh dokumen diarsipkan aman 90 hari untuk cadangan bila klien kehilangan." },
  { t: "Konfirmasi tertulis", d: "Serah terima ditutup dengan pesan tertulis berisi daftar dokumen + tanggal + status garansi." },
];

export const metadata: Metadata = {
  title: "SLA & Standar Layanan — Respons, Waktu Serah Terima & Checklist QA | PusatPerizinan.com",
  description:
    "Standar layanan terukur: waktu respons per layanan, tahapan T0–T5, checklist QA 10 titik sebelum serah terima, jalur eskalasi & penalti SLA. Komitmen tertulis, bukan pemasaran.",
  keywords: ["sla jasa perizinan", "standar pelayanan konsultan", "garansi pengurusan izin", "sla konsultan usaha"],
  alternates: langAlternates("/sla"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "SLA & Standar Layanan — PusatPerizinan.com" }), width: 1200, height: 630, alt: "SLA & Standar Layanan" }],
    title: "SLA & Standar Layanan — PusatPerizinan.com",
    description: "Respons terukur, tahapan jelas, checklist QA sebelum serah terima.",
    url: "/sla",
  },
};

export default function SlaPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "SLA & Standar Layanan",
    url: `${SITE_URL}/sla`,
    description: "Standar layanan terukur: waktu respons per layanan, tahapan T0-T5, checklist QA serah terima, jalur eskalasi & penalti SLA.",
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">SLA & Standar Layanan</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <ClipboardCheck className="h-3.5 w-3.5" aria-hidden /> Komitmen tertulis
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            SLA yang <span className="text-gradient-brand">terukur</span> — bukan janji pemasaran
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">
            Semua angka di halaman ini sama persis dengan yang dijanjikan di checkout, halaman kepatuhan, dan kontrak Enterprise.
            Basis waktu: {JAM_KERJA}.
          </p>
        </div>
      </section>

      {/* TABEL SLA */}
      <section aria-labelledby="sla-heading" className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
        <h2 id="sla-heading" className="flex items-center gap-2 text-xl font-bold">
          <Clock className="h-5 w-5 text-primary" aria-hidden /> SLA per lini layanan
        </h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <th className="p-3 font-bold">Layanan</th>
                <th className="p-3 font-bold">Respons awal</th>
                <th className="p-3 font-bold">Hasil kerja (deliverable)</th>
                <th className="p-3 font-bold">Update progres</th>
              </tr>
            </thead>
            <tbody>
              {SLA_TABEL.map((r) => (
                <tr key={r.layanan} className="border-b last:border-b-0 align-top">
                  <td className="p-3 font-bold">{r.layanan}</td>
                  <td className="p-3 text-muted-foreground">{r.respons}</td>
                  <td className="p-3 text-muted-foreground">{r.deliverable}</td>
                  <td className="p-3 text-muted-foreground">{r.update}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Waktu mulai dihitung dari pembayaran terkonfirmasi + data klien lengkap valid (T1). Keterlambatan karena instansi/antrian lembaga diinformasikan dengan bukti — bukan dianggap pelanggaran SLA kami.
        </p>
      </section>

      {/* TAHAPAN */}
      <section aria-labelledby="tahap-heading" className="mx-auto max-w-5xl px-4 sm:px-6 pb-10">
        <h2 id="tahap-heading" className="flex items-center gap-2 text-xl font-bold">
          <CalendarClock className="h-5 w-5 text-primary" aria-hidden /> Tahapan standar T0–T5
        </h2>
        <ol className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {TAHAP.map((t, i) => (
            <li key={t.t} className="hover-lift rounded-xl border bg-card p-4">
              <p className="text-xs font-bold text-primary">{t.t}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t.d}</p>
              <span className="sr-only">Tahap {i + 1}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Tahapan yang sama juga menentukan skema refund bila pesanan dibatalkan — lihat <Link href="/ketentuan-refund" className="font-semibold text-primary hover:underline">Ketentuan Refund</Link>.
        </p>
      </section>

      {/* CHECKLIST QA */}
      <section aria-labelledby="qa-heading" className="mx-auto max-w-5xl px-4 sm:px-6 pb-10">
        <h2 id="qa-heading" className="flex items-center gap-2 text-xl font-bold">
          <FileCheck2 className="h-5 w-5 text-primary" aria-hidden /> Checklist QA 10 titik — sebelum serah terima
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Di jalankan tim untuk setiap pesanan; titik 8 & 10 WAJIB terbukti tertulis.</p>
        <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {QA_CHECKLIST.map((q, i) => (
            <li key={q.t} className="hover-lift flex items-start gap-2.5 rounded-xl border bg-card p-4">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-xs font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
              <span>
                <span className="block text-sm font-bold">{q.t}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{q.d}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* ESKALASI & PENALTI */}
      <section aria-labelledby="eskalasi-heading" className="mx-auto max-w-5xl px-4 sm:px-6 pb-16">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 md:p-6">
          <h2 id="eskalasi-heading" className="flex items-center gap-2 text-xl font-bold">
            <AlertTriangle className="h-5 w-5 text-amber-600" aria-hidden /> Eskalasi & penalti
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground/85">
            <li><strong>L1 — Konsultan penangan</strong> (jalur pertama, respons sesuai tabel).</li>
            <li><strong>L2 — Manager layanan</strong>: bila L1 melewati SLA 2× atau masalah berulang — balasan dari nomor/akun manager, bukan jawaban otomatis.</li>
            <li><strong>L3 — Penalti & kompensasi</strong>: pelanggaran SLA pada Enterprise & KepatuhanPRO mengikuti kontrak (eskala kompensasi); layanan proyek: kompensasi penawaran berikutnya + prioritas antrian.</li>
            <li><strong>Gag total</strong>: kegagalan karena kesalahan kami tetap di bawah <Link href="/garansi" className="font-semibold text-primary hover:underline">Garansi 100%</Link>.</li>
          </ul>
          <a
            href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Halo, saya ingin eskalasi sesuai SLA (L2)")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:shadow-md"
          >
            <PhoneCall className="h-4 w-4" aria-hidden /> Eskalasi Sekarang (L2)
          </a>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {LEGAL_ENTITY} — halaman ini adalah komitmen layanan, bukan dokumen hukum. Untuk klausula kontraktual, gunakan DPA & kontrak Enterprise.
          </p>
        </div>
      </section>
    </main>
  );
}
