// ============================================================
// PUSATPERIZINAN.COM — SOLUSI PER INDUSTRI (server-only)
// (ROADMAP-99 langkah 20, v1.55.0 "Solusi Industri & Newsroom")
// ------------------------------------------------------------
// 5 landing vertikal: konstruksi, F&B, klinik, logistik, digital.
// Setiap industri: pain points nyata + rekomendasi layanan yang
// DI-RESOLVE dari katalog resmi (kode → slug/harga/estimasi) —
// harga & tautan selalu server-truth, bukan hardcode.
// ============================================================

import { KATALOG_V2 } from "@/lib/katalog-v2";
import { KATALOG_V3 } from "@/lib/katalog-v3";

interface CatalogLike {
  code: string;
  slug: string;
  name: string;
  price: number;
  normalPrice: number;
  estimate: string;
  category: string;
}

const INDEX: CatalogLike[] = [
  ...KATALOG_V2.map((s) => ({ code: s.code, slug: s.slug, name: s.name, price: s.discountPrice, normalPrice: s.normalPrice, estimate: s.estimate, category: s.category })),
  ...KATALOG_V3.map((s) => ({ code: s.code, slug: s.slug, name: s.name, price: s.discountPrice, normalPrice: s.normalPrice, estimate: s.estimate, category: s.category })),
];

export interface IndustriService {
  code: string;
  slug: string;
  name: string;
  price: number;
  normalPrice: number;
  estimate: string;
  category: string;
}

export interface Industri {
  slug: string;
  name: string;
  emoji: string;
  /** Kalimat hero — siapa industri ini & kenapa perizinan berbeda. */
  intro: string;
  /** Pain points spesifik industri (3). */
  pains: { title: string; desc: string }[];
  /** Kode layanan katalog yang benar-benar ada (di-resolve saat build). */
  codes: string[];
  /** Satu kewajiban berjalan khas industri (edukasi, bukan janji). */
  afterLaunch: string;
  faq: { q: string; a: string }[];
}

