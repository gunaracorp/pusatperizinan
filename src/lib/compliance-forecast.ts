// ============================================================
// PUSATPERIZINAN.COM — MESIN RADAR KEPATUHAN
// (ROADMAP-99 langkah 89, Task 113 — v1.80.0 "Radar")
// ------------------------------------------------------------
// "Prediksi kebutuhan izin berikutnya dari profil usaha —
//  proactive selling otomatis ('izin Anda siap; 6 bulan lagi
//  wajib laporan X')."
//
// Desain (pola teruji repo):
//   • PURE & DETERMINISTIK — diberi (profil, today) → timeline
//     kewajiban + peluang yang sama persis setiap dipanggil.
//     Tanpa DB, tanpa fs, tanpa env, tanpa PII → aman dipakai
//     TIGA kanal sekaligus: halaman /prediksi-kepatuhan (SSG +
//     client via API), tool MCP predict_compliance_forecast
//     (registry browser WebMCP & endpoint HTTP /mcp), dan
//     suite QA scripts/verify-forecast.ts.
//   • SERVER-TRUTH: seluruh tanggal & dasar hukum ditulis
//     eksplisit di sini (satu sumber); jadwal LKPM mengikuti
//     Peraturan BKPM 5/2024 — sinkron obligations.ts (WA
//     reminder) & FAQ /kalender-kepatuhan (FIX Task 113: dua
//     sumber lama sebelumnya masih memakai SE BKPM 6/2021).
//   • JUJUR: tidak ada angka denda/kuota karangan; basis hanya
//     regulasi yang benar-benar berlaku; item "peluang" bukan
//     klaim wajib kecuali dasar hukumnya nyata.
//   • Output 100% serializable murni (tanpa komponen/kompleks) —
//     langsung JSON untuk API/MCP tanpa transformasi.
// ============================================================

// ------------------------------------------------------------
// TIPE INPUT (mirror enum wizard-kebutuhan untuk sektor — UX serupa)
// ------------------------------------------------------------
export type RadarSkala = "mikro" | "kecil" | "menengah" | "besar";
export type RadarSektor =
  | "dagang"
  | "mamin"
  | "digital"
  | "konstruksi"
  | "kesehatan"
  | "transportasi"
  | "umum";
/** Izin/dokumen yang SUDAH dimiliki usaha. */
export type RadarPermit =
  | "nib"     // NIB / OSS-RBA
  | "badan"   // PT/CV/koperasi (badan hukum)
  | "pma"     // PT PMA (penanaman modal asing)
  | "pkp"     // NPWP Pengusaha Kena Pajak
  | "halal"   // Sertifikat Halal
  | "bpom"    // Izin edar MD/ML BPOM
  | "pirt"    // SPP-IRT pangan rumah tangga
  | "pbg"     // PBG (persetujuan bangunan gedung)
  | "slf"     // SLF (sertifikat laik fungsi)
  | "pse"     // PSE terdaftar (digital)
  | "ppiu"    // PPIU travel umrah-haji
  | "tka";    // memakai tenaga kerja asing (RPTKA)
/** Usia izin sejak terbit/mulai operasi. */
export type RadarUsia = "belum" | "baru" | "berjalan" | "lama";

export interface RadarInput {
  permits: RadarPermit[];
  sektor: RadarSektor;
  skala: RadarSkala;
  /** Bucket pegawai: 0 (tanpa), 1 (1–9), 10 (≥10). */
  karyawan: 0 | 1 | 10;
  usia: RadarUsia;
}

// ------------------------------------------------------------
// TIPE OUTPUT — semua serializable murni
// ------------------------------------------------------------
export type RadarCategory = "kewajiban" | "perpanjangan" | "peluang";

export interface RadarItem {
  key: string;
  title: string;
  category: RadarCategory;
  /** Tanggal tenggat terdekat berikutnya (ISO yyyy-mm-dd, UTC) — opsional. */
  dueDate?: string;
  /** Label horizon manusiawi, mis. "s.d. 20 Juli (semesteran)". */
  horizonLabel: string;
  /** Hari dari today ke dueDate (bila ada) — untuk urutan & headline. */
  daysAhead?: number;
  /** Dasar hukum ringkas. */
  basis: string;
  /** Risiko bila diabaikan (kewajiban) / nilai strategis (peluang). */
  note: string;
  cta: { label: string; href: string };
}

