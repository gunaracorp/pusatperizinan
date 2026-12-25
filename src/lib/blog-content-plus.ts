// ============================================================
// PUSATPERIZINAN.COM — Blog Batch "UMKM 2026" (Task 115)
// 7 artikel edukasi berbahasa Indonesia, statis & evergreen.
// Aturan gaya mengikuti iata-articles.ts:
// - Satu search intent, jawaban inti di paragraf pertama.
// - Hanya angka yang bersumber resmi (PP/dokumen pemerintah
//   atau disebut eksplisit sebagai estimasi).
// - Tanpa janji persetujuan; jalur resmi selalu diutamakan.
// Tipe data diimpor type-only dari blog-content.ts (aman
// dari circular runtime import).
// ============================================================

import type { BlogArticle } from "@/lib/blog-content";

const BIAYA_PT_2026: BlogArticle = {
  slug: "biaya-pendirian-pt-2026-rincian-lengkap",
  title: "Biaya Pendirian PT 2026: Rincian PNBP, Notaris & Total",
  category: "Biaya & Modal",
  excerpt:
    "Rincian biaya resmi pendirian PT tahun 2026 setelah PP 30/2026: tarif PNBP bertingkat, estimasi biaya notaris, komponen yang gratis, dan contoh total biaya realistis dari modal kecil sampai besar.",
  readMinutes: 9,
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  author: "Tim Editorial PusatPerizinan.com",
  authorRole: "Panduan Perizinan & Pajak UMKM",
  keywords: [
    "biaya pendirian PT 2026",
    "PNBP pendirian PT",
    "tarif PNBP PP 30/2026",
    "biaya notaris pendirian PT",
    "biaya buat PT modal kecil",
    "biaya pendirian PT perorangan",
    "syarat mendirikan PT",
    "berapa biaya pendirian perseroan",
    "pendirian PT online AHU",
  ],
  sections: [
    {
      heading: "Ringkasan: Berapa Total Biaya Pendirian PT di 2026?",
      paragraphs: [
        "Jawaban singkatnya: untuk PT dengan modal dasar kecil (sampai Rp25 juta), biaya resmi pemerintah (PNBP pengesahan badan hukum) adalah Rp300.000, ditambah honorarium notaris yang di pasangannya biasanya berkisar Rp1–3 juta. Total realistis untuk pendirian PT modal kecil di 2026 adalah sekitar Rp1,3–3,3 juta, seluruhnya sudah termasuk terbitnya SK pengesahan badan hukum (dulu disebut SK Menkumham).",
        "Per 1 Agustus 2026, tarif PNBP kementerian yang mengurus pengesahan badan hukum berlaku baru melalui PP Nomor 30 Tahun 2026. Untuk modal dasar sampai Rp25 juta tarif tetap Rp300.000, dan untuk modal dasar di atas Rp25 juta sampai Rp1 miliar tetap Rp600.000. Yang berubah signifikan adalah tarif untuk PT dengan modal besar (di atas Rp1 miliar) — untuk rentang tersebut selalu cek lampiran PP 30/2026 atau halaman layanan AHU Online agar tidak salah hitung.",
        "Angka honorarium notaris bukan tarif pemerintah: setiap kantor notaris menetapkan sendiri, dan berbeda antar kota. Angka Rp1–3 juta pada artikel ini adalah estimasi pasaran untuk akta pendirian standar dua pemegang saham — minta penawaran tertulis sebelum setuju."
      ]
    },
    {
      heading: "Rincian PNBP Pengesahan Badan Hukum (PP 30/2026)",
      paragraphs: [
        "PNBP (Penerimaan Negara Bukan Pajak) adalah biaya resmi yang dibayar ke kas negara saat badan hukum PT disahkan. Strukturnya bertingkat mengikuti besaran modal dasar perseroan."
      ],
      bullets: [
        "Modal dasar sampai Rp25 juta: PNBP Rp300.000 per permohonan (tetap).",
        "Modal dasar di atas Rp25 juta sampai Rp1 miliar: PNBP Rp600.000 per permohonan (tetap).",
        "Modal dasar di atas Rp1 miliar: tarif bertingkat dan naik signifikan berdasarkan PP 30/2026 — verifikasi angka persisnya di lampiran PP atau portal AHU Online sebelum mengajukan.",
        "Perubahan data perseroan (direksi, anggaran dasar, alamat) pun punya tarif PNBP sendiri yang lebih kecil dari pendirian — minta rincian ke notaris saat berencana menambah pemegang saham.",
        "PNBP dibayar melalui notaris saat pengajuan online di sistem AHU — Anda tidak perlu mengurus pembayaran ke kantor pemerintah secara manual."
      ]
    },
    {
      heading: "Biaya Notaris dan Dokumen Pendamping",
      paragraphs: [
        "Akta pendirian PT wajib dibuat notaris (UU Cipta Kerja membolehkan akta pendirian berbentuk surat elektronik yang dibuat notaris). Honorarium notaris umumnya sudah mencakup: perumusan anggaran dasar, tanda tangan akta, pengajuan pengesahan ke kementerian, dan pengambilan SK. Untuk kasus sederhana (dua pendiri, modal kecil, objek usaha tunggal), pasaran honorarium di banyak kota berada di kisaran Rp1–3 juta.",
        "Biaya bisa naik bila ada komponen tambahan: lebih dari dua pendiri atau direksi yang bukan pendiri, objek usaha berisiko tinggi yang butuh penyesuaian KBLI khusus, pendiri badan hukum (bukan orang pribadi) yang butuh dokumen tambahan, atau permintaan legalisasi dokumen untuk keperluan bank dan tender. Minta rincian item per item supaya Anda tahu mana biaya notaris dan mana biaya pemerintah.",
        "Waspadai penawaran “pendirian PT Rp300 ribu semua beres” — angka itu biasanya hanya PNBP, bukan total biaya, dan biaya pemerintah tidak bisa dihilangkan siapa pun. Sebaliknya, harga jasa di atas Rp10 juta untuk PT modal kecil juga patut dipertanyakan rinciannya."
      ]
    },
    {
      heading: "Komponen yang Justru Gratis: NIB, NPWP, dan PT Perorangan",
      paragraphs: [
        "Setelah SK terbit, legalitas operasional lanjutannya umumnya tidak berbayar. NIB (Nomor Induk Berusaha) diterbitkan gratis melalui OSS-RBA dan sekaligus berfungsi sebagai identitas usaha, dokumen pendaftaran, dan untuk PT juga menjadi tanda daftar perusahaan. NPWP badan juga diterbitkan tanpa biaya, dan per 2024–2026 nomor NPWP orang pribadi maupun badan mengikuti NIK/NIB (tanda daftar terintegrasi).",
        "Ada satu opsi legal yang benar-benar tanpa biaya: Perseroan Terbatas Perorangan (PT Perorangan) dari UU Cipta Kerja. Untuk usaha mikro yang dipenuhi satu orang pribadi Indonesia, NIB berlaku sekaligus sebagai akta pendirian dan pengesahan — tanpa notaris, tanpa PNBP pengesahan, total biaya pemerintah Rp0. Batasnya jelas: modal belum melebihi Rp5 miliar, satu pemegang saham, satu direksi, dan tanggung jawab pemilik terbatas pada nilai modal.",
        "CV bukan badan hukum (tidak ada pengesahan kementerian), sehingga “biaya pendirian CV” hanya honorarium notaris untuk akta sekunder — sering lebih murah dari PT, tetapi tanggung jawab para sekutu tidak terbatas. Pilihan badan usaha sebaiknya diputuskan dari kebutuhan (tender, investor, pembatasan tanggung jawab), bukan hanya dari harga. Halaman /layanan/pt dan /layanan/perseroan-perorangan di situs ini membedakan keduanya secara rinci."
      ]
    },
    {
      heading: "Biaya Pasca-Pendirian yang Perlu Diantisipasi",
      paragraphs: [
        "PT yang sudah berdiri punya kewajiban berjalan yang sebagian gratis namun tetap butuh waktu dan konsistensi. LKPM (Laporan Kegiatan Penanaman Modal) wajib dilaporkan berkala di OSS-RBA — gratis, tetapi telat lapor bisa kena sanksi administratif. PPh final 0,5% dari omzet (PP 55/2022) berlaku bagi PT dengan omzet maksimum Rp4,8 miliar per tahun, disetor tiap bulan lewat e-Bupot UMKM.",
        "Kewajiban sektoral mengikuti bidang usaha: sertifikasi halal untuk makanan-minuman (kewajiban bertahap untuk usaha mikro dan kecil mulai 17 Oktober 2026), PIRT/BPOM untuk produk pangan olahan, hak merek untuk melindungi nama produk, dan perizinan bangunan (PBG/SLF) untuk kantor atau gudang. Semuanya punya jalur resmi; urutkan berdasarkan produk yang paling dulu dijual."
      ],
      bullets: [
        "LKPM berkala di OSS-RBA — gratis, wajib, tenggat mengikuti ketentuan terbaru BKPM.",
        "PPh final 0,5% bulanan untuk omzet sampai Rp4,8 miliar/tahun (PP 55/2022).",
        "Sertifikasi halal untuk makanan-minuman — jalur self declare tersedia untuk usaha mikro-kecil.",
        "Pendaftaran merek via aplikasi merek dan paten resmi — biaya PNBP per kelas, sering terlambat diurus padahal paling murah di kalangan perlindungan bisnis.",
        "PBG dan SLF bila punya kantor/gudang sendiri — bukan biaya pendirian PT, tetapi hampir selalu muncul di bulan-bulan pertama operasi."
      ]
    },
    {
      heading: "Contoh Perhitungan Total (Modal Kecil)",
      paragraphs: [
        "Contoh 1 — PT dua pendiri, modal dasar Rp50 juta (masuk tier Rp25 juta–Rp1 miliar): PNBP Rp600.000 + honorarium notaris estimasi Rp1–3 juta = total sekitar Rp1,6–3,6 juta, sudah termasuk NIB dan NPWP yang gratis. Contoh 2 — PT modal dasar Rp20 juta: PNBP Rp300.000 + notaris estimasi Rp1–3 juta = sekitar Rp1,3–3,3 juta.",
        "Bandingkan dengan PT Perorangan untuk usaha mikro tunggal: Rp0 untuk seluruh legalitas dasar. Banyak pendiri usaha kecil memulai dari PT Perorangan, lalu naik kelas ke PT biasa ketika butuh lebih dari satu pemegang saham, rencana investasi asing, atau struktur direksi lebih kompleks — konversinya dilakukan lewat pendirian PT baru, tidak otomatis."
      ]
    },
    {
      heading: "Cara Memastikan Angka yang Anda Bayar Tepat",
      paragraphs: [
        "Tiga langkah sederhana: (1) minta rincian tertulis yang memisahkan PNBP (tarif resmi) dan honorarium jasa; (2) verifikasi tarif PNBP terbaru di lampiran PP 30/2026 atau portal resmi AHU Online sebelum mengajukan; (3) pastikan SK pengesahan dan NIB benar-benar terbit atas nama perseroan Anda — keduanya bisa Anda cek sendiri di sistem resmi, dan artikel cara cek NIB di blog ini menjelaskan langkahnya.",
        "Jika Anda ingin bantuan proses end-to-end dengan rincian biaya transparan, tim PusatPerizinan.com menghitung biaya perseroan Anda berdasarkan modal dan bidang usaha sebelum pengerjaan dimulai — lihat estimasinya di halaman /biaya atau konsultasi dulu tanpa biaya."
      ]
    }
  ],
  faq: [
    { question: "Berapa biaya pendirian PT paling murah yang sah di 2026?", answer: "Untuk PT biasa dengan modal dasar sampai Rp25 juta, biaya resmi pemerintah (PNBP) Rp300.000 plus honorarium notaris. Total realistis dengan estimasi notaris Rp1–3 juta adalah sekitar Rp1,3–3,3 juta. Opsi yang sepenuhnya gratis adalah PT Perorangan untuk usaha mikro satu pemilik." },
    { question: "Apakah tarif PNBP pendirian PT naik di 2026?", answer: "PP Nomor 30 Tahun 2026 berlaku sejak 1 Agustus 2026. Tarif untuk modal dasar sampai Rp25 juta (Rp300.000) dan Rp25 juta–Rp1 miliar (Rp600.000) tetap; yang naik signifikan adalah rentang modal besar. Periksa lampiran PP atau portal AHU Online untuk tarif pasti rentang modal Anda." },
    { question: "Apakah NIB dan NPWP berbayar setelah PT berdiri?", answer: "Tidak. NIB diterbitkan gratis melalui OSS-RBA dan bagi PT sekaligus menjadi tanda daftar perusahaan. NPWP badan juga tanpa biaya dan kini terintegrasi dengan NIB." },
    { question: "Bolehkah mendirikan PT tanpa notaris untuk hemat biaya?", answer: "Untuk PT biasa, akta pendirian tetap dibuat oleh notaris (dalam bentuk elektronik sesuai UU Cipta Kerja). Alternatif legal tanpa notaris adalah PT Perorangan untuk usaha mikro satu pemilik, di mana NIB berlaku sebagai akta pendirian dan pengesahan." },
    { question: "Kenapa harga jasa pendirian PT di pasaran sangat bervariasi?", answer: "Karena yang ditagih umumnya adalah komponen jasa (notaris, pengurusan, konsultasi) yang tarifnya bebas, di atas biaya resmi pemerintah yang tetap. Minta rincian tertulis agar bisa membandingkan adil antar penyedia." },
    { question: "Apakah biaya pendirian berbeda untuk PT PMA (asing)?", answer: "Ya. PT PMA punya syarat investasi minimal yang diatur BKPM dan proses verifikasi lebih panjang, sehingga biaya jasa dan waktu berbeda dari PT lokal. Gunakan panduan khusus PMA di situs ini atau konsultasi untuk estimasi kasus Anda." }
  ],
  relatedArticles: ["pph-final-umkm-05-persen-cara-hitung", "kapan-wajib-jadi-pkp-umkm"],
  relatedGuides: ["pt", "nib", "pajak"],
  cta: { text: "Hitung biaya pendirian PT Anda — konsultasi gratis 15 menit", anchor: "#konsultasi" }
};

