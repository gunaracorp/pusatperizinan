// ============================================================
// PUSATPERIZINAN.COM — MESIN ONBOARDING EMAIL OTOMATIS
// (ROADMAP-99 langkah 18, Task 97 — v1.66.0 "Sambutan Otomatis")
// ------------------------------------------------------------
// Melunasi janji yang sudah lama ditampilkan UI (EmailCourse di
// landing: "Materi Hari 1 sedang meluncur ke <email>") — sebelum
// engine ini, tidak ada satu pun email yang benar-benar dikirim.
//
// Desain (mengikuti pola teruji yang sudah ada):
//   • Kurikulum 5 email value-first yang mengirim SELURUH 7 hari
//     materi yang dijanjikan komponen EmailCourse + bonus Hari 8
//     (Checklist 47 Izin per Sektor, PDF di public/) — superset
//     dari "5 email" roadmap: janji UI tetap benar 100%.
//   • Hook per roadmap: audit kepatuhan GRATIS sebagai CTA tiap
//     email (wa.me ter-prefill, bukan klaim baru).
//   • Pengirim: Resend (env RESEND_API_KEY, pola notify.ts
//     sendLeadEmail) — ENV-GATED fail-closed: tanpa kunci, mesin
//     tetap menyusun rencana & mencatat, TIDAK mengirim, TIDAK
//     pernah melempar error ke jalur pendaftaran.
//   • Jadwal: delayDays per langkah (0/1/3/5/7) + anti-spam
//     MIN_GAP 20 jam antar email + retry backoff 6 jam + kap
//     MAX_PER_SWEEP 25 email per denyut (anti-flood backlog).
//   • State: file `.data/onboarding-state.json` atomik tmp+rename
//     (pola coupons.ts — kontrak contract.prisma ter-hash-gate
//     lintas repo, jadi TIDAK ada model Prisma baru).
//   • Audit trail: tiap attempt dicatat ke NotificationLog
//     (source "email-course", channel "email").
//   • Berhenti 1 klik (janji UI): /api/unsubscribe →
//     /berhenti-kursus — antrean langsung dihormati.
//   • Idempoten: satu email per subscriber per denyut; cron
//     eksternal + detak jantung bisa berdampingan tanpa dobel.
// ============================================================

import { promises as fs } from "node:fs";
import path from "node:path";
import { SITE_URL, CONTACT } from "@/lib/site";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { db } from "@/lib/db";

// ------------------------------------------------------------
// KONSTANTA JADWAL (diekspor untuk QA scripts/verify-onboarding.ts)
// ------------------------------------------------------------
export const DAY_MS = 24 * 60 * 60 * 1000;
/** Jeda minimum antar dua email ke subscriber yang sama (anti-spam backlog). */
export const MIN_GAP_MS = 20 * 60 * 60 * 1000;
/** Backoff retry: attempt gagal (mis. kunci belum terpasang) dicoba lagi setelah ini. */
export const RETRY_MS = 6 * 60 * 60 * 1000;
/** Kap email per denyut sweep (anti-flood saat backlog besar). */
export const MAX_PER_SWEEP = 25;

const DATA_DIR = path.join(process.cwd(), ".data");
const STATE_FILE = path.join(DATA_DIR, "onboarding-state.json");

// ------------------------------------------------------------
// KURIKULUM — 5 email, mengirim seluruh Hari 1-7 yang dijanjikan
// UI (DAYS di components/landing/email-course.tsx) + bonus.
// `coversDays` dipakai QA untuk memastikan paritas kurikulum.
// ------------------------------------------------------------
export interface CourseStep {
  /** Urutan 1..5. */
  step: number;
  /** Hari keberangkatan sejak mendaftar (0 = langsung). */
  delayDays: number;
  /** Hari materi versi UI yang terkirim email ini. */
  coversDays: number[];
  /** Judul materi (dipakai di subject & body). */
  title: string;
  /** Isi email — value-first, diawali "Hari X —" konsisten UI. */
  body: string[];
  /** CTA utama + label (audit kepatuhan gratis / halaman internal). */
  cta: { label: string; href: string };
  /** Tautan pendukung (internal — semua di-resolve dari SITE_URL). */
  links: { label: string; href: string }[];
  /** Teks prefill WhatsApp untuk CTA audit gratis (bila ada). */
  waPrefill?: string;
}