export interface RadarResult {
  ok: true;
  headline: string;
  summary: string;
  items: RadarItem[];
  profileNote: string;
}

// ------------------------------------------------------------
// VALIDASI & DEFAULT (satu pintu untuk API + MCP)
// ------------------------------------------------------------
export const RADAR_SKALA: RadarSkala[] = ["mikro", "kecil", "menengah", "besar"];
export const RADAR_SEKTOR: RadarSektor[] = [
  "dagang", "mamin", "digital", "konstruksi", "kesehatan", "transportasi", "umum",
];
export const RADAR_PERMITS: RadarPermit[] = [
  "nib", "badan", "pma", "pkp", "halal", "bpom", "pirt", "pbg", "slf", "pse", "ppiu", "tka",
];
export const RADAR_USIA: RadarUsia[] = ["belum", "baru", "berjalan", "lama"];

function pick<T extends string>(v: unknown, allowed: readonly T[], fallback: T): T {
  return typeof v === "string" && (allowed as readonly string[]).includes(v) ? (v as T) : fallback;
}

/** Validasi & normalisasi input mentah (client tak pernah bisa merusak). */
export function parseRadarInput(raw: unknown): RadarInput {
  const o = typeof raw === "object" && raw !== null && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
  const permitsRaw = Array.isArray(o.permits) ? o.permits : [];
  const permits = RADAR_PERMITS.filter((p) => permitsRaw.includes(p));
  const karyawanRaw = o.karyawan;
  const karyawan: 0 | 1 | 10 =
    karyawanRaw === 0 || karyawanRaw === 1 || karyawanRaw === 10 ? karyawanRaw : 0;
  return {
    permits,
    sektor: pick(o.sektor, RADAR_SEKTOR, "umum"),
    skala: pick(o.skala, RADAR_SKALA, "mikro"),
    karyawan,
    usia: pick(o.usia, RADAR_USIA, "berjalan"),
  };
}

// ------------------------------------------------------------
// MATEMATIKA TANGGAL (UTC tengah hari — pola obligations.ts)
// ------------------------------------------------------------
const MONTH_NAMES_ID = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
] as const;

function isoDay(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

/** Kejadian terdekat berikutnya dari (monthIdx 0-based, day) ≥ today. */
function nextOccurrence(monthIdx: number, day: number, today: Date): Date {
  const candidates: Date[] = [];
  for (const y of [today.getUTCFullYear(), today.getUTCFullYear() + 1]) {
    candidates.push(new Date(Date.UTC(y, monthIdx, day, 12, 0, 0)));
  }
  candidates.sort((a, b) => a.getTime() - b.getTime());
  return candidates.find((d) => d.getTime() >= today.getTime()) ?? candidates[candidates.length - 1];
}

/** Akhir bulan berjalan (SPT Masa PPN: s.d. akhir bulan untuk masa lalu). */
function endOfCurrentMonth(today: Date): Date {
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0, 12, 0, 0));
}

/** Hari kerja ke-n (Mon–Fri) bulan berjalan — pola obligations.ts. */
function nthBusinessDayOfMonth(year: number, monthIdx: number, n: number): Date {
  const d = new Date(Date.UTC(year, monthIdx, 1, 12, 0, 0));
  let count = 0;
  for (;;) {
    const w = d.getUTCDay();
    if (w !== 0 && w !== 6) {
      count += 1;
      if (count === n) return d;
    }
    d.setUTCDate(d.getUTCDate() + 1);
  }
}

/** Selisih hari utuh (ceil) antara today dan due. */
function daysBetween(today: Date, due: Date): number {
  return Math.ceil((due.getTime() - today.getTime()) / 86_400_000);
}