const CEK_NIB_ONLINE: BlogArticle = {
  slug: "cara-cek-nib-perusahaan-online",
  title: "Cara Cek NIB Perusahaan Online + Arti Status NIB",
  category: "Panduan",
  excerpt:
    "Panduan verifikasi NIB pihak ketiga lewat jalur resmi OSS-RBA: data apa saja yang bisa dilihat, arti status NIB, cara membaca KBLI pada NIB mitra, dan ciri-ciri dokumen legalitas yang patut dicurigai.",
  readMinutes: 7,
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  author: "Tim Editorial PusatPerizinan.com",
  authorRole: "Panduan Perizinan & Pajak UMKM",
  keywords: [
    "cara cek NIB perusahaan",
    "cek NIB online",
    "cek legalitas perusahaan",
    "verifikasi NIB OSS",
    "artikel status NIB aktif",
    "cek KBLI perusahaan",
    "NIB palsu",
    "cek izin usaha mitra",
    "oss.go.id cek nib",
  ],
  sections: [
    {
      heading: "Cara Tercepat: Cek NIB di Portal Resmi OSS-RBA",
      paragraphs: [
        "NIB (Nomor Induk Berusaha) adalah identitas tunggal pelaku usaha di Indonesia dan penerbitannya tercatat di sistem OSS-RBA milik pemerintah. Cara resmi memeriksa keberadaan NIB sebuah perusahaan adalah melalui portal oss.go.id: buka menu bantuan/layanan informasi yang menyediakan pengecekan NIB, masukkan nomor NIB yang diberikan mitra Anda, dan sistem akan menampilkan data dasar yang tercatat untuk nomor tersebut.",
        "Yang biasanya bisa diverifikasi dari hasil pengecekan adalah: apakah nomor NIB benar-benar terdaftar, nama pelaku usaha yang tercantum, dan informasi dasar usaha. Untuk data yang lebih dalam (profil risiko, perizinan turunan, riwayat perubahan), aksesnya milik pemilik akun OSS perusahaan itu sendiri — pihak luar tidak bisa membuka seluruh isi akun usaha orang lain, dan itu memang disain keamanan yang benar.",
        "Waspadai situs tiruan. Masukkan data hanya di domain resmi oss.go.id (perhatikan ejaan domain dan ikon gembok HTTPS). Situs “cek NIB” pihak ketiga yang minta file PDF dokumen Anda diunggah atau meminta OTP/akun OSS adalah indikasi bahaya."
      ]
    },
    {
      heading: "Arti Status NIB: Aktif, Nonaktif, dan Tidak Ditemukan",
      paragraphs: [
        "Status NIB menggambarkan kondisi pendaftaran usaha di sistem OSS. Pada dasarnya ada tiga keadaan yang sering dijumpai: NIB terdaftar dan berlaku (usaha terdaftar resmi), NIB yang tidak lagi berlaku karena pembatalan atau penghapusan (misalnya usaha dibubarkan atau NIB dicabut), serta nomor yang tidak ditemukan sama sekali — yang berarti nomor itu bukan NIB yang diterbitkan sistem resmi.",
        "Penting dipahami: NIB terdaftar belum otomatis berarti “izin penuh”. Sejak OSS-RBA berbasis risiko, NIB berlaku sebagai izin untuk kegiatan usaha berisiko rendah, sedangkan usaha menengah-tinggi memerlukan perizinan berusaha tambahan (misalnya sertifikat standar atau izin khusus) sebelum beroperasi penuh. Saat mengecek mitra untuk kerja sama besar, minta juga dokumen perizinan tambahan yang relevan dengan bidangnya, bukan hanya NIB.",
        "Kalau hasil pengecekan tidak cocok dengan klaim mitra (misalnya nama usaha berbeda atau nomor tidak ditemukan), konfirmasi dulu ke perusahaan tersebut — bisa jadi nomor yang diberikan adalah NIB lama sebelum perubahan data. Bila tetap tidak cocok, jangan bertransaksi; minta dokumen resmi lain dan lakukan verifikasi ulang."
      ]
    },
    {
      heading: "Membaca KBLI pada NIB: Bidang Usaha Mitra Anda",
      paragraphs: [
        "Pada NIB tercantum KBLI (kode bidang usaha) yang dipilih pelaku usaha. Saat melakukan due diligence ringan, cocokkan KBLI di NIB dengan jenis kerja sama yang ditawarkan: perusahaan yang menawarkan jasa konstruksi seharusnya memuat KBLI konstruksi, bukan hanya KBLI perdagangan. Ketidaksesuaian tidak selalu berarti penipuan (bisnis boleh multi-bidang), tetapi untuk kerja yang butuh kualifikasi tertender, KBLI yang tepat adalah syarat mutlak.",
        "Perhatikan juga risiko perizinan yang melekat pada KBLI tersebut. Satu trik cepat: di situs ini, halaman /kbli menyediakan pencarian per kode KBLI beserta tingkat risiko dan perizinan turunannya — berguna untuk menilai apakah mitra Anda seharusnya punya dokumen tambahan sebelum Anda menandatangani kontrak."
      ]
    },
    {
      heading: "Ciri Dokumen Legalitas yang Perlu Dicurigai",
      paragraphs: [
        "Dokumen NIB palsu atau dimodifikasi masih ditemui di lapangan, terutama untuk menutupi usaha yang belum terdaftar. Ciri-ciri yang patut menyalakan alarm:"
      ],
      bullets: [
        "Nomor NIB tidak ditemukan saat dicek di portal resmi oss.go.id.",
        "Format PDF yang tidak konsisten: font campur, hasil scan yang di-edit, atau nama perusahaan berbeda dari rekening penerima pembayaran.",
        "Pemilik usaha menolak menampilkan pengecekan NIB secara langsung dengan alasan tidak jelas, tetapi menekan untuk segera transfer uang muka.",
        "Mitra hanya mengirim tangkapan layar tanpa asal-usul file, dan bilang sistem “sedang gangguan” setiap Anda minta cek bersama.",
        "Klaim izin khusus (misalnya sertifikasi industri tertentu) yang tidak bisa ditunjukkan dokumennya padahal KBLI di NIB memang membutuhkannya."
      ]
    },
    {
      heading: "Cek NIB untuk Keperluan Intern Perusahaan Sendiri",
      paragraphs: [
        "Selain memeriksa mitra, pengecekan NIB sering dibutuhkan pemilik usaha untuk mengecek kondisi akunnya sendiri: apakah NIB masih aktif setelah perubahan data, apakah KBLI sudah sesuai kegiatan usaha sekarang, atau apakah perizinan turunan masih berlaku setelah tidak ada LKPM masuk cukup lama. Untuk keperluan ini Anda perlu akses akun OSS usaha sendiri — pastikan kredensial aman, dan ikuti panduan pemulihan akun resmi bila akses hilang (artikel reset kata sandi OSS-RBA di blog ini membahasnya).",
        "Jika pengecekan menunjukkan data usaha sudah tidak sesuai (alamat pindah, bidang usaha berubah, direksi berganti), perbaiki lewat perubahan data perseroan di kementerian hukum dan pembaruan data usaha di OSS — biayanya jauh lebih kecil daripada akibat data tidak sinkron saat mengajukan tender, pinjaman modal kerja, atau kerja sama distribusi besar."
      ]
    },
    {
      heading: "Checklist Verifikasi Mitra Bisnis dalam 15 Menit",
      paragraphs: [
        "Urutan cepat yang bisa Anda lakukan sendiri sebelum menyatakan setuju pada sebuah penawaran kerja sama:"
      ],
      bullets: [
        "Cek nomor NIB di portal resmi OSS dan cocokkan nama usaha.",
        "Baca KBLI pada NIB, cocokkan dengan jenis kerja sama yang ditawarkan.",
        "Minta dokumen perizinan tambahan bila bidangnya berisiko menengah-tinggi.",
        "Cocokkan nama pemegang rekening dengan nama badan usaha (bukan orang pribadi tanpa dasar hukum).",
        "Untuk PT, minta SK pengesahan badan hukum terbaru terutama bila ada perubahan pemegang saham.",
        "Dokumentasikan hasil pengecekan (tanggal pengecekan, tangkapan layar resmi) sebagai arsip due diligence."
      ]
    }
  ],
  faq: [
    { question: "Apakah bisa cek NIB orang lain secara gratis?", answer: "Ya. Pengecekan dasar NIB melalui portal resmi OSS-RBA tidak berbayar. Data yang tampil untuk pihak lalu terbatas pada informasi dasar usaha; isi lengkap akun hanya bisa diakses pemiliknya." },
    { question: "Apa arti NIB berstatus tidak berlaku?", answer: "NIB tersebut pernah tercatat tetapi sudah tidak berlaku, misalnya karena dibatalkan, dihapus atas permintaan pelaku usaha, atau dicabut. Kerja sama berbasis legalitas dengan usaha berstatus demikian berisiko — minta bukti pendaftaran baru sebelum lanjut." },
    { question: "Apakah NIB sama dengan SIUP?", answer: "Tidak lagi. Sejak OSS berbasis risiko dan UU Cipta Kerja, NIB menggantikan fungsi SIUP dan TDP untuk kegiatan usaha berisiko rendah. Dokumen SIUP lama masih relevan sebagai arsip, tetapi usaha baru cukup NIB." },
    { question: "Usaha mitra punya NIB tetapi tidak ada izin tambahan, boleh lanjut?", answer: "Tergantung risiko kegiatan usahanya. Kegiatan berisiko rendah cukup NIB; usaha menengah dan tinggi butuh sertifikat standar atau izin lain sebelum beroperasi penuh. Cek KBLI mitra di halaman /kbli untuk melihat perizinan yang seharusnya dimiliki." },
    { question: "Bagaimana kalau NIB perusahaan sendiri tidak ditemukan?", answer: "Pastikan nomor yang dimasukkan benar dan Anda berada di portal resmi. Bila tetap tidak ditemukan, kemungkinan NIB berasal dari sistem lama yang belum tersinkron, atau akun usaha Anda bermasalah — hubungi bantuan resmi OSS dan siapkan data akun untuk verifikasi kepemilikan." },
    { question: "Apakah perlu jasa untuk mengecek NIB mitra?", answer: "Untuk pengecekan dasar tidak perlu — Anda bisa melakukannya sendiri di portal resmi. Jasa verifikasi relevan untuk due diligence besar (tender, kredit, investasi) yang menuntut penelaahan dokumen lebih dalam." }
  ],
  relatedArticles: ["kbli-toko-online-dropship-online-shop", "oss-rba-password-reset-account-recovery"],
  relatedGuides: ["nib", "oss"],
  cta: { text: "NIB Anda bermasalah atau data usaha perlu diperbarui? Kami bantu", anchor: "#konsultasi" }
};