export const COURSE_EMAILS: CourseStep[] = [
  {
    step: 1,
    delayDays: 0,
    coversDays: [1],
    title: "NIB & OSS-RBA: Fondasi Legal Usaha",
    body: [
      "Hari 1 — NIB & OSS-RBA: Fondasi Legal Usaha",
      "Halo {{nama}}, selamat datang di Kursus Perizinan 7 Hari PusatPerizinan.com. Setiap materi singkat, langsung bisa dipraktikkan, dan tanpa istilah rumit.",
      "Materi hari ini: NIB (Nomor Induk Berusaha) adalah identitas utama usaha Anda di OSS-RBA — tanpa NIB, usaha Anda secara hukum belum \"ada\" di mata kementerian/lembaga. Bagi kegiatan usaha berisiko rendah, NIB adalah izinnya sendiri: begitu terbit, Anda boleh mulai beroperasi.",
      "Tiga langkah yang bisa Anda kerjakan hari ini:",
      "1. Tentukan KBLI usaha Anda (kode kegiatan ekonomi) — ini menentukan level risiko dan izin apa saja yang menyusul. Cari di /kbli dengan kata kunci usaha Anda.",
      "2. Siapkan satu data diri & badan usaha: nama, alamat, modal — cukup untuk mengisi profil di OSS.",
      "3. Amankan alamat domisili usaha yang bisa menerima surat resmi instansi.",
      "Gimana hasilnya kalau KBLI Anda ternyata risiko menengah/tinggi? Di titik itulah audit kepatuhan gratis kami berguna: 30 menit menelaah KBLI, lokasi, dan rencana usaha Anda — Anda dapat peta izin lengkapnya, kami yang bekerja.",
      "Satu kesalahan umum yang ingin kami hindari untuk Anda sejak minggu pertama: nama usaha yang tidak konsisten antar dokumen. Nama di NIB, NPWP, dan rekening bank harus sama persis — beda satu kata pun bisa menggagalkan pengajuan berikutnya. Tentukan nama final dulu, baru keluarkan dokumen.",
    ],
    cta: {
      label: "Minta Audit Kepatuhan Gratis",
      href: "WA",
    },
    waPrefill:
      "Halo, saya peserta Kursus Perizinan 7 Hari. Saya ingin minta audit kepatuhan gratis untuk usaha saya.",
    links: [
      { label: "Cari kode KBLI usaha Anda", href: "/kbli" },
      { label: "Katalog layanan & harga transparan", href: "/paket" },
    ],
  },
  {
    step: 2,
    delayDays: 1,
    coversDays: [2],
    title: "PT, CV, atau PT Perorangan?",
    body: [
      "Hari 2 — PT, CV, atau PT Perorangan? Kerangka Keputusan",
      "Halo {{nama}}, hari ini jawaban untuk pertanyaan paling sering masuk ke kami: badan usaha apa yang paling pas?",
      "Jawabannya bukan \"yang termahal\", melainkan yang cocok dengan tiga jawaban ini:",
      "1. Siapa pemiliknya? Sendiri dan modal kecil → PT Perorangan (bisa dibentuk langsung via OSS, tanpa akta notaris). Berdua atau lebih → CV (persekutuan) atau PT (badan hukum terpisah).",
      "2. Bagaimana skema pajaknya? Tarif PPh Final UMKM 0,5% dari omzet berlaku untuk orang pribadi sampai 2028 dan badan sampai tahun pajak 2025 (PP 55/2022 & UU HPP) — hitung sendiri di /kalkulator-pajak kami, gratis.",
      "3. Apa tujuan tiga tahun ke depan? Ingin ikut tender, butuh kredit bank modal, atau menerima investor → PT hampir selalu lebih disukai karena badan hukumnya terpisah dari pribadi.",
      "Jebakan paling mahal: memilih bentuk yang salah lalu menggantinya di tengah kontrak pelanggan. Penggantian bentuk badan usaha = revisi dokumen hulu ke hilir (rekening, NPWP, kontrak, izin).",
      "Audit kepatuhan gratis kami juga membaca konteks ini — Anda dapat rekomendasi bentuk badan usaha + urutan izin yang paling hemat untuk rencana usaha Anda.",
      "Catatan kecil tapi mahal harganya: CV secara hukum adalah persekutuan, bukan badan hukum — tanggung jawabnya kembali ke para sekutu. Justru jarak pemisah inilah alasan usaha dengan risiko tinggi, aset besar, atau rencana investor memilih PT. Cocokkan pilihan dgn profil risiko usaha, bukan hanya biaya pembentukan.",
    ],
    cta: {
      label: "Minta Audit Kepatuhan Gratis",
      href: "WA",
    },
    waPrefill:
      "Halo, saya peserta Kursus Perizinan 7 Hari. Saya ingin minta audit kepatuhan gratis untuk memilih bentuk badan usaha.",
    links: [
      { label: "Bandingkan PT vs CV vs PT Perorangan", href: "/bandingkan" },
      { label: "Kalkulator pajak UMKM", href: "/kalkulator-pajak" },
    ],
  },
  {
    step: 3,
    delayDays: 3,
    coversDays: [3, 4],
    title: "KBLI & Level Risiko + Izin Sektoral",
    body: [
      "Hari 3 & 4 — KBLI & Level Risiko + Izin Sektoral per Industri",
      "Halo {{nama}}, dua materi jadi satu hari ini karena keduanya menyatu: KBLI Anda menentukan izin sektoral apa yang wajib menyusul.",
      "Hari 3 — KBLI & level risiko. KBLI 2025 (Peraturan BPS No. 7/2025) memetakan setiap kegiatan usaha ke level risiko: rendah, menengah, tinggi. Praktisnya:",
      "• Risiko rendah → NIB saja sudah cukup untuk beroperasi.",
      "• Risiko menengah → NIB + Sertifikat Standar (pernyataan mandiri memenuhi standar).",
      "• Risiko tinggi → NIB + izin/penetapan dari instansi teknis (diverifikasi, bukan sekadar pernyataan).",
      "Salah satu keuntungan memilih KBLI dengan sengaja: beberapa kode membuka akses insentif dan kredit khusus UMKM — bukan sekadar formalitas.",
      "Hari 4 — izin sektoral per industri. Contoh paling sering ditemui: kuliner (Halal BPJPH, PIRT untuk pangan olahan rumah tangga, Izin Edar BPOM, Sertifikat Higiene Sanitasi dari Dinkes); konstruksi (SBU + SIUJK untuk tender, PBG sebagai pengganti IMB, SLF untuk kelayakan fungsi); kesehatan (izin klinik, SIA/SIPA apotek, PKRT untuk kosmetik); digital (PSE Terdaftar — PP 80/2019); lingkungan (SPPL risiko rendah, UKL-UPL menengah, AMDAL untuk kegiatan berdampak penting).",
      "Peta lengkap 47 izin per sektor kami rangkum sebagai bonus di akhir kursus. Kalau tidak ingin menunggu, audit kepatuhan gratis langsung memetakan izin spesifik untuk KBLI + lokasi Anda.",
    ],
    cta: {
      label: "Minta Audit Kepatuhan Gratis",
      href: "WA",
    },
    waPrefill:
      "Halo, saya peserta Kursus Perizinan 7 Hari. Saya ingin peta izin sektoral untuk KBLI dan lokasi usaha saya.",
    links: [
      { label: "Jelajahi 1.559 kode KBLI 2025", href: "/kbli" },
      { label: "Solusi per industri (konstruksi, F&B, klinik, logistik, digital)", href: "/solusi" },
    ],
  },
  {
    step: 4,
    delayDays: 5,
    coversDays: [5, 6],
    title: "Halal, BPOM & PIRT + Pajak Tanpa Drama",
    body: [
      "Hari 5 & 6 — Halal, BPOM & PIRT + Pajak Usaha Tanpa Drama",
      "Halo {{nama}}, hari ini tentang dua hal yang paling sering menghukum pemula: sertifikasi produk yang salah urutan, dan kewajiban pajak yang terlewat.",
      "Hari 5 — sertifikasi produk. Urutannya penting:",
      "• PIRT (Produk Industri Rumah Tangga) untuk pangan olahan skala kecil/rumahan — paling cepat, cocok mulai jual dulu.",
      "• Sertifikat Halal (BPJPH, UU No. 33/2014) untuk klaim halal — bagi produk pangan & minuman, ini bekas akses ke ritel modern.",
      "• Izin Edar BPOM (MD untuk produk domestik, ML untuk impor) untuk pangan olahan/suplemen skala menengah ke atas, PKRT untuk kosmetik & produk rumah tangga, TDG untuk obat tradisional.",
      "Aturan praktis: PIRT dulu kalau produksi masih dapur rumah; lompat ke BPOM begitu produksi naik kelas.",
      "Hari 6 — pajak tanpa drama. Kewajiban minimum usaha yang sehat: NPWP (wajib punya), pilihan skema PPh Final 0,5% untuk UMKM (sampai batas omzet tertentu), dan LKPM — laporan kegiatan usaha berkala ke OSS-RBA yang wajib dikirim sesuai skala usaha (mikro 6 bulanan, kecil-atas bulanan). LKPM terlewat = perizinan Anda bisa terhenti di tengah jalan saat butuh perubahan/perpanjangan.",
      "Kalau mau tidak harus ingat sendiri, KepatuhanPRO memantau kewajiban bulanan Anda (LKPM, SPT, perizinan) dan mengingatkan sebelum jatuh tempo — ada uji coba 7 hari gratis.",
    ],
    cta: {
      label: "Minta Audit Kepatuhan Gratis",
      href: "WA",
    },
    waPrefill:
      "Halo, saya peserta Kursus Perizinan 7 Hari. Saya ingin minta audit kepatuhan gratis untuk kewajiban pajak & LKPM usaha saya.",
    links: [
      { label: "Kalkulator PPh Final UMKM", href: "/kalkulator-pajak" },
      { label: "Uji coba KepatuhanPRO 7 hari", href: "/kepatuhan-pro" },
    ],
  },
  {
    step: 5,
    delayDays: 7,
    coversDays: [7],
    title: "Ekspansi: PMA, Penempatan PMI & IATA + Bonus Checklist",
    body: [
      "Hari 7 — Ekspansi: PMA, Penempatan PMI & IATA + BONUS Anda",
      "Halo {{nama}}, materi terakhir: peta jalan naik kelas.",
      "• Investor asing: PT PMA (Penanaman Modal Asing) dibentuk via OSS dengan modal tersinvestasi minimum — kami bantu dari akta sampai izin operasional.",
      "• Penempatan PMI: perusahaan jasa yang menyalurkan pekerja migran Indonesia wajib bersertifikasi PPIU (SISKOP2MI, UU No. 18/2017) — kategori izin yang kami proses rutin.",
      "• Biro perjalanan: PPIU/BPW adalah izin dasar; akreditasi IATA (GoLite/GoStandard/GoGlobal) adalah tiket memenerbitkan tiket pesawat sendiri — panduan lengkapnya ada di /panduan.",
      "BONUS PENUTUP — Template Checklist 47 Izin per Sektor (PDF): daftar periksa siap cetak yang mengelompokkan 47 izin & kepatuhan paling sering dibutuhkan, dari fondasi legalitas sampai sektor khusus. Unduh: {{pdf_url}} — centang yang relevan dengan KBLI Anda, sisanya biarkan.",
      "Selama 7 hari ini Anda sudah punya: fondasi NIB, kerangka memilih badan usaha, cara membaca level risiko KBLI, urutan sertifikasi produk, dan kewajiban pajak/LKPM. Kalaupun nanti tidak jadi mana pun dengan kami, ilmu ini sudah membuat Anda selangkah lebih aman dari pemula lain.",
      "Terakhir: audit kepatuhan gratis masih kami siapkan untuk Anda — 30 menit, peta izin spesifik untuk usaha Anda, tanpa komitmen apa pun.",
    ],
    cta: {
      label: "Minta Audit Kepatuhan Gratis",
      href: "WA",
    },
    waPrefill:
      "Halo, saya lulusan Kursus Perizinan 7 Hari. Saya ingin pakai audit kepatuhan gratis saya.",
    links: [
      { label: "Unduh bonus: Checklist 47 Izin (PDF)", href: "PDF" },
      { label: "Template dokumen gratis (auto-fill)", href: "/template-dokumen" },
      { label: "Portal klien — satu akun semua pesanan", href: "/portal" },
    ],
  },
];

