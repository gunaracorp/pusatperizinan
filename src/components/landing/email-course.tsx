// ============================================================
// PUSATPERIZINAN.COM — Kursus Email Gratis 7 Hari (SERVER, PERF-18)
// ============================================================
// v1.85.0: "use client" DIHAPUS — form pendaftaran kini FORM HTML
// NATIVE POST /api/subscribe/form (urlencoded → redirect 303
// /terima-kasih?kursus=1). Nol JS, nol hidrasi, nol toast — konversi
// tetap utuh termasuk fallback WA di halaman error form. Counter
// peserta memakai angka statis (parity dengan initial state client).
// Teks via T() dual-render id+en.
// ============================================================

import { I } from "@/components/icons/icons";
import { T } from "@/lib/i18n/server-text";

const DAYS = [
  {
    n: 1,
    title: "NIB & OSS-RBA: Fondasi Legal Usaha",
    desc: "Bedah tuntas identitas usaha, level risiko, dan cara tidak salah langkah dari hari pertama.",
  },
  {
    n: 2,
    title: "PT, CV, atau Perorangan?",
    desc: "Kerangka keputusan memilih bentuk badan usaha paling menguntungkan untuk pajak & modal Anda.",
  },
  {
    n: 3,
    title: "KBLI & Level Risiko",
    desc: "Cara memilih kode KBLI yang membuka akses insentif & kredit, bukan membatasi usaha Anda.",
  },
  {
    n: 4,
    title: "Izin Sektoral per Industri",
    desc: "Checklist izin khusus: kuliner, konstruksi, kesehatan, logistik, hingga tambang.",
  },
  {
    n: 5,
    title: "Halal, BPOM & PIRT",
    desc: "Strategi sertifikasi produk agar boleh masuk ritel modern & marketplace besar.",
  },
  {
    n: 6,
    title: "Pajak Usaha Tanpa Drama",
    desc: "PPh Final 0,5%, PPN, NPWP & LKPM — kewajiban yang paling sering menghukum pemula.",
  },
  {
    n: 7,
    title: "Ekspansi: PMA, Arab Saudi & IATA",
    desc: "Peta jalan naik kelas: investor asing, buka usaha di Arab Saudi (MISA), dan biro perjalanan ber-IATA.",
  },
];

const INPUT_CLS =
  "flex h-10 w-full rounded-md border border-white/15 bg-white/10 px-3 py-1 text-sm text-white shadow-sm placeholder:text-emerald-100/30 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold/50";

export function EmailCourse() {
  return (
    <section
      id="kursus"
      className="cv-fold relative overflow-hidden scroll-mt-20 bg-[oklch(0.23_0.03_165)] py-20 md:py-28"
      aria-label="Kursus email gratis perizinan"
    >
      {/* Dekorasi */}
      <div
        className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl pointer-events-none"
        aria-hidden
      />
      <div
        className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl pointer-events-none"
        aria-hidden
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Kiri: pitch + kurikulum */}
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-1 text-xs font-bold text-amber-300">
              <I n="GraduationCap" className="h-3.5 w-3.5" />
              <T k="courseBadge" />
            </span>
            <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
              <T k="courseT1" />{" "}
              <span className="text-amber-400"><T k="courseTHigh" /></span>
            </h2>
            <p className="mt-4 text-emerald-100/75 text-lg leading-relaxed">
              <T k="courseSub" />
            </p>

            <ol className="mt-8 space-y-3.5">
              {DAYS.map((d) => (
                <li key={d.n} className="flex items-start gap-3.5">
                  <span className="mt-0.5 h-8 w-8 shrink-0 rounded-full bg-gold/15 border border-gold/30 text-amber-300 text-xs font-extrabold flex items-center justify-center">
                    {d.n}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{d.title}</p>
                    <p className="text-xs text-emerald-100/65 mt-0.5 leading-relaxed">{d.desc}</p>
                  </div>
                </li>
              ))}
              <li className="flex items-start gap-3.5 rounded-xl border border-gold/30 bg-gold/10 p-3.5">
                <I n="Gift" className="h-8 w-8 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-bold text-amber-300">
                    Bonus Hari ke-8: Template Checklist 47 Izin per Sektor (PDF)
                  </p>
                  <p className="text-xs text-emerald-100/65 mt-0.5">
                    Panduan saku yang Anda bisa cetak &amp; tempel di meja kerja.
                  </p>
                </div>
              </li>
            </ol>

            <p className="mt-7 flex items-center gap-2 text-sm text-emerald-100/70">
              <I n="Users" className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
              <span>
                <strong className="text-white">1.200+ pengusaha</strong> sudah bergabung &amp; belajar setiap pagi
              </span>
            </p>
          </div>

          {/* Kanan: form pendaftaran — NATIVE (nol JS) */}
          <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md p-6 md:p-8 shadow-2xl">
            <form action="/api/subscribe/form" method="post" className="space-y-5">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  <T k="courseFormTitle" />
                </h3>
                <p className="text-xs text-emerald-100/60 mt-1">
                  <T k="courseFormSub" />
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kursus-nama" className="block text-xs font-semibold text-emerald-100/80">
                  Nama Lengkap *
                </label>
                <div className="relative">
                  <I n="User2" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-100/40" />
                  <input
                    id="kursus-nama"
                    name="name"
                    required
                    minLength={2}
                    placeholder="cth: Budi Santoso"
                    className={`${INPUT_CLS} pl-9`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kursus-email" className="block text-xs font-semibold text-emerald-100/80">
                  Email Aktif *
                </label>
                <div className="relative">
                  <I n="Mail" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-100/40" />
                  <input
                    id="kursus-email"
                    name="email"
                    required
                    type="email"
                    placeholder="nama@perusahaan.com"
                    className={`${INPUT_CLS} pl-9`}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kursus-wa" className="block text-xs font-semibold text-emerald-100/80">
                  No. WhatsApp <span className="font-normal">(opsional — untuk checklist PDF)</span>
                </label>
                <div className="relative">
                  <I n="MessageSquare" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-100/40" />
                  <input
                    id="kursus-wa"
                    name="whatsapp"
                    type="tel"
                    placeholder="0812xxxxxxx"
                    className={`${INPUT_CLS} pl-9`}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-amber-400 text-emerald-950 font-extrabold hover:bg-amber-300 shadow-lg shadow-amber-400/25 h-11 inline-flex items-center justify-center gap-2 transition-colors"
              >
                <I n="GraduationCap" className="h-4 w-4" />
                Ikut Kursus Gratis — Mulai Hari Ini
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-100/50">
                <I n="ShieldCheck" className="h-3.5 w-3.5 shrink-0" />
                Email Anda aman. Tidak pernah spam — berhenti kapan saja dengan 1 klik.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