export const INDUSTRIES: Industri[] = [
  {
    slug: "konstruksi",
    name: "Konstruksi & Properti",
    emoji: "🏗️",
    intro:
      "Kontraktor, developer, dan penyedia jasa konstruksi bermain di sektor menengah-tinggi: klasifikasi usaha, PBG tiap bangunan, dan kepatuhan lingkungan menentukan siapa yang boleh ikut tender.",
    pains: [
      { title: "Ikut tender tapi klasifikasi usaha belum naik kelas", desc: "Kualifikasi usaha (kecil/menengah/besar) di NIB menentukan tender apa yang boleh diambil — banyak kontraktor kehilangan tender karena kualifikasi tidak disesuaikan sejak awal." },
      { title: "PBG & SLF terlambat — proyek tidak bisa beroperasi", desc: "Persetujuan Bangunan Gedung (PBG) dan SLF adalah syarat operasional bangunan. Tanpa keduanya, handover dan operasional bisa tertahan di tengah jalan." },
      { title: "Kepatuhan lingkungan (UKL-UPL) baru dipikirkan setelah komplain", desc: "Kegiatan yang menimbulkan dampak wajib punya dokumen lingkungan sejak tahap perizinan — bukan setelah aduan tetangga atau pengawasan." },
    ],
    codes: ["PP-BU-002", "PP-BU-009", "PP-BP-003", "PP-BP-008", "PP-KL-001"],
    afterLaunch:
      "Kontraktor aktif biasanya juga menjaga kepatuhan ketenagakerjaan tim (wajib lapor & BPJS) dan masa berlaku PBG/SLF setiap proyek — KepatuhanPRO Scale dirancang untuk ritme ini.",
    faq: [
      { q: "Apakah SBU/SKKA bisa diurus di sini?", a: "Katalog kami mencakup NIB, PBG/SLF, dan dokumen lingkungan. Sertifikasi Badan Usaha konstruksi (SBU/LPJK) dikerjakan lewat jalur konsultasi khusus — karena pilihannya bergantung sub-bidang dan kualifikasi yang ditargetkan; bicarakan di konsultasi gratis agar kombinasi yang tepat." },
      { q: "Satu proyek satu PBG, atau satu perusahaan satu PBG?", a: "PBG terbit per bangunan — setiap gedung proyek yang akan beroperasi butuh persetujuannya sendiri. Untuk portofolio banyak proyek, monitoring jatuh tempo & perpanjangan lebih aman dititipkan." },
      { q: "Berapa lama persiapan ikut tender yang rapi?", a: "NIB PT dengan kualifikasi sesuai biasanya terbit dalam hitungan hari kerja setelah akta; dokumen lingkungan dan PBG mengikuti tahapan proyek. Timeline lengkap dihitung saat konsultasi awal." },
    ],
  },
  {
    slug: "fnb",
    name: "F&B — Makanan & Minuman",
    emoji: "🍽️",
    intro:
      "Restoran, kafe, frozen food, sampai catering: F&B adalah industri dengan paling banyak wajib sertifikasi — halal, BPOM, keamanan pangan, dan PBG tempat usaha semuanya jalan paralel.",
    pains: [
      { title: "Produk laris tapi belum halal — pasar terpotong", desc: "Ritel modern, ekspor, dan konsumen Muslim meminta sertifikat halal. Sementara pengurusan sendiri sering tersendat di dokumen bahan dan proses produksi." },
      { title: "Ekspansi ke retail/e-commerce diminta BPOM", desc: "Pangan olahan yang beredar luas butuh pendaftaran BPOM (MD/ML) — syarat masuk marketplace besar, minimarket, dan distributor." },
      { title: "PBG tempat usaha & keamanan pangan jadi PR tiap ekspansi outlet", desc: "Setiap outlet baru = PBG baru + kepatuhan higiene. Kalau tidak dibakukan, ekspansi justru melipatgandakan risiko sanksi." },
    ],
    codes: ["PP-BU-042", "PP-BU-046", "PP-BU-034", "PP-BU-035", "PP-BP-011"],
    afterLaunch:
      "Sertifikat halal punya masa berlaku dan inspeksi lanjutan; notifikasi BPOM punya kewajiban perpanjangan. KepatuhanPRO Starter memantau semuanya sekalian.",
    faq: [
      { q: "Halal dulu atau BPOM dulu?", a: "Bisa berjalan paralel, tapi urutan efektifnya biasanya: NIB → keamanan pangan (SPPIRT/sertifikat sesuai jenis) → pendaftaran BPOM → halal. Konsultasi gratis kami susun urutan paling hemat untuk produkmu." },
      { q: "Produk rumahan kecil apakah perlu BPOM?", a: "Pangan olahan beredar terbatas punya jalur berbeda (SPPIRT) dibanding yang dijual luas (BPOM MD). Keduanya kami urus — penentuan jalurnya gratis di konsultasi awal." },
      { q: "Outlet baru, PBG-nya diurus siapa?", a: "Tim kami mengurus PBG restoran/kafe sampai terbit — termasuk kelengkapan teknis dari konsultan yang menandatangani gambar." },
    ],
  },
  {
    slug: "klinik",
    name: "Klinik & Kesehatan",
    emoji: "🏥",
    intro:
      "Klinik pratama, utama, gigi, sampai kecantikan: sektor kesehatan punya standar paling ketat — izin klinik dari dinas, SIP per tenaga medis, pengelolaan limbah medis, dan akreditasi.",
    pains: [
      { title: "Modal besar sudah keluar, izin klinik belum terbit", desc: "Sarana sudah renovasi, peralatan sudah dibeli — tapi izin klinik menunggu kelengkapan formilum & standar. Perencanaan perizinan harus jalan SEBELUM pengecoran angka besar." },
      { title: "SIP tenaga medis tidak sinkron dengan izin klinik", desc: "Setiap dokter/bidan/perawat butuh SIP berlaku di lokasi tersebut. Mutasi tenaga medis tanpa pembaruan SIP adalah pelanggaran yang sering tak disadari." },
      { title: "Limbah medis & UKL-UPL sering terlambat", desc: "Klinik wajib mengelola limbah medis via pihak ketiga berizin plus dokumen lingkungan — bagian yang paling sering jadi temuan pengawasan." },
    ],
    codes: ["PP-KS-016", "PP-KS-017", "PP-KS-001", "PP-KL-022", "PP-BP-075"],
    afterLaunch:
      "Klinik hidup dari akreditasi, SIP yang selalu berlaku, dan izin yang tidak kedaluwarsa — kombinasi KepatuhanPRO + monitoring di dashboard pribadi menutup titik lemah ini.",
    faq: [
      { q: "Klinik pratama atau utama — mana yang sesuai?", a: "Tergantung lingkup layanan dan tenaga medis yang direncanakan. Pratama umumnya untuk layanan dasar; utama untuk lingkup lebih luas dengan spesialis. Konsultasi awal memetakan pilihan yang paling hemat waktu." },
      { q: "Apakah SIP harus satu per dokter?", a: "Ya — SIP terbit per tenaga medis per lokasi praktik. Dokter baru masuk = SIP baru (atau perubahan penempatan), dan itu bagian dari paket pengurusan kami." },
      { q: "Akreditasi klinik kapan wajib?", a: "Kewajiban akreditasi mengikuti regulasi Kemenkes dengan tenggat bertahap. Kami pantau tenggatnya untuk kamu — termasuk persiapan dokumen akreditasi." },
    ],
  },
  {
    slug: "logistik",
    name: "Logistik & Transportasi",
    emoji: "🚚",
    intro:
      "Armada darat, kapal, kargo, sampai gudang: logistik bergerak di izin operasional per rute/objek — SIUPAL, izin trayek, sertifikat keselamatan — yang semuanya punya siklus pembaruan sendiri.",
    pains: [
      { title: "Izin per trayek & per kapal — banyak yang kedaluwarsa diam-diam", desc: "Satu armada bisa memegang belasan sertifikat dengan tenggat berbeda. Satu yang kedaluwarsa = armada berhenti atau kena sanksi saat inspeksi." },
      { title: "Kontrak korporat menuntut kepatuhan dokumen siap-audit", desc: "Shipper besar audit mitra sebelum kontrak: izin operasional, keselamatan, kompetensi awak. Dokumen berantakan = kontrak hilang." },
      { title: "Ekspansi rute/objek baru selalu butuh izin tambahan", desc: "Menambah rute angkutan, kapal baru, atau masuk kawasan berikat — tiap langkah punya syarat yang tidak bisa diimprovisasi." },
    ],
    codes: ["PP-TL-001", "PP-TL-023", "PP-TL-024", "PP-TL-014", "PP-TL-006"],
    afterLaunch:
      "Sertifikat keselamatan kapal & kompetensi awak (KARPAS/ANT/ATK) berganti siklus tiap tahun — KepatuhanPRO memantau seluruh sertifikat armada dalam satu dashboard.",
    faq: [
      { q: "Apakah armada kecil juga butuh SIUPAL?", a: "Usaha pengangkutan laut wajib ber-SIUPAL dengan syarat armada minimum sesuai jenis layanan. Untuk armada kecil, konsultasi awal menentukan bentuk usaha & skema yang tepat." },
      { q: "Trucking — izin apa yang paling krusial?", a: "Izin trayek dan izin operasional angkutan barang, ditambah kelayakan kendaraan. Keduanya kami urus sekalian dengan monitoring masa berlaku armada." },
      { q: "Bisa sekalian kelola dokumen awak kapal?", a: "Bisa — buku pelaut, KARPAS, dan sertifikat kompetensi (ANT/ATK) masuk katalog; perpanjangannya ikut dipantau KepatuhanPRO." },
    ],
  },
  {
    slug: "digital",
    name: "Online & Digital",
    emoji: "💻",
    intro:
      "Toko online, SaaS, aplikasi, gim: operasi digital di Indonesia menuntut PSE Terdaftar (Komdigi) dan kepatuhan UU PDP — syarat legal untuk beriklan, kerja sama bank, dan app store.",
    pains: [
      { title: "Marketplace/bank meminta bukti PSE saat onboarding", desc: "Partner pembayaran, investor, dan app store makin sering memverifikasi status PSE Terdaftar. Tanpa itu, proses kerja sama mentok di tengah." },
      { title: "Data pengguna mengalir tapi kepatuhan UU PDP belum rapi", desc: "Kewajiban dasar PDP (dasar pemrosesan, penjaga data, pelaporan insiden) berlaku untuk sistem elektronik — bukan hanya perusahaan besar." },
      { title: "Produk update terus — status PSE ikut jadi usang", desc: "Menambah domain, fitur, atau entitas baru pada layanan harus dicatat sebagai perubahan data PSE — bagian yang paling sering dilupakan founder." },
    ],
    codes: ["PP3-DT-001", "PP3-DT-004", "PP3-DT-002", "PP3-DT-005", "PP-BU-002"],
    afterLaunch:
      "PSE Terdaftar tidak berhenti di terbit: perubahan data & perpanjangan berkalanya yang menentukan status tetap valid — dipantau otomatis di KepatuhanPRO.",
    faq: [
      { q: "Toko online kecil juga wajib PSE?", a: "Ya — sistem elektronik yang melayani publik Indonesia diwajibkan terdaftar (PSE Terdaftar). Prosesnya relatif ringan; yang berat adalah menunggaknya saat partner memverifikasi." },
      { q: "PSE itu Komdigi atau Kominfo?", a: "Kementerian yang sama (kini Komdigi). Kami mengurus sesuai nomenklatur terbaru dan memantau perubahan prosedurnya lewat newsroom regulasi." },
      { q: "Apakah PSE sekaligus mengurus UU PDP?", a: "PSE adalah perizinan; UU PDP adalah kepatuhan berkelanjutan (kebijakan privasi, penjaga data, dasar pemrosesan). Kami menyediakan keduanya — PSE via katalog, kepatuhan PDP via paket kepatuhan." },
    ],
  },
];

/** Resolve kode katalog → data layanan nyata (slug/harga/estimasi). */
export function resolveIndustriService(code: string): IndustriService | null {
  const found = INDEX.find((s) => s.code === code);
  return found ?? null;
}