const KBLI_TOKO_ONLINE: BlogArticle = {
  slug: "kbli-toko-online-dropship-online-shop",
  title: "KBLI Toko Online & Dropship: Panduan Pilih Kode 2026",
  category: "Panduan",
  excerpt:
    "Kode KBLI untuk online shop, dropship, dan reseller di OSS-RBA: kenapa 47919 lama dipecah jadi puluhan kode 5-digit, cara memilih kode sesuai produk, dan langkah menambah KBLI ke NIB Anda.",
  readMinutes: 8,
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  author: "Tim Editorial PusatPerizinan.com",
  authorRole: "Panduan Perizinan & Pajak UMKM",
  keywords: [
    "KBLI toko online",
    "KBLI online shop",
    "KBLI dropship",
    "KBLI 47919",
    "kode KBLI e-commerce",
    "KBLI untuk seller marketplace",
    "cara tambah KBLI di OSS",
    "KBLI reseller online",
    "KBLI 2020 vs KBLI 2025",
  ],
  sections: [
    {
      heading: "Jawaban Cepat: KBLI yang Dipakai Seller Online",
      paragraphs: [
        "Selama bertahun-tahun praktik umumnya, penjual online memakai KBLI 47919 — “perdagangan eceran melalui media untuk berbagai macam barang lainnya” — sebagai kode e-commerce serbaguna. Sejak OSS-RBA memperhalus struktur perizinan, praktik itu berubah: kode perdagangan e-commerce lama dipecah menjadi puluhan kode lima digit yang mengikuti jenis barang yang diperdagangkan. Artinya, seller yang menjual makanan kemasan, pakaian, elektronik, atau kosmetik kini dituntut memakai kode e-commerce yang sesuai komoditasnya, bukan satu kode serbaguna.",
        "Karena daftar kode cukup panjang, cara paling aman memilihnya adalah langsung di pencari KBLI OSS saat mengajukan atau mengubah NIB: ketik kata kunci “perdagangan e-commerce” atau kata kunci produk Anda (misalnya “perdagangan e-commerce pakaian”), lalu pilih kode e-commerce untuk komoditas yang paling dominan Anda jual. Situs ini menyediakan pencarian lengkap di halaman /kbli — termasuk pemetaan KBLI 2020 ke KBLI 2025 — supaya Anda bisa memeriksa kode dan risikonya sebelum masuk OSS.",
        "Untuk dropshipper dan reseller tanpa stok, prinsipnya sama: kegiatan Anda tetap perdagangan eceran melalui media elektronik, hanya barang tidak disimpan sendiri, jadi kode yang tepat tetap keluarga e-commerce sesuai produk yang dijual, bukan kode jasa. Perbedaan muncul kalau Anda benar-benar jasa perantara (misalnya platform atau agen yang mempertemukan penjual-pembeli dan mendapat komisi) — itu keluarga kode jasa perantara perdagangan yang berbeda, dan bila Anda berada di zona abu-abu ini, konsultasikan dulu sebelum memilih kode."
      ]
    },
    {
      heading: "Kenapa Pemilihan Kode Tidak Boleh Asal",
      paragraphs: [
        "KBLI di NIB bukan sekadar label administratif. Dari kode itu pemerintah menentukan tingkat risiko kegiatan usaha dan perizinan turunan yang harus dipenuhi. Kode e-commerce untuk makanan, minuman, atau kosmetik menempel pada kewajiban produk (misalnya jaminan produk halal untuk makanan-minuman, atau izin edar/notifikasi untuk kosmetik), sementara kode untuk barang umum umumnya berisiko lebih rendah. Seller yang pakai kode tidak sesuai produk berisiko: kewajiban perizinan terlewat, kendala saat mendaftar program resmi marketplace atau petani pangan tertentu, dan kekesalan saat audit atau pengecekan kepatuhan.",
        "Kode KBLI juga menentukan jalur pajak yang wajar. Sebagai contoh, penjual online orang pribadi dengan omzet di bawah batas tetap bisa memakai tarif PPh final 0,5% (dan pembebasan untuk Rp500 juta pertama) — tetapi laporan usaha yang konsisten antara NIB, omzet, dan kegiatan sebenarnya membuat Anda aman ketika otoritas mencocokkan data transaksi marketplace. Ketidaksesuaian kode vs kegiatan adalah salah satu pemicu teguran administratif yang paling mudah dicegah."
      ]
    },
    {
      heading: "Langkah Menambah atau Mengubah KBLI di OSS-RBA",
      paragraphs: [
        "Seller yang NIB-nya masih memuat kode lama tidak perlu membuat usaha baru — cukup perbarui data usaha. Alur umumnya:"
      ],
      bullets: [
        "Masuk ke akun OSS-RBA milik usaha Anda (ingat: hanya pemilik akun yang boleh mengakses; jangan berikan OTP ke siapa pun).",
        "Buka data usaha → pilih perubahan KBLI / penambahan bidang usaha.",
        "Gunakan pencari KBLI untuk memilih kode e-commerce yang sesuai komoditas dominan; boleh tambah lebih dari satu kode bila Anda jual beberapa kelompok produk.",
        "Sistem menilai ulang risiko: bila muncul kebutuhan perizinan tambahan (sertifikat standar atau izin), proses sesuai petunjuk di layar.",
        "NIB diperbarui otomatis setelah pengajuan disimpan — unduh versi terbaru untuk arsip dan pemakaian administratif.",
        "Perbarui juga data usaha di platform jualan (nama usaha, NIB) agar konsisten dengan dokumen resmi."
      ]
    },
    {
      heading: "KBLI 2020 vs KBLI 2025 untuk Penjual Online",
      paragraphs: [
        "Indonesia memperbarui klasifikasi bidang usaha (KBLI 2025 menggantikan klasifikasi 2020 secara bertahap). Bagi seller, dampak praktisnya ada pada penomoran ulang beberapa kode dan pemetaan konversi antar versi. Yang perlu Anda ingat sederhana saja: kode yang tercantum di NIB mengikuti klasifikasi yang dipakai sistem OSS saat pengajuan, dan saat ada peralihan versi, pemetaan lama-ke-baru tersedia untuk perbandingan. Halaman /kbli di situs ini memuat tabel per kode — berguna untuk memastikan “kode lama saya jadi kode apa” sebelum mengubah data usaha.",
        "Kalau Anda mengurus usaha untuk pertama kali hari ini, langsung ikuti daftar kode yang muncul di OSS — tidak perlu memikirkan konversi. Konversi hanya relevan untuk usaha yang sudah berdiri dan ingin memastikan kode barunya tetap tepat."
      ]
    },
    {
      heading: "Checklist Legal Seller Online 2026",
      paragraphs: [
        "Lengkapi lini berikut satu per satu — setiap baris yang bolong adalah risiko yang hanya menunggu waktu:"
      ],
      bullets: [
        "NIB aktif dengan kode KBLI e-commerce sesuai produk dominan.",
        "Nama usaha konsisten: NIB, rekening, toko online, dan kemasan/kirim (kalau ada).",
        "PPh final 0,5% dipatuhi bila omzet memenuhi kriteria (OP: Rp4,8 miliar/tahun; lihat artikel PPh final di blog ini).",
        "Untuk produk makanan-minuman: siapkan jalur jaminan produk halal (kewajiban bertahap usaha mikro-kecil mulai 17 Oktober 2026) dan PIRT bila pangan olahan.",
        "Untuk kosmetik/suplemen: notifikasi BPOM sebelum jualan.",
        "Merek terdaftar untuk nama produk/toko — murah diawal, mahal disengketa kemudian."
      ]
    }
  ],
  faq: [
    { question: "Apakah KBLI 47919 masih boleh dipakai untuk toko online?", answer: "Untuk NIB lama, kode itu masih tercantum, tetapi sistem OSS-RBA sudah mengadopsi pemecahan kode e-commerce menjadi kode lima digit per komoditas. Seller disarankan memperbarui KBLI agar sesuai produk yang dijual, terutama untuk produk yang punya kewajiban perizinan khusus." },
    { question: "KBLI apa untuk dropshipper?", answer: "Dropshipping tetap kegiatan perdagangan eceran melalui media elektronik — pilih kode e-commerce lima digit sesuai komoditas barang yang Anda pasarkan. Anda tidak butuh kode gudang/penyimpanan karena barang tidak Anda simpan sendiri." },
    { question: "Bolehkah satu NIB punya beberapa KBLI?", answer: "Boleh. NIB dapat memuat lebih dari satu KBLI sesuai kegiatan usaha yang benar-benar dijalankan. Isi kode untuk setiap kelompok kegiatan agar data usaha jujur terhadap realitas bisnis Anda." },
    { question: "Apakah seller online wajib punya NIB?", answer: "Ya untuk usaha berkelanjutan. NIB adalah identitas tunggal pelaku usaha dan diterbitkan gratis melalui OSS-RBA; banyak program resmi (sertifikasi halal, kemitraan, pembiayaan) mensyaratkan NIB." },
    { question: "Kalau produk saya makanan rumahan yang dijual online, kode apa?", answer: "Selain kode e-commerce untuk makanan-minuman, produk pangan olahan menyentuh kewajiban pangan (misalnya PIRT) dan jaminan produk halal. Pilih kode sesuai kegiatan, lalu urus perizinan turunannya — panduan kuliner di situs ini memetakan urutannya." },
    { question: "Apakah mengubah KBLI berbayar?", answer: "Perubahan KBLI di OSS umumnya tidak berbayar untuk usaha perorangan dan mikro-kecil; pengajuan dilakukan lewat akun OSS sendiri. Bila perubahan menimbulkan kebutuhan perizinan tambahan, biaya mengikuti perizinan tersebut, bukan perubahan kode-nya." }
  ],
  relatedArticles: ["pph-final-umkm-05-persen-cara-hitung", "cara-cek-nib-perusahaan-online"],
  relatedGuides: ["nib", "oss", "kuliner"],
  cta: { text: "Bingung pilih KBLI yang tepat? Kami cocokkan gratis", anchor: "#konsultasi" }
};