// ------------------------------------------------------------
// KONSTANTA CTA (halaman SEO nyata — tanpa angka harga agar tidak bisa basi)
// ------------------------------------------------------------
const CTA = {
  nib: { label: "Urus NIB — selesai 1 hari kerja", href: "/layanan/nib" },
  lkpm: { label: "Guard LKPM via KepatuhanPRO", href: "/kepatuhan-pro" },
  pajak: { label: "Konsultasi pajak & SPT", href: "/kalkulator-pajak" },
  kepatuhan: { label: "Langganan KepatuhanPRO", href: "/kepatuhan-pro" },
  halal: { label: "Urus Sertifikasi Halal", href: "/layanan/halal" },
  bpom: { label: "Urus BPOM / PIRT", href: "/layanan/bpom" },
  pbg: { label: "Urus PBG & SLF", href: "/layanan/pbg" },
  sni: { label: "Urus SNI", href: "/layanan/sni" },
  merek: { label: "Daftarkan merek dagang", href: "/layanan/merek" },
  ppiu: { label: "Sertifikasi PPIU", href: "/layanan/sertifikasi-ppiu" },
  katalog: { label: "Cari layanan di katalog", href: "/katalog" },
  konsultasi: { label: "Konsultasi gratis 30 menit", href: "/konsultasi" },
} as const;