const WA_AUDIT_HREF = `https://wa.me/${WHATSAPP_NUMBER}?text=`;
const UNSUB_PATH = "/api/unsubscribe";
const PDF_PATH = "/checklist-47-izin.pdf";

// ------------------------------------------------------------
// STATE — file JSON atomik (pola coupons.ts). Tanpa model Prisma
// baru: contract.prisma ter-hash-gate lintas repo.
// ------------------------------------------------------------
export interface OnboardingEntry {
  /** id Subscriber (cuid) — jejak ke DB. */
  id: string;
  name: string;
  wa: string | null;
  /** Awal kursus (ISO) — basis hitung delayDays. */
  startedAt: string;
  /** Waktu email terakhir TERKIRIM (ISO/null) — basis MIN_GAP. */
  lastSentAt: string | null;
  /** Riwayat per langkah: { at, ok, err? }. */
  steps: Record<string, { at: string; ok: boolean; err?: string | null }>;
  unsub: boolean;
  unsubAt: string | null;
}

export interface OnboardingState {
  version: 1;
  entries: Record<string, OnboardingEntry>;
}

export const EMPTY_STATE: OnboardingState = { version: 1, entries: {} };

/** Serialisasi penulis file — dua sweep/subscribe tak saling menimpa. */
let writeChain: Promise<void> = Promise.resolve();

