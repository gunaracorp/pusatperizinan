import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenCheck, MessageSquareText, ClipboardCheck, AlertTriangle, Clock } from "lucide-react";

// ============================================================
// PUSATPERIZINAN.COM — SOP INTERNAL (ROADMAP-99 langkah 63 lanjutan)
// Dokumen operasional staf: alur kerja per lini layanan, template
// pesan WhatsApp klien, checklist QA serah terima, eskalasi.
// INTERNAL ONLY → noindex/nofollow, TIDAK di footer/sitemap.
// Angka SLA di sini HARUS sama dengan halaman publik /sla.
// ============================================================

export const metadata: Metadata = {
  title: "SOP Internal — Playbook Operasional Staf (RAHASIA)",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

const JAM_KERJA = "Senin–Sabtu 08.00–20.00 WIB. Respons WA = SLA di /sla. Di luar jam: balas pagi berikutnya + auto-reply aktif.";

const SOP_PER_LINI = [
  {
    lini: "Perizinan Dasar & Badan Usaha (NIB, PT, CV)",
    alur: [
      "T0 (hari 0): Kirim template WA-1 (onboarding) + checklist dokumen SATU kali lengkap (KTP, NPWP, alamat, kegiatan usaha). Jangan minta dokumen bertahap.",
      "T1 (≤1 hari kerja setelah data lengkap): Validasi dokumen — cek NIK aktif, NPWP cocok nama, kegiatan usaha → KBLI kandidat. Konfirmasi 3 KBLI utama ke klien tertulis.",
      "T2 (hari yang sama setelah validasi): Submit ke OSS-RBA. Catat nomor pengajuan → kirim template WA-2 (update) + catat di dashboard pesanan.",
      "T3: Pantau status OSS 2×/hari (pagi & sore). Setiap perubahan status → WA-2 hari itu juga.",
      "T4: Dokumen terbit → UNDUH + cek keaslian (buka dari portal, bukan dari hasil submit). Simpan arsip 90 hari di folder klien.",
      "T5: Jalankan checklist QA 10 titik (di bawah) → WA-3 (serah terima) → update dashboard 'selesai' → minta penilaian 1-5.",
    ],
  },
  {
    lini: "Sertifikasi (Halal, BPOM, PIRT, ISO)",
    alur: [
      "T0: Petakan jalur sertifikasi + lembaga (BPJPH/BPOM/Dinkes/LSP) + estimasi realistis (jangan janjikan durasi lembaga di bawah standar lembaga).",
      "T1: Checklist dokumen produk (komposisi, kemasan, produksi, lab bila perlu) — validasi kelengkapan SEBELUM submit (satu file salah = round trip 2 minggu).",
      "T2: Submit ke lembaga → simpan bukti submission → WA-2.",
      "T3: Untuk Halal: pantau jadwal auditor & ingatkan klien siapkan proses produksi. Untuk BPOM/PIRT: pantau antrian perizinan berusaha.",
      "T4: Sertifikat terbit → verifikasi nomor di portal lembaga (halal.go.id / BPOM OMNI / ssd.dinkes) → arsip.",
      "T5: QA 10 titik + WA-3. Untuk sertifikat bermasa (PIRT 3 thn, ISO 3 thn): buat reminder perpanjangan di kalender kewajiban klien.",
    ],
  },
  {
    lini: "KepatuhanPRO (langganan bulanan)",
    alur: [
      "Onboarding hari-0: aktifkan dashboard + alarm kewajiban (pajak, laporan kelembagaan, perizinan berkala) — klien menerima kalender hari itu juga.",
      "Mingguan: admin review 1× per klien (alarm yang akan jatuh tempo ≤14 hari) → WA proaktif, bukan menunggu klien tanya.",
      "Bulanan: laporan ringkas (apa yang sudah, apa yang datang) — pakai format laporan bulanan dashboard.",
      "Respons admin ≤30 menit jam kerja (Growth/Scale ≤15 menit) — pakai notifikasi WA bisnis, bukan personal HP.",
    ],
  },
  {
    lini: "PayrollPRO Bulanan",
    alur: [
      "Onboarding: formulir data karyawan (identitas, gaji, komponen variabel, BPJS existing) + siklus gajian disepakati tertulis.",
      "H-3 gajian: kirim draft slip & rekap untuk konfirmasi klien (perubahan ≤24 jam sebelum gajian hanya jika disepakati).",
      "H-1 gajian: slip final terkirim + SPT Masa PPh 21 dibooking untuk periode berjalan.",
      "BPJS: pantau tagihan bulanan, penyesuaian upah Januari, dan registrasi karyawan baru/exit ≤7 hari.",
      "Respons ≤30 menit jam kerja. Kesalahan perhitungan = perbaiki + kompensasi biaya admin transfer sesuai garansi layanan.",
    ],
  },
  {
    lini: "HR Retainer & Legal Retainer",
    alur: [
      "Kontrak retainer dulu (lingkup, kuota, jalur prioritas) — TANPA kontrak tidak ada pekerjaan retainer.",
      "Dokumen HR/legal: template internal → kustomisasi → review sendiri dengan checklist (pihak, objek, jangka waktu, sanksi, hukum yang berlaku) → serah ke klien ≤2 hari kerja/dokumen (dokumen pertama ≤5 hari).",
      "Legal opinion: selalu tulis dasar hukum (UU/PP/Perpres + tautan JDIH) — opini tanpa dasar hukum tidak boleh keluar.",
      "Negosiasi pendampingan: catat hasil sesi + follow-up tertulis ≤1 hari.",
      "Respons ≤15 menit jam kerja (jalur prioritas). Kalender legal klien diperbarui tiap ada tenggat baru.",
    ],
  },
  {
    lini: "Enterprise & khusus (multi-entitas, PMA, tambang)",
    alur: [
      "Account manager tunggal — klien TIDAK boleh diberi lebih dari satu titik kontak.",
      "Laporan bulanan tertulis (wajib kontrak) + meeting review bulanan 30 menit.",
      "SLA per kontrak; eskalasi otomatis ke manager bila terancam telat.",
      "Semua janji atas nama perusahaan harus tertulis (email/WA resmi) — janji verbal bukan janji.",
    ],
  },
];

const QA_CHECKLIST = [
  "01. Cocokkan hasil vs invoice: jenis, jumlah, masa berlaku — tidak lebih, tidak kurang.",
  "02. Verifikasi keaslian nomor dokumen di portal resmi instansi (OSS, halal.go.id, OMNI BPOM, dst.) — bukan dari file submit sendiri.",
  "03. Kelengkapan berkas: asli + PDF salinan, semua halaman terbuka (bukan PDF korup/partial).",
  "04. Kalender kewajiban klien terisi (jatuh tempo laporan/perpanjangan dari dokumen ini).",
  "05. Kredensial portal (bila dibuatkan): diserahkan + didampingi ganti sandi oleh klien.",
  "06. Briefing penggunaan 5 menit (WA/Zoom): dokumen apa dipakai kapan (rekening, kontrak, tender).",
  "07. Garansi 100% & jendela refund dibacakan ulang — tanpa teks halus.",
  "08. Tanya 'apakah masih ada yang kurang?' — WAJIB; belum boleh tutup pesanan sebelum ditanya.",
  "09. Arsip 90 hari lengkap (folder klien + backup) sebelum status 'selesai'.",
  "10. WA-3 serah terima tertulis: daftar dokumen + tanggal + status garansi + link penilaian.",
];

const WA_TEMPLATES = [
  {
    kode: "WA-1 · Onboarding",
    isi: "Halo {nama}, terima kasih sudah order {layanan} di PusatPerizinan.com 🙏\n\nUntuk mulai hari ini, kami butuh:\n1. KTP (foto jelas)\n2. NPWP\n3. Alamat usaha lengkap\n4. Kegiatan usaha (produk/jasa utama)\n\nCukup kirim SEKALIGUS — kami proses maks. 1 hari kerja setelah lengkap. Ada pertanyaan? Balas chat ini (respons ≤15 menit jam kerja).",
  },
  {
    kode: "WA-2 · Update status",
    isi: "Update untuk {nama} — pesanan {no_invoice}:\n\n✅ Status terbaru: {status_instansi}\n📅 Waktu: {tanggal}\n📋 Langkah kami berikutnya: {langkah_berikutnya}\n\nNomor pengajuan: {nomor_pengajuan} (bisa dicek sendiri di {portal}).\n\nKami yang pantau — Anda tidak perlu cek sendiri.",
  },
  {
    kode: "WA-3 · Serah terima",
    isi: "Selamat {nama}! 🎉 Dokumen pesanan {no_invoice} SELESAI & terverifikasi:\n\n{daftar_dokumen}\n\nFile sudah dikirim di chat ini + tersimpan aman 90 hari di sistem kami.\nGaransi 100% berlaku — bila ada masalah terkait layanan ini, kabari kami.\n\nPenilaian 1-5: cukup balas angka 🙏 Terima kasih sudah mempercayakan legalitas usahamu ke PusatPerizinan.com.",
  },
  {
    kode: "WA-4 · Eskalasi L2 (dari manager)",
    isi: "Halo {nama}, saya {nama_manager}, manager layanan PusatPerizinan.com.\n\nMenindaklanjuti chat sebelumnya — saya ambil alih titik: {ringkasan_masalah}. Komitmen saya: {komitmen_fix}.\n\nAnda juga berhak kompensasi sesuai SLA kami ({kompensasi}). Ada tambahan? Langsung balas ke saya.",
  },
];

export default function SopInternalPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/40 bg-destructive/10 px-4 py-1 text-xs font-bold text-destructive">
              RAHASIA — DOKUMEN INTERNAL
            </span>
            <Link href="/webmaster" className="text-xs font-semibold text-muted-foreground hover:text-primary">
              ← Webmaster Tools
            </Link>
          </div>
          <h1 className="mt-4 flex items-center gap-2 text-2xl md:text-4xl font-extrabold tracking-tight">
            <BookOpenCheck className="h-7 w-7 text-primary" aria-hidden /> SOP Internal — Playbook Operasional
          </h1>
          <p className="mt-3 text-sm md:text-base text-muted-foreground leading-relaxed">
            Acuan tunggal cara kerja tim. Angka SLA di sini SAMA dengan halaman publik{" "}
            <Link href="/sla" className="font-semibold text-primary hover:underline">/sla</Link> — bila publik berubah, ubah keduanya bersamaan.
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" aria-hidden /> {JAM_KERJA}
          </p>
        </div>
      </section>

      {/* SOP PER LINI */}
      <section aria-labelledby="sop-heading" className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
        <h2 id="sop-heading" className="text-xl font-bold">Alur kerja standar per lini layanan</h2>
        <div className="mt-5 space-y-5">
          {SOP_PER_LINI.map((s) => (
            <article key={s.lini} className="hover-lift rounded-2xl border bg-card p-5">
              <h3 className="text-sm font-bold text-primary">{s.lini}</h3>
              <ol className="mt-2.5 space-y-1.5">
                {s.alur.map((a, i) => (
                  <li key={i} className="flex gap-2 text-xs leading-relaxed text-muted-foreground">
                    <span className="mt-0.5 font-mono text-[10px] font-bold text-foreground/70">{String(i + 1).padStart(2, "0")}</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>

      {/* TEMPLATE WA */}
      <section aria-labelledby="wa-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-10">
        <h2 id="wa-heading" className="flex items-center gap-2 text-xl font-bold">
          <MessageSquareText className="h-5 w-5 text-primary" aria-hidden /> Template pesan WhatsApp
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Selalu isi semua {"{placeholder}"} sebelum kirim. Pesan tanpa nomor invoice & tanpa langkah berikutnya = TIDAK BOLEH dikirim.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {WA_TEMPLATES.map((t) => (
            <article key={t.kode} className="hover-lift rounded-2xl border bg-card p-4">
              <h3 className="text-xs font-bold uppercase tracking-wide text-primary">{t.kode}</h3>
              <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-muted/50 p-3 text-[11px] leading-relaxed text-foreground/85">{t.isi}</pre>
            </article>
          ))}
        </div>
      </section>

      {/* CHECKLIST QA */}
      <section aria-labelledby="qa-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-10">
        <h2 id="qa-heading" className="flex items-center gap-2 text-xl font-bold">
          <ClipboardCheck className="h-5 w-5 text-primary" aria-hidden /> Checklist QA serah terima (wajib 10/10)
        </h2>
        <ol className="mt-4 rounded-2xl border bg-card p-5 space-y-2">
          {QA_CHECKLIST.map((q) => (
            <li key={q} className="flex gap-2 text-xs leading-relaxed text-foreground/85">
              <span aria-hidden>☐</span>
              <span>{q}</span>
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Bukti checklist (screenshot + balasan penilaian klien) dilampirkan di catatan pesanan dashboard. Titik 08 & 10 = bukti tertulis WAJIB.
        </p>
      </section>

      {/* ESKALASI */}
      <section aria-labelledby="esk-heading" className="mx-auto max-w-4xl px-4 sm:px-6 pb-16">
        <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-5 dark:border-amber-500/30 dark:bg-amber-500/10">
          <h2 id="esk-heading" className="flex items-center gap-2 text-xl font-bold">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden /> Eskalasi internal
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-foreground/85">
            <li><strong>L1 — Konsultan penangan:</strong> semua masalah awal. Kepatuhan SLA respons = tanggung jawab pribadi.</li>
            <li><strong>L2 — Manager layanan:</strong> ambil alih bila (a) SLA respons terlewati 2×, (b) keluhan berulang, (c) klien minta atasan. Kirim WA-4.</li>
            <li><strong>L3 — Owner/penalti:</strong> pelanggaran SLA Enterprise & KepatuhanPRO → kompensasi sesuai kontrak; layanan proyek → kompensasi penawaran berikutnya + prioritas antrian. Gag total → Garansi 100% (jalur /garansi).</li>
            <li><strong>Hal yang TIDAK boleh:</strong> menjanjikan durasi instansi di luar standar lembaga, memberi nomor HP personal, memakai akun WA pribadi untuk klien, menghapus/ mengedit catatan pesanan.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