// ------------------------------------------------------------
// ATURAN — KEWAJIBAN RUTIN (butuh NIB)
// ------------------------------------------------------------
function routineItems(input: RadarInput, today: Date): RadarItem[] {
  const out: RadarItem[] = [];
  const has = (p: RadarPermit) => input.permits.includes(p);
  if (!has("nib")) return out;

  const mikroKecil = input.skala === "mikro" || input.skala === "kecil";
  const isBadan = has("badan") || has("pma");

  // 1. LKPM — Peraturan BKPM 5/2024 (mikro/kecil semesteran; menengah/besar
  //    triwulanan). Tenggat terdekat dihitung riil dari today.
  if (mikroKecil) {
    const jul = nextOccurrence(6, 20, today);
    const jan = nextOccurrence(0, 20, today);
    const next = jul.getTime() <= jan.getTime() ? jul : jan;
    out.push({
      key: "lkpm",
      title: "LKPM semesteran via OSS-RBA",
      category: "kewajiban",
      dueDate: isoDay(next),
      daysAhead: daysBetween(today, next),
      horizonLabel: "s.d. 20 Januari & 20 Juli (semesteran)",
      basis: "PP 5/2021 Pasal 39 + Peraturan BKPM 5/2024",
      note: "Cukup satu laporan per 6 bulan. Riwayat LKPM kosong = teguran → sanksi → NIB bisa dibekukan: ikut tender, kredit bank, dan izin lanjutan ikut terblokir.",
      cta: CTA.lkpm,
    });
  } else {
    const due = [
      nextOccurrence(0, 10, today), // 10 Januari
      nextOccurrence(3, 10, today), // 10 April
      nextOccurrence(6, 10, today), // 10 Juli
      nextOccurrence(9, 10, today), // 10 Oktober
    ].sort((a, b) => a.getTime() - b.getTime())[0];
    out.push({
      key: "lkpm",
      title: "LKPM triwulanan via OSS-RBA",
      category: "kewajiban",
      dueDate: isoDay(due),
      daysAhead: daysBetween(today, due),
      horizonLabel: "s.d. 10 Jan/Apr/Jul/Okt (triwulanan)",
      basis: "PP 5/2021 Pasal 39 + Peraturan BKPM 5/2024",
      note: "Laporan kegiatan 3 bulan terakhir. Telat beruntun = teguran tertulis → denda → pembekuan NIB oleh BKPM.",
      cta: CTA.lkpm,
    });
  }

  // 2. SPT Tahunan — badan 30 April (denda telat Rp 1.000.000),
  //    orang pribadi 31 Maret (denda telat Rp 100.000). UU KUP Pasal 12.
  if (isBadan) {
    const due = nextOccurrence(3, 30, today);
    out.push({
      key: "spt-tahunan-badan",
      title: "SPT Tahunan PPh Badan",
      category: "kewajiban",
      dueDate: isoDay(due),
      daysAhead: daysBetween(today, due),
      horizonLabel: "s.d. 30 April tiap tahun",
      basis: "UU KUP Pasal 12 (4 bulan setelah akhir tahun pajak)",
      note: "Wajib lapor meski tahun berjalan tidak beroperasi (SPT nihil pun harus). Terlambat = denda Rp 1.000.000 per SPT + bisa dicegah layanan e-Bupot/kepatuhan lainnya.",
      cta: CTA.pajak,
    });
  } else {
    const due = nextOccurrence(2, 31, today);
    out.push({
      key: "spt-tahunan-op",
      title: "SPT Tahunan PPh Orang Pribadi dengan penghasilan usaha",
      category: "kewajiban",
      dueDate: isoDay(due),
      daysAhead: daysBetween(today, due),
      horizonLabel: "s.d. 31 Maret tiap tahun",
      basis: "UU KUP Pasal 12 (3 bulan setelah akhir tahun pajak)",
      note: "e-Filing djponline. Terlambat = denda Rp 100.000 per SPT; riwayat nihil juga berpengaruh saat mengajukan kredit/pembiayaan.",
      cta: CTA.pajak,
    });
  }

  // 3. PPh Final UMKM 0,5% — hanya relevan skema mikro/kecil; jujur
  //    "bila memakai skema final" (bukan semua usaha).
  if (mikroKecil) {
    const due =
      today.getUTCDate() < 15
        ? new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 15, 12, 0, 0))
        : new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 15, 12, 0, 0));
    out.push({
      key: "pph-final",
      title: "Setor PPh Final UMKM 0,5% (bila memakai skema final)",
      category: "kewajiban",
      dueDate: isoDay(due),
      daysAhead: daysBetween(today, due),
      horizonLabel: "s.d. tgl 15 bulan berikutnya",
      basis: "UU HPP Pasal 15C + PP 55/2022 (omzet ≤ Rp 4,8 M/tahun)",
      note: "Setiap bulan beroperasi. Cek kelayakan tiap masa pajak — omzet di atas batas atau profit margin tinggi bisa lebih efisien lewat tarif normal.",
      cta: CTA.kepatuhan,
    });
  }

  // 4. SPT Masa PPN — hanya bila PKP.
  if (has("pkp")) {
    const due = endOfCurrentMonth(today);
    out.push({
      key: "spt-masa-ppn",
      title: "SPT Masa PPN (e-Faktur)",
      category: "kewajiban",
      dueDate: isoDay(due),
      daysAhead: daysBetween(today, due),
      horizonLabel: "s.d. akhir bulan untuk masa bulan lalu",
      basis: "UU PPN Pasal 16B",
      note: "Sinkronkan faktur pajak & bukti setor dulu supaya tidak dibetulkan dua kali; faktur tanpa SPT masa yang benar bisa jadi temuan pemeriksaan.",
      cta: CTA.kepatuhan,
    });
  }

  // 5. Ketenagakerjaan — mulai ada pegawai.
  if (input.karyawan > 0) {
    // PPh 21 masa bulan lalu: setor 10 hari kerja bulan berjalan — bila
    // sudah lewat (today > HK-10), giliran berikutnya = bulan depan.
    let setor = nthBusinessDayOfMonth(today.getUTCFullYear(), today.getUTCMonth(), 10);
    if (setor.getTime() <= today.getTime()) {
      const nm = today.getUTCMonth() === 11 ? 0 : today.getUTCMonth() + 1;
      const ny = today.getUTCMonth() === 11 ? today.getUTCFullYear() + 1 : today.getUTCFullYear();
      setor = nthBusinessDayOfMonth(ny, nm, 10);
    }
    out.push({
      key: "pph-21",
      title: "Setor & lapor PPh 21 pegawai",
      category: "kewajiban",
      dueDate: isoDay(setor),
      daysAhead: daysBetween(today, setor),
      horizonLabel: "setor ±10 hari kerja, lapor ±20 hari kerja",
      basis: "UU PPh (PPh 15A/18/23B)",
      note: "Setor dulu, lapor menyusul — dua tenggat berbeda. Bupot 21 tak dilaporkan = SPT Tahunan badan bisa tak konsisten.",
      cta: CTA.kepatuhan,
    });
    // Iuran masa berjalan dibayar s.d. tgl 15 bulan berikutnya (pola
    // obligations.ts — bila belum lewat tgl 15, itu tenggatnya).
    const bpjsDue = today.getUTCDate() <= 15
      ? new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 15, 12, 0, 0))
      : new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 15, 12, 0, 0));
    out.push({
      key: "bpjs",
      title: "Iuran BPJS Kesehatan & Ketenagakerjaan pegawai",
      category: "kewajiban",
      dueDate: isoDay(bpjsDue),
      daysAhead: daysBetween(today, bpjsDue),
      horizonLabel: "s.d. tgl 15 bulan berikutnya",
      basis: "UU 24/2011 + Peraturan BPJS Kesehatan 1/2014",
      note: "Iuran telat = layanan kesehatan pegawai tertahan + potensi kewajiban di-backcharge saat uji kepatuhan/pemeriksaan ketenagakerjaan.",
      cta: CTA.kepatuhan,
    });
    out.push({
      key: "wlkp",
      title: "WLKP Online (wajib lapor ketenagakerjaan)",
      category: "kewajiban",
      horizonLabel: "minimal 1× setahun",
      basis: "PP 35/2021 Pasal 83",
      note: "Laporan tahunan kondisi ketenagakerjaan — sering terlewat karena datanya menumpuk di 3–5 instansi berbeda sekaligus.",
      cta: CTA.kepatuhan,
    });
  }

  // 6. RPTKA/TKA — bila memakai tenaga kerja asing.
  if (has("tka")) {
    out.push({
      key: "rptka",
      title: "RPTKA/DKPTKA — perpanjangan sebelum masa berlaku habis",
      category: "perpanjangan",
      horizonLabel: "per masa pengesahan RPTKA",
      basis: "PP 34/2021 (penggunaan tenaga kerja asing)",
      note: "TKA bekerja tanpa RPTKA sah = ancaman sanksi penghentian operasional & deportasi — pantau masa berlaku tiap posisi.",
      cta: CTA.konsultasi,
    });
  }

  return out;
}