function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Muat state dari file (diekspor untuk QA — loadStateFile). */
export async function loadStateFile(file = STATE_FILE): Promise<OnboardingState> {
  try {
    const raw = await fs.readFile(file, "utf8");
    const parsed = JSON.parse(raw) as Partial<OnboardingState>;
    if (!parsed || parsed.version !== 1 || typeof parsed.entries !== "object" || !parsed.entries) {
      return EMPTY_STATE;
    }
    return { version: 1, entries: parsed.entries };
  } catch {
    // file belum ada / JSON rusak → mulai bersih (jangan pernah meledak)
    return EMPTY_STATE;
  }
}

/** Tulis atomik tmp+rename (diekspor untuk QA — persistStateFile). */
export async function persistStateFile(state: OnboardingState, file = STATE_FILE): Promise<void> {
  // rantai tulis: satu proses tulis pada satu waktu (tmp + rename atomik)
  writeChain = writeChain.then(async () => {
    await fs.mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(state, null, 2), "utf8");
    await fs.rename(tmp, file);
  }).catch((e) => {
    console.error("[onboarding] gagal menyimpan state:", e);
  });
  return writeChain;
}

// ------------------------------------------------------------
// PLAN (pure — tanpa IO; QA utama menargetkan fungsi ini)
// ------------------------------------------------------------
export interface PlanItem {
  email: string;
  step: number;
}