const PPH_FINAL_UMKM: BlogArticle = {
  slug: "pph-final-umkm-05-persen-cara-hitung",
  title: "PPh Final UMKM 0,5%: Cara Hitung & Contoh (2026)",
  category: "Pajak",
  excerpt:
    "Cara menghitung PPh final 0,5% untuk UMKM menurut PP 55/2022: kriteria omzet Rp4,8 miliar, pembebasan Rp500 juta pertama untuk orang pribadi, contoh angka bulanan-tahunan, dan batas waktu setor lapor.",
  readMinutes: 9,
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  author: "Tim Editorial PusatPerizinan.com",
  authorRole: "Panduan Perizinan & Pajak UMKM",
  keywords: [
    "PPh final UMKM 0,5 persen",
    "cara hitung pajak UMKM",
    "PP 55 2022 PPh final",
    "omzet 500 juta tidak kena pajak",
    "batas omzet 4,8 miliar",
    "e-bupot UMKM cara setor",
    "pajak toko online UMKM",
    "UMKM kapan kena pajak",
    "tarif normal PPh setelah 4,8 miliar",
  ],
  sections: [
    {
      heading: "Inti Aturan: 0,5% dari Omzet, Bukan dari Laba",
      paragraphs: [
        "PPh final untuk UMKM dihitung 0,5% dari jumlah bruto (omzet) per bulan — bukan dari laba, dan tanpa memperhitungkan biaya. Dasar hukumnya PP Nomor 55 Tahun 2022, yang menyempurnakan skema sebelumnya (PP 23/2018). Fasilitas ini berlaku untuk wajib pajak orang pribadi dan badan usaha tertentu selama omzet bruto dalam tahun berjalan belum melebihi Rp4,8 miliar; begitu terlampaui, bagian yang melebihi kena tarif normal berlapis. Fasilitas tidak lagi dibatasi tahun tertentu: berlaku terus selama kriteria omzet terpenuhi.",
        "Untuk wajib pajak orang pribadi ada fasilitas tambahan yang sering tidak diketahui: omzet bruto sampai Rp500 juta per tahun Pajak TIDAK dikenai PPh final. Pajak 0,5% hanya dihitung atas bagian omzet yang melebihi Rp500 juta. Badan usaha (PT, koperasi, CV, firma) tidak mendapat pembebasan Rp500 juta ini — 0,5% berlaku atas seluruh omzet bulanannya selama masih di bawah Rp4,8 miliar per tahun."
      ]
    },
    {
      heading: "Contoh Perhitungan (Angka Nyata)",
      paragraphs: [
        "Contoh 1 — Penjual online orang pribadi, omzet Rp25 juta per bulan (Rp300 juta per tahun): karena total omzet tahunan di bawah Rp500 juta, PPh final yang terutang Rp0. Tetap ada kewajiban administratif laporan, tetapi tidak ada pajak yang dibayar.",
        "Contoh 2 — Usaha kuliner orang pribadi, omzet Rp600 juta setahun: Rp500 juta pertama bebas; yang kena 0,5% hanya Rp100 juta sisa = Rp500.000 untuk setahun. Contoh 3 — Orang pribadi dengan omzet tepat Rp4,8 miliar (batas atas): PPh final setahun = 0,5% × (Rp4,8 miliar − Rp500 juta) = Rp21,5 juta.",
        "Contoh 4 — PT UMKM omzet Rp800 juta setahun: tidak ada pembebasan Rp500 juta, jadi PPh final = 0,5% × Rp800 juta = Rp4 juta. Contoh 5 — PT dengan omzet Rp48 juta per bulan (Rp576 juta setahun): PPh final tahunan = 0,5% × Rp576 juta = Rp2,88 juta. Perhatikan: untuk omzet dan laba yang sama, PT membayar lebih dari orang pribadi — salah satu alasan pendiri usaha mikro mempertimbangkan jalur orang pribadi atau PT Perorangan sebelum naik kelas badan usaha."
      ]
    },
    {
      heading: "Kapan Setor dan Lapor: Ritme Bulanan",
      paragraphs: [
        "PPh final UMKM dilaporkan dan disetor per bulan melalui aplikasi e-Bupot UMKM di portal resmi DJP, dengan pembuatan bukti pemotongan/penyetoran (bupot) elektronik. Ritme praktisnya: kumpulkan omzet sebulan, buat bupot di e-Bupot UMKM, setor pajak ke kas negara memakai billing code dari aplikasi, dan kirim laporan bupot. Batas akhir setor dan lapor mengikuti ketentuan DJP berlaku — umumnya tanggal 15 pada bulan berikutnya — tetapi selalu cek pengumuman DJP terbaru karena tenggat administrasi pajak bisa disesuaikan.",
        "Satu kebiasaan yang menyelamatkan banyak UMKM: pisahkan rekening usaha dari rekening pribadi dan catat pemasukan harian (bahkan spreadsheet sederhana pun cukup di awal). Ketika perlu buat bupot bulanan, Anda tinggal menjumlahkan — bukan menggali ratusan mutasi campur pribadi-usaha."
      ]
    },
    {
      heading: "Kapan Berhenti 0,5% dan Naik ke Tarif Normal?",
      paragraphs: [
        "Tiga pemicu paling umum: (1) omzet bruto tahun berjalan melampaui Rp4,8 miliar — atas kelebihannya berlaku tarif normal berlapis; (2) wajib pajak mendaftar/menjadi PKP (pengusaha kena pajak), di mana transaksi terkait mulai memakai rezim PPN dan penghitungan PPh biasa untuk kegiatan tertentu; (3) jenis penghasilan tidak lagi memenuhi definisi omzet usaha UMKM (misalnya bagian dari kegiatan yang dihitung atas dasar lain). Detail pemicu kedua dibahas di artikel “Kapan UMKM Wajib Jadi PKP” di blog ini.",
        "Kalau melewati batas terjadi di tengah tahun, pemisahannya per bulan: bulan-bulan di bawah batas tetap 0,5%; bagian omzet yang menyebabkan lewat batas kena tarif normal sesuai ketentuan. Kasus seperti ini layak dibantu konsultan pajak — biayanya kecil dibanding risiko koreksi pajak di kemudian hari."
      ]
    },
    {
      heading: "Kesalahan Paling Sering (dan Cara Menghindarinya)",
      paragraphs: [
        "Lima pola yang paling sering muncul di praktik, semuanya dicegah dengan kebiasaan administrasi sederhana:"
      ],
      bullets: [
        "Menghitung 0,5% dari laba, bukan dari omzet bruto — hasilnya salah kecil ke bawah dan tetap salah di mata DJP.",
        "Orang pribadi lupa bahwa Rp500 juta pertama bebas: akhirnya membayar pajak yang sebenarnya tidak terutang.",
        "Tidak membuat bupot sama sekali karena “pajaknya nol” — untuk OP omzet kecil tetap ada kewajiban laporan; nihil pajak tidak sama dengan nihil kewajiban administratif.",
        "Menunggu akhir tahun untuk rekap — buat bupot tiap bulan; menumpuk 12 bulan menumpulkan data.",
        "Mengira setor manual ke bank tanpa billing code dari e-Bupot cukup — pembayaran valid memakai kode billing dari aplikasi resmi DJP."
      ]
    }
  ],
  faq: [
    { question: "Apakah omzet di bawah Rp500 juta benar-benar bebas pajak?", answer: "Untuk wajib pajak orang pribadi dengan skema PPh final UMKM, ya — omzet bruto sampai Rp500 juta per tahun tidak dikenai PPh final, dan 0,5% hanya berlaku atas kelebihannya. Fasilitas ini tidak berlaku untuk badan usaha seperti PT." },
    { question: "Berapa PPh final orang pribadi dengan omzet Rp600 juta setahun?", answer: "Rp500.000: 0,5% dihitung hanya atas Rp100 juta kelebihan dari batas pembebasan Rp500 juta (0,5% × Rp100 juta)." },
    { question: "Apakah PT kecil juga dapat fasilitas 0,5%?", answer: "Ya, PT dengan omzet bruto sampai Rp4,8 miliar per tahun berhak PPh final 0,5% atas seluruh omzet, tanpa pembebasan Rp500 juta pertama. PT dengan omzet sampai Rp4,8 miliar yang belum PKP memakai skema ini." },
    { question: "Bagaimana kalau omzet nol satu bulan?", answer: "PPh final terutang nol, tetapi kewajiban laporan bulanan tetap berjalan — buat bupot nol di e-Bupot UMKM agar administrasi tetap bersih." },
    { question: "Apakah PPh final 0,5% menggantikan SPT tahunan?", answer: "Tidak. Wajib pajak tetap menyampaikan SPT tahunan sesuai statusnya; PPh final 0,5% adalah cara menghitung pajak atas omzet usaha, bukan pengganti kewajiban pelaporan tahunan." },
    { question: "Apakah penjual online di marketplace juga kena aturan ini?", answer: "Ya, omzet dari marketplace termasuk omzet bruto usaha. Perputaran penjualan pada ekosistem elektronik tercatat oleh platform dan bisa dipertemukan dengan laporan pajak Anda — catat omzet jujur dan pakai fasilitas yang tersedia." }
  ],
  relatedArticles: ["kapan-wajib-jadi-pkp-umkm", "biaya-pendirian-pt-2026-rincian-lengkap"],
  relatedGuides: ["pajak", "nib"],
  cta: { text: "Bingung status pajak usaha Anda? Konsultasi pajak UMKM gratis", anchor: "#konsultasi" }
};