// ------------------------------------------------------------
// ATURAN — PERPANJANGAN & MAINTENANCE IZIN YANG SUDAH DIMILIKI
// ------------------------------------------------------------
function renewalItems(input: RadarInput): RadarItem[] {
  const out: RadarItem[] = [];
  const has = (p: RadarPermit) => input.permits.includes(p);

  if (has("slf")) {
    out.push({
      key: "slf-renewal",
      title: "Perpanjangan SLF (berlaku 5 tahun sejak ditetapkan)",
      category: "perpanjangan",
      horizonLabel: "tiap 5 tahun sejak tanggal ditetapkan",
      basis: "PP 16/2021 (PBG & SLF)",
      note: "Pertandaan tanggal penerbitan di sertifikat — SLF kadaluarsa menghambat perubahan fungsi bangunan, kegiatan usaha tertentu & transaksi properti.",
      cta: CTA.pbg,
    });
  } else if (has("pbg")) {
    out.push({
      key: "slf-opportunity",
      title: "SLF belum ada — gedung usaha perlu laik fungsi",
      category: "peluang",
      horizonLabel: "sebelum gedung dioperasikan/diubah fungsinya",
      basis: "PP 16/2021 (PBG & SLF)",
      note: "PBG mengizinkan membangun; SLF mengizinkan gedung DIPAKAI. Bank, notaris & perizinan sektoral sering memintanya sebagai prasyarat.",
      cta: CTA.pbg,
    });
  }

  if (has("halal")) {
    out.push({
      key: "halal-maintenance",
      title: "Jaga penjaminan mutu halal agar sertifikat tetap hidup",
      category: "perpanjangan",
      horizonLabel: "berkelanjutan (pantau tiap kuartal)",
      basis: "UU 33/2014 + PP 42/2024",
      note: "Sertifikat era PP 42/2024 berlaku selama proses penjaminan mutu halal berjalan; sertifikat lama era PP 39/2021 punya masa berlaku 4 tahun — cek tanggal di sertifikat Anda.",
      cta: CTA.halal,
    });
  }

  if (has("pirt")) {
    out.push({
      key: "pirt-renewal",
      title: "Perpanjangan SPP-IRT (berlaku 3 tahun)",
      category: "perpanjangan",
      horizonLabel: "tiap 3 tahun sejak diterbitkan",
      basis: "Permenkes 1/2023",
      note: "Produk dengan SPP-IRT kadaluarsa tidak boleh beredar — tandai tanggal kedaluwarsa di sertifikat dan siapkan penerbitan ulang 1–2 bulan sebelumnya.",
      cta: CTA.bpom,
    });
  }

  if (has("bpom")) {
    out.push({
      key: "bpom-maintenance",
      title: "Perbarui CPOMB & jaga mutu produksi (CPOB)",
      category: "perpanjangan",
      horizonLabel: "setiap ada perubahan fasilitas/formula",
      basis: "Regulasi BPOM (izin edar MD/ML)",
      note: "Ganti formula, pabrik, atau label tanpa memperbarui CPOMB = produk bisa dihentikan edarnya saat pemeriksaan.",
      cta: CTA.bpom,
    });
  }

  if (has("pse")) {
    out.push({
      key: "pse-maintenance",
      title: "Pembaruan data PSE saat ada perubahan sistem",
      category: "perpanjangan",
      horizonLabel: "setiap perubahan signifikan sistem elektronik",
      basis: "PP 71/2019 (Penyelenggaraan Sistem dan Transaksi Elektronik)",
      note: "Perubahan domain, kepemilikan, atau bentuk proses bisnis harus dicerminkan di data PSE — registrasi usang bisa jadi temuan Kominfo/Komdigi.",
      cta: CTA.katalog,
    });
  }

  if (has("ppiu")) {
    out.push({
      key: "ppiu-sertifikasi",
      title: "Sertifikasi PPIU — wajib maks. 2 tahun sejak izin, sertifikasi ulang tiap 5 tahun",
      category: "perpanjangan",
      horizonLabel: "2 tahun sejak izin; ulang tiap 5 tahun",
      basis: "KMA 1251/2021 (+ ketentuan baru PMHU 2/2026)",
      note: "Kemenhaj membekukan PPIU yang tak tersertifikasi — ratusan izin sudah dibekukan 2023–2024. Sertifikasi = kewajiban, bukan pilihan.",
      cta: CTA.ppiu,
    });
  }

  return out;
}