/**
 * Hitung email mana yang jatuh tempo di denyut ini.
 * Aturan per subscriber (urut langkah, berhenti di tembok pertama):
 *   1. langkah sudah TERKIRIM (ok)        → lewati
 *   2. belum jatuh tempo (delayDays)      → berhenti
 *   3. gagal & backoff 6 jam belum lewat  → berhenti (retry nanti)
 *   4. MIN_GAP 20 jam sejak email terakhir belum lewat → berhenti
 * Satu email per subscriber per denyut — backlog menetes aman.
 * Hasil stabil (sort startedAt lama dulu, lalu email) lalu dikap.
 */
export function planSweep(
  entries: Record<string, OnboardingEntry>,
  now: Date = new Date(),
  opts?: { maxPerSweep?: number }
): PlanItem[] {
  const t = now.getTime();
  const plan: PlanItem[] = [];
  for (const [email, e] of Object.entries(entries)) {
    if (e.unsub) continue;
    const started = Date.parse(e.startedAt);
    if (!Number.isFinite(started)) continue;
    const lastSent = e.lastSentAt ? Date.parse(e.lastSentAt) : NaN;
    for (const s of COURSE_EMAILS) {
      const past = e.steps[String(s.step)];
      if (past?.ok) continue;
      if (t - started < s.delayDays * DAY_MS) break;
      if (past && !past.ok && t - Date.parse(past.at) < RETRY_MS) break;
      if (Number.isFinite(lastSent) && t - lastSent < MIN_GAP_MS) break;
      plan.push({ email, step: s.step });
      break; // satu email per subscriber per denyut
    }
  }
  plan.sort((a, b) => {
    const ea = entries[a.email], eb = entries[b.email];
    const sa = Date.parse(ea?.startedAt ?? ""), sb = Date.parse(eb?.startedAt ?? "");
    if (sa !== sb) return sa - sb;
    return a.email < b.email ? -1 : a.email > b.email ? 1 : a.step - b.step;
  });
  return plan.slice(0, opts?.maxPerSweep ?? MAX_PER_SWEEP);
}