const HALAL_SELF_DECLARE: BlogArticle = {
  slug: "halal-self-declare-umkm-sihalal",
  title: "Halal Self-Declare UMKM: Syarat & Langkah di SiHalal",
  category: "Panduan",
  excerpt:
    "Panduan sertifikasi halal jalur self declare untuk usaha mikro-kecil: kriteria pelaku usaha, dokumen yang disiapkan, langkah di aplikasi SiHalal, status kewajiban sejak 17 Oktober 2026, dan biayanya.",
  readMinutes: 8,
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  author: "Tim Editorial PusatPerizinan.com",
  authorRole: "Panduan Perizinan & Pajak UMKM",
  keywords: [
    "halal self declare",
    "sertifikasi halal gratis UMKM",
    "SEPHM",
    "SiHalal cara daftar",
    "wajib halal 17 Oktober 2026",
    "PP 42 2024 kewajiban halal",
    "syarat sertifikasi halal mikro",
    "pendamping P3H",
    "certif halal UMK makanan",
  ],
  sections: [
    {
      heading: "Status 2026: Kewajiban Halal untuk Makanan-Minuman UMK Sudah Berlaku",
      paragraphs: [
        "Mulai 17–18 Oktober 2026, produk makanan dan minuman dari pelaku usaha mikro dan kecil masuk ke jadwal kewajiban jaminan produk halal sesuai penjadwalan bertahap peraturan pemerintah (termasuk PP 42/2024). Artinya, untuk UMK makanan-minuman, sertifikat halal kini bukan lagi sekadar nilai jual — ia kewajiban yang berlaku, dan entitas tanpa sertifikat berisiko sanksi administratif mulai dari teguran tertulis, denda, sampai pencabutan izin sesuai UU Jaminan Produk Halal.",
        "Untuk menampung keterbatasan UMK, pemerintah menyediakan jalur yang murah dan sederhana: sertifikasi halal self declare (pernyataan mandiri). Pelaku usaha menyatakan produknya halal atas tanggung jawab sendiri dengan proses yang dipandu pendamping, tanpa biaya audit besar seperti jalur reguler. Program pembebasan biaya untuk jutaan UMK berjalan hingga memasuki periode kewajiban Oktober 2026 — cek pengumuman resmi BPJPH untuk keberlanjutan pembebasan biaya setelah periode tersebut, karena skema biaya bisa berubah."
      ]
    },
    {
      heading: "Kriteria Pelaku Usaha yang Boleh Self Declare",
      paragraphs: [
        "Syarat teknisnya diatur petunjuk layanan sertifikasi halal bagi pelaku usaha mikro dan kecil (antara lain Keputusan Kepala BPJPH Nomor 146 Tahun 2025). Secara umum yang memenuhi jalur ini adalah usaha mikro-kecil yang produknya makanan/minuman, dengan proses produksi yang sederhana dan bahan yang umum diketahui halalnya. Bahan turunan atau proses kompleks yang menimbulkan keraguan akan diarahkan ke jalur normal dengan audit proses.",
        "Prasyarat administratif dasar tetap: usaha Anda terdaftar (punya NIB), dan produk yang diajukan adalah produk yang memang Anda produksi. Seller yang menjual kembali produk orang lain tidak mengajukan sertifikasi produk tersebut — sertifikasi mengikuti produsennya."
      ]
    },
    {
      heading: "Dokumen yang Disiapkan Sebelum Mulai",
      paragraphs: [
        "Kumpulkan dulu paket dokumen berikut supaya proses di aplikasi tidak berhenti di tengah:"
      ],
      bullets: [
        "NIB dan data usaha aktif (nama usaha, alamat produksi, kontak).",
        "Surat permohonan pendaftaran sertifikasi halal.",
        "Surat pernyataan self declare — pernyataan mandiri bahwa produk dan prosesnya halal.",
        "Ikrar kehalalan produk.",
        "Daftar nama bahan dan proses produksi (bahan utama, tambahan, pengemasan).",
        "Nama produk dan merek (bila ada) beserta foto produk/kemasan sesuai ketentuan aplikasi."
      ]
    },
    {
      heading: "Langkah di SiHalal dari Nol sampai Sertifikat Terbit",
      paragraphs: [
        "Seluruh proses berjalan di aplikasi SiHalal milik BPJPH. Alur umumnya: daftar akun pelaku usaha, lengkapi profil usaha, ajukan sertifikasi pilihan self declare, unggah dokumen di atas, lalu menunggu jadwal pendampingan. Untuk jalur self declare, kegiatan verifikasi dilakukan pendamping (prosesor halal produk pangan — P3H) yang ditunjuk: pendamping memeriksa dokumen, cocokkan bahan-proses, dan membina bila ada kekurangan. Setelah verifikasi selesai, keputusan sertifikasi diterbitkan dan sertifikat halal dapat diunduh; masa berlaku mengikuti ketentuan sertifikasi halal (untuk self declare UMK berlaku 4 tahun sesuai aturan jaminan produk halal, dengan perpanjangan di akhir masa berlaku).",
        "Kecepatan proses sangat dipengaruhi kelengkapan dokumen dan antrean pendamping di wilayah Anda. Strategi praktis: ajukan di luar musim sibuk kewajiban (di bulan-bulan menjelang tenggat kewajiban, antrean panjang), siapkan daftar bahan selengkap mungkin sejak awal, dan balas komunikasi pendamping cepat. Kalau usaha Anda butuh kepastian jadwal untuk kemitraan retail besar, jalur normal dengan badan penyelenggara audit bisa lebih cocok meski berbiaya."
      ]
    },
    {
      heading: "Setelah Sertifikat Terbit: Kewajiban Menjaganya",
      paragraphs: [
        "Sertifikat yang terbit bukan garis akhir — kebiasaan berikut menjaga agar sertifikat tetap sah sampai masa berlakunya habis:"
      ],
      bullets: [
        "Tempelkan label halal pada kemasan sesuai aturan penandaan produk halal.",
        "Jaga keberlanjutan proses: bahan yang dinyatakan dalam dokumen tidak boleh diganti dengan bahan meragukan tanpa pembaruan sertifikasi.",
        "Catat perubahan produk/bahan baru sebagai kandidat pengajuan tambahan.",
        "Hormati masa berlaku sertifikat — ajukan perpanjangan sebelum habis, bukan setelah.",
        "Simpan arsip dokumen produksi untuk bila ada pengecekan kepatuhan."
      ]
    }
  ],
  faq: [
    { question: "Apakah sertifikasi halal self declare benar-benar gratis?", answer: "Program pembebasan biaya untuk usaha mikro-kecil disubsidi pemerintah dan berjalan hingga memasuki periode kewajiban Oktober 2026. Cek pengumuman resmi BPJPH untuk status biaya setelah periode tersebut sebelum mengajukan." },
    { question: "Berapa lama masa berlaku sertifikat halal self declare?", answer: "Sertifikat halal jalur self declare untuk usaha mikro-kecil berlaku 4 tahun sesuai ketentuan jaminan produk halal, dengan kewajiban perpanjangan sebelum masa berlaku habis." },
    { question: "Produk saya frozen food dari supplier lain, apakah saya yang harus sertifikasi?", answer: "Sertifikasi halal melekat pada produk dan produsennya. Kalau Anda hanya menjual ulang, sertifikasi menjadi tanggung jawab produsen; Anda cukup memastikan produk yang Anda pasang sudah bersertifikat halal (cek label/penandaan) sebelum memasarkan." },
    { question: "Apakah self declare berlaku juga untuk kosmetik?", answer: "Jalur self declare difokuskan untuk pelaku usaha mikro-kecil dengan produk proses sederhana yang bahan-bahannya umum diketahui halal, terutama pangan. Untuk produk non-pangan atau bahan yang menimbulkan keraguan, pelakunya diarahkan ke jalur sertifikasi normal dengan verifikasi proses." },
    { question: "Apa risiko kalau tidak mengurus sampai tenggat kewajiban?", answer: "Untuk produk yang sudah masuk jadwal kewajiban, pelanggaran kewajiban sertifikasi dapat dikenai sanksi administratif bertahap: teguran tertulis, denda administratif, dan pencabutan izin berusaha sesuai UU Jaminan Produk Halal." },
    { question: "Bedanya self declare dan sertifikasi halal reguler?", answer: "Self declare menempuh verifikasi dokumen oleh pendamping tanpa biaya audit reguler dan didesain untuk UMK; jalur reguler melibatkan audit proses oleh lembaga pemeriksa halal dengan biaya dan cakupan yang lebih luas, cocok untuk produksi kompleks atau kebutuhan kepastian kemitraan besar." }
  ],
  relatedArticles: ["biaya-pendirian-pt-2026-rincian-lengkap", "cara-mengisi-lkpm-oss-rba"],
  relatedGuides: ["halal", "nib", "kuliner"],
  cta: { text: "Butuh pendampingan sertifikasi halal UMKM? Mulai di sini", anchor: "#konsultasi" }
};