// ------------------------------------------------------------
// ATURAN — PELUANG / IZIN BERIKUTNYA (sektoral + universal)
// ------------------------------------------------------------
const TENGGAT_HALAL_UMK = "2026-10-17"; // PP 42/2024 Pasal 143: mikro & kecil

function opportunityItems(input: RadarInput, today: Date): RadarItem[] {
  const out: RadarItem[] = [];
  const has = (p: RadarPermit) => input.permits.includes(p);
  if (input.usia === "belum" || !has("nib")) {
    out.push({
      key: "nib-first",
      title: "NIB (Nomor Induk Berusaha) — fondasi semua izin lain",
      category: "peluang",
      horizonLabel: "selesai ±1 hari kerja via OSS-RBA",
      basis: "PP 5/2021 (OSS-RBA)",
      note: "Tanpa NIB tidak ada profil resmi usaha: tidak bisa lapor LKPM, ikut tender, buka rekening korporasi, atau mengurus izin sektoral. Radar penuh aktif setelah NIB terbit.",
      cta: CTA.nib,
    });
    return out;
  }

  // Sektor mamin — rantai halal/PIRT/SNI (dasar hukum kuat).
  if (input.sektor === "mamin") {
    if (!has("halal")) {
      const due = new Date(`${TENGGAT_HALAL_UMK}T12:00:00Z`);
      const umk = input.skala === "mikro" || input.skala === "kecil";
      const lewat = umk && due.getTime() < today.getTime();
      out.push({
        key: "halal-wajib",
        title: lewat
          ? "Wajib halal produk mamin — tenggat UMK sudah lewat"
          : umk
            ? "Wajib halal produk mamin — tenggat UMK"
            : "Wajib halal produk mamin (menengah/besar sudah lewat tenggat)",
        category: "peluang",
        dueDate: umk ? isoDay(due) : undefined,
        daysAhead: umk ? Math.max(daysBetween(today, due), 0) : undefined,
        horizonLabel: umk
          ? lewat
            ? "tenggat 17 Oktober 2026 SUDAH LEWAT — segera urus (PP 42/2024 Pasal 143)"
            : `tenggat ${TENGGAT_HALAL_UMK.split("-").reverse().join(" ")} (PP 42/2024 Pasal 143)`
          : "wajib sejak 17 Oktober 2024 (PP 42/2024 Pasal 143)",
        basis: "UU 33/2014 + PP 42/2024 Pasal 143",
        note: lewat
          ? "Tenggat penghalalan mikro/kecil (17 Okt 2026) telah terlewati — produk mamin tanpa sertifikat halal kini bisa langsung ditindak pengawasan; mulai proses sekarang sebelum antrean auditor makin padat."
          : umk
            ? "Produk mamin yang dipasarkan ke umum wajib bersertifikat halal — mikro/kecil diberi tenggat 17 Okt 2026; makin dekat tenggat makin padat antrean auditor, mulai sekarang."
            : "Untuk usaha menengah/besar penghalalan sudah wajib sejak 17 Oktober 2024 — produk tanpa sertifikat halal berisiko sanksi dan ditindak pengawasan.",
        cta: CTA.halal,
      });
    }
    if (!has("pirt") && !has("bpom")) {
      out.push({
        key: "pirt-md",
        title: "Izin edar produk: SPP-IRT (pangan rumah tangga) atau MD BPOM (skala pabrik)",
        category: "peluang",
        horizonLabel: "sebelum produk dipasarkan luas",
        basis: "UU 18/2012 (Pangan) + Permenkes 1/2023",
        note: "Produk pangan olahan tanpa PIRT/MD terancam disita saat pengawasan — marketplace & ritel modern mulai memintanya di onboarding penjual.",
        cta: CTA.bpom,
      });
    }
    out.push({
      key: "sni-mamin",
      title: "Cek daftar produk SNI wajib (air minum dalam kemasan, es, dll.)",
      category: "peluang",
      horizonLabel: "sebelum ekspansi produksi",
      basis: "PP 43/2023 (penyusunan & penegakan SNI)",
      note: "Daftar produk SNI wajib diperluas bertahap — masuk daftar = harus sertifikasi sebelum beredar. Cek dulu, biar investasi mesin tak salah urutan.",
      cta: CTA.sni,
    });
  }

  // Sektor digital — PSE.
  if (input.sektor === "digital" && !has("pse")) {
    out.push({
      key: "pse-daftar",
      title: "Pendaftaran PSE (Penyelenggara Sistem Elektronik)",
      category: "peluang",
      horizonLabel: "sebelum mengumpulkan data pengguna",
      basis: "PP 71/2019 Pasal 6 (kewajiban registrasi PSE)",
      note: "PSE tak terdaftar bisa diblokir aksesnya oleh pemerintah — marketplace, aplikasi & website besar rutin kena sweep registrasi.",
      cta: CTA.katalog,
    });
  }

  // Sektor konstruksi — SBU.
  if (input.sektor === "konstruksi") {
    out.push({
      key: "sbu",
      title: "SBU (Sertifikat Badan Usaha) jasa konstruksi",
      category: "peluang",
      horizonLabel: "sebelum ikut tender proyek jasa konstruksi",
      basis: "Permen PUPR 10/2021 (BUJK)",
      note: "Tanpa SBU + NIB kualifikasi yang tepat, usaha tak bisa memenangkan proyek konstruksi pemerintah/BU — klasifikasi kualifikasi menentukan nilai proyek yang boleh diambil.",
      cta: CTA.katalog,
    });
  }

  // Universal (punya NIB) — merek dagang (badan usaha & PMA pun sama perlu).
  out.push({
    key: "merek",
    title: "Daftarkan merek dagang sebelum diklaim orang lain",
    category: "peluang",
    horizonLabel: "proteksi eksklusif 10 tahun + dapat diperpanjang",
    basis: "UU 20/2016 (Merek & Indikasi Geografis)",
    note: "Hukum Indonesia first-to-file: siapa mendaftar duluan yang dilindungi. Kosong 1 bulan saja sudah berisiko — pemeriksaan DGIP ±beberapa bulan.",
    cta: CTA.merek,
  });

  // PMA — laporan investasi (di atas LKPM biasa).
  if (has("pma")) {
    out.push({
      key: "pma-lkpm",
      title: "LKPM PMA + laporan pertanggungjawaban investasi",
      category: "kewajiban",
      horizonLabel: "triwulanan (10 Jan/Apr/Jul/Okt)",
      basis: "Peraturan BKPM 5/2024",
      note: "PMA dengan realisasi di bawah komitmen dapat memicu pemeriksaan perizinan berusaha — lapor konsisten menjaga status izin tetap aman.",
      cta: CTA.lkpm,
    });
  }

  return out;
}