// ------------------------------------------------------------
// RENDER — subject/text/html per langkah ({{nama}} & tautan diisi)
// ------------------------------------------------------------
export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

function firstName(name: string): string {
  const f = name.trim().split(/\s+/)[0] || "Sahabat Usaha";
  return f.charAt(0).toUpperCase() + f.slice(1);
}

function waHref(prefill: string): string {
  return WA_AUDIT_HREF + encodeURIComponent(prefill);
}

/** Diekspor untuk QA — satu sumber kebenaran render. */
export function renderCourseEmail(step: CourseStep, opts: { name: string; email: string }): RenderedEmail {
  const nama = firstName(opts.name);
  const namaFull = opts.name.trim() || "Sahabat Usaha";
  const pdfUrl = `${SITE_URL}${PDF_PATH}`;
  const unsubUrl = `${SITE_URL}${UNSUB_PATH}?e=${encodeURIComponent(opts.email)}`;

  const subject = `Kursus Perizinan — ${step.title}`;
  const body = step.body
    .map((p) => p.split("{{nama}}").join(nama).split("{{pdf_url}}").join(pdfUrl));
  const ctaHref = step.cta.href === "WA" ? waHref(step.waPrefill ?? "Halo, saya ingin audit kepatuhan gratis.") : `${SITE_URL}${step.cta.href}`;
  const links = step.links.map((l) => ({
    label: l.label,
    href: l.href === "PDF" ? pdfUrl : `${SITE_URL}${l.href}`,
  }));

  const text = [
    ...body,
    "",
    `» ${step.cta.label}: ${ctaHref}`,
    ...links.map((l) => `» ${l.label}: ${l.href}`),
    "",
    "— Tim PusatPerizinan.com",
    "Konsultan Perizinan, Perpajakan & Penempatan PMI",
    `${SITE_URL}`,
    "",
    `Tidak ingin lagi menerima kursus ini? Berhenti 1 klik: ${unsubUrl}`,
  ].join("\n");

  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pHtml = body.map((p) => `<p style="margin:0 0 14px;line-height:1.65;">${esc(p)}</p>`).join("");
  const liHtml = links
    .map(
      (l) =>
        `<li style="margin:0 0 6px;"><a href="${l.href}" style="color:#0b7285;">${esc(l.label)}</a></li>`
    )
    .join("");
  const html = `<div style="background:#f6f8f7;padding:28px 12px;font-family:Arial,Helvetica,sans-serif;color:#1c2422;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e4ece8;">
    <tr><td style="background:#059669;padding:22px 28px;">
      <div style="color:#ffffff;font-size:19px;font-weight:bold;">PusatPerizinan.com</div>
      <div style="color:#d1fae5;font-size:13px;margin-top:4px;">Kursus Perizinan 7 Hari — materi ${step.coversDays.join(" & ")}</div>
    </td></tr>
    <tr><td style="padding:26px 28px 8px;">
      <p style="margin:0 0 14px;line-height:1.65;">Halo <strong>${esc(nama)}</strong>,</p>
      ${pHtml}
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 18px;"><tr><td style="background:#059669;border-radius:999px;">
        <a href="${ctaHref}" style="display:inline-block;padding:12px 24px;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;">${esc(step.cta.label)}</a>
      </td></tr></table>
      <ul style="margin:0 0 18px;padding-left:20px;font-size:14px;">${liHtml}</ul>
    </td></tr>
    <tr><td style="padding:16px 28px 22px;border-top:1px solid #eef2f0;">
      <p style="margin:0;font-size:12px;color:#6b7f77;line-height:1.5;">Anda menerima email ini karena ${esc(namaFull)} (&lt;${esc(opts.email)}&gt;) mendaftar Kursus Perizinan 7 Hari di PusatPerizinan.com.<br />
      <a href="${unsubUrl}" style="color:#6b7f77;">Berhenti 1 klik — tidak menerima email kursus lagi</a></p>
    </td></tr>
  </table>
</div>`;

  return { subject, text, html };
}

// ------------------------------------------------------------
// PENGIRIM — Resend (pola notify.ts sendLeadEmail), ENV-GATED
// ------------------------------------------------------------
const RESEND_FROM = (process.env.RESEND_FROM || "PusatPerizinan.com <noreply@pusatperizinan.com>").trim();