const WAJIB_PKP_UMKM: BlogArticle = {
  slug: "kapan-wajib-jadi-pkp-umkm",
  title: "Kapan UMKM Wajib PKP? Batas Omzet & Konsekuensi",
  category: "Pajak",
  excerpt:
    "Kapan UMKM harus mendaftar PKP: batas omzet Rp4,8 miliar per tahun sejak PP 55/2022, tiga pemicu kewajiban, konsekuensi PPN dan faktur pajak, plus pertimbangan strategis sebelum dan sesudah jadi PKP.",
  readMinutes: 8,
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  author: "Tim Editorial PusatPerizinan.com",
  authorRole: "Panduan Perizinan & Pajak UMKM",
  keywords: [
    "kapan wajib jadi PKP",
    "batas omzet wajib PKP 4,8 miliar",
    "syarat PKP UMKM",
    "cara daftar PKP online",
    "PKP berapa omzet",
    "konsekuensi jadi PKP",
    "PPN untuk UMKM",
    "PP 55 2022 PKP",
    "faktur pajak UMKM",
  ],
  sections: [
    {
      heading: "Jawaban Inti: Batasnya Rp4,8 Miliar Omzet per Tahun",
      paragraphs: [
        "Pengusaha wajib mengonfirmasikan diri sebagai Pengusaha Kena Pajak (PKP) ketika penghasilan bruto (omzet) dari penjualan barang atau jasa kena pajak telah melebihi Rp4,8 miliar dalam satu tahun Buku, atau saat menembus batas di tengah tahun memakai proyeksi penghasilan bahwa akan melebihi Rp4,8 miliar dalam tahun Buku berjalan. Batas ini berlaku sejak 1 April 2022 melalui PP Nomor 55 Tahun 2022 (sebelumnya Rp4,8 miliar juga, setelah penyesuaian dari Rp4,7 miliar di masa UU HPP).",
        "Ada dua pemicu lain di luar omzet: Anda boleh memilih menjadi PKP meskipun omzet belum sampai batas (umumnya demi kredibilitas kontrak B2B atau kemampuan mengeluarkan faktur pajak), dan pemerintah bisa menetapkan pengusaha tertentu diwajibkan terdaftar PKP berdasarkan jenis usahanya. Singkatnya: di bawah batas dan tidak menuntut PKP = tidak wajib; melewati batas = wajib."
      ]
    },
    {
      heading: "Apa yang Berubah Setelah Jadi PKP",
      paragraphs: [
        "Konsekuensi utama adalah rezim PPN: sebagai PKP, penjualan barang/jasa kena pajak dikenai PPN, yang Anda wajib tagih ke pembeli, faktur pajakkan, dan setorkan ke negara. Sejak 1 Januari 2025 tarif PPN berlaku 12%, tetapi peraturan pelaksanaannya menetapkan bahwa untuk barang/jasa umum (selain barang mewah) dasar pengenaan pajak dihitung 11/12 dari nilai penjualan, sehingga beban efektif bagi pembeli tetap 11%; tarif 12% penuh berlaku untuk barang mewah yang diatur terpisah. Untuk kebutuhan pembukuan, ikuti panduan faktur pajak resmi DJP agar DPP dan tarif tercatat benar.",
        "Di sisi masuk, PKP berhak mengkreditkan pajak masukan: PPN yang Anda bayar saat membeli barang/aset untuk usaha bisa dikurangkan dari PPN yang Anda kumpulkan dari penjualan. Bagi usaha dengan margin tipis dan pembelian besar (distributor, e-commerce dengan stok sendiri, manufaktur kecil), mekanisme kredit ini bisa netral bahkan menguntungkan. Bagi usaha jasa dengan pembelian minim, PPN menjadi beban harga baru bagi pelanggan akhir — inilah pertimbangan strategis utamanya.",
        "Manfaat non-pajak sering justru yang dirasakan dulu: banyak tender, retail besar, dan korporasi mensyaratkan mitra berstatus PKP karena mereka butuh faktur pajak untuk kredit pajak sendiri. Status PKP juga menjadi sinyal kematangan usaha saat mengajukan kredit modal kerja."
      ]
    },
    {
      heading: "Cara Mendaftar PKP (Jalur Online)",
      paragraphs: [
        "Pendaftaran PKP dilakukan di portal resmi DJP (akun DJP Online usaha Anda). Alurnya: login dengan profil usaha (NPWP/NIB terintegrasi), isi formulir pendaftaran PKP, lampirkan dokumen pendukung sesuai instruksi (bukti kegiatan usaha, NIB, dokumen tempat usaha, proyeksi omzet bila pendaftaran sukarela), lalu menunggu proses validasi oleh kantor pelayanan pajak. Hasil validasi diumumkan secara resmi — status PKP Anda baru efektif setelah ada keputusan pemberitahuan hasil pemeriksaan/validasi, bukan saat formulir dikirim.",
        "Setelah efektif, kewajiban berjalan PKP dimulai: faktur pajak atas penjualan kena pajak, laporan Masa Pajak PPN (biasa disebut SPT Masa PPN) tiap bulan, penyetoran PPN terutang, dan pembukuan yang lebih tertib. Kalau tim administrasi Anda belum siap, siapkan dulu alurnya (banyak UMKM cukup dengan spreadsheet terstruktur + e-Faktur DJP) sebelum mengajukan sukarela."
      ]
    },
    {
      heading: "Pertimbangan Sebelum vs Sesudah PKP",
      paragraphs: [
        "Gunakan daftar berikut untuk memosisikan usaha Anda — cocokkan dengan arah pasar dan struktur margin usaha:"
      ],
      bullets: [
        "Belum wajib dan pelanggan Anda konsumen akhir: menunda status PKP menjaga harga jual tetap kompetitif (tidak ada PPN ditagih).",
        "Pelanggan Anda korporasi PKP: jadi PKP sukarela memperluas pasar — pembeli bisa mengkredit PPN, sehingga harga Anda bersaing dengan non-PKP.",
        "Omzet mendekati Rp4,8 miliar: siapkan dokumen dan sistem sebelum menembus batas; keterlambatan konfirmasi PKP setelah wajib berisiko sanksi administratif.",
        "Banyak pembelian berasal dari supplier PKP dengan faktur pajak: kredit pajak masukan mengimbangi PPN keluaran.",
        "Jualan cross-border atau ke platform besar: cek skema pemungutan PPN platform agar tidak dobel menghitung kewajiban."
      ]
    },
    {
      heading: "Kesalahan Administratif yang Sering Terjadi",
      paragraphs: [
        "Tiga pola yang paling sering menimbulkan masalah: (1) sudah melewati batas omzet tetapi tidak mengonfirmasikan PKP, lalu kena teguran dan denda keterlambatan saat koreksi; (2) menerbitkan faktur pajak sebelum status PKP efektif — faktur tersebut tidak sah untuk kredit pajak pembeli dan bisa menimbulkan sanksi; (3) menghitung PPN dengan tarif 12% penuh untuk barang umum tanpa menerapkan pengaturan DPP peraturan pelaksanaan 2025, sehingga harga ke pembeli salah hitung. Ketiganya dicegah dengan satu kebiasaan: cocokkan setiap langkah dengan panduan resmi DJP yang berlaku pada bulan transaksi, bukan panduan blog yang tanggalnya sudah lewat (termasuk artikel ini — verifikasi tarif dan tenggat terbaru saat Anda membacanya)."
      ]
    }
  ],
  faq: [
    { question: "Berapa batas omzet agar wajib jadi PKP?", answer: "Rp4,8 miliar penghasilan bruto per tahun Buku (atau proyeksi akan melebihi di tengah tahun berjalan), sesuai PP 55/2022 berlaku sejak 1 April 2022." },
    { question: "Apakah UMKM kecil boleh jadi PKP lebih awal?", answer: "Boleh. Pengusaha yang penghasilan bruto belum melebihi batas dapat memilih terdaftar sebagai PKP, umumnya untuk kebutuhan faktur pajak dalam kontrak B2B, tender, atau kemitraan retail. Proses dan validasinya sama seperti pendaftaran karena wajib." },
    { question: "Apakah PKP otomatis kehilangan fasilitas PPh final 0,5%?", answer: "Status PKP mengubah rezim PPN dan untuk sebagian transaksi penghitungan PPh. Sebagian kegiatan PKP UMKM tetap menggunakan penghitungan tertentu, namun aturan pada titik ini bersifat teknis dan berubah — validasi kasus Anda (jenis usaha, pola transaksi) ke konsultan pajak sebelum memutuskan jadi PKP sukarela." },
    { question: "Berapa PPN yang saya tagih ke pembeli setelah jadi PKP?", answer: "Sejak 1 Januari 2025 tarif PPN 12%, dengan dasar pengenaan pajak untuk barang/jasa umum dihitung 11/12 dari nilai penjualan sehingga beban efektif tetap 11%; barang mewah memakai pengaturan terpisah. Gunakan e-Faktur DJP agar perhitungan pada dokumen selalu sesuai format resmi." },
    { question: "Apa akibatnya kalau sudah wajib PKP tetapi tidak mendaftar?", answer: "Pelanggaran kewajiban administratif pajak dapat dikenai sanksi administratif, dan transaksi tanpa status PKP yang sah menyulitkan pembeli memperoleh kredit pajak — berisiko di sisi hubungan bisnis maupun koreksi pajak di kemudian hari." },
    { question: "Apakah batas Rp4,8 miliar berlaku untuk badan usaha dan orang pribadi sama?", answer: "Ya, batas omzet PKP berlaku sama. Yang berbeda antara orang pribadi dan badan usaha justru di skema PPh final UMKM (pembebasan Rp500 juta pertama hanya untuk orang pribadi) — dua hal ini sering tertukar dalam pembahasan pajak UMKM." }
  ],
  relatedArticles: ["pph-final-umkm-05-persen-cara-hitung", "cara-mengisi-lkpm-oss-rba"],
  relatedGuides: ["pajak", "nib"],
  cta: { text: "Diskusikan kesiapan PKP usaha Anda dengan konsultan kami", anchor: "#konsultasi" }
};