// ------------------------------------------------------------
// HEADLINE & SUMMARY
// ------------------------------------------------------------
function buildHeadline(items: RadarItem[], input: RadarInput): string {
  const dated = items
    .filter((i) => typeof i.daysAhead === "number")
    .sort((a, b) => (a.daysAhead ?? 0) - (b.daysAhead ?? 0));
  const first = dated[0];
  if (!first) {
    return input.usia === "belum"
      ? "Belum punya NIB? Semua jalur kepatuhan dimulai dari satu dokumen ini — urus dulu, radar penuh langsung aktif."
      : "Profil usaha Anda belum menunjukkan tenggat kalender konkret — pantau perpanjangan sertifikat di daftar bawah.";
  }
  // Tenggat yang sudah terlewati — frasa khusus (jangan bilang "0 hari lagi").
  if (first.horizonLabel.includes("SUDAH LEWAT")) {
    return `Izin Anda sudah berdiri — urusan terdekat Anda MENDESAK: ${first.title}. Tenggat sudah lewat — mulai proses sekarang sebelum antrean auditor & pengawasan makin padat.`;
  }
  const bulan = first.daysAhead! >= 55 ? `${Math.round(first.daysAhead! / 30)} bulan` : `${first.daysAhead!} hari`;
  return `Izin Anda sudah berdiri — urusan terdekat: ${first.title} (${first.horizonLabel}, ${bulan} lagi).`;
}