export function onboardingChannelReady(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

async function sendCourseEmail(
  entry: OnboardingEntry,
  email: string,
  step: CourseStep
): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, error: "RESEND_API_KEY belum diisi di environment" };

  const rendered = renderCourseEmail(step, { name: entry.name, email });

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: RESEND_FROM,
        to: [email],
        reply_to: CONTACT.email,
        subject: rendered.subject,
        text: rendered.text,
        html: rendered.html,
      }),
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { message?: string };
      return { ok: false, error: `HTTP ${res.status}: ${err.message ?? "gagal kirim email kursus"}` };
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Jaringan gagal" };
  }
}

async function writeAuditLog(entry: OnboardingEntry, email: string, step: CourseStep, r: { ok: boolean; error?: string }): Promise<void> {
  try {
    await db.notificationLog.create({
      data: {
        leadId: entry.id,
        leadName: entry.name.slice(0, 120),
        leadWa: (entry.wa || email).slice(0, 20),
        source: "email-course",
        channel: "email",
        status: r.ok ? "sent" : "failed",
        message: `[${step.step}/5] ${step.title}`.slice(0, 4000),
        error: r.ok ? null : (r.error ?? "").slice(0, 400),
      },
    });
  } catch (e) {
    console.error("[onboarding] gagal menulis NotificationLog:", e);
  }
}

async function attemptStep(state: OnboardingState, email: string, item: PlanItem, now: Date): Promise<boolean> {
  const entry = state.entries[email];
  if (!entry) return false;
  const step = COURSE_EMAILS.find((s) => s.step === item.step);
  if (!step) return false;

  const r = await sendCourseEmail(entry, email, step);
  await writeAuditLog(entry, email, step, r);

  entry.steps[String(step.step)] = {
    at: now.toISOString(),
    ok: r.ok,
    err: r.ok ? null : (r.error ?? "gagal"),
  };
  if (r.ok) entry.lastSentAt = now.toISOString();
  return r.ok;
}

// ------------------------------------------------------------
// API PUBLIK MESIN
// ------------------------------------------------------------

/**
 * Daftarkan subscriber & kirim materi pertama segera (fire-and-forget).
 * DIPANGGIL dari POST /api/subscribe — TIDAK pernah melempar error,
 * TIDAK pernah menunda respons pendaftaran.
 * Idempoten: subscriber yang sudah terdaftar (update profil) tidak
 * di-restart; subscriber yang sudah berhenti tetap dihormati.
 */
export async function startOnboarding(sub: {
  id: string;
  name: string;
  email: string;
  whatsapp?: string | null;
}): Promise<void> {
  try {
    const email = normalizeEmail(sub.email);
    if (!email.includes("@")) return;
    const state = await loadStateFile();
    const now = new Date();
    let entry = state.entries[email];
    if (!entry) {
      entry = {
        id: sub.id,
        name: sub.name,
        wa: sub.whatsapp ?? null,
        startedAt: now.toISOString(),
        lastSentAt: null,
        steps: {},
        unsub: false,
        unsubAt: null,
      };
      state.entries[email] = entry;
      await persistStateFile(state);
    } else if (entry.unsub) {
      // Re-pendaftaran eksplisit lewat form = konsen baru — kursus dimulai
      // ulang (janji UI /berhenti-kursus: "bisa daftar lagi kapan saja").
      entry.id = sub.id;
      entry.name = sub.name;
      if (sub.whatsapp) entry.wa = sub.whatsapp;
      entry.startedAt = now.toISOString();
      entry.lastSentAt = null;
      entry.steps = {};
      entry.unsub = false;
      entry.unsubAt = null;
      await persistStateFile(state);
    } else {
      // profil boleh ikut terbarui (nama/WA) tanpa memulai ulang kursus
      entry.id = sub.id;
      entry.name = sub.name;
      if (sub.whatsapp) entry.wa = sub.whatsapp;
    }
    // Materi pertama jatuh tempo saat itu juga (delayDays 0) — kirim segera
    // bila jeda antar-email memungkinkan (baru daftar → pasti lolos).
    const plan = planSweep({ [email]: entry }, now);
    for (const item of plan) {
      await attemptStep(state, email, item, now);
    }
    await persistStateFile(state);
  } catch (e) {
    console.error("[onboarding] startOnboarding gagal (abaikan — tak boleh ganggu pendaftaran):", e);
  }
}