const LKPM_OSS_GUIDE: BlogArticle = {
  slug: "cara-mengisi-lkpm-oss-rba",
  title: "Cara Mengisi LKPM di OSS-RBA: Panduan & Tenggat",
  category: "Panduan",
  excerpt:
    "LKPM wajib untuk semua usaha ber-NIB tapi sering terlewat: siapa wajib, periode dan tenggat terbaru (tanggal 15), data yang diisi, langkah di OSS-RBA, dan akibat tidak lapor — panduan praktis UMKM.",
  readMinutes: 7,
  publishedAt: "2026-12-25",
  updatedAt: "2026-12-25",
  author: "Tim Editorial PusatPerizinan.com",
  authorRole: "Panduan Perizinan & Pajak UMKM",
  keywords: [
    "cara mengisi LKPM",
    "LKPM OSS RBA",
    "tenggat LKPM",
    "siapa wajib lapor LKPM",
    "LKPM PB UMK",
    "sanksi tidak lapor LKPM",
    "LKPM tanggal 15",
    "Laporan Kegiatan Penanaman Modal",
    "kewajiban NIB LKPM",
  ],
  sections: [
    {
      heading: "LKPM Itu Apa dan Kenapa Anda Punya Kewajiban Ini",
      paragraphs: [
        "LKPM (Laporan Kegiatan Penanaman Modal) adalah laporan perkembangan usaha yang wajib disampaikan setiap pelaku usaha setelah memiliki NIB — termasuk usaha mikro dan kecil, baik kegiatan penanaman modal dalam negeri maupun asing. Aturan kewajibannya ada dalam tata usaha perizinan berusaha berbasis risiko (keluarga aturan PP 5/2021), dan pelaporannya dilakukan di sistem OSS-RBA tempat NIB Anda terdaftar.",
        "Fungsinya dua arah: bagi pemerintah, LKPM adalah data dasar kebijakan (seberapa banyak UMKM yang benar-benar beroperasi, di sektor apa, di mana); bagi Anda, mengisi LKPM adalah cara memastikan NIB tetap dalam kondisi patuh. NIB yang pemiliknya tidak pernah lapor bisa dikenai sanksi administratif — dan status tidak patuh ini bisa menghalangi pengajuan perizinan turunan, program kemitraan, bahkan tender."
      ]
    },
    {
      heading: "Siapa Wajib Lapor dan Berapa Sering",
      paragraphs: [
        "Semua pelaku usaha ber-NIB wajib melaporkan, dengan periode yang berbeda menurut skala usaha: usaha mikro dan kecil melaporkan per semester (dua kali setahun), sementara usaha menengah dan besar melaporkan per triwulan (empat kali setahun). Laporan mencakup setiap kegiatan usaha dan setiap lokasi usaha yang tercatat di NIB Anda.",
        "Kalender pelaporan pada pengaturan BKPM yang menjadi acuan sistem OSS memakai batas tanggal 10 untuk laporan triwulanan (paling lambat 10 Januari, 10 April, 10 Juli, dan 10 Oktober) dan tanggal 20 untuk semesteran (paling lambat 20 Januari dan 20 Juli). Sebagian sumber layanan menyebut adanya penyesuaian tenggat menjadi tanggal 15 melalui pengaturan yang lebih baru — karena tanggal administratif bisa berubah antar regulasi, selalu konfirmasi tenggat persisnya di halaman LKPM OSS saat periode laporan terbuka, jangan mengandalkan ingatan dari panduan lama (termasuk artikel ini)."
      ]
    },
    {
      heading: "Data yang Diminta pada Laporan",
      paragraphs: [
        "Formulir LKPM meminta gambaran perkembangan usaha, bukan laporan keuangan auditan. Yang biasanya diisi:"
      ],
      bullets: [
        "Realisasi investasi: dana yang sudah dikeluarkan untuk usaha (peralatan, persediaan awal, renovasi, dst.) dari rencana yang tercatat saat pengajuan NIB.",
        "Tenaga kerja: jumlah karyawan (bila ada) menurut kewarganegaraan.",
        "Produksi/perputaran: data kegiatan produksi atau omzet sesuai jenis usaha.",
        "Kemitraan usaha: bila ada kerja sama dengan UMKM lain atau menjadi bagian rantai pasok tertentu.",
        "Masalah yang dihadapi: bagian isian kebijakan yang boleh diisi kendala usaha nyata (modal, perizinan, pasar) — bagian ini membantu pemerintah menilai program pendampingan."
      ]
    },
    {
      heading: "Langkah Mengisi LKPM di OSS-RBA",
      paragraphs: [
        "Alur pelaporannya berjalan di akun OSS usaha Anda: masuk ke portal OSS-RBA dengan kredensial akun usaha, buka menu pelaporan (LKPM), pilih periode laporan yang terbuka, isi data sesuai daftar di atas untuk setiap kegiatan usaha/lokasi, lalu kirim. Sistem mencatat tanggal penyampaian dan status laporan Anda. Antarmuka OSS diperbarui dari waktu ke waktu, jadi bila menu tampak berbeda dari tangkapan layar di artikel mana pun (termasuk ini), jadikan struktur menu yang tampil sebagai acuan — menu LKPM selalu dapat dicari dari pencarian di dalam portal.",
        "Dua hal praktis yang membuat proses 10 menit: (1) simpan angka investasi dan tenaga kerja di satu catatan usaha sejak awal, sehingga tiap periode tinggal memperbarui; (2) lapor di awal jendela pelaporan, bukan hari terakhir — antrean sistem dan masalah jaringan adalah dua penyebab keterlambatan yang paling sering."
      ]
    },
    {
      heading: "Akibat Tidak Lapor dan Cara Pemulihannya",
      paragraphs: [
        "Pelaku usaha yang tidak menyampaikan LKPM dapat dikenai sanksi administratif bertahap: teguran tertulis, pengenaan denda administratif, hingga pencabutan NIB untuk pelanggaran berulang yang tidak ditanggapi. Karena skalanya bertahap, hampir semua kasus UMKM masih bisa dipulihkan dengan cepat: segera laporkan periode yang tertunda (sistem memungkinkan pelaporan terlambat), dan bila menerima surat teguran, patuhi batas waktu yang tercantum di surat tersebut.",
        "Bila akun OSS Anda tidak lagi bisa diakses (pegawai lama pergi, nomor HP/email registrasi hilang), selesaikan pemulihan akses terlebih dulu — panduan pemulihan akun OSS-RBA di blog ini menjelaskan jalur resminya. Jangan menunggu sanksi datang baru bereskan akses."
      ]
    }
  ],
  faq: [
    { question: "Apakah usaha mikro juga wajib LKPM?", answer: "Ya. Semua pelaku usaha ber-NIB wajib melaporkan LKPM. Usaha mikro dan kecil melaporkan per semester; usaha menengah dan besar per triwulan." },
    { question: "Kapan tenggat terakhir LKPM?", answer: "Kalender yang menjadi acuan sistem OSS memakai batas tanggal 10 untuk triwulanan dan tanggal 20 untuk semesteran. Sebagian sumber menyebut penyesuaian ke tanggal 15 lewat pengaturan lebih baru — konfirmasi tenggat persisnya di halaman LKPM OSS saat periode terbuka." },
    { question: "Apakah LKPM berbayar?", answer: "Tidak. Pelaporan LKPM di OSS-RBA gratis dan dilakukan pemilik akun usaha sendiri. Jasa pembuatan LKPM hanyalah pilihan bantuan administratif, bukan kebutuhan resmi." },
    { question: "Kalau usaha saya belum beroperasi apa-apa, isi apa?", answer: "Tetap laporkan sesuai kondisi: realisasi investasi dan produksi/perputaran masih nol atau kecil tidak masalah — yang penting kewajiban pelaporan tetap terpenuhi. Laporan nol jauh lebih aman daripada tidak lapor." },
    { question: "Apa sanksi kalau telat atau tidak lapor LKPM?", answer: "Sanksi administratif bertahap: teguran tertulis, denda administratif, sampai pencabutan NIB untuk pelanggaran yang berulang dan tidak ditanggapi. Laporan tertunda masih bisa disampaikan untuk memulihkan status kepatuhan." },
    { question: "Apakah LKPM sama dengan SPT pajak?", answer: "Bukan. LKPM adalah laporan perkembangan usaha ke sistem penanaman modal (OSS), sedangkan SPT adalah laporan pajak ke DJP. Keduanya wajib dan berjalan di sistem berbeda dengan kalender berbeda." }
  ],
  relatedArticles: ["kapan-wajib-jadi-pkp-umkm", "kbli-toko-online-dropship-online-shop"],
  relatedGuides: ["oss", "nib"],
  cta: { text: "Tertunda LKPM atau akun OSS bermasalah? Kami bantu rapikan", anchor: "#konsultasi" }
};

// ============================================================
// Ekspor: digabung ke BLOG_ARTICLES di blog-content.ts.
// ============================================================

export const EXTRA_ARTICLES: BlogArticle[] = [
  BIAYA_PT_2026,
  CEK_NIB_ONLINE,
  KBLI_TOKO_ONLINE,
  PPH_FINAL_UMKM,
  HALAL_SELF_DECLARE,
  WAJIB_PKP_UMKM,
  LKPM_OSS_GUIDE,
];