function buildSummary(items: RadarItem[]): string {
  const n = (c: RadarCategory) => items.filter((i) => i.category === c).length;
  return `${n("kewajiban")} kewajiban rutin · ${n("perpanjangan")} perpanjangan/perawatan izin · ${n("peluang")} peluang izin berikutnya`;
}

const PROFILE_NOTE =
  "Radar dihitung deterministik dari jawaban Anda — arahan umum, bukan putusan hukum. Tanggal bisa bergeser oleh libur nasional, regulasi baru, atau kondisi khusus sektor; kombinasi final dikonfirmasi konsultan saat konsultasi gratis 30 menit.";

// ------------------------------------------------------------
// SATU PINTU UTAMA
// ------------------------------------------------------------
export function buildRadar(input: RadarInput, today: Date = new Date()): RadarResult {
  const items: RadarItem[] = [];

  // Tanggal dinamis (butuh today) — kewajiban rutin dengan tenggat riil.
  const routine = routineItems(input, today);
  for (const it of routine) {
    if (it.dueDate && typeof it.daysAhead !== "number") {
      // (belt & suspenders — semua routine item memasang daysAhead sendiri)
      it.daysAhead = daysBetween(today, new Date(`${it.dueDate}T12:00:00Z`));
    }
  }
  items.push(...routine);

  items.push(...renewalItems(input));
  items.push(...opportunityItems(input, today));

  // Urut tampilan: kewajiban bertanggal paling dekat → perpanjangan → peluang.
  items.sort((a, b) => {
    const ka = a.category === "kewajiban" ? 0 : a.category === "perpanjangan" ? 1 : 2;
    const kb = b.category === "kewajiban" ? 0 : b.category === "perpanjangan" ? 1 : 2;
    if (ka !== kb) return ka - kb;
    const da = a.daysAhead ?? Number.POSITIVE_INFINITY;
    const db = b.daysAhead ?? Number.POSITIVE_INFINITY;
    return da - db;
  });

  return {
    ok: true,
    headline: buildHeadline(items, input),
    summary: buildSummary(items),
    items,
    profileNote: PROFILE_NOTE,
  };
}