export interface OnboardingSweepResult {
  /** Subscriber aktif (belum berhenti) yang di-scan. */
  scanned: number;
  sent: number;
  failed: number;
  /** Jatuh tempo tapi RESEND_API_KEY kosong — tidak dikirim, dicoba nanti. */
  skippedNoKey: number;
  /** Denyut lain sedang berjalan — denyut ini mundur dengan sopan. */
  skippedConcurrent: boolean;
}

let sweepInFlight = false;

/**
 * Denyut sweep: inisialisasi subscriber baru dari DB + kirim yang jatuh tempo.
 * Idempoten (state file + satu email/subscriber/denyut) — aman dipanggil
 * dari detak jantung DAN cron eksternal berdampingan.
 * Hasil TIDAK memuat PII (hanya angka).
 */
export async function sweepOnboarding(): Promise<OnboardingSweepResult> {
  const result: OnboardingSweepResult = {
    scanned: 0,
    sent: 0,
    failed: 0,
    skippedNoKey: 0,
    skippedConcurrent: false,
  };
  if (sweepInFlight) {
    result.skippedConcurrent = true;
    return result;
  }
  sweepInFlight = true;
  try {
    const state = await loadStateFile();
    const now = new Date();

    // Sumber kebenaran daftar subscriber: DB. Entry state baru dibuat
    // untuk yang belum punya (auto-enroll; startedAt = createdAt DB —
    // backlog lama menetes aman berkat MIN_GAP).
    const subs = await db.subscriber
      .findMany({
        select: { id: true, name: true, email: true, whatsapp: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      })
      .catch((e) => {
        console.error("[onboarding] gagal membaca Subscriber dari DB:", e);
        return [] as { id: string; name: string; email: string; whatsapp: string | null; createdAt: Date }[];
      });

    let changed = false;
    for (const s of subs) {
      const email = normalizeEmail(s.email);
      if (!email.includes("@")) continue;
      if (!state.entries[email]) {
        state.entries[email] = {
          id: s.id,
          name: s.name,
          wa: s.whatsapp ?? null,
          startedAt: s.createdAt.toISOString(),
          lastSentAt: null,
          steps: {},
          unsub: false,
          unsubAt: null,
        };
        changed = true;
      }
    }
    if (changed) await persistStateFile(state);

    const active = Object.entries(state.entries).filter(([, e]) => !e.unsub);
    result.scanned = active.length;

    const plan = planSweep(state.entries, now);
    if (!onboardingChannelReady()) {
      result.skippedNoKey = plan.length;
      return result;
    }
    for (const item of plan) {
      const ok = await attemptStep(state, item.email, item, now);
      if (ok) result.sent += 1;
      else result.failed += 1;
    }
    if (plan.length > 0) await persistStateFile(state);
    return result;
  } catch (e) {
    console.error("[onboarding] sweep gagal (denyut berikutnya lanjut):", e);
    return result;
  } finally {
    sweepInFlight = false;
  }
}

/**
 * Berhenti kursus 1 klik. Mengembalikan true bila subscriber ditemukan.
 * Untuk email tak dikenal tetap aman dipanggil (anti user-enumeration:
 * halaman konfirmasi selalu sama, tidak membocorkan keberadaan email).
 */
export async function unsubscribeOnboarding(emailRaw: string, file = STATE_FILE): Promise<boolean> {
  try {
    const email = normalizeEmail(emailRaw);
    if (!email.includes("@")) return false;
    const state = await loadStateFile(file);
    const entry = state.entries[email];
    if (!entry) return false;
    if (!entry.unsub) {
      entry.unsub = true;
      entry.unsubAt = new Date().toISOString();
      await persistStateFile(state, file);
    }
    return true;
  } catch (e) {
    console.error("[onboarding] unsubscribe gagal:", e);
    return false;
  }
}

/** Statistik tanpa PII — untuk verify script & (nanti) panel admin. */
export async function onboardingCounts(file = STATE_FILE): Promise<{
  total: number;
  active: number;
  unsubscribed: number;
  finished: number;
}> {
  const state = await loadStateFile(file);
  let active = 0, unsubscribed = 0, finished = 0;
  for (const [, e] of Object.entries(state.entries)) {
    if (e.unsub) { unsubscribed += 1; continue; }
    active += 1;
    const done = COURSE_EMAILS.every((s) => e.steps[String(s.step)]?.ok);
    if (done) finished += 1;
  }
  return { total: Object.keys(state.entries).length, active, unsubscribed, finished };
}
