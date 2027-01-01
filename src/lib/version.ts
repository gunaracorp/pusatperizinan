// ============================================================
// src/lib/version.ts — SINGLE SOURCE OF TRUTH VERSI APLIKASI
// ============================================================
// ⭐ Diperkenalkan di v1.4.0 "Version Master" (2026-10-22).
// Semua tampilan versi (footer, JSON-LD, /api/version) WAJIB
// membaca dari file ini — dilarang hardcode nomor versi di
// tempat lain. Checklist rilis baru ada di CHANGELOG.md §
// "Aturan Versioning Proyek Ini".
//
// Aturan (SemVer 2.0.0): MAJOR = perombakan arah produk /
// breaking change · MINOR = fitur baru · PATCH = bug fix.
// Ritme proyek: 1 task = 1 nomor versi.

export const APP_NAME = "PusatPerizinan.com";
export const APP_DOMAIN = "pusatperizinan.com";
export const APP_TAGLINE =
  "Konsultan Perizinan, Perpajakan & Penempatan PMI #1 Indonesia";

/** Versi berjalan — tanpa prefiks "v" (SemVer murni). */
export const APP_VERSION = "1.86.1";

/** Nama rilis berjalan. */
export const RELEASE_NAME = "Baja Segar";
/** Tanggal rilis berjalan (WIB — Asia/Jakarta). */
export const RELEASE_DATE = "2027-01-02";
/** Channel rilis: stable | beta | alpha. */
export const RELEASE_CHANNEL = "stable" as const;

export type ReleaseType = "major" | "minor" | "patch";

export interface ReleaseEntry {
  /** SemVer tanpa prefiks "v", mis. "1.4.0". */
  version: string;
  /** Tanggal rilis (WIB); era fondasi 0.x presisi bulan. */
  date: string;
  type: ReleaseType;
  /** Nama kode rilis. */
  name: string;
  /** Task ID di WORKLOG.md yang menghasilkan rilis ini. */
  taskId: string;
  /** 1–3 sorotan utama. */
  highlights: string[];
}

/**
 * Riwayat lengkap 100 rilis — urut TERBARU lebih dulu.
 * Sumber: CHANGELOG.md (1:1 dengan WORKLOG.md).
 */
export const RELEASES: ReleaseEntry[] = [
    {
      version: "1.86.1",
      date: "2027-01-02",
      type: "patch",
      name: "Baja Segar",
      taskId: "122",
      highlights: [
        "PENYEGARAN DEPENDENSI (atas permintaan owner: \"install kedua repo, upgrade apa yang belum di-upgrade\") — nol perubahan fitur & nol perubahan skema: Next.js 16.5.2 → 16.5.3 (pinned), sharp 0.34 → 0.35.6, @types/node 26.6.12, @types/react 19.3.4, serta pembaruan dalam rentang semver (radix-ui ×20, @sentry/nextjs, @tanstack/react-query, react-hook-form, next-intl, zustand, tsx, bun-types, tw-animate-css, eslint-config-next). allowScripts disinkronkan (@swc/core 1.16.32; entri usang dihapus) karena npm 11 kini menegakkannya.",
        "Prisma DIPERTAHANKAN di 8.0.0-rc.27 / @prisma/orm-postgres 8.0.0-rc.20: versi stabil (8.0.2 / 8.0.1) ada, namun lompatan rc.20 → 8.0 adalah rantai migrasi 10 langkah dengan skrip pada basis data produksi yang dipakai bersama dua aplikasi (format kontrak schemaVersion → formatVersion, pg & @prisma/orm-* menjadi peerDependency) — direncanakan sebagai task tersendiri dengan backup & latihan; panduan resmi ada di paket (npx prisma skills sync).",
        "QA pasca-upgrade: tsc 0 · eslint 0 (satu direktif eslint usang di next.config.ts diperbaiki) · db:verify & db:smoke OK · test:portal 92/0 · forecast 670/0 · reminders 94/0 · onboarding/v5menu/followup PASS · build lokal mode compile exit 0; build produksi penuh + server standalone diverifikasi CI GitHub pada main (4 check hijau). Di dashboard saudara (pusatperizinan.web.id v1.6.1) gerbang login diaudit & diperbaiki (bug 'sesi beku', tombol Keluar, anti login-CSRF)."
      ],
    },
    {
      version: "1.86.0",
      date: "2026-12-31",
      type: "minor",
      name: "Kokpit",
      taskId: "121",
      highlights: [
        "PORTAL KLIEN JADI DASHBOARD (padanan AdminLTE v4 + Gentelella, tanpa dependency baru & tanpa perubahan skema): dari satu daftar pesanan menjadi cangkang dashboard /portal/dashboard/* — bilah samping (mode ringkas ikon saja), bilah atas (breadcrumb, mode gelap, menu notifikasi, menu akun), panel pengaturan tampilan, chat langsung AI RIZKI.",
        "Widget: kotak KPI Small Box + Info Box + sparkline SVG (ikonik AdminLTE/Gentelella), stepper progres pesanan, linimasa, callout, kartu dengan alat lipat & perbesar, meter kekuatan password — 7 komponen UI baru di src/components/ui yang bisa dipakai ulang.",
        "Halaman baru: Beranda dashboard (ringkasan, pesanan berjalan, linimasa terbaru, perlu tindakan, aksi cepat, bantuan) · Pesanan (tab status, cari, rentang tanggal, urut, halaman, EKSPOR CSV) · Detail pesanan · Invoice siap cetak/PDF (bukan faktur pajak) · Profil (ubah nama) · Pengaturan (ganti password + tampilan + data & privasi).",
        "Keamanan: seluruh progres dan angka TURUNAN dari Order + OrderEvent (tanpa data buatan); invoice/detail pesanan milik nomor lain → 404; API baru PATCH /api/portal/profile (tier rate-limit write, password lama wajib, jejak AuditLog); CSV anti formula-injection; halaman error 500 (src/app/error.tsx + global-error.tsx) — sebelumnya tidak ada sama sekali.",
        "QA: npm run test:portal 92 PASS/0 FAIL · tsc 0 error · eslint 0 masalah · build produksi exit 0 · verifikasi browser nyata (login, tabel, mode gelap, sidebar mini, cetak invoice 1 halaman, halaman 500, mobile tanpa gulir horizontal).",
      ],
    },
    {
      version: "1.85.0",
      date: "2026-12-30",
      type: "minor",
      name: "Nol Reaktif",
      taskId: "120",
      highlights: [
        "PERF-18 FINAL FORM — beranda 100% ZERO-JS: seluruh 26 section + header + footer + bottom-nav + banner consent kini server component murni (NOL \"use client\", NOL hidrasi React, NOL chunk JS di jalur kritis). Script eval beranda 2.068 → 45 ms (−97%), Script Evaluation & Unused JavaScript audit PSI PASS penuh, TBT 2.150 (PSI 30/12) → di bawah 100 ms pada uji lokal.",
        "Arsitektur route group: 66 direktori halaman UI pindah ke src/app/(site)/ (URL tak berubah — root layout minimal, widget client sitewide hanya di layout (site)). Root layout kini murni server — beranda lewat root layout SAJA.",
        "Interaksi tanpa-JS 1:1: dropdown nav CSS :hover/:focus-within, menu mobile <details>, tab pajak/PMI/knowledge-hub radio murni-CSS (kedua panel server-rendered — SEO naik), tampilkan-semua checkbox-hack, form lead & kursus email HTML native POST /api/leads/form & /api/subscribe/form → redirect 303 /terima-kasih (fallback WA), pencarian header → halaman /pencarian?q= server-rendered (crawlable), switcher bahasa form GET ?lang= (30 bahasa tetap hidup), theme toggle & consent UU PDP & jam WIB & ref-capture & SW via vanilla mikro <2 KB.",
        "Sprite ikon <use>: 94 ikon lucide + seal instansi kompak → 561 SVG inline (280 KB / ±2.200 node) jadi 841 <use> (~60 byte) — HTML beranda 1.362 → 1.020 KB raw, DOM 6.487 → 7.594 node meski KONTEN SEO NAIK (36 layanan, 16 panduan <details> penuh, 38 provinsi, kedua panel pajak/PMI kini crawlable penuh).",
        "perf18-strip-runtime.mjs: payload flight ±418 KB + 28 script bootstrap Next dibuang dari HTML prerender beranda — dokumen murni statis (MPA sejati); konten konsultan interaktif tetap utuh di halaman khusus (/kalkulator, /cek-izin, /konsultasi) + teaser server baru; /peta-situs jadi halaman direktori penuh (SEO internal-link pindah, bukan hilang); QA seluruh suite PASS (onboarding 115 · reminders 94 · radar 670 · v5menu) + versioning 10 titik.",
      ],
    },
    {
      version: "1.84.0",
      date: "2026-12-30",
      type: "minor",
      name: "Sarang Kosong",
      taskId: "119",
      highlights: [
        "PERF-17 — PSI mobile dari 70 dituju 100: 10 section landing berat (peta-situs, testimoni, tim, FAQ, harga, perbandingan, galeri kantor, stats-bar, why-us, proses) + footer 867 baris + copy hero kini SERVER COMPONENT (nol JS hydrasi; teks i18n dual-render id+en via CSS [data-lang-if] — switcher 30 bahasa tetap utuh tanpa re-render) — chunk page beranda 266,7 → 71,8 KB gzip (−73%), total JS beranda ±635 → 417 KB gzip (−34%), DOM hidrasi 6.241 → ±2.000 node.",
        "Tiga pemborongan data raksasa keluar dari bundle client: kbli-catalog tak lagi menarik catalog/generators (slugify kini dari catalog/utils ±953 B — cascade ±500 KB detail layanan/sertifikasi/VO bebas dari client), html-sitemap cukup KBLI_PAGES_COUNT (kbli-count.ts) tanpa database 1.559 KBLI (±160 KB), dan slugify peta-situs tidak menyeret ALL_SERVICE_PAGES 2.315 halaman.",
        "Radix Accordion FAQ diganti <details>/<summary> native (nol JS, UI identik, SEO iden) + GlobalSearch di-split: cmdk + radix-dialog jadi chunk lazy (mount setelah interaksi pertama / ⌘K) — keluar dari jalur kritis beranda.",
        "CSS inline tanpa duplikasi flight (dilema PERF-15/16 dilunasi): inlineCss:false + scripts/perf17-inline-css.mjs menambal semua HTML prerendered — <link stylesheet> → <style> inline; paint tetap cepat, flight bebas CSS ±192 KB, HTML beranda 1.410 → 1.362 KB raw (checker token-budget agentic 1,50 MB aman, margin ±140 KB).",
        "Polyfill legacy di-stub (scripts/empty-polyfill.js + NormalModuleReplacementPlugin; Array.at/flat/flatMap/fromEntries/hasOwn/trimStart/End native di target browserslist modern chrome/edge/firefox >= 90, safari/ios >= 14) — chunk polyfills ±38,7 KB gzip hilang + audit Legacy JavaScript PSI lunas; boot script data-lang pre-paint (pemulihan bahasa tersimpan tanpa layout shift) + JSON-LD sitewide dislim (blogPost array & ItemList sektor dihapus, item panduan cukup headline+url — entitas inti Organization/WebSite/WebPage/hasOfferCatalog/Breadcrumb utuh).",
      ],
    },
    {
      version: "1.83.0",
      date: "2026-12-25",
      type: "minor",
      name: "Semesta ISO",
      taskId: "118",
      highlights: [
        "8 halaman jenis ISO baru katalog-v5 (kode PP-0510–0517, folder k3-iso-sistem-manajemen): Sertifikasi ISO 21001 Manajemen Lembaga Pendidikan · ISO 28000 Keamanan Rantai Pasok · ISO 41001 Manajemen Fasilitas · ISO 20121 Keberlanjutan Acara · Penerapan ISO 31000 Manajemen Risiko · Penerapan ISO 26000 Tanggung Jawab Sosial · Penerapan ISO 10002 Penanganan Keluhan Pelanggan · Sertifikasi ISO/IEC 42001 Manajemen AI — pola “Sertifikasi” utk standar persyaratan & “Penerapan” utk standar pedoman agar tidak salah klaim sertifikasi; katalog v5 2.306 → 2.315 URL (sitemap layanan-v5, hub kategori/lokasi, mega-menu & footer ikut otomatis via KATALOG_V5_INDEX).",
        "1 halaman nasional PT Perorangan (/layanan/pt-perorangan, kode PP-0509, 2.095 kata) — NIB berlaku sebagai akta pendirian, anggaran dasar & bukti legalisasi, tanpa akta notaris (UU Cipta Kerja & PP 8/2021, OSS-RBA + ACL Kemenkumham); melengkapi 38 halaman provinsi & /jasa-pendirian-pt-perorangan yang sudah ada.",
        "Materi distribusi SEO: 2.000 tagar (public/tags/pt-perorangan-1000-tagar.{txt,json} & sertifikasi-iso-1000-tagar.{txt,json}, pola sertifikasi-ppiu, 1.000 tagar unik per file, WA resmi 6281269999910) + llms.txt seksi baru “PT Perorangan & Sertifikasi ISO — referensi utama” (22 jenis ISO + halaman nasional + tagar) untuk answer-engine/AI.",
      ],
    },
    {
      version: "1.82.2",
      date: "2026-12-25",
      type: "patch",
      name: "Lancah",
      taskId: "117",
      highlights: [
        "PERF-16 — PSI mobile 74 (TBT 1.310 ms) dilunasi di sumbernya: LicenseChecker (radix Select + use-toast + i18n, 416 baris, seksi jauh di bawah lipatan) dipindah dari bundle awal beranda ke mount-saat-interaksi-pertama (dynamic import ssr:false, fallback 6 dtk, placeholder min-height anti-CLS) dan ChatWidget dari idle-mount (masih menyala di jendela TBT lab) ke mount-saat-interaksi (fallback 8 dtk) — lab PSI tidak pernah berinteraksi → 0 kontribusi TBT dari keduanya; /cek-izin tetap eager (memang halamannya).",
        "LCP: subtitle hero (elemen LCP) dibebaskan dari animate-rise + animation-delay 0.2s — fill-mode 'both' membuat Lighthouse terus memperbarui timestamp LCP selama animasi berjalan (render delay 650 ms); kini statis, LCP tercatat di paint pertama. H1/badge/koreografi lain dipertahankan (delay 0, terbukti LCP≈FCP sejak Task 110).",
        "TTL 7 jam /logo-icon.* dipastikan berasal dari lapisan statis/CDN panel hosting (headers Next immutable 1 tahun terbukti Task 114 — bukan kode); tindak lanjut di panel hosting. DOM 6.327 elemen & polyfill Next internal: unscored, debt terdokumentasi.",
      ],
    },
    {
      version: "1.82.1",
      date: "2026-12-25",
      type: "patch",
      name: "Cuplikan Bersih",
      taskId: "116",
      highlights: [
        "PERBAIKAN SCHEMA REVIEW GSC: error \"Jenis objek untuk kolom <parent_node> tidak valid\" pada laporan Cuplikan ulasan Search Console (328 halaman /layanan/* + halaman /virtual-office) dilunasi — rich result bintang Google hanya mendukung tipe LocalBusiness/ProfessionalService, BUKAN Service.",
        "JSON-LD halaman layanan [...slug]: aggregateRating + review dipindah dari item Service ke provider ProfessionalService (testimoni tetap tampil di halaman via ServiceTestimonials — sesuai pedoman review Google); FAQPage, HowTo & BreadcrumbList tidak berubah.",
        "JSON-LD /virtual-office: aggregateRating juga dipindah ke provider ProfessionalService; duplikasi aggregateRating di level Service dihapus.",
      ],
    },
    {
      version: "1.82.0",
      date: "2026-12-25",
      type: "minor",
      name: "Perpustakaan",
      taskId: "115",
      highlights: [
        "BATCH KONTEN UMKM — 7 artikel blog statis berbahasa Indonesia baru di src/lib/blog-content-plus.ts (tergabung ke BLOG_ARTICLES → URL /blog/<slug> otomatis SSG + masuk sitemap seksi blog, feed.xml, llms-full.txt): biaya pendirian PT 2026 (rincian PNBP PP 30/2026: tier ≤Rp25 jt Rp300 rb tetap · Rp25 jt–1 M Rp600 rb tetap, notaris estimasi Rp1–3 jt, PT Perorangan Rp0) · cara cek NIB perusahaan online + arti status · KBLI toko online/dropship (pemecahan kode e-commerce lama jadi kode 5-digit per komoditas di OSS-RBA) · PPh final UMKM 0,5% PP 55/2022 dgn contoh angka terhitung (OP: Rp500 jt pertama bebas; contoh omzet 600 jt = Rp500 rb; PT omzet 800 jt = Rp4 jt) · halal self declare UMK di SiHalal (kewajiban mamin UMK berlaku 17–18 Okt 2026, KK BPJPH 146/2025) · kapan wajib PKP (batas Rp4,8 M, PPN 12% dgn DPP 11/12 utk barang umum) · cara mengisi LKPM di OSS-RBA (mikro-kecil semesteran tgl 20, menengah-besar triwulanan tgl 10 — SATU hukum dengan mesin Radar v1.80.0, catatan penyesuaian tgl 15 disebut jujur sebagai 'perlu konfirmasi OSS')",
        "ATURAN AKURASI KONTEN DITEGAKKAN: semua angka regulasi diverifikasi lewat pencarian sumber resmi/berita terkini sebelum ditulis; angka estimasi (honorarium notaris) ditandai eksplisit sebagai estimasi; kalender LKPM diselaraskan ke Peraturan BKPM 5/2024 yang dipakai engine compliance-forecast agar situs tidak kontradiksi dengan dirinya sendiri; semua artikel menjawab intent di paragraf pertama (pola featured snippet) + FAQ ber-skema + relatedArticles/relatedGuides saling menyambung (internal link 7-arah) + CTA #konsultasi.",
        "Blog statis dari 1 artikel (EN) menjadi 8 artikel (7 baru berbahasa Indonesia menargetkan long-tail money-intent UMKM: 'biaya pendirian PT', 'cek NIB perusahaan', 'KBLI toko online', 'PPh final 0,5%', 'halal self declare', 'wajib PKP', 'LKPM') — +7 URL indeks baru, nol URL lama berubah.",
      ],
    },
    {
      version: "1.81.0",
      date: "2026-12-22",
      type: "minor",
      name: "Zona Hijau",
      taskId: "114",
      highlights: [
        "PERF-16 — INSIGHT PSI 22/12 DILUNASI (render-blocking + render delay LCP): laporan PSI beranda mobile menunjukkan 'Render-blocking requests — est savings 240 ms' (2 file CSS 3,7 KB + 34 KB gzip; latensi jalur kritis maks 2.244 ms) dan 'LCP breakdown: element render delay 1.830 ms' — subjudul hero SSR menunggu kedua CSS selesai sebelum boleh melukis. Sesuai rencana fallback yang sudah ditulis owner di PERF-15 ('kembalikan ke true kapan pun PSI menunjukkan regresi LCP yang tak terima'), inlineCss kembali TRUE dgn mitigasi penuh: (1) diet CSS lebih dulu — 29 komponen ui/shadcn yang TIDAK PERNAH diimpor di luar src/components/ui (verifikasi rg alias + path relatif; chain internal command→dialog & toaster→toast tetap hidup) dikecualikan dari scan Tailwind via @source not per-file → utilitas mati sidebar/chart/calendar/dropdown-menu/navigation-menu/form/table/dll hilang, gzip CSS 33,2 → 27,5 KB (−17%); (2) HTML beranda hasil build ±1,43 MB raw (vs 1,50 MB titik gagal checker token-budget & 1,01 MB titik lulus) — trade-off didokumentasi jujur di next.config.ts.",
        "A11Y-AA — AUDIT KONTRAS PSI BERANDA DILUNASI (semua pasangan dihitung mesin, scripts/contrast-lab.mjs oklch→sRGB→WCAG): token --primary L 0.52→0.50 (teks primary 4,87→5,28 · di atas badge bg-primary/5 4,61→4,98 · tombol primary-foreground 4,74→5,14) · --muted-foreground L 0.5→0.45 (5,86→7,29 di background; 7,08 di atas seksi bg-secondary/40 & bg-accent/30) · tiga p.text-muted-foreground/85 (4,23 FAIL) → penuh (knowledge-hub, blog-hub, html-sitemap — elemen 'Panduan lengkap… tanya RIZKI AI' yang ditandai PSI) · text-emerald-600 (3,77 FAIL) → text-emerald-700 (5,48) di team/office-gallery/bottom-nav/ebook-form · SEMUA tombol WhatsApp bg-#25D366+putih (1,98 FAIL) → bg-#0B7A3B+putih (5,44 PASS) — 9 titik di virtual-office ×3, katalog-v5-detail ×4, floating-whatsapp, /testimoni (ping dekoratif tetap #25D366) · ikon menu header text-primary/70 (3,07 < 3:1 non-teks) → /80 (3,69).",
        "BP & RESOURCE-HINTS — productionBrowserSourceMaps: true (insight 'Tidak ada peta sumber untuk JS pihak pertama berukuran besar' dilunasi; biaya ±20 MB hanya di static/chunks, aman thd EDQUOT) · preconnect googletagmanager.com & clarity.ms DIHAPUS dari head sitewide (insight 'Prakoneksi yang tidak digunakan' — analytics lazyOnload di belakang consent UU PDP sering tak pernah dimuat selama trace) → dns-prefetch murah · aria-label unik 'Pesan Sekarang — <layanan>' ×4 di services.tsx (insight 'Link identik memiliki fungsi yang sama') · TTL 7 jam /logo-icon.* TERBUKTI BUKAN berasal dari Next (curl lokal: Cache-Control public, max-age=31536000, immutable sesuai headers() v1.36.0) — residu berasal dari lapisan statis/CDN panel hosting; tindak lanjut terdokumentasi di WORKLOG/README.",
      ],
    },
    {
      version: "1.80.0",
      date: "2026-12-22",
      type: "minor",
      name: "Radar",
      taskId: "113",
      highlights: [
        "LANGKAH 89 PENUH (🔥🔥🔥 · P2) — MESIN RADAR KEPATUHAN: prediksi kebutuhan izin berikutnya dari profil usaha — proactive selling otomatis ('izin Anda siap; X bulan lagi wajib laporan Y'). Engine PURE & DETERMINISTIK src/lib/compliance-forecast.ts (tanpa DB/fs/env/PII — aman tiga kanal sekaligus): input profil (12 jenis izin dimiliki, 7 sektor serumpun wizard, skala UMK PP 7/2021, bucket pegawai, usia izin) → timeline kewajiban dengan TANGGAL RIIL berikutnya + perpanjangan + peluang sektoral, semua ber-basis hukum eksplisit: LKPM semesteran (mikro/kecil s.d. 20 Jan & 20 Jul) vs triwulanan (menengah/besar s.d. 10 Jan/Apr/Jul/Okt) per Peraturan BKPM 5/2024 · SPT Tahunan Badan 30 April / OP 31 Maret dgn denda riil UU KUP Ps 12 · SPT Masa PPN UU PPN Ps 16B · PPh final 0,5% UU HPP Ps 15C + PP 55/2022 · BPJS Peraturan 1/2014 · WLKP PP 35/2021 Ps 83 · RPTKA PP 34/2021 · tenggat halal dinamis PP 42/2024 Ps 143 (17 Okt 2026 UMK / 17 Okt 2024 menengah-besar — label otomatis 'SUDAH LEWAT' bila tanggal lewat) · SLF 5 tahun PP 16/2021 · PIRT 3 tahun Permenkes 1/2023 · PSE PP 71/2019 · SBU Permen PUPR 10/2021 · merek UU 20/2016 · sertifikasi PPIU KMA 1251/2021.",
        "TIGA KANAL SATU MESIN: (1) halaman SSG /prediksi-kepatuhan (canonical, OG, JSON-LD FAQPage+BreadcrumbList, LeadForm source 'radar-kepatuhan' — melengkapi /kalender-kepatuhan & /kalkulator-kebutuhan, bukan pengganti) + wizard client 5 langkah src/components/tools/radar-kepatuhan-client.tsx (multi-select izin → timeline ter-badge kategori, tanggal + hitungan hari, CTA per item, WA prefill membawa headline hasil, trackEvent radar_result); (2) API POST /api/compliance-forecast (tier 'read' terdaftar di ROUTE_TIERS, input divalidasi parseRadarInput — client tak bisa merusak); (3) TOOL MCP KE-7 predict_compliance_forecast di registry bersama (kanal browser WebMCP & endpoint HTTP /mcp) — inputSchema enum TURUNAN konstanta engine (anti-drift), MCP_INSTRUCTIONS + server-card description diperbarui; server-card version 1.80.0 + 7 tool di capabilities.tools.names & webMcp.tools; llms.txt (tool baru + halaman baru + header v1.80.0) · ai-catalog.json & ard.json +1 entri (9 entri) · sitemap static +1 (/prediksi-kepatuhan) · footer TOOL_LINKS +1.",
        "BUG FAKTA REGULASI ×2 DILUNASI — situs sebelumnya SALING BERTENTANGAN soal jadwal LKPM: obligations.ts (reminder WA bulanan, v1.68.0) & e-book PDF masih SE BKPM 6/2021 (menengah bulanan tgl 10, mikro/kecil kuartalan) sementara FAQ /kalender-kepatuhan sudah BKPM 5/2024 — kini SATU HUKUM: obligations.ts kunci lkpm-bulanan/lkpm-kuartalan → lkpm-triwulanan + lkpm-semesteran (tanggal 10/20 sesuai Peraturan BKPM 5/2024), e-book Bab 3+8+FAQ + PDF diregenerasi, suite verify-reminders diperluas 91→94 asersi (Jan = bulan ganda triwulanan+semesteran, Jul juga ganda, Des TANPA LKPM) — 94 PASS/0 FAIL. Suite penjaga baru npm run test:forecast 669 PASS/0 FAIL (determinisme · fakta tanggal riil dari today tetap · dinamika tenggat halal antar-tanggal · cover 21 profil · bentuk output serializable · CTA rute nyata · wiring 13 titik). Versioning 9 titik (version.ts 1.80.0 'Radar' RELEASES #105 · package.json+lockfile · ver.json 105 rilis · CHANGELOG badge/seksi/ladder · WORKLOG Task 113 · STATE · README · ROADMAP-99 langkah 89 ✅ footer · sw.js pp-v1.80.0).",
      ],
    },
    {
      version: "1.79.0",
      date: "2026-12-22",
      type: "minor",
      name: "Gerbang",
      taskId: "112",
      highlights: [
        "SERVER MCP REMOTE RESMI (read-only) — endpoint https://pusatperizinan.com/mcp (transport Streamable HTTP, JSON-RPC 2.0): POST initialize · ping · tools/list · tools/call, GET/DELETE 405 (stateless tanpa stream SSE), OPTIONS CORS, rate limit tier baru 'mcp' (120/menit/IP) di api-rate-limit. 6 tool data publik — get_business_information, list_services, get_service_details, get_contact_information, get_process_steps, get_frequently_asked_questions — kini hidup di SATU registry bersama src/lib/mcp/registry.ts yang dipakai dua kanal sekaligus (WebMCP in-browser Task 109 di-refactor mengimpor registry ini → jawaban browser dan HTTP tidak mungkin beda). Tanpa auth, tanpa DB, tanpa secret, tanpa operasi tulis; body cap 64 KB; batching JSON-RPC ditolak rapi (dihapus spesifikasi 2025-06-18); kegagalan tool = result isError:true (endpoint tak pernah jatuh).",
        "MCP SERVER CARD SEP-1649/2127 KINI BERISI ENDPOINT NYATA — public/.well-known/mcp/server-card.json ditulis ulang mengikuti skema registry MCP 2025-10-17: $schema, name reverse-DNS 'com.pusatperizinan/mcp', title, description, version, websiteUrl, repository (github), icons, remotes [{type:'streamable-http', url:'https://pusatperizinan.com/mcp'}], capabilities (tools + webMcp + remoteMcp available:true + contentNegotiation), transport, authentication, contact, machineReadable — nama+versi+endpoint+capabilities lengkap; validator agent-ready yang semula gagal kini menemukan semua field. llms.txt + seksi baru '# Endpoint mesin' + robots.txt + blok MCP AGENT DISCOVERY + /.well-known/ai-catalog.json & ard.json +1 entri (urn:air:...:mcp-server, 8 entri, validasi field wajib lolos).",
        "AGENT-READY FIX 5 ITEM (skor 84 → target 100): (1) JSON-LD Organization — @type array ['ProfessionalService','LocalBusiness','Organization'] (rantai sub-type schema.org agar validator nama-tipe literal ikut mengenali) + contactPoint + sameAs TERISI pertama kalinya (2 profil terverifikasi: instagram.com/pusatperizinan — akun resmi bisnis; github.com/gunaracorp — organisasi pemilik repo); (2) sameAs eksplisit di org node; (3) MCP Server Card endpoint (di atas); (4) sitemap index /sitemap.xml kini membawa <lastmod> per entri <sitemap> = tanggal konten TERBARU seksi (buildSection nyata, fail-safe tanpa lastmod bila seksi gagal — dev-guard lewati hitung demi OOM sandbox); (5) lastmod SEGAR: ujung jendela stableLastmod diangkor ke hari BUILD (was: dibekukan 1 Okt 2026 → menua tanpa batas) — maksimum lastmod = hari deploy, monoton ±1 hari/hari antar-build, deterministik per build, rentang tetap 334 hari; (6) diet token JSON-LD: hasOfferCatalog → 3 sub-katalog per serviceType, field position & serviceType per-offer dihapus (hemat ±65 B × 65 offer di SEMUA halaman). PLUS PERF-15: inlineCss dibalik true→false — trade-off PERF-11 terbukti berbalik (CSS 35 KB → 240 KB dikirim DUPLIKAT <style>+payload RSC = ±480 KB/32% per halaman); HTML beranda 1,50 → 1,01 MB (−32,2%), RSC flight 466 → 223 KB, rasio teks 3,7% → 5,45%, .next 2,1 GB → 657 MB; suite baru npm run test:mcp 34 PASS/0 FAIL di server produksi nyata.",
      ],
    },
    {
      version: "1.78.0",
      date: "2026-12-22",
      type: "minor",
      name: "Magnet",
      taskId: "111",
      highlights: [
        "LANGKAH 40 PENUH (P1) — E-book lead magnet utama 'Panduan Lengkap Izin Usaha 2026' (PDF 12 halaman, public/download/panduan-izin-usaha-2026.pdf, 34 KB, generator scripts/gen-ebook-panduan-izin.py): 9 bab faktual — OSS-RBA berbasis risiko (PP 5/2021), memilih bentuk badan usaha (tabel perbandingan), KBLI→NIB 7 langkah, izin sektoral per industri, kewajiban pasca-terbit (LKPM/PPh final 0,5%/BPJS — identik obligations.ts), 9 kesalahan termahal, kalender kepatuhan tahunan, FAQ 12 — seluruh harga server-truth dari pricing.ts (nol angka karangan). Halaman baru /panduan-izin-usaha (SSG, canonical, OG image, JSON-LD FAQPage+BreadcrumbList satu blok @graph-less 2 objek): hero + 9 kartu isi + FAQ accordion + CTA lanjutan 3 halaman; form lead magnet nama+email(+WA opsional) → /api/subscribe existing (upsert anti-duplikat + otomatis masuk Kursus Perizinan 7 Hari — funnel utuh tanpa endpoint baru) + tautan unduh langsung anti-frustrasi; footer TOOL_LINKS +1; sitemap static +1 URL (62 entri) — sitemap tetap 18 seksi, indexedUrls tetap 11.898 (angka GSC terukur).",
        "LANGKAH 52 PENUH (P1) — Notifikasi klien otomatis (email/WA): sisi 'dashboard klien' telah hidup sejak Task 94, kini sisi notifikasinya dilunasi src/lib/client-notify.ts — DUA pemicu: (1) notifyClientOrderPaid() dipanggil di jalur transisi PAID orders.ts (hanya pemenang transisi — idempoten bawaan CAS); (2) sweepClientOrderEvents() di denyut detak jantung + cron GET/POST /api/cron/client-notify (Bearer CRON_SECRET, P-01 fail-closed, tier 'cron' terdaftar) memindai OrderEvent baru ≤14 hari pada pesanan PAID — stage VERIFIKASI/DIPROSES/DOKUMEN ('dokumen jadi')/SELESAI/CATATAN diberi label konsisten STAGE_META /lacak. Kanal env-gated fail-closed: email Resend (RESEND_API_KEY, hanya bila customerEmail ada) + WA gateway settings getEffectiveSettings dengan TARGET = nomor klien (normalizeClientWa 62xxx).",
        "Idempotensi tiga arah NotificationLog (source 'client-order', kunci leadId 'order:<orderNo>:<eventId|PAID>'): sent → deduped final (menutup jendela sweep paralel dengan cek ulang pre-send) · skipped → idempoten tanpa baris audit baru (retry-when-ready saat kredensial terpasang — pola onboarding) · failed → dicoba lagi denyut berikutnya; kap MAX_PER_SWEEP 30/denyut, jendela WINDOW_DAYS 14, guard sweeping anti-denyut-paralel, TIDAK PERNAH throw (penelepon tak boleh terganggu), pesan event pesanan PENDING diabaikan (tak ada janji progres sebelum lunas). Suite penjaga baru scripts/verify-client-notify.ts (30 PASS/0 FAIL: konstanta, label stage, idempotensi DB nyata ×3 skenario, PENDING-ignored, wiring 6 file, PDF+halaman lead magnet, cleanup data uji) — daftar npm run test:client-notify.",
        "PERBURUAN BUG full-scope atas permintaan owner (sesi Task 111) — hasil: NOL bug runtime pada 11.960+ URL: QA statis hijau semua (tsc 0 · eslint 0 · verify-roadmap PASS 105 langkah · v5menu PASS partisi 2.306 · onboarding 118 · reminders 82 · followup PASS · db smoke PASS); audit browser E2E 10 halaman kunci + katalog v5 interaktif (cari 'halal' 154, muat-lagi 24→48, filter kategori/provinsi) + portal register→login→dashboard (pesanan PAID otomatis tersambung via nomor WA) + wizard 4 langkah (rekomendasi harga server-truth) + checkout UI penuh (create→demo-pay→PAID→portal) — nol error konsol; crawler internal 793 tautan unik dari 24 halaman seed → NOL tautan mati; JSON-LD valid di semua sampel; canonical/robots/CSP/header keamanan lengkap; i18n ?lang=en persistensi pp-lang OK; dark mode OK; mobile 390px NOL horizontal overflow (10 halaman + halaman baru); proteksi endpoint cron 401 fail-closed terverifikasi ×3; OG image 1200×630 OK; RSS OK. 3 temuan antrean dev palsu (OOM SIGKILL sandbox oleh crawler paralel — bukan bug kode) terdokumentasi WORKLOG Task 111.",
      ],
    },
    {
      version: "1.77.0",
      date: "2026-12-20",
      type: "minor",
      name: "Presisi",
      taskId: "110",
      highlights: [
        "PERF-14 'PRESISI' — targetkan penyebab persis dari laporan PSI 20/12 (Performa 90, LCP 6,7s, TBT 1.660 ms, CLS 0,183, Penjelajahan Agentic 41, 1/3 lulus): (1) AKAR CLS + TBT = auto-detect bahasa browser pasca-hidrasi di language-provider (seluruh halaman di-render ulang id→en; ul hero berubah tinggi = CLS 0,183; 903 ms CPU dokumen) — dilepas: ganti bahasa kini HANYA via sinyal eksplisit ?lang= atau localStorage pilihan user; fitur 30 bahasa + switcher TETAP UTUH, kunjungan pertama tidak pernah swap.",
        "(2) AKAR LCP (render delay 2.790 ms) = subtitle & teks above-fold hero memakai animate-fade-up (mulai opacity:0 + animation-delay) — kini SELURUH koreografi hero memakai animate-rise (transform-only, opacity tetap 1 sejak paint) sehingga elemen LCP ter-paint di frame pertama, koreografi visual TETAP BERJALAN; koreksi asumsi komentar lama 'fade-up tak mengunci LCP' yang terbukti keliru; (3) audit 'animasi tidak tergabung' = placeholder LicenseChecker animate-in (properti filter) → dibuat statis.",
        "(4) Agentic Browsing (Lighthouse 13.3+): ARD manifest /.well-known/ai-catalog.json + alias /.well-known/ard.json (7 entri nyata: homepage, markdown, llms.txt, llms-full.txt, server-card, sitemap, robots) — divalidasi LOLOS ConformanceTester ARD resmi Lighthouse + diiklankan <link rel=ai-catalog / ard> di head; a11y agen: 2 segmented control Radix Tabs (tax-services, work-abroad) yang me-render aria-controls ke id TabsContent yang TIDAK PERNAH ADA (dangling — diverifikasi di HTML build: 13 aria-controls vs 4 id konten) diganti tombol toggle aria-pressed setara visual; rating bintang + hero mendapat role=img; (5) content-visibility: auto pada 4 seksi terberat di bawah lipat (peta-situs, jangkauan, testimoni, perbandingan) memangkas Style&Layout 694 ms; sw.js pp-v1.77.0.",
      ],
    },
    {
      version: "1.76.0",
      date: "2026-12-20",
      type: "minor",
      name: "Kilat",
      taskId: "109",
      highlights: [
        "AGENT-READINESS PENUH (permintaan owner 'god mode tier max' — latar: skor PageSpeed mobile 44 + temuan agent-readiness): WebMCP 6 tool baca-saja via navigator.modelContext.registerTool (feature-detect + guard idempoten anti re-register saat hydration/route transition/hot reload; input divalidasi manual tanpa dependensi baru; data statis PERSIS dari site.ts/landing-data.ts yang dirender halaman — nol tool karangan, nol eksekusi kode, nol secret): get_business_information, list_services, get_service_details, get_contact_information, get_process_steps, get_frequently_asked_questions; + anotasi toolname/tooldescription di form hero & final CTA; browser tanpa WebMCP = no-op total tanpa console error.",
        "MCP SERVER CARD /.well-known/mcp/server-card.json (HTTP 200 application/json, file statis public/.well-known): JUJUR sesuai SEP-1649 — capabilities.webMcp.available=true (in-browser navigator.modelContext), remoteMcp.available=false dengan endpoint null + catatan eksplisit 'server MCP remote perlu disediakan terpisah' (TIDAK mengklaim endpoint yang belum ada); agent-readiness beranda: content negotiation Accept: text/markdown → representasi Markdown murni (src/proxy.ts Next 16 rewrite → /api/home-markdown force-static: nama bisnis, ringkasan, layanan+harga, 4 langkah proses, FAQ, kontak, tautan halaman penting, canonical) + header Vary: Accept di SEMUA respons '/' (anti tukar cache HTML/Markdown) + Link header RFC 8288 ke alternat nyata (</llms.txt> text/plain, </api/home-markdown> text/markdown); robots.txt +Content-Signal: search=yes, ai-train=yes, ai-input=yes (konsisten kebijakan open-to-AI eksplisit sejak v1.25.0); llms.txt refresh ke v1.76.0; sw.js CACHE_VERSION pp-v1.53.0 → pp-v1.76.0.",
        "JSON-LD 6 BLOK TERPISAH → SATU @GRAPH (Org/ProfessionalService + WebSite+SearchAction + WEBPAGE BERANDA BARU [@id /, isPartOf #website, about #organization] + ItemList×2 + Blog + BreadcrumbList[+@id #breadcrumb, kini dirujuk WebPage.breadcrumb]) — nol duplikasi @context, referensi silang @id valid dalam satu graf; sameAs kini KONDISIONAL dari SITE_SOCIAL_PROFILES (site.ts): kosong = field TIDAK dirender sama sekali — dilarang menebak URL profil sosial; konfigurasi siap diisi & diverifikasi OWNER; PERF-13: Geist_Mono preload:false (font mono hanya dipakai 5 halaman internal — preload dihapus dari HEAD semua halaman publik, CSS var tetap hidup on-demand di halaman pemakai).",
      ],
    },
    {
      version: "1.75.1",
      date: "2026-12-20",
      type: "patch",
      name: "Cermin",
      taskId: "108",
      highlights: [
        "SINKRONISASI MENYELURUH README DGN WEBSITE TERBARU — atas masukan owner ('kenapa readme ini belum di-updates sesuai dengan website terbaru kita'): audit berbasis kode (101 page.tsx + 31 folder api) menemukan ±25 rute publik yang belum terdaftar di Peta Halaman README — kini lengkap: Portal Klien /portal + /portal/dashboard (Task 94), 65 hub katalog-pp Task 103, /afiliasi, /dewan-pakar, /garansi, /sla, /ketentuan-refund, /dpa, /lacak, /status, /tanda-tangan/[id], /template-dokumen, /tim, /newsroom, /media-kit, /masa-depan, /logo, /kalkulator-kebutuhan, /katalog-merger, /kbli/benchmark-harga, /solusi(+[industri]), 2 jasa company profile, landing KBLI 85520, /webmaster/sop.",
        "SEKSI 10 API DILURUSKAN PASCA-TASK 75 — 13 endpoint /api/admin/* yang sudah TIDAK ADA di repo ini dihapus dari tabel (stale sejak v1.39.0 — berbahaya: pembaca bisa mengira API admin masih hidup di sini) dan diganti 3 tabel hasil inventarisasi nyata src/app/api/ (31 folder): Portal Klien & layanan mandiri (portal ×4 · order/track · refund · signature · rekrutmen/final-test · wizard-kebutuhan) · Data katalog & pencarian (katalog-v5 · katalog-merger-data · kbli-index/recommend · search · coupon/validate · activity) · Internal & infrastruktur (internal/revalidate Bearer REVALIDATE_SECRET · cron/seo-ping · health · og · catatan penghapusan admin); Area privat ikut diluruskan (/admin kini redirect saja) + diagram arsitektur 'Panel Admin' → 'Dashboard terpisah pusatperizinan.web.id'.",
        "BADGE README 'Versi-aplikasi' 1.70.0 → 1.75.1 — drift 5 rilis lolos 9 task; AKAR MASALAH ditemukan & ditutup: checklist versioning di CHANGELOG § Aturan masih menulis '5 titik sinkronisasi' (stale — praktik nyata 8-9 titik) dan badge tidak tercantum sama sekali; kini checklist diperbarui menjadi 9 TITIK EKSPILISIT dgn badge ditandat WAJIB; + tabel QA seksi 13 +3 baris (test:v5menu · ver:gen · clean:deep --dry-run) + seksi 16 Dokumen Pendukung +3 dokumen (SEO-PLAYBOOK-2026 · RECOVERY-EDQUOT · PP-CONTENT-OS-AUDIT) + seksi 01 gambaran kemampuan +2 baris (portal klien · kepercayaan); QA: tsc --noEmit 0 · verify-roadmap PASS · ver:gen 100 rilis · inventaris rute/API divalidkan ls src/app (setiap endpoint yang didokumentasikan dicek file-nya ada; 2 koreksi sendiri: /api/rekrutmen dasar tak ada → final-test saja, /api/coupon → /api/coupon/validate) — nol perubahan kode runtime & nol perubahan URL.",
      ],
    },
    {
      version: "1.75.0",
      date: "2026-12-20",
      type: "minor",
      name: "Pintu Utara",
      taskId: "107",
      highlights: [
        "VERIFIKASI YANDEX AKTIF DEFAULT — atas permintaan owner (meta tag yandex-verification content fb505a25f403f701 dgn instruksi 'tambahkan agar terindex oleh yandex'): layout.tsx kini menanamkan <meta name=\"yandex-verification\" content=\"fb505a25f403f701\"> di <head> SELURUH halaman sebagai fallback — tag muncul tanpa set env panel sekalipun; NEXT_PUBLIC_YANDEX_VERIFICATION tetap berlaku utk rotasi kode tanpa sentuh kode; sinkron tiga titik: data halaman /webmaster (webmaster-tools.ts — metode + status langkah owner: Verify → submit satu URL sitemap.xml), .env.example (dokumentasi rotasi), robots.txt (petunjuk operasional Yandex).",
        "ROBOTS.TXT CLEAN-PARAM YANDEX — grup User-agent: YandexBot baru dgn direktori Clean-param (utm_source/medium/campaign/term/content + ref + gclid + fbclid + mc_cid + mc_eid): URL berparameter pelacak dianggap duplikat kanonik — crawl budget Yandex efisien di 11.898+ URL; ?lang= sengaja dikecualikan (saklar 30 bahasa mengubah konten yang dilihat user). YandexBot sudah Allow penuh sejak v1.25.0 + IndexNow (api.indexnow.org — Yandex co-founder protokol) sudah terpasang: jalur indeks Yandex kini lengkap meta → robots → sitemap → ping instan.",
        "PERAWATAN KUOTA VPS DIKUNCI JADI RUNBOOK (permintaan owner 'delete build yang tidak terpakai & cache — banyak build memenuhi VPS'): audit ulang konfirmasi pemakan kuota terbesar DI LUAR repo — build lama panel hbuilds/<uuid> (node_modules ±150.000 inode + .next ±3-6 GB per build), ~/.npm ±436 MB/install, ~/.cache, error_log; alur resmi 3 langkah kini di README seksi Pemeliharaan VPS + docs/RECOVERY-EDQUOT.md: (1) npm run clean:deep -- --dry-run (lihat rencana + ukuran) → (2) npm run clean:deep (hapus dgn konfirmasi y/N; server hidup terlindungi pgrep; build lama panel ikut disapu sejak v1.74.0) → (3) deploy ulang — prebuild-clean v2 otomatis melaporkan sisa build lama dgn perintah rm -rf presisi di log build.",
        "QA bukti: tsc --noEmit 0 · eslint 0 (3 file TS berubah) · bash -n hosting-clean.sh OK · node --check prebuild-clean/postbuild OK · smoke npm run clean:deep -- --dry-run OK (rencana + ukuran tercetak, nol penghapusan) · scripts/ver.json regen (99 rilis, v1.75.0) + JSON valid · robots.txt grup YandexBot terpisah valid RFC 9309 (direktori tak dikenal diabaikan mesin lain) · nol perubahan URL & nol perubahan runtime selain +1 meta tag (±100 byte/halaman). Bonus bug laten dilunasi: tsconfig.tsbuildinfo terdaftar DOBEL di hosting-clean.sh (baris eksplisit + glob memuat path sama — glob cukup, terbukti dry-run ulang 2→1 baris) + README seksi SEO masih menulis '15 bagian' sitemap (nyata 18 sejak Task 103).",
      ],
    },
    {
      version: "1.74.0",
      date: "2026-12-20",
      type: "minor",
      name: "Nafas Lega",
      taskId: "106",
      highlights: [
        "FIX tuntas insiden EDQUOT beruntun (build #1 mati saat salin standalone; retry mati di tengah prerender 5.289/7.053 dgn ENOENT mkdir + write errno -122) — diagnosis: kuota per-akun hosting habis utk peak prerender penuh ±23 GB, bukan bug kode. Kontrak build berubah: AUTO CAP default — dataset besar diprerender sebagian (V2 150/500 · V3 150/500 · V5 300/2.306 · KBLI 450/1.580; core 156 + hub 559 + ±1.452 halaman kecil penuh → ±3.200 halaman, peak ±7 GB), halaman di luar cap hidup on-demand ISR 300 s — URL/metadata/sitemap tak berubah (kontrak Task 77). Knob: PP_FULL_PRERENDER=1 (prerender penuh utk mesin disk lega) · PP_AUTO_PRERENDER=0 · PP_AUTO_V2/V3/V5/KBLI_CAP; PP_PRERENDER_LIMIT tetap berlaku di atas hasil AUTO.",
        "prebuild-clean v2: pemindai BUILD LAMA PANEL (turunan hbuilds di atas repo — tiap build lama menyimpan node_modules ±150.000 inode + .next ±3-6 GB; dilaporkan dgn ukuran + perintah rm -rf presisi, folder build aktif terlindungi, TIDAK dihapus otomatis) + laporan kuota akun via quota -s (bila tersedia) + inode filesystem df -i (koreksi urutan kolom) + pesan gagal-cepat dgn angka requirement terbaru.",
        "hosting-clean.sh v2 (npm run clean:deep): kini ikut menyapu build lama panel hosting — dgn konfirmasi y/N, folder yang menampung server hidup dilindungi via pgrep per-folder, teks SARAN diperbarui (AUTO ±7 GB / FULL ±23 GB) + docs/RECOVERY-EDQUOT.md baru (panduan pemulihan kuota 5 langkah: cek kuota panel → hapus build lama → bersih pelampiasan → deploy ulang → verifikasi) yang melunasi referensi stale di hosting-clean.sh.",
        "postbuild: laporan bobot publish (server + standalone, mode AUTO/FULL) — angka kuota yang benar-benar dipakai panel; QA bukti: tsc --noEmit 0 · eslint 0 · node --check/bash -n OK · uji unit build-limits 6 perilaku · build smoke SUKSES ×2 (AUTO: 1.752/1.752 dgn 4 log cap benar; FULL: 1.752/1.752 dgn 0 log — opt-out terbukti) · simulasi pemindai hbuilds terbukti (build lama terdeteksi, build aktif terlindungi) · ver:gen (98 rilis).",
      ],
    },
    {
      version: "1.73.0",
      date: "2026-12-20",
      type: "minor",
      name: "Panggung Ramping",
      taskId: "105",
      highlights: [
        "FIX build produksi EDQUOT (errno -122) — akar masalah dibedah dgn angka: cache webpack persisten dimatikan utk build rilis (one-shot, cache 0,61 GB tak pernah dipakai ulang — knob PP_BUILD_CACHE=1 utk opt-in); cache npm global ~/.npm dibersihkan otomatis di prebuild (±436 MB/install ikut kuota akun hosting); JSON-LD org sitewide dirampingkan (description per-offer dihapus: blok 27,4 → 18,5 KB × 3 artefak/halaman — HTML/RSC/segments).",
        "BUG LATEN CSS dilunasi: Tailwind v4 auto-scan membaca SEMUA file non-gitignore (arsip halaman-layanan 130 MB, JSON katalog 70 MB, package-lock) — kini source(none) + deklarasi eksplisit src/**/*.ts-tsx; terbukti nol regresi (2.328 kelas terjaga, cek markup-vs-CSS 1.752 halaman smoke: nol kelas hilang; kelas custom footer hidup via style inline JSX).",
        "Guard disk jujur: df ≠ kuota akun (insiden Task 105 membuktikan EDQUOT terjadi walau df ribuan GB bebas) + pesan gagal-cepat kini memberi 3 pilihan presisi (clean:deep · PP_PRERENDER_LIMIT di env panel → peak ±6-8 GB · upgrade kuota); trace node_modules standalone terukur ramping 19,9 MB (81 file) — tak perlu excludes.",
        "QA bukti: tsc --noEmit 0 · eslint 0 · ver:gen (97 rilis) · build smoke SUKSES (PP_SMOKE_BUILD=1, 1.752 halaman, .next 3,67 → 2,97 GB) · nol perubahan runtime & URL (bytes HTML turun, struktur identik).",
      ],
    },
    {
      version: "1.72.0",
      date: "2026-12-20",
      type: "minor",
      name: "Dominasi Pencarian",
      taskId: "104",
      highlights: [
        "Playbook SEO 2026 hidup di repo (docs/SEO-PLAYBOOK-2026.md): strategi lengkap menuju no.1 Google utk konsultan perizinan — peta cluster keyword (money/comparison/informasi/lokal), topical authority pillar→cluster di atas aset nyata situs (11.898 URL, 18 seksi sitemap, 500+ layanan, 516 hub kab/kota, glosarium 214 istilah), local SEO (GBP + hub wilayah), E-E-A-T, link earning & digital PR, AEO/GEO (llms.txt + FAQ schema), CRO WhatsApp, KPI + roadmap 90 hari.",
        "Panduan Google Search Console disinkronkan dgn realitas kode (docs/SEARCH-CONSOLE-ANALYTICS.md): verifikasi env-driven NEXT_PUBLIC_GSC_VERIFICATION (layout.tsx) + file HTML di public/ + properti Domain DNS, submit sitemap cukup SATU URL https://pusatperizinan.com/sitemap.xml (indeks → 18 seksi otomatis), rotasi URL Inspection 20 halaman prioritas, cadence monitoring mingguan; robots.txt diberi petunjuk operasional GSC eksplisit.",
        "Drift metadata versi dilunasi: STATE.md 'Versi aplikasi' yang tertinggal di v1.70.0 disinkronkan ke versi berjalan; komentar robots.txt '16 seksi' (stale sejak Task 103 menambah seksi ke-18) dikoreksi.",
        "QA bukti: tsc --noEmit 0 · eslint 0 · ver:gen (96 rilis) · verify-v5-menu PASS · build smoke SUKSES (PP_SMOKE_BUILD=1) — nol perubahan runtime; murni dokumen strategi + metadata versi.",
      ],
    },
    {
      version: "1.71.0",
      date: "2026-12-20",
      type: "minor",
      name: "Jelajah Layanan",
      taskId: "103",
      highlights: [
        "Menu layanan tersinkron dengan 2.306 halaman baru (permintaan owner: 'updates menu layanan harusnya kan kita bisa pilih dimana mencari layanan yang baru kamu buat itu, tolong syncronkan menu'): browser interaktif Katalog PP di /layanan#katalog-pp — pilih kategori (25) & provinsi (38 + Nasional) + pencarian debounced + sort harga/nama + batch 24 'Muat lagi'; data slim ±400 KB dilayani on-demand /api/katalog-v5 (force-static, immutable 1 hari) — muatan awal halaman hanya 24 item unggulan RSC, LCP/TBT tak tersentuh.",
        "65 hub statis SEO baru: /layanan/katalog-pp (indeks master 25 kategori + 39 lokasi + JSON-LD CollectionPage/ItemList) · /layanan/kategori-pp/<folder> ×25 (semua item kategori + rentang harga + provinsi yang dicakup) · /layanan/lokasi/<slug> ×39 (Service JSON-LD areaServed State + GeoCoordinates ISO 3166-2:ID + OfferCatalog 40 offer IDR) — partisi terverifikasi mesin: 25+39 hub menjangkau 2.306 layanan, nol bocor, nol tautan mati (404 guard untuk param tak dikenal).",
        "Sinkronisasi permukaan menu: header mega-menu Layanan +2 entri ('Katalog Baru — 2.306 Layanan' & 'Cari Layanan per Provinsi', desktop & mobile ikut GROUPS) + label 'Semua Layanan' diperbarui 1.500+→12.300+ (angka lama stale sejak katalog v5); footer 'Semua 1.000+' → 'Semua 12.300+'; sitemap seksi baru 'layanan-v5-hubs' (65 URL); stat 'Total halaman layanan' kini grand-total 12.335+ (katalog lama + v2 + v3 + v5) sebelumnya hanya menghitung dataset lama.",
        "QA bukti: tsc 0 · eslint 0 · verify-v5-menu.ts PASS (38+ asersi: partisi 25 kategori & 39 lokasi = 2.306, slug/href/geo konsisten, slim valid) · build smoke SUKSES 1.543 halaman · runtime 200 OK utk /layanan#katalog-pp, /layanan/katalog-pp, kategori-pp ×2, lokasi ×3, /api/katalog-v5 (2.306 item) + 404 benar utk param hantu · browser E2E: filter kategori 469, muat-lagi 24→48, pencarian 'halal' 154, state kosong + reset, mega-menu & menu mobile berisi 2 entri baru, navigasi klik menu → halaman master, nol error konsol · regresi halaman lama 200 (v1 & v5).",
      ],
    },
    {
      version: "1.70.0",
      date: "2026-12-20",
      type: "minor",
      name: "Menyatu Sempurna",
      taskId: "102",
      highlights: [
        "Perburuan bug full-scope atas permintaan owner ('fix semua bug … poles dengan animasi … readme dan worklog super sempurna'): 4.541 cacat data katalog v5 dilunasi — 412 judul SEO terpotong ('X di | pusatperizinan.com', nama wilayah hilang), 1.986 meta description terpotong keras di 160 char ('…dan seluruh.' / '…Konsultasi' / '…Harga mulai.'), 4.039 tautan 'Se-kategori' ke 26 slug hantu tanpa halaman (404) — seluruhnya diperbaiki deterministik via scripts/fix-katalog-v5-data.mjs + hasil lulus audit ulang 0/0/0.",
        "Meta description v5 dibangun ulang dgn tangga template ≤160 char (kalimat utuh, keyword di depan, tahun 2026, harga 'mulai RpX', brand, provinsi 1.824/1.824 halaman wilayah); 320 deskripsi sehat dipertahankan; manifest halaman-layanan/hasil-produksi.csv diregenerasi sinkron.",
        "Tiga tautan mati lintas-situs terlunasi (crawler 858 URL internal: awalnya 4 target 404): pencarian populer 'Sertifikasi Halal' → /layanan/halal, DPA + newsroom '/privasi' → /kebijakan-privasi (2 file, 3 titik).",
        "Bahasa gerak disatukan ke seluruh halaman layanan: Reveal (IO + CSS compositor-only ~1KB, hormati prefers-reduced-motion) kini hidup di halaman katalog v1 (hero/fitur/syarat/timeline/sidebar) & HubPage (breadcrumb/hero/kartu anggota stagger/FAQ) menyatu dgn katalog v5 — html smooth-scroll motion-safe + micro-interaksi active:scale CTA (dinetralisir utk reduced-motion); verifikasi agent-browser 5 tipe halaman: nol error konsol, reveal menyala saat scroll (beranda 133 elemen, hub 41, detail lama 24, v5 73).",
        "CI guard disk-kecil: knob build PP_PRERENDER_LIMIT (potong daftar prerender per-route utk smoke build; slug sisanya tetap on-demand ISR 300 s) + PP_SMOKE_BUILD=1 (skip output standalone ±2-3 GB + validasi postbuild) — build rilis penuh TIDAK berubah byte-nya.",
        "QA bukti: tsc 0 · eslint 0 · build produksi SUKSES (smoke 1.553 halaman) · crawler 144 URL (nol 500, nol undefined/NaN, nol title kosong di HTML) · audit 858 tautan internal nol mati · verify-roadmap PASS · verify-reminders 82 · verify-onboarding 115 · verify-followup PASS · verify-glossary PASS · prisma contract+db verify PASS (38 tabel) · /sitemap/layanan-v5.xml 2.306 entri · /api/og PNG 1200×630 · /api/health ok.",
      ],
    },
    {
      version: "1.69.0",
      date: "2026-12-18",
      type: "minor",
      name: "Payroll Internal",
      taskId: "101",
      highlights: [
        "ROADMAP-99 langkah 101 PENUH — ERP Modul Payroll & Keuangan Internal (modul kedua FASE 13) hidup di dashboard pusatperizinan.web.id v1.5.0: penggajian bulanan + slip gaji, komisi afiliasi (langkah 77) & bonus tim, biaya operasional, arus kas keluar bulanan — TERPISAH TEGAS dari metrik revenue klien (langkah 67).",
        "Kontrak skema dikelola repo ini: +3 model Payroll — PayrollPeriod (@@unique year+month, siklus forward-only DRAFT → APPROVED → PAID) · Payslip (@@unique period+employee, slipNo unique PS-<tahun>-<bulan>-NNN, baseAmount snapshot salaryBase, bonus/komisi/potongan, totalAmount dihitung server) · InternalExpense (8 kategori + tautan bukti) → 38 model, hash-gate sinkron pola Task 77.",
        "Keamanan & disiplin arsip: RBAC hasRole OWNER/ADMIN/MANAGER + AuditLog tiap tulis; slip terkunci setelah periode APPROVED (edit 409) dan arsip PAID kekal (delete 409); total slip tak pernah dikirim dari client; QA dashboard smoke-payroll 47 PASS/0 FAIL + E2E browser bersih.",
        "Audit bug atas permintaan owner atas basis kedua repo: tsc/eslint 0 kedua repo, verify-roadmap PASS, suite regresi hijau (reminders 82, onboarding 118, followup, smoke prisma8, smoke HRIS 28) — NOL bug pada basis berjalan.",
        "Langkah 100 (ERP HRIS) dicentang PENUH bersama rilis ini: modulnya sudah hidup sejak dashboard v1.4.0 (kontrak + UI + smoke 28 PASS) — kotak roadmap kini beranotasi bukti.",
      ],
    },
    {
      version: "1.68.0",
      date: "2026-12-18",
      type: "minor",
      name: "Sinyal Kepatuhan",
      taskId: "100",
      highlights: [
        "ROADMAP-99 langkah 19 PENUH — mesin reminder kewajiban bulanan via WhatsApp src/lib/obligations.ts: tiap tanggal 1-10, KALENDER KEPATUHAN bulan berjalan (LKPM tgl 10 PP 5/2021, setor PPh 10 hari kerja, SPT Masa PPh 20 hari kerja, SPT Masa PPN akhir bulan, PPh Final UMKM 0,5% tgl 15 UU HPP 15C, BPJS Kesehatan tgl 15 Peraturan 1/2014, LKPM kuartalan Apr/Jul/Okt/Jan, SPT Tahunan OP 31 Mar/badan 30 Apr) dikirim WA ke pool retensi MRR: Lead source trial-kepatuhanpro (bukan CLOSED_LOST) + Subscriber ber-WA — dedupe per nomor ternormalisasi, satu pesan per bulan per nomor.",
        "Jadwal deterministik hari-kerja Mon-Fri dinyatakan jujur tanpa kalender libur nasional (pesan menyebut cek kalender DJP); anti-spam 3 lapis (jendela tgl 1-10, satu/bulan/nomor, kap 25 per denyut); stoplist 'BERHENTI' dicatat tim; CTA audit kepatuhan gratis wa.me ter-prefill (pola onboarding).",
        "Pengirim gateway WA (Fonnte/Wablas via Mission Control → Notifikasi) env-gated fail-closed — tanpa gateway: rencana dihitung, skippedNoChannel dilaporkan, NOL attempt; tiap attempt tercatat NotificationLog (source reminder-bulanan); denyut menyatu detak jantung + cron /api/cron/reminders (Bearer CRON_SECRET, pola P-01/P-02) + tier cron di ROUTE_TIERS + dokumentasi .env.example.",
        "QA suite baru scripts/verify-reminders.ts 82 asersi PASS / 0 FAIL (kalender deterministik & fakta tenggat, render, plan 11 skenario, state IO/korup/versi, stoplist, wiring, integrasi DB fail-closed) + kontrak skema FASE 13 langkah 100 masuk repo ini: +4 model ERP HRIS (Employee, AttendanceRecord, LeaveRequest, EmployeeDocument — patuh UU 13/2003 + UU PDP, data pribadi karyawan akses terbatas) → 35 model, dijalankan bersama rilis dashboard pusatperizinan.web.id v1.4.0 (hash-gate sinkron pola Task 77).",
        "FIX drift: PLATFORM_STATS.prismaModels 30 → 35 (dua drift terdeteksi: ClientUser v1.63.0 tidak pernah dihitung — klaim '30 model' nyatanya 31; kini 35 dgn 4 model HRIS) + daftar model README dilengkapi.",
      ],
    },
    {
      version: "1.67.0",
      date: "2026-12-18",
      type: "minor",
      name: "Company OS",
      taskId: "98",
      highlights: [
        "ROADMAP-99 diperluas 99 → 105 langkah: FASE 13 baru 'ERP & CRM Seluruh Karyawan (Company OS)' langkah 100–105 — ERP HRIS & Organisasi (100), ERP Payroll & Keuangan Internal (101), ERP Operasi & Dispatch Order (102), ERP Pengetahuan & SOP Karyawan (103), CRM Akun Korporat (104), Company OS satu atap RBAC + audit trail (105); modul hidup di dashboard pusatperizinan.web.id (arsitektur Task 75), repo ini tetap pemilik kontrak skema ber-hash-gate (pola Task 77).",
        "Menjawab arahan owner: manajemen untuk seluruh karyawan = ERP (belum pernah ada di peta — kini 4 langkah); CRM sudah lama masuk FASE 8 'Ops, CRM & Automasi Internal' (langkah 61, 65, 66, 87) dan kini diperluas ke akun korporat multi-entitas (langkah 104).",
        "FIX QA: drift hitungan progres roadmap dilunasi — footer mengklaim '57/99' lalu '58/99' padahal kotak nyata 55 ✅ + 1 ⏳; 5 langkah ✅ tanpa anotasi rilis (#23/24/26/27 = v1.5.0 Task 21, #62 = v1.15.0) kini beranotasi; suite penjaga baru scripts/verify-roadmap.mjs (nol dependency) PASS: kontinuitas 1..105, badge/rentang fase/footer = kotak nyata, nol langkah yatim.",
        "Sinkronisasi penuh: badge header Total Langkah 105 · Fase 13 · Strategi 3 Horison H3 + Tabel B Q4 memuat FASE 13 · footer roadmap kini v1.67.0 + progres 55/105 terverifikasi mesin · ver.json regen dari single source of truth.",
      ],
    },
    {
      version: "1.66.0",
      date: "2026-12-18",
      type: "minor",
      name: "Sambutan Otomatis",
      taskId: "97",
      highlights: [
        "ROADMAP-99 langkah 18 PENUH: mesin onboarding email otomatis (src/lib/onboarding.ts) melunasi janji UI landing yang belum pernah dikirim — subscriber Kursus Perizinan 7 Hari kini benar-benar menerima materi: kurikulum 5 email yang mengirim seluruh Hari 1-7 janji UI + bonus (jadwal 0/1/3/5/7 hari, audit kepatuhan gratis sebagai hook CTA tiap email).",
        "Pengirim Resend env-gated fail-closed (pola notify.ts) + state .data/onboarding-state.json atomik (pola coupons.ts, TANPA model Prisma baru — kontrak ter-hash-gate) + audit trail NotificationLog; anti-spam 3 lapis (MIN_GAP 20 jam antar email, retry backoff 6 jam, kap 25 email/denyut) sehingga backlog lama menetes aman.",
        "Berhenti 1 klik sesuai janji UI: GET /api/unsubscribe (anti user-enumeration) → halaman /berhenti-kursus noindex; re-pendaftaran eksplisit = konsen baru (kursus mulai ulang); cron GET/POST /api/cron/onboarding fail-closed Bearer CRON_SECRET (pola P-01/P-02) + sweep onboarding menyatu detak jantung (try/catch terpisah).",
        "Bonus PDF nyata: public/checklist-47-izin.pdf — Checklist 47 Izin per Sektor (8 sektor) dari item katalog NYATA situs, generator reproducible scripts/gen-checklist-47.py — janji UI 'Bonus Hari ke-8: Template Checklist 47 Izin per Sektor (PDF)' TERPENUHI.",
        "QA: scripts/verify-onboarding.ts 118 PASS / 0 FAIL (kurikulum paritas UI, render, jadwal deterministik, state IO, wiring, PDF, integrasi DB ringan + cleanup); tsc 0, eslint 0, build SUCCESS, E2E penuh (subscribe→state→attempt→unsub→cron 401/200→PDF), regresi 12 suite hijau.",
      ],
    },
    {
      version: "1.65.0",
      date: "2026-12-18",
      type: "minor",
      name: "Asisten Perizinan RAG",
      taskId: "96",
      highlights: [
        "ROADMAP-99 langkah 54 PENUH: engine RAG baru src/lib/rag.ts — korpus pengetahuan 2.791 dokumen (1.018 layanan orderable PACKAGES+KATALOG v2/v3 + 1.559 kode KBLI 2025 dgn deskripsi/cakupan/keywords + 214 istilah glosarium dgn definisi & dasar hukum), indeks in-memory lazy singleton, nol IO, nol biaya API.",
        "Retrieval deterministik: tokenizer Indonesia + stopword domain + kamus sinonim kurasi 100+ entri (skincare→BPOM kosmetik, kafe→kedai minuman, dll) + toleransi typo Levenshtein + bonus frasa — latensi terukur rata-rata ±10 ms (max 14,2 ms), kueri sama → hasil identik (tie-break urutan korpus stabil).",
        "Chat RIZKI 3.0 (POST /api/chat): blok 'SUMBER PENGETAHUAN SERVER (RAG)' menyuntikkan 8 layanan + 6 KBLI + 4 glosarium paling relevan ke system prompt tiap giliran, lengkap kode/harga/duration/link checkout server-truth + 6 ATURAN GROUNDING — model WAJIB mengutip sumber [Sx]/[Kx]/[Gx] dan dilarang mengarang kode di luar blok (E2E: jawaban memuat sitasi & harga persis).",
        "Anti-halusinasi 4 lapis: (1) grounding rules di prompt, (2) link /checkout?paket= tervalidasi PACKAGES/katalog (warisan v1.45.0), (3) BARU: link /kbli/ & /glosarium/ tervalidasi slug-set resmi — slug fiktif dilucuti jadi teks, (4) BARU: kode KBLI berkonteks ('KBLI 99999') wajib ada di 1.559 kode resmi — kode fiktif diganti 'dari tim kami', angka tanpa konteks tak tersentuh.",
        "verify-rag.ts baru: 34 asersi PASS — integritas korpus (kode KBLI unik 1.559/1.559), kualitas retrieval 8 kueri populer, kontrak blok grounding, sanitizer 4 jalur, determinisme & latensi; FIX checker stale verify-order-cta.ts (afterInteractive→lazyOnload+consent, sinkron Task 80) sehingga suite QA tak false-fail lagi.",
      ],
    },
    {
      version: "1.64.0",
      date: "2026-12-18",
      type: "minor",
      name: "Ketentuan Refund Berjenjang & Dewan Pakar",
      taskId: "95",
      highlights: [
        "Instruksi owner (Role Activation v2.1) dirilis dari seksi [Unreleased]: /ketentuan-refund — kebijakan pengembalian dana resmi v2.1 FINAL dengan peta 5 tier (paling cepat 45 Hari Kerja Tier 1 → paling lama 24 bulan kalender Tier 5), naskah lengkap 14 pasal, prosedur klaim 5 langkah, FAQ 6 Q&A (JSON-LD FAQPage sinkron), dan dasar hukum terverifikasi via JDIH/BPK (UUPK 8/1999, KUHPerdata, PP 80/2019 Pasal 69-74, Permendag 19/2026, dll).",
        "/dewan-pakar — halaman role activation: 46 domain kepakaran lintas bidang (hulu ke hilir), 46 kursi spesialisasi hukum, protokol kerja 6 langkah, transparansi kapasitas (kerangka analisis, bukan klaim jumlah advokat nyata).",
        "/garansi & /syarat-ketentuan direvisi: klaim lama 'refund maks. 7 hari kerja' dihapus seluruhnya — pencairan mengikuti tier Ketentuan Refund (garansi disetujui = Tier 1); SLA 3-5 hari kerja eksplisit hanya pemeriksaan administratif/konfirmasi penerimaan klaim (BUKAN putusan refund, BUKAN pencairan dana).",
        "Footer (COMPANY_LINKS + baris legal) + /sitemap/static.xml menambah kedua rute; QA terverifikasi ulang sesi ini: tsc 0 error, halaman 200, konten 5 tier + 140 rujukan pasal + prosedur klaim + FAQ, nol residu janji refund cepat.",
        "Task 95 = stamping rilis: fitur tertanam lengkap di repo namun tertahan tanpa nomor versi/worklog — kini dibukukan sesuai konvensi 1 task = 1 versi.",
      ],
    },
    {
      version: "1.63.0",
      date: "2026-12-16",
      type: "minor",
      name: "Portal Klien — Satu Akun Semua Layanan",
      taskId: "94",
      highlights: [
        "ROADMAP-99 langkah 51: akun klien tanpa gateway — login nomor WhatsApp + password, satu akun menampung SEMUA pesanan yang cocok dengan nomor itu (Order.customerPhone terindeks): NIB, Halal, PayrollPRO, semua layanan otomatis tersambung.",
        "Model ClientUser baru di contract.prisma (phone unique, passwordHash scrypt) — migrasi prisma db init advanced-ref terverifikasi; delegasi db.clientUser didaftarkan di MODEL_NAMES.",
        "client-auth.ts: password di-hash scrypt bawaan Node (salt acak 16 byte, timing-safe compare) — TANPA dependency baru; token sesi = HMAC-SHA256 terikat userId dgn expiry 30 hari, cookie httpOnly sameSite lax, pola teruji admin-auth.",
        "4 API: /api/portal/register · login (pesan error generik anti user-enumeration) · logout · me (profil + riwayat 100 pesanan + OrderEvent timeline); semua di-balut tier rate-limit (auth = write ketat, me = read).",
        "/portal (form masuk/daftar dua-tab, noindex) + /portal/dashboard (riwayat server-truth + status badge LUNAS/MENUNGGU + rupiah + timeline OrderEvent + tautan halaman bayar; guard cookie server-side redirect); pintas dari footer.",
        "E2E browser: daftar → normalisasi 0812→62812 ✓; dashboard menampilkan pesanan uji INV-20261216-TEST01 LUNAS Rp 455.000 ✓; tanpa sesi → redirect ✓; login salah → pesan generik ✓; duplikat → 409 ✓. Data uji dihapus setelah QA.",
      ],
    },
    {
      version: "1.62.0",
      date: "2026-12-16",
      type: "minor",
      name: "Bahasa Utuh — Seksi Pajak & PMI untuk 28 Bahasa",
      taskId: "93",
      highlights: [
        "ROADMAP-99 langkah 90 PENUH: debt 896 kunci (seksi Jasa Perpajakan + Penempatan PMI, 32 kunci × 28 bahasa) DILENGKAPI — 30 bahasa × 178 kunci kini utuh, tidak ada lagi fallback id untuk seksi itu.",
        "File baru src/lib/i18n/translations-missing.ts (typed per-partisi A-D mengikuti kamus lama) + merge NON-DESTRUKTIF di ensureTranslations (dict partisi selalu menang); skrip QA di-update dgn merge yang sama — satu sumber kebenaran.",
        "Terminologi dijaga: nama sistem & lembaga tidak diterjemahkan (NPWP, Coretax DJP 2025, BNSP, SISKOP2MI, PPTKIS, LPK, G2G, tiket BI), nomor regulasi ditulis gaya lokal (UU No. 18/2017 → Law No. 18/2017 / Закон 18/2017 / و Gesetz…), angka pajak (0,5%/2%/bulan) utuh.",
        "QA akhir: HARD-FAIL 0 · KOSONG 0 · KUNCI-HILANG 0 · ANCHOR-HILANG 0 · PLACEHOLDER 0; sisa 59 REVIEW-SERUMPUN (jv 44 + ms 15 — bahasa serumpun dgn kesamaan leksikal wajar) + 5 kognat di-whitelist terverifikasi (Gratis = es/it/nl, Kalkulator = pl/ms) — dilaporkan transparan utk review manusia, bukan disembunyikan.",
        "E2E browser: ?lang=zh — seksi Pajak tampil berbahasa China (税务, Coretax) + seksi PMI (劳工) + navTax ✓.",
      ],
    },
    {
      version: "1.61.0",
      date: "2026-12-15",
      type: "minor",
      name: "QA 30 Bahasa & SOP Internal",
      taskId: "92",
      highlights: [
        "ROADMAP-99 langkah 90: sistem QA terjemahan 30 bahasa — scripts/qa-translations.ts (paritas kunci, string kosong, placeholder, deteksi belum-terjemahan, anchor terminologi hukum/merek dgn word-boundary + kebijakan transliterasi RTL) menemukan 1.321 pelanggaran NYATA di audit pertama.",
        "Diperbaiki: BUG UI — 349 nilai string kosong lolos fallback provider ('' ≠ nullish) sehingga bisa menampilkan teks blank; t() kini memperlakukan kosong = hilang (fallback id, satu perubahan mencegah seluruh kelas bug). 4 nilai sitemapTHigh (ja/tr/ko/pa) menghilangkan merek PusatPerizinan.com → dikembalikan. 1 nilai fa servicesT2 kosong → dilengkapi dgn mirror struktur id.",
        "Debt terdokumentasi jujur: 896 kunci (seksi Pajak & PMI, 32 kunci × 28 bahasa) ber-fallback id by design (konsisten dgn hreflang id-kanonik) — tercatat di output QA; 55 jv identik dgn id. HARD-FAIL = 0 (placeholder 0 · anchor 0 · kosong 0).",
        "Langkah 63 lanjutan: /webmaster/sop — dokumen SOP internal RAHASIA (noindex/nofollow, off-sitemap): alur kerja T0-T5 per 6 lini layanan (angka SLA disinkronkan dgn /sla), 4 template pesan WhatsApp klien (WA-1 s.d. WA-4 dgn aturan placeholder), checklist QA serah terima 10 titik versi staf, eskalasi internal + daftar 'yang TIDAK boleh'; pintas dari panel /webmaster.",
      ],
    },
    {
      version: "1.60.0",
      date: "2026-12-15",
      type: "minor",
      name: "Halus & Nyaman — Mode Gelap, WCAG AA & Micro-interactions",
      taskId: "91",
      highlights: [
        "ROADMAP-99 langkah 56: mode gelap penuh sitewide — palet .dark oklch lengkap (sudah ada) kini dikawal: skrip inline anti-FOUC di <head> (localStorage pp-theme → prefers-color-scheme → colorScheme native), ThemeToggle (desktop + menu mobile header, ikon Sun/Moon dgn aria-pressed), persistensi lintas halaman; DARK SWEEP CSS satu blok memetakan ±1.600 kelas hardcode terang (bg-white, text-stone-*, emerald/amber/red solid & soft) di 40+ file ke token dark — semua halaman ikut gelap tanpa edit massal; teks dekoratif di permukaan gelap by-design dibiarkan asli.",
        "Audit WCAG AA terukur: scripts/wcag-contrast.py menghitung rasio kontras oklch→sRGB 20 pasangan token (light+dark) — 18 lulus langsung, 2 pasang marginal mode terang (primary 4.30/4.42) diperbaiki dgn emerald digelapkan tipis → 20/20 PASS AA (≥4.5). Skip-link keyboard '#konten-utama' + main landmark target + focus-visible sudah ada.",
        "Micro-interactions ringan (semua transform/opacity — GPU, hormat prefers-reduced-motion global): html.theme-anim transisi warna 180ms HANYA saat saklar tema berpindah lalu dilepas (nol biaya permanen); .hover-lift (naik 3px + bayangan, pasangan dark) pada kartu SLA/afiliasi/ekspansi; active:scale-[0.97] seluruh Button sitewide; ScrollProgress bar baca 2px gradient (rAF + scaleX); infra lama (fade-up hero, io-reveal stagger --d, aurora, WA ping) diverifikasi tetap utuh.",
        "E2E browser: klik toggle → .dark + localStorage tersimpan; reload → tetap gelap (persist); toggle balik → terang; /paket gelap (kartu bg-white termapping ke token card); body/hero/kartu terverifikasi computed style.",
      ],
    },
    {
      version: "1.59.0",
      date: "2026-12-15",
      type: "minor",
      name: "Program Afiliasi — Komisi 10–15% & Atribusi 90 Hari",
      taskId: "90",
      highlights: [
        "ROADMAP-99 langkah 77: program afiliasi/referral — src/lib/referral.ts (klik ?ref=KODE → localStorage pp-ref-v1, masa geser 90 hari standar industri, klik terakhir menang antar kode) + RefCapture dipasang sitewide di layout (trackEvent referral_capture).",
        "Atribusi server: /api/payment/create menerima field opsional referral (validasi format 3-24 alfanumerik; format invalid DIABAIKAN — bukan error) dan mencatat 'Ref: KODE' di catatan pesanan — TERBUKTI di DB: 'Kupon: TUTUPTAHUN (−Rp 45.500) · Ref: BUDIUMKM' (gabung rapi dengan kupon langkah 11; tanpa ubah skema — gate hash kontrak lintas-repo aman).",
        "Halaman /afiliasi: 4 kartu keunggulan (komisi 10-15% / atribusi 90 hari / dibayar bulanan / tanpa biaya & target) + generator tautan afiliator (kode → tautan beranda + 6 paket populer siap-salin via clipboard) + pendaftaran via jalur leads resmi (source afiliasi) + FAQ 5 (perhitungan, rekap komisi, batasan iklan berbayar, minimum pencairan Rp 250rb); footer 'Program Afiliasi'. Dashboard afiliator self-service menyusul bersama portal akun klien (langkah 51) — atribusi sudah terekam tertulis di setiap pesanan sejak sekarang.",
        "E2E browser: ?ref=BUDIUMKM → localStorage tersimpan; /afiliasi daftar → 'Pendaftaran terkirim'; generator → tautan ber-tag beranda & per-paket tampil; checkout mengirim referral ke /api/payment/create (terverifikasi di DB).",
      ],
    },
    {
      version: "1.58.0",
      date: "2026-12-15",
      type: "minor",
      name: "Perasaan Cepat — Skeleton, Empty States & CWV",
      taskId: "89",
      highlights: [
        "ROADMAP-99 langkah 59: skeleton loading & empty states menyeluruh — KBLI recommender: skeleton 4 kartu (layout sama dengan hasil) selagi fetch + empty state 0 hasil (SearchX + ajakan deskripsi spesifik → /kbli & konsultasi) + aria-live di counter hasil; status pesanan: spinner diganti skeleton sesuai bentuk akhir (header, badge status, aksi — aria-busy); checkout: skeleton grid metode pembayaran selagi config dimuat (hilang sendiri di mode demo/manual).",
        "ROADMAP-99 langkah 75: CWV targeted — width/height eksplisit di 28 <img> logo (26 halaman layanan/KBLI + media-kit + not-found) untuk CLS nol; preconnect GA4+Clarity+wa.me terverifikasi sudah terpasang sejak sesi PERF-10; audit PSI penuh (LCP < 2,5 s semua template) butuh URL produksi — didokumentasikan jujur di tick roadmap.",
      ],
    },
    {
      version: "1.57.0",
      date: "2026-12-15",
      type: "minor",
      name: "SLA Terukur & Lini Ekspansi — Payroll, HR, Legal Retainer",
      taskId: "88",
      highlights: [
        "ROADMAP-99 langkah 63: halaman /sla — tabel SLA 7 lini layanan (respons awal / deliverable / update; angka SAMA dengan janji di checkout ≤15 mnt, kepatuhan ≤30 mnt, enterprise ≤15 mnt kontrak) + tahapan standar T0-T5 (konsisten skema refund) + checklist QA 10 titik sebelum serah terima (verifikasi keaslian di portal instansi, kalender kewajiban, briefing penggunaan, arsip 90 hari, konfirmasi tertulis) + jalur eskalasi L1→L2→L3 dengan penalti & CTA eskalasi; footer 'SLA & Standar Layanan'.",
        "ROADMAP-99 langkah 81: ekspansi lini layanan (naikkan LTV per klien) — kategori baru 'ekspansi' di pricing.ts + PAKET_LABEL + COMPLEMENT upsell: PayrollPRO Bulanan (Rp 1,25jt, ≤10 karyawan: slip gaji, BPJS TK+Kes, PPh 21), HR Retainer (Rp 2,15jt: kontrak kerja, handbook, SOP HR, kepatuhan UU 13/2003 jo. UU Cipta Kerja & PP 35/2021), Legal Retainer (Rp 4,75jt: review kontrak tanpa kuota halaman, legal opinion, somasi, pendampingan negosiasi); strip 'Baru — Ekspansi' di /paket; otomatis mengalir ke checkout, search index & JSON-LD Offer.",
      ],
    },
    {
      version: "1.56.0",
      date: "2026-12-15",
      type: "minor",
      name: "Platform Tangguh — PWA Offline, DPA, Lighthouse CI & Voice Search",
      taskId: "87",
      highlights: [
        "ROADMAP-99 langkah 57: PWA installable + offline shell — service worker baru public/sw.js (navigasi network-first fallback /offline.html; aset immutable stale-while-revalidate; API & segala non-GET network-only), registrasi SwRegister HANYA di production build (HMR dev aman), halaman offline.html berbahasa Indonesia bergaya brand; manifest sudah ada sejak lama kini punya pendamping nyata.",
        "ROADMAP-99 langkah 74: halaman legal /dpa — Perjanjian Perlindungan Data kerangka pengendali-prosesor UU PDP Art. 20-26 (7 pasal) + tabel 5 sub-prosesor aktif (GA4/Clarity fail-closed, gateway pembayaran tanpa simpan kartu, IndexNow tanpa data pribadi, WhatsApp) konsisten Kebijakan Privasi v2.1; jalur 'Minta DPA Tertandatangani' via WA + e-signature (langkah 14); footer +1 link.",
        "ROADMAP-99 langkah 76: Lighthouse CI — .github/workflows/lighthouse.yml (workflow_dispatch + mingguan Senin, sengaja bukan per-push agar CI utama tetap ramping) + lighthouserc.json audit 4 halaman kunci (/, /kbli, /kepatuhan-pro, /kalkulator-kebutuhan) dengan ASSERTION ERROR bila performance/accessibility/best-practices/seo < 90.",
        "ROADMAP-99 langkah 88: voice search Bahasa Indonesia — tombol mic di dialog pencarian (Web Speech API id-ID, dictation → isi query → cari otomatis), progressive enhancement (tombol tersembunyi bila browser tidak mendukung), trackEvent voice_search; 100% client-side tanpa biaya.",
      ],
    },
    {
      version: "1.55.0",
      date: "2026-12-15",
      type: "minor",
      name: "Solusi Industri & Newsroom Regulasi",
      taskId: "86",
      highlights: [
        "ROADMAP-99 langkah 20: 5 landing vertikal industri — /solusi (hub crawl) + /solusi/{konstruksi,fnb,klinik,logistik,digital} (SSG generateStaticParams): 3 pain point khas per industri + rekomendasi layanan yang DI-RESOLVE dari katalog resmi via kode (24 kode terverifikasi, harga & slug server-truth, bukan hardcode) + estimasi total paket inti + kewajiban pasca-terbit + FAQ 3 dengan JSON-LD (Service AggregateOffer + FAQPage); footer 'Solusi per Industri'.",
        "ROADMAP-99 langkah 36: newsroom regulasi /newsroom — 8 regulasi yang PALING mengenai klien (UU PDP 27/2022, PP 80/2019 PMSE, UU 8/1999, UU 25/2009, Permeninvest/BKPM 5/2025 OSS-RBA, Peraturan BPS 7/2025 KBLI 2025, Permendag 19/2026, UU 6/2023 Cipta Kerja) — semuanya sudah dikutip di halaman legal situs; tautan ke PENCARIAN JDIH/BPK (selalu valid, bukan deep-link yang bisa mati); dampak praktis bahasa awam + halaman internal tempat regulasi diterapkan; form langganan alert via /api/subscribe (jalur subscriber resmi); footer 'Newsroom Regulasi'.",
      ],
    },
    {
      version: "1.54.0",
      date: "2026-12-15",
      type: "minor",
      name: "Gratis untuk Mencoba — Trial 7 Hari & Enterprise Plan",
      taskId: "85",
      highlights: [
        "ROADMAP-99 langkah 17: trial 7 hari KepatuhanPRO tanpa kartu — komponen TrialKepatuhan di /kepatuhan-pro (CTA hero 'Coba 7 Hari Gratis'): pilih paket trial Starter/Growth → registrasi via jalur leads resmi /api/leads (source trial-kepatuhanpro, server-truth di pipeline CRM) → status trial localStorage pp-trial-v1 ('hari X dari 7' + tanggal berakhir); transparan: kartu TIDAK diminta, hari ke-7 tim kirim tautan pembayaran bulan pertama — tanpa konfirmasi berhenti otomatis tanpa tagihan (auto-charge penuh menyusul bersama gateway owner, langkah 1/2).",
        "ROADMAP-99 langkah 21: Enterprise plan — paket baru 'kepatuhan-enterprise' Rp 12,5jt/bln (kontrak tahunan) di pricing.ts: SLA terukur dalam kontrak (respons ≤15 mnt + eskalasi), invoicing termin 2×/bulan per PO, dedicated account manager senior, multi-entitas ≤5 badan usaha, laporan siap-audit/due diligence; section khusus di /kepatuhan-pro (4 value props + CTA /checkout?paket=kepatuhan-enterprise); otomatis masuk PACKAGES → /paket, checkout, search index, JSON-LD Offer.",
      ],
    },
    {
      version: "1.53.0",
      date: "2026-12-15",
      type: "minor",
      name: "Checkout Sekali Jalan — Profil Tersimpan",
      taskId: "84",
      highlights: [
        "ROADMAP-99 langkah 9 (P1): checkout 1 halaman + profil tersimpan untuk repeat order — checkout memang sudah satu halaman sejak awal; yang dilunasi: PROFIL. src/lib/profil.ts (client, localStorage 'pp-profil-v1': name/phone/email/notes/namaUsaha/savedAt; load/save/clear) + integrasi checkout-client: autofill saat mount (bidang kosong diisi dari profil), banner 'Data diisi otomatis dari profil tersimpan di perangkat ini' dengan tombol 'Lupakan data saya' (hapus instan — UU PDP friendly, data tak pernah jadi entitas server), field baru 'Nama badan usaha (opsional)' dengan autoComplete=organization (ikut ke catatan pesanan: 'Badan usaha: X'), opt-in 'Simpan data pemesan di perangkat ini' (default ON) menyimpan profil di jalur sukses SEBELUM redirect gateway, autoComplete HTML standar (name/tel/email), trackEvent profil_autofill/profil_saved/profil_cleared.",
        "E2E terverifikasi browser: isi form → pesan (mode demo INV-...) → profil tersimpan → kembali ke /checkout → banner muncul + seluruh bidang terisi otomatis.",
      ],
    },
    {
      version: "1.52.0",
      date: "2026-12-15",
      type: "minor",
      name: "Perangkat Konversi — Kalkulator Kebutuhan, Template Dokumen & Media Kit",
      taskId: "83",
      highlights: [
        "ROADMAP-99 langkah 37: kalkulator interaktif BARU /kalkulator-kebutuhan — wizard 4 pertanyaan (bentuk usaha, sektor, skala, alamat) → 3 rekomendasi layanan katalog + estimasi total fee jasa; skor deterministik via profil kata kunci atas 1.518 item KATALOG_V2/V3 di src/lib/wizard-kebutuhan.ts (nama ×3, deskripsi ×1, diversifikasi kategori, fallback NIB/konsultasi); harga server-truth via POST /api/wizard-kebutuhan (tier read) — hasil bisa langsung masuk keranjang; FAQ JSON-LD; melengkapi /kalkulator (biaya single) & /kalkulator-pajak.",
        "ROADMAP-99 langkah 42: /template-dokumen — 3 template gratis auto-fill: checklist dokumen pengurusan per layanan (24 layanan terkurasi server-side dari requirements katalog), surat pernyataan kepemilikan usaha, dan kuitansi jasa dengan konverter angka→terbilang Indonesia; semua diproses 100% di perangkat (tanpa upload server), cetak via iframe tersembunyi (anti popup-blocker) + salin teks; disclaimer jelas + CTA konsultasi.",
        "ROADMAP-99 langkah 49: /media-kit — halaman pers resmi: fakta kunci terukur dari TRUST_METRICS (klien, izin, rating, jangkauan, katalog, KBLI), boilerplate siap salin, identitas visual (logo PNG terang/gelap + kode warna brand), badan usaha & kantor, kontak pers; footer +3 link baru (Template Dokumen, Kalkulator Kebutuhan, Media Kit).",
      ],
    },
    {
      version: "1.51.0",
      date: "2026-12-15",
      type: "minor",
      name: "Navigasi Mobile & Percobaan — Bottom Nav & A/B Testing",
      taskId: "82",
      highlights: [
        "ROADMAP-99 langkah 60: bottom navigation ala mobile-app di breakpoint <md — 5 slot (Beranda/Katalog/Paket/Konsultasi/WhatsApp), state aktif per path, safe-area iOS (env(safe-area-inset-bottom)), spacer anti-konten-tertutup, sembunyi di /checkout & /admin & /webmaster, trackEvent whatsapp_click dari slot WA; FloatingWhatsApp dinaikkan bottom-[4.75rem] di mobile agar tidak bertabrakan (md:bottom-6 tetap).",
        "ROADMAP-99 langkah 16: framework A/B testing ringan src/lib/ab.ts — penetapan varian deterministik FNV-1a atas UID anonim localStorage (pp-uid) + id eksperimen (stabil lintas muat, nol flicker acak), hook useAbVariant SSR-safe (kontrol sebelum mount — anti hydration mismatch), event ab_view sekali per sesi + ab_convert; EKS PERIMEN PERTAMA live: label CTA form hero 'hero-cta-label' (kontrol vs 'Minta Estimasi Harga — Gratis') dengan konversi terukur via generate_lead — analisis di GA4 Explorations; GrowthBook/Edge Config menyusul bila traffic membesar.",
      ],
    },
    {
      version: "1.50.0",
      date: "2026-12-15",
      type: "minor",
      name: "Temukan & Pahami — Search Universal & Rekomendasi KBLI",
      taskId: "81",
      highlights: [
        "ROADMAP-99 langkah 53: search universal di header — dialog cmdk (⌘K/Ctrl+K) + trigger desktop (xl:flex) & mobile (xl:hidden), debounced 250 ms ke GET /api/search (tier read, no-store); index memori src/lib/search-index.ts menyatukan 13 paket + 1.518 layanan katalog + 1.559 kode KBLI tanpa IO/DB; TYPO TOLERANCE 3 lapis (prefix, substring token, Levenshtein terpotong ≤1/2/3 utk token ≥5/8/10 huruf — 'ptperorangn' tetap ketemu); hasil tergrup (Paket/Layanan/KBLI) dengan harga & hint; dialog memakai Dialog+Command manual shouldFilter={false} (ranking server, bukan filter cmdk lokal); hasil terpopuler saat kosong; trackEvent site_search_click.",
        "ROADMAP-99 langkah 55: rekomendasi KBLI cerdas — pengguna menulis deskripsi usaha bebas ('jualan kopi kecil-kecilan di Bandung') → 3-5 kode KBLI relevan: POST /api/kbli-recommend (tier read) memakai tokenizer Bahasa Indonesia + stopword + kamus sinonim kurasi (60+ kata percakapan → istilah KBLI) + bonus kode langsung; widget src/components/catalog/kbli-recommender.tsx di /kbli (contoh klik, alasan pencocokan transparan, badge risiko, tip kombinasi KBLI); deterministik & nol biaya — jalur AI penuh tetap via /roadmap.",
      ],
    },
    {
      version: "1.49.0",
      date: "2026-12-15",
      type: "minor",
      name: "Transparansi Patuh PDP — Status Publik & Cookie Consent",
      taskId: "80",
      highlights: [
        "ROADMAP-99 langkah 71: halaman status publik /status — 5 komponen (Database PostgreSQL, Gateway Pembayaran, Notifikasi ops Telegram/WA, IndexNow, penjaga endpoint cron) dievaluasi LIVE saat halaman dimuat (force-dynamic, bukan cache); GET /api/health JSON untuk uptime monitor eksternal (200 sehat / 503 terdegradasi); GET /api/cron/uptime fail-closed CRON_SECRET → alert Telegram env-gated dengan dedup 30 menit per komponen; mesin tunggal src/lib/uptime.ts; tautan 'Status Sistem' di footer; noindex agar indeks SEO tetap.",
        "ROADMAP-99 langkah 72: banner persetujuan cookie UU 27/2022 (PDP) sitewide — 'Terima Semua' / 'Hanya Esensial', keputusan di localStorage pp-consent-v1 + CustomEvent live (banner menutup tanpa reload), tunda tampil 1,2 detik demi LCP, sembunyi di /admin & /webmaster.",
        "GA4 + Microsoft Clarity kini fail-closed DI BELAKANG persetujuan: tanpa keputusan → nol script pihak ketiga dimuat; loader gtag.js hardcode di root layout (dobel loader era PERF-10) dihapus — pemuatan kini tunggal via <Analytics/> setelah consent, tetap lazyOnload (CWV terjaga); dataLayer stub di <head> dipertahankan agar event yang lebih dulu tetap antre & replay.",
        "Kebijakan Privasi v2.1: seksi 'Cookie, LocalStorage & Teknologi Serupa' direvisi (id+en) — membedakan penyimpanan esensial (pp-lang, pp-cart-v1, pp-consent-v1) vs analitik opsional, cara mengubah keputusan; PRIVACY_VERSION 2.0 → 2.1, tanggal kebijakan 15 Desember 2026.",
        "ROADMAP-99 langkah 73 dicentang retroaktif (koreksi pencatatan): /ketentuan-refund + checkbox persetujuan checkout sudah terpenuhi pada rilis sebelumnya — kotaknya terlewat karena rilis masuk seksi [Unreleased] tanpa bump SemVer; WORKLOG Task 71 sudah mencatatnya.",
      ],
    },
    {
      version: "1.48.0",
      date: "2026-12-15",
      type: "minor",
      name: "Perisai API Total — Rate Limit Semua /api/*",
      taskId: "79",
      highlights: [
        "ROADMAP-99 langkah 70: rate limiting diperluas dari 5 endpoint (Task 76) menjadi PERISAI SEMUA /api/* — tabel tier terpusat API_TIER_LIMITS di src/lib/api-rate-limit.ts: ai 10 (chat/roadmap/license-checker/document-checker), restricted 10, indexnow 10, write 12 (payment/create, demo-pay, refund, subscribe, signature, leads, coupon), read 60 (config, service-resolve, status, activity, stats, og, health), cron/internal/webhook 120, beacon 300 (vitals) — request/menit/IP, sliding window in-memory (pola repo; multi-replika nanti → Redis).",
        "Guard satu baris enforceRateLimit(pathname) terpasang di 25 handler route dinamis; 5 endpoint ber-guard lama kini membaca limit dari tabel terpusat (nol drift, nol dobel hitung); route force-static (kbli-index, katalog-merger-data, sitemap-index, version) dieksekusi saat build sehingga tidak berjalan per-request — tidak dipasangi guard; /api/rekrutmen/final-test mempertahankan limiter lokalnya sebagai defense-in-depth.",
        "Respons throttle standar HTTP 429 + Retry-After + X-RateLimit-Limit-Per-Minute, body JSON aman untuk semua konsumen (browser, gateway, monitor).",
      ],
    },
    {
      version: "1.47.0",
      date: "2026-12-15",
      type: "minor",
      name: "Mesin Promo — Kupon Flash Sale & Upsell Cerdas",
      taskId: "78",
      highlights: [
        "ROADMAP-99 langkah 11: kupon & flash sale engine server-only src/lib/coupons.ts — kode promo dengan jendela waktu (startsAt/endsAt → countdown di checkout), kuota total per kode tersimpan .data/coupon-usage.json (tulis atomik tmp+rename, idempoten per orderNo), scope per kategori paket / id paket / prefix kode katalog v1-v3, minAmount, maxDiscount, saklar aktif — owner mengubah kupon tanpa deploy database (skema contract.prisma TIDAK tersentuh, hash-gate lintas repo aman).",
        "Anti-tamper penuh: validasi + perhitungan diskon SELALU server-side di /api/payment/create (kupon dikirim hanya sebagai kode; invalid/expired/kuota-habis/out-of-scope = HTTP 400 dengan alasan berbahasa Indonesia — tidak ada diskon diam-diam); endpoint pratinjau POST /api/coupon/validate me-resolve ulang harga tiap item via pricing.ts/service-order.ts; kupon tercatat di notes order ('Kupon: CODE (−Rp N)') untuk visibilitas ops.",
        "UI checkout: input kode promo + badge diskon berlabel, countdown berjalan (client-only, anti SSR mismatch), sisa kuota, total bayar setelah kupon, revalidasi senyap saat keranjang berubah (kupon out-of-scope dilepas otomatis dengan pesan); 3 kupon starter: TUTUPTAHUN (10%, maks Rp500rb, kuota 100), UMKM150 (Rp150rb untuk NIB/SS/PT Perorangan, kuota 50), BADANUSAHA15 (15% CV/PT, maks Rp1jt, kuota 20).",
        "ROADMAP-99 langkah 13: upsell cerdas 'Klien seperti Anda juga mengambil…' — src/lib/upsell.ts deterministik FNV-1a (pola social-proof.ts) dengan peta pelengkap antar-kategori; 2 kartu rekomendasi (Pilih / +Keranjang) otomatis mengecualikan item terpilih & isi keranjang; harga tampilan selalu di-resolve ulang server.",
      ],
    },
    {
      version: "1.46.0",
      date: "2026-12-14",
      type: "minor",
      name: "Hemat & Ramping — Selective Prerender, ISR & Webhook Penuh",
      taskId: "77",
      highlights: [
        "P2 selective prerender (inti rencana optimasi audit): generateStaticParams katalog /layanan dipangkas dari ±9.900 path (matriks wilayah/kota/VO/negara dibakar penuh tiap build, ±20 GB artefak) menjadi ±1.300 inti SEO (induk layanan + hub kategori/wilayah/kota + 1.000 katalog v2/v3) — halaman matriks kini on-demand + ISR revalidate 300 s; URL, metadata & sitemap tidak berubah, build turun dari ±29 GB ke proyeksi ±7-10 GB.",
        "P1 payload: index /kbli tidak lagi mengirim 1.559 kartu sebagai props RSC (±700 KB per muat) — data berat kini via /api/kbli-index (statis + cache 1 hari) dengan skeleton loading + seksi peta 21 seksi server-rendered untuk jalur crawl; /katalog-merger JSON ±1,3 MB juga pindah ke fetch on-demand (/api/katalog-merger-data), shell halaman tetap SSR penuh.",
        "P0 fondasi terukur: package-lock.json KINI di-commit (P-08 — build reproducible, dulu lockfile diabaikan sehingga npm install resolve versi drift = gagal acak di Hostinger/CI); script build-report.mjs mencatat jumlah halaman diprerender + ukuran .next pasca-build; .env.example + CSP_REPORT_ONLY & NEXT_CPU_COUNT.",
        "Hardening webhook & cron: /api/internal/revalidate kini ber-whitelist seksi (P-03 — Bearer bocor pun tak bisa merusak cache path arbitrer) + logging; endpoint cron (followup/recovery/seo-ping) fail-closed saat CRON_SECRET kosong (P-01, dulu terbuka) dan menyukai header Bearer di atas query ?secret= (P-02) dengan deprecation log.",
        "Lintas-repo (P6): contract.prisma kini byte-identik dengan dashboard (komentar role 7 akun + koreksi 19→17 register terukur dari MO_REGISTERS) + CI hash gate dua arah mencegah drift kontrak database; workflow CI juga diperbaiki (pull_request branches yang rusak).",
      ],
    },
    {
      version: "1.45.0",
      date: "2026-12-13",
      type: "minor",
      name: "Perisai Publik — Keamanan, Anti-Drift & Sinkronisasi",
      taskId: "76",
      highlights: [
        "FIX KEAMANAN: kredensial HRD literal \"PPZ2026\" dihapus dari /api/rekrutmen/final-test (dulu ter-commit di kode publik — siapa pun bisa menarik PII kandidat); kini env REKRUTMEN_HRD_KEY minimal 12 karakter + perbandingan timing-safe, tanpa fallback ADMIN_PASSWORD.",
        "Hardening publik: rate limit per-IP pada 5 endpoint (chat 10, roadmap 10, license-checker 8, document-checker 6, IndexNow 10 per menit — HTTP 429 + Retry-After); kebocoran memori /api/chat ditutup (Map sesi kini di-evict FIFO maks 400 sesi).",
        "Anti-drift harga: prompt konsultan AI kini membangun blok bundle & matriks IATA dari IATA_BUNDLES/IATA_PRODUCTS saat runtime (dulu hardcode di prompt — pasti drift saat harga berubah); STATE.md dikoreksi (harga bundle salah Rp 500.000).",
        "Race condition webhook order ditutup: applyOrderStatus kini update transaksional bersyarat (bukan find-then-update yang bisa lost-update saat webhook PAID/EXPIRED datang bersamaan).",
        "Sinkronisasi versi total: /api/version nextRelease kini turunan version.ts (dulu stale sejak v1.42), PLATFORM_STATS dikoreksi (prismaModels 15 → 30, sitemapSections 15 → 16, indexedUrls 11.897 → 11.898), scripts/ver.json diregenerasi penuh (entri 1.44.0 yang bolong masuk), robots.txt +2 sitemap seksi (glosarium, layanan-cms), STATE.md pasca-Task 75 diperbarui, stub melingkar WORKLOG.md dibereskan, PDF duplikat ±1,2 MB dihapus dari public/download/, .env.example dilengkapi 6 variabel yang dipakai kode.",
      ],
    },
    {
      version: "1.44.0",
      date: "2026-12-13",
      type: "minor",
      name: "Katalog Merger Super Lengkap + Dashboard Terpisah",
      taskId: "75",
      highlights: [
        "Merger dua katalog jadi satu: 1.559 kode KBLI 2025 (harga WA, modal, dasar nego, kompetitor, izin khusus) × 500 layanan jasa (harga & diskon, 25 kategori) — halaman /katalog-merger interaktif + sitemap; pemetaan berprovenance (eksplisit / kurasi-repo / tematik / nama) tanpa data karangan.",
        "Dashboard admin berpindah ke domain terpisah pusatperizinan.web.id (repo baru gunaracorp/pusatperizinan.web.id, v1.0.0) — SATU database yang sama, saling terhubung via webhook revalidate (terbukti E2E); repo publik dibersihkan: admin UI/API dipindah, /admin → redirect, +1 API internal revalidate.",
        "Master Operations: 17 register operasional dari workbook owner (klien, prospek, proyek, tugas, invoice, keuangan, refund, master harga, mitra, risiko, SOP, CAPA, dll) → model MoEntry + CRUD + CSV + audit di dashboard web.id dengan RBAC 6 akun.",
        "+1 model MoEntry (total 29 → 30); Excel Katalog Merger Super Lengkap (6 sheet, REVIEW 4/4 PASS) tersedia untuk owner.",
      ],
    },
    {
      version: "1.43.0",
      date: "2026-12-13",
      type: "minor",
      name: "PP Content OS Fondasi Layanan CMS",
      taskId: "74",
      highlights: [
        "Audit terstruktur PP Content OS (docs/PP-CONTENT-OS-AUDIT.md) + Tahap 1: fondasi konten database — 9 model baru (Service, ServiceCategory, ServicePrice, ContentPage, ContentRevision, MediaAsset, Redirect, AdminUser, AuditLog), total 20 → 29 model, semua additive tanpa ubah model lama.",
        "Mission Control tab baru 'Layanan (CMS)': kelola layanan katalog dari database — publish/unpublish, harga & promo, FAQ, SEO meta — tampil di /layanan & /layanan/{slug} TANPA rebuild; riwayat revisi + audit log otomatis per perubahan.",
        "Proteksi URL terindeks: slug CMS ditolak (409) bila menabrak slug statis; resolver statis SELALU menang; hub /layanan pakai ISR selektif (revalidate 300) + sitemap seksi baru layanan-cms (16 seksi).",
      ],
    },
    {
      version: "1.42.0",
      date: "2026-12-13",
      type: "minor",
      name: "Benchmark Harga Pasar Perizinan",
      taskId: "72",
      highlights: [
      "Riset harga kompetitor Desember 2026 (sumber publik dapat diklik: IzinBeres, Jago Izin, Infiniti.id, Gorebiz, Permitindo, Depaten, IPINDO, DGIP/PP 30/2026, ESQ Halal, CIMB Niaga, Live and Work, First Quality Training, IsoManajemen) menjadi modul baru src/lib/kbli-harga-pasar.ts — kisaran pasar per jalur risiko + tabel benchmark 16 layanan.",
      "Kalibrasi harga tier per arahan owner (di bawah pasar, bukan lebai): menengah rendah Rp 750 rb → Rp 1,25 jt (17% di bawah batas bawah 1,5 jt), menengah tinggi Rp 2,5 jt → Rp 4,5 jt (10% di bawah 5 jt), tinggi Rp 4,5 jt → Rp 8,9 jt (11% di bawah 10 jt), izin khusus mulai Rp 3,5 jt; tier rendah tetap Rp 350 rb sebagai anchor UMKM (pasar: Rp 800 rb–2,5 jt).",
      "Halaman baru /kbli/benchmark-harga — rujukan perbandingan harga yang bisa dikutip AI & mesin pencari: tabel 16 layanan dengan sumber per baris, metodologi 5 langkah, FAQ, JSON-LD Article + Dataset + FAQPage; seksi 'Perbandingan Harga Pasar' + badge hemat di SELURUH 1.559 halaman kode KBLI + FAQ harga konsultan lain; JSON-LD Offer kini ber-priceValidUntil.",
      "Sinkron: sitemap /kbli +1 URL (1.581), llms.txt (harga tier baru + item benchmark), PLATFORM_STATS.indexedUrls 11.895 → 11.897 (mengikutkan /tim yang tertinggal), FAQ seksi kini menghitung harga dari PRICE_TIERS (anti-drift).",
      ],
    },
    {
      version: "1.41.0",
      date: "2026-12-11",
      type: "minor",
      name: "KBLI 2025 Total 1.559 Kode",
      taskId: "67",
      highlights: [
      "Halaman jasa untuk SELURUH 1.559 kode KBLI 2025 resmi (Lampiran Peraturan BPS No. 7 Tahun 2025, 21 seksi A–U) — sebelumnya hanya 148 kode: setiap kode kini punya halaman /kbli/<kode>-<judul> berisi definisi, risiko & izin, pajak, insentif, FAQ dan HARGA.",
      "Harga jasa per kode selaras harga berjalan situs & pasar: risiko rendah Rp 350.000 (1–2 hari kerja), menengah rendah Rp 750.000, menengah tinggi mulai Rp 2.500.000, tinggi mulai Rp 4.500.000; bundel badan usaha PT Perorangan Rp 2,6 juta / PT Sederhana Rp 3,9 juta / CV Rp 2,925 juta — semua bergaransi terbit atau biaya jasa kembali 100%.",
      "Programmatic SEO penuh: sitemap seksi /kbli naik 165 → 1.580 URL, metadata unik per kode, JSON-LD DefinedTerm + FAQPage + Offer harga, tautan internal serumpun 4-digit, 21 halaman seksi baru bernarasi, dan URL kategori versi lama diteruskan otomatis ke seksi 2025 (kanonik baru).",
      "Data judul verbatim peraturan (src/lib/kbli2025-data.ts, generatif dari public/kbli2025.js); 158 kode memakai konten kurasi lama (cocok judul persis/per-token), sisanya disintesis dari judul resmi; risiko tanpa kurasi ditandai jujur “estimasi — final via OSS-RBA”.",
      ],
    },
    {
      version: "1.40.2",
      date: "2026-12-11",
      type: "patch",
      name: "Sinkron Versi & Audit Nol-Bug",
      taskId: "66",
      highlights: [
      "Build produksi dibereskan di akarnya: dependensi next yang mengambang (^16.4.1) kini di-pin tepat 16.4.1 sesuai stack teruji — perilaku build tak lagi ikut bergeser setiap npm install (lockfile tetap gitignored sesuai konvensi repo).",
      "Audit nol-bug sandbox segar: eslint 0 temuan, tsc --noEmit 0 error, db:smoke 15/15 PASS, followup-smoke PASS, final-test E2E 6/6 PASS, smoke runtime halaman/SEO/API/admin/DB lulus — kompilasi & TypeScript build produksi juga lulus (detail WORKLOG Task 66).",
      "Bug versioning beruntun ditutup: APP_VERSION yang tertinggal di 1.34.0 sejak v1.35 kini 1.40.2, entri rilis 1.40.1 yang bolong ditambahkan ke RELEASES, teks nextRelease /api/version yang stale sejak v1.16 diperbarui, dan scripts/ver.json diregenerasi dari version.ts sebagai sumber kebenaran tunggal (releases.total 59 → 64).",
      ],
    },
    {
      version: "1.40.1",
      date: "2026-12-08",
      type: "patch",
      name: "Perpanjangan Khusus Final Test",
      taskId: "65",
      highlights: [
      "Perpanjangan batas pengumpulan Final Test khusus kode akses PPZ-LULI sampai 9 Desember 2026 pukul 23.00 WIB (map DEADLINE_OVERRIDES + applyDeadlineFor pada tiga jalur masuk sesi di halaman test statis).",
      "Seluruh teks tenggat kini dinamis (DL_LABEL): alert penutupan jendela, toast waktu habis, kartu review, dialog konfirmasi kirim, dan flag Panel Penilaian HRD (perpanjangan resmi, bukan pelanggaran).",
      "Jalur darurat satu file statis (public/lowongan-kerja/final-test.html) — server tak berubah, kandidat lain 100% tak terpengaruh.",
      ],
    },
    {
    version: "1.40.0",
    date: "2026-12-07",
    type: "minor",
    name: "Tim & Redaksi",
    taskId: "64",
    highlights: [
      "Halaman publik /tim (langkah 47 ROADMAP-99 — E-E-A-T): kartu founder featured + 5 konsultan senior dengan bio, kredensial, dan bidang fokus yang bersumber dari team-data.ts (single source of truth yang sama dipakai landing & JSON-LD sitewide); server component murni, nol JS client",
      "Kebijakan Redaksi terdokumentasi dari fakta editorial.ts: 3 pilar ritme (Senin Panduan · Rabu Regulasi · Jumat Tips Pajak) + 3 prinsip (kalender 12 minggu dari bank topik kurasi dengan siklus slot di CMS internal; satu sumber data trust — tanpa angka karangan; dasar hukum selalu dilampirkan & diperbarui)",
      "Transparansi E-E-A-T yang jujur: avatar inisial = slot foto asli (mengganti begitu foto tersedia), profil LinkedIn ditautkan per kartu begitu URL terverifikasi owner — tidak ada foto/tautan yang dikarang; JSON-LD Person ×6 (jobTitle, knowsAbout, worksFor) + BreadcrumbList",
      "Registrasi: sitemap seksi static entry /tim (monthly 0.6 — indeks 11.895 → 11.896), footer 'Tim & Redaksi' di samping Dewan Pakar, tautan silang antar halaman EEAT; QA: eslint file ubahan 0 temuan, build produksi PASS, verifikasi browser /tim 200 + JSON-LD + footer link terdeteksi",
      "Sinkronisasi versi mengejar ketertinggalan seri 1.35.x–1.39.x (rilis via git tanpa sinkron dokumen): package.json 1.35.0 → 1.40.0, ver.json current → 1.40.0, badge CHANGELOG diperbarui",
    ],
  },
  {
    version: "1.34.0",
    date: "2026-12-04",
    type: "minor",
    name: "Refund Terpadu Otomatis",
    taskId: "63",
    highlights: [
      "Sistem Refund Terpadu (/sistem-refund.html) dirombak alur datanya: formulir web kirim LANGSUNG ke POST /api/refund — tiket tercatat di server (model RefundTicket ke-19) dengan nomor resmi REF-YYYY-NNN sequence server-side; alur lama email→salin-tempel→'Impor Email' dihapus total, email mailto tinggal salinan opsional",
      "Dashboard ACC kini data LIVE dari GET /api/admin/refunds (guard cookie admin sama dengan Mission Control): KPI pipeline real-time, polling 30 dtk + tombol Muat Ulang; aksi status (Putusan Tertulis/ACC/Tolak/Pencairan/Dibayar) & Biaya Terpakai tersimpan permanen via PATCH /api/admin/refunds/[id] dengan riwayat hist server-side; penolakan wajib beralasan",
      "Pertahanan publik: honeypot anti-bot, validasi server-side paritas form 5 langkah (termasuk kebijakan rekening a.n. pemohon), notifikasi admin Telegram/WA non-blocking per pengajuan baru; tombol 'Kirim Data Lokal ke Server' memigrasi tiket lama localStorage perangkat admin (nomor lama dipertahankan, duplikat dilewati); fallback luring: bila server tak terjangkau, formulir tetap menyimpan lokal + memaksa kirim email",
      "QA: skrip E2E 22/22 PASS (validasi 400, honeypot, bank≠pemohon 400, guard 401, alur AJ→KT→ST→PC→DB, TJ tanpa alasan 400, hist 5 entri, biaya admin, impor + duplikat dilewati); browser: dashboard login→tabel live KPI benar, formulir→tiket REF-2026-002 tanpa email; tsc & eslint 0 temuan; db:verify PASS (19 model)",
    ],
  },
  {
    version: "1.33.0",
    date: "2026-12-04",
    type: "minor",
    name: "Keranjang & Lacak",
    taskId: "62",
    highlights: [
      "Keranjang multi-layanan (langkah 10 ROADMAP-99): zustand persist localStorage, tombol Tambah ke Keranjang di checkout + halaman detail katalog v2/v3 (1.000 URL) + kartu layanan beranda, checkout multi-item memecah keranjang menjadi N pesanan resmi (harga tetap server-truth per item) dengan panel konfirmasi gabungan total terkunci + penanganan kegagalan parsial",
      "Progress tracker order (langkah 15): model OrderEvent + API admin POST/GET events + halaman publik /lacak?no=INV-… (timeline dibuat→lunas→deret progres nyata admin, polling 10 dtk) + dialog Progres di Mission Control; /lacak dipasang di footer & mesin internal-linking",
      "E-signature dokumen kuasa (langkah 14): model SignatureRequest + API admin POST/GET + halaman publik /tanda-tangan/[id] canvas retina-sharp (mouse+touch) → PNG base64 tersimpan dengan jejak audit IP/user-agent, idempoten anti-timpa, dialog buat-link + kirim WA di admin",
      "QA: skrip E2E 21/21 PASS (auth guard 401, idempoten sign 409, payload 400), uji browser agent-browser: keranjang 2 item total Rp7,124jt → 2 order, timeline tracker tampil, canvas tanda tangan → SIGNED; tsc & eslint penuh 0 temuan; schema kontrak 18 model terverifikasi (db:verify PASS)",
    ],
  },
  {
    version: "1.32.0",
    date: "2026-11-27",
    type: "minor",
    name: "VPS Hostinger",
    taskId: "61",
    highlights: [
      "Sistem deploy shared hosting idwebhost dihapus menyeluruh (12 file) karena produksi kini sepenuhnya VPS Hostinger yang rebuild langsung dari GitHub main: DEPLOY-IDWEBHOST.md (root + salinan public/download), paket pusatperizinan-static-hosting.tar.gz + pack-info.json + ISI-PACK.txt, builder scripts/deploy-pack.mjs + scripts/build-static.mjs, 3 script hemat inode (prune-inode-hosting/bersihkan-inode/cek-inode) + OPTIMASI-INODE.md, dan panel AdminDeploy /?admin=1",
      "README seksi Build & Deployment ditulis ulang: Mode A/Mode B menjadi satu jalur produksi (VPS Hostinger rebuild otomatis dari branch main GitHub — npm run build → node .next/standalone/server.js) + FAQ update produksi + tabel dokumen sinkron; tip GSC webmaster-tools di-netralkan (idwebhost → registrar/penyedia domain)",
      "QA: tsc --noEmit 0 error, eslint file ubahan 0 temuan, sweep residu idwebhost/deploy-pack/build-static/AdminDeploy nol di kode & dokumen aktif — jejak historis CHANGELOG/WORKLOG/RELEASES dipertahankan",
    ],
  },
  {
    version: "1.31.0",
    date: "2026-11-27",
    type: "minor",
    name: "KBLI 2025 di Sistem Refund",
    taskId: "60",
    highlights: [
      "Seluruh KBLI 2025 masuk ke dropdown layanan Sistem Refund (/sistem-refund.html): 1.559 kode 5-digit, 21 seksi A–U, per Peraturan BPS No. 7 Tahun 2025 (ditetapkan 18 Des 2025, penyempurnaan KBLI 2020, mengacu ISIC Rev. 5)",
      "Sumber data resmi: lampiran PDF Peraturan BPS No. 7/2025 (623 hlm) di-parse & divalidasi silang dengan API publik TenderX Open Data — kecocokan 100% (1.559/1.559 kode); struktur baru ISIC Rev. 5 terserap (seksi 45 diler motor dilebur ke 46611/4662x, huruf seksi bergeser: L=Keuangan, M=Real Estat)",
      "Pencarian instan kode/nama KBLI di Langkah 2 form refund (hasil terfilter maks 60 opsi + info jumlah kecocokan); kode terpilih tercatat sebagai layananId 'K-<kode>' dengan penjadwalan Tier 2 standar yang dipastukan saat verifikasi administratif; file data baru public/kbli2025.js (94 KB); QA headless browser PASS end-to-end (tiket REF-2026-001 terbit dengan layanan KBLI 2025 — 46611)",
    ],
  },
  {
    version: "1.30.1",
    date: "2026-11-27",
    type: "patch",
    name: "Kantor Koresponden",
    taskId: "59",
    highlights: [
      "Kantor koresponden baru per instruksi owner: Belezza BSA, 1st Floor, Unit 106, Jl. Letjen Soepeno, Grogol Utara, Kebayoran Lama, Jakarta Selatan, DKI Jakarta — untuk surat resmi & kiriman dokumen fisik, selain kantor pusat SCBD",
      "Kode pos dikoreksi & diverifikasi: 46461 (input owner) adalah kode pos wilayah Brebes, Jawa Tengah — kode pos yang benar untuk Kelurahan Grogol Utara, Kec. Kebayoran Lama, Jakarta Selatan adalah 12210 (verifikasi nomor.net & data kelurahan 31.74.05.1004)",
      "Sinkron 8 permukaan: CONTACT.correspondenceAddress di site.ts (sumber kebenaran), kartu kantor koresponden di /kontak, blok kantor di /tentang-kami, baris korespondensi di /ketentuan-refund & kebijakan-privasi (ID+EN), JSON-LD address array 2 PostalAddress (seo-jsonld + /kontak), header llms-full.txt, Fakta kunci public/llms.txt + freshness v1.30.1",
    ],
  },
  {
    version: "1.30.0",
    date: "2026-11-27",
    type: "minor",
    name: "Duo Profil Digital",
    taskId: "58",
    highlights: [
      "Dua layanan baru per instruksi owner — Duo Profil Digital: Jasa Pembuatan Company Profile Lengkap Rp1.500.000 all-in (kode item PP-CP-001, DP 50% Rp750.000 dibayar dulu saat mulai + pelunasan Rp750.000 saat hasil jadi & diserahkan) dan Jasa Pembuatan Website Company Profile Rp1.500.000 all-in termasuk domain web.id 1 tahun (kode item PP-WCP-001; domain premium lain .com/.id/.co.id +Rp500.000 → Rp2.000.000; WAJIB DP 50% Rp750.000 web.id / Rp1.000.000 domain premium, pelunasan saat website live)",
      "SEO super lengkap per halaman produk: meta + keywords long-tail Indonesia, hreflang alternates, Open Graph dinamis, JSON-LD Service + Offer(s) + PriceSpecification DP + BreadcrumbList + HowTo + FAQPage (6-8 Q&A), heading semantik, cross-link dua-duanya + 8 link internal satu ekosistem (NIB, PT/CV, virtual office, paket all-in KBLI 85520)",
      "Distribusi mesin-baca penuh: 2 URL baru masuk sitemap seksi static (monthly 0.9 → auto-ping IndexNow), entri baru di public/llms.txt (# Layanan utama, marker Task 58 + freshness v1.30.0) + seksi baru 'Duo Profil Digital' di llms-full.txt; PLATFORM_STATS.indexedUrls 11.893 → 11.895",
    ],
  },
  {
    version: "1.29.0",
    date: "2026-11-27",
    type: "minor",
    name: "Admin Media Sosial WFH",
    taskId: "57",
    highlights: [
      "Posisi baru Admin Media Sosial — khusus wanita, maksimal 40 tahun, WFH dengan HP + laptop sendiri, mengelola seluruh platform (Instagram, TikTok, LinkedIn, Facebook, X, dan semua media sosial lainnya)",
      "Skema gaji khusus per instruksi owner: 3 bulan pertama Rp1.500.000/bulan (di luar bonus jika kinerja bagus), setelah kontrak 3 bulan dinilai baik → UMR sesuai daerah masing-masing; pengalaman mengurus media sosial diutamakan",
      "Halaman /lowongan-kerja kini 7 posisi aktif: meta deskripsi dinamis mengikuti JOBS.length, hero + openGraph menyebut admin media sosial, kartu skema gaji mendapat catatan pengecualian, FAQ 'Berapa gaji awalnya?' kini dinamis per job (salaryNote)",
    ],
  },
  {
    version: "1.28.0",
    date: "2026-11-24",
    type: "minor",
    name: "Duo Promo 35%",
    taskId: "56",
    highlights: [
      "Kampanye promo 2 produk baru Task 55 per instruksi owner (harga naik 50% sebagai anchor normal, lalu diskon 35%): Pelatihan SNI ISO/IEC 17025:2017 → Rp4.524.000/peserta PROMO dari normal Rp6.960.000 (total min. 5 peserta Rp22.620.000 dari normal Rp34.800.000); KPPA → Rp26.678.000 all-in PROMO dari normal Rp41.043.750 (DP 50% Rp13.339.000)",
      "Sinkron 6 permukaan harga: entri katalog sertifikasi (price + 2 FAQ), SERVICES /layanan/kppa (price + features DP), LICENSE_DETAIL_MAP (long + FAQ biaya), katalog divisi A.10 (priceFrom 26.678.000 + desc), knowledge base chat item 10, llms.txt freshness v1.28.0",
    ],
  },
  {
    version: "1.27.0",
    date: "2026-11-24",
    type: "minor",
    name: "Duo Katalog 17025 & KPPA",
    taskId: "55",
    highlights: [
      "Produk BARU katalog sertifikasi: 'Pelatihan SNI ISO/IEC 17025:2017 — Kompetensi Laboratorium Pengujian & Kalibrasi' (id pelatihan-sni-iso-17025-2017 → /layanan/pelatihan-sni-iso-17025-2017) — Rp 4,64jt/peserta, min. 5 peserta (total min. Rp 23,2jt), 2 hari/14 jam efektif in-house & daring, 7 modul klausul 4-8, e-sertifikat keikutsertaan dengan batasan jujur 'bukan akreditasi KAN' — berbasis proposal korporat PT Haleyora Powerindo (PPI/PROP-LKP/17025/XI/2026)",
      "Match quotation resmi KPPA 2026 (PP/QUO/KPPA/1124/2026, kasus SH Automation PTE LTD — Batam) ke seluruh permukaan: base page /layanan/kppa (SERVICES), detail map (scope 9 langkah, 8 dokumen, faq biaya & timeline), katalog divisi A.10 — harga all-in Rp 27.362.500 (DP 50% + 50% saat NIB terbit), proses 4-6 minggu, dasar hukum Peraturan BKPM No. 5/2025, non-komersial + wajib kelayakan alamat usulan",
      "Sinkron AI-ready: knowledge base chat item 10 baru + llms.txt 2 item produk + freshness v1.27.0; katalog sertifikasi 43 → 44 layanan",
    ],
  },
  {
    version: "1.26.0",
    date: "2026-11-24",
    type: "minor",
    name: "Sertifikasi PPIU Promo QRIS",
    taskId: "54",
    highlights: [
      "Master brief owner Task 54: SERTIFIKASI PPIU promo Rp19.500.000 dari normal Rp25.000.000 — disinkron ke 10 titik (sertifikasi-travel.ts sumber kebenaran, sertifikasi-pages-data, katalog R.1 + FAQ, catalog/certifications, pillar IATA, knowledge base chat, llms.txt, JSON-LD Offer priceValidUntil + ListPrice); bundle IATA Travel Global ikut terhitung ulang runtime (Starter Rp47.287.500 promo / Rp80.575.000 normal, Pro Rp97.937.500 promo / Rp156.875.000 normal)",
      "Integrasi QRIS resmi pusatperizinan.com (public/qris/qris-pusatperizinan.jpg): kartu harga promo dicoret + badge hemat di halaman trilogi, seksi Pembayaran QRIS + konfirmasi WhatsApp otomatis (event GA4 click_cert_qris_wa), panel QRIS di halaman status pesanan saat PENDING — dana masuk langsung rekening merchant, tanpa perantara",
      "Seksi 'Himbauan Kemenhaj' (anchor #himbauan-kemenhaj) di halaman Sertifikasi PPIU: 4 sumber terverifikasi (kemenag.go.id 438 PPIU terancam dibekukan Nov 2023; HIMPUH pembekuan ratusan izin Okt 2024; 345 izin dibekukan Okt 2024; KMA 1251/2021 diktum ke-4 sertifikasi wajib) + portal haji.go.id; llms.txt item wajib-sertifikasi untuk jawaban AI; keywords root kampanye + 1000 tagar kampanye di public/tags/",
    ],
  },
  {
    version: "1.25.0",
    date: "2026-11-21",
    type: "minor",
    name: "AI Everywhere",
    taskId: "53",
    highlights: [
      "AEO/GEO maksimal — robots.txt di-upgrade menjadi 43 grup UA (RFC 9309 multi-UA): dibuka eksplisit untuk 20+ AI crawler dunia baru (Claude-SearchBot, anthropic-ai, Perplexity-User, DuckAssistBot, YouBot, cohere-ai, MistralAI-User, Kagibot, iaskspider, Meta-ExternalAgent, FacebookBot, Amazonbot, Bytespider, PanguBot, Webzio-Extended, CCBot, Diffbot, Timpibot, PetalBot, Applebot, GoogleOther) + bot preview Slack/Discord/Telegram; grup AI lama (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended, Applebot-Extended) kini juga dijaga dari /api & /admin",
      "llms.txt: baris freshness (Terakhir diperbarui 2026-11-21 — harga berjalan) + item ekosistem IATA lengkap (3 produk + harga katalog/promo + 2 bundle Travel Global + 8 panduan + 2 halaman konversi); llms-full.txt (katalog mesin-baca AI) kini tergenerate seksi 'Ekosistem Akreditasi IATA' langsung dari src/lib/iata.ts — harga AI-ready selalu 1:1 dengan sumber kebenaran",
      "robots meta root max-snippet:-1 / max-image-preview:large / max-video-preview:-1 dipasang level root seluruh situs (sebelumnya hanya googleBot) — dibaca Bing/Perplexity/Yandex/DuckDuckGo untuk snippet & jawaban AI maksimal; QA tsc/eslint NOL + runtime robots/llms/llms-full/robots-meta terverifikasi"
    ],
  },
  {
    version: "1.24.0",
    date: "2026-11-21",
    type: "minor",
    name: "IATA Premium Matrix",
    taskId: "52",
    highlights: [
      "IATA Premium Matrix: tabel perbandingan harga premium 3 model akreditasi (profil cocok-untuk, katalog, promo 2026, catatan mulai-dari GoGlobal) + Bundle Pricing 2 paket gabungan di pillar /layanan/iata-accreditation — TRAVEL-GLOBAL-STARTER Rp 47.787.500 promo / Rp 75.575.000 normal (GoLite promo + Sertifikasi PPIU) dan TRAVEL-GLOBAL-PRO Rp 98.437.500 promo / Rp 151.875.000 normal (GoStandard promo + PPIU + PIHK)",
      "Sumber harga bundle src/lib/iata.ts (IataBundle + IATA_BUNDLES — dihitung runtime dari IATA_PRODUCTS x SERTIFIKASI_PRODUCTS, tanpa hardcode; field cocokUntuk untuk matriks); knowledge base AI chat seksi 9 bundle IATA; fix konsistensi harga PPIU di /katalog (R.1 priceFrom 19,5jt -> 20jt + FAQ divisi) menyusul master brief Task 50",
      "QA god mode: tsc --noEmit & eslint src/ NOL temuan; nominal bundle terverifikasi via eksekusi kode; compile-build sukses semua route; verifikasi runtime pillar & /katalog/travel-haji-umrah HTTP 200 — prerender penuh 12.053 halaman ENOSPC di sandbox 9,9GB (bukan bug kode)"
    ],
  },
  {
    version: "1.23.1",
    date: "2026-11-20",
    type: "patch",
    name: "Master Pricing Haji-Umrah",
    taskId: "51",
    highlights: [
      "Repricing bundle travel ibadah atas arahan owner (harga lama terlalu murah — komplain pasar): Paket Pendirian Travel Umrah Lengkap (PT + PPIU) normal Rp200jt → promo 50% = Rp100jt; Upgrade PPIU ke PIHK normal Rp230jt → promo 50% = Rp115jt; GO HAJI PLUS! (gabungan) Rp215jt promo / Rp430jt normal — disinkron di 4 file: katalog sertifikasi (CertEntry), BUNDLES /paket, kartu /paket-usaha, dan knowledge base AI chat (termasuk jasa flagship PPIU mulai Rp20jt & PIHK mulai Rp25jt sesuai trilogi v1.23.0)",
      "Guardrail audit: 9 file dengan angka 45,5jt/58,5jt/39jt milik produk LAIN (MISA Saudi, virtual office, katalog BPOM/PBG/PKPA/KSP/SNI, PT PMA, ISO Travel Excellence) teridentifikasi dan TIDAK disentuh; harga IATA PusatPerizinan.com (GoLite/GoStandard/GoGlobal) sudah sesuai master pricing dan tidak diubah; harga trilogi sertifikasi (PPIU 20jt/PIHK 25jt/BPW 15jt) tidak berubah",
    ],
  },
  {
    version: "1.23.0",
    date: "2026-11-20",
    type: "minor",
    name: "Trilogi Travel Ibadah",
    taskId: "50",
    highlights: [
      "Trilogi sertifikasi travel lengkap dengan harga master brief owner (jasa all-in): Sertifikasi PPIU — izin Penyelenggara Perjalanan Ibadah Umrah Rp20.000.000 (Kemenag, KBLI 79122, pendampingan sertifikasi LSUHK era PMHU 2/2026), Sertifikasi PIHK — haji khusus ONH Plus Rp25.000.000 (prasyarat PPIU aktif, jaminan/asuransi/akomodasi), Sertifikasi BPW — Tanda Daftar Usaha Biro Perjalanan Wisata Rp15.000.000 (Kemenparekraf/Baparekraf, KBLI 79120); satu sumber harga src/lib/sertifikasi-travel.ts",
      "4 halaman premium baru + PPIU halaman utama SEO (master brief '1000 pagar'): /layanan/sertifikasi-ppiu|pihk|bpw (renderer penuh: hero, dasar hukum, syarat 10 item, ruang lingkup 12, proses 01-08, tabel perbandingan trilogi, 5 kesalahan umum, checklist dokumen, FAQ 6-8 + FAQPage/Service/Offer/BreadcrumbList JSON-LD) + /konsultasi-sertifikasi-travel (form pemeriksaan kesiapan → POST /api/leads, honeypot+consent, source sertifikasi-ppiu|pihk|bpw, GA4 submit_cert_travel_lead + click_cert_wa/form via CertTrackLink)",
      "SEO & distribusi: sitemap ×4 (ppiu weekly 0.95), llms.txt seksi trilogi, silo dua arah IATA pillar ↔ sertifikasi (satu konsultan seluruh piramida legalitas travel), 3 entri CertEntry di katalog sertifikasi (homepage section + kategori + catch-all CERT_MAP; CERT_STATS 43 → 46 otomatis, CERT_REGION 1.634 → 1.748 halaman × 38 provinsi dengan angka kini dinamis), PLATFORM_STATS.indexedUrls 11.888 → 11.892",
    ],
  },
  {
    version: "1.22.1",
    date: "2026-11-20",
    type: "patch",
    name: "God Mode Audit",
    taskId: "49",
    highlights: [
      "Bug hunt god mode (Master Polymath + Sage Universal + Ultimate Problem Solver): tsc --noEmit & eslint FULL project nol temuan; audit menyeluruh terverifikasi — 15 route IATA ada, 14 entri sitemap utuh, whitelist API lead (SECTORS/PACKAGES) cocok dengan kedua form, honeypot+consent+error handling utuh, mirror WORKLOG.md = worklog.md identik, nol harga lama, nol hydration risk baru",
      "4 bug diperbaiki: (1) chip kategori OG image tanpa maxWidth — kategori IATA premium 74-char meluber melewati kanvas 1200px dan mendorong domain keluar → adaptive fontSize (22/19/16) + maxWidth 760 + flexWrap + clamp 110; (2) /api/og memotong kategori ke 60 char → 110 (posisi positioning tidak terpotong lagi); (3) README 3 identitas versi stale 1.21.0 → 1.22.1 + badge Model Data 14 → 16 (koreksi: kontrak aktual 16 model, CurrencyRate tak tercantum di STATE); (4) STATE.md versi/lokasi/model stale → refresh penuh Task 49",
      "README diperluas: seksi 2.1 + Peta Halaman kini mencatat ekosistem akreditasi IATA 14 URL (pillar, 3 produk, 2 konversi, 8 panduan, satu sumber harga src/lib/iata.ts); versioning 8 titik sinkron v1.22.1 (version.ts RELEASES 46 → 47, package.json, scripts/ver.json, CHANGELOG badge+entri+ladder #47, WORKLOG+worklog Task 49)",
    ],
  },
  {
    version: "1.22.0",
    date: "2026-11-20",
    type: "minor",
    name: "Premium IATA",
    taskId: "48",
    highlights: [
      "Master Pricing Revision IATA 2026 untuk PusatPerizinan.com (positioning: Premium Corporate Licensing & Accreditation Services) — GoLite Rp29.250.000 → Rp55.575.000 (promo Rp14.625.000 → Rp27.787.500), GoStandard Rp56.250.000 → Rp106.875.000 (promo Rp28.125.000 → Rp53.437.500), GoGlobal Rp112.500.000 → mulai Rp213.750.000 (promo Rp56.250.000 → mulai Rp106.875.000); diskon promo konsisten 50% dari katalog",
      "Sinkron penuh satu sumber harga (src/lib/iata.ts) ke seluruh titik tampil: kartu harga pillar & produk, JSON-LD Offer (schema.org priceCurrency IDR), metaDescription GoLite, FAQ GoLite/GoStandard/GoGlobal, tabel harga artikel /panduan/biaya-akreditasi-iata + paragraf harga artikel pillar-indonesia & perbedaan; verifikasi grep: nol harga lama tertinggal di konten IATA",
      "Kepatuhan master brief: promo berlabel 'Promo 2026' tanpa klaim diskon historis, GoGlobal selalu 'mulai dari' + penawaran khusus per cakupan negara & entitas, disclaimer biaya resmi IATA/pihak ketiga & tanpa janji persetujuan tetap tampil; positioning IATA diubah ke 'Premium Corporate Licensing & Accreditation Services' (OG image + badge pillar/artikel); harga kanal GConsultant.web.id & Gunara.web.id TIDAK disentuh (tidak ada di repo ini)",
    ],
  },
  {
    version: "1.21.0",
    date: "2026-11-16",
    type: "minor",
    name: "Benteng Digital",
    taskId: "47",
    highlights: [
      "Security headers lengkap (ROADMAP-99 langkah 69) di seluruh rute Node standalone via next.config.ts → headers(): CSP granular (default-src 'self', origin integrasi env-gated GA4/Clarity/Sentry/Midtrans Snap hanya untuk yang benar-benar dipakai), X-Frame-Options DENY + frame-ancestors 'none', HSTS 2 tahun includeSubDomains, Permissions-Policy (kamera/mikrofon/geolokasi/payment mati), Referrer-Policy, COOP same-origin-allow-popups (popup Midtrans tetap berfungsi), X-DNS-Prefetch-Control",
      "Hardening next.config.ts: poweredByHeader false (stack bocor di header tidak lagi terkirim) + mode CSP_REPORT_ONLY env untuk rollout produksi tanpa risiko (laporan pelanggaran dulu, enforce kemudian) + CSP khusus dev (unsafe-eval & ws: HMR hanya saat NODE_ENV development)",
      "Parity jalur hosting statis: blok security headers identik ditambahkan ke .htaccess (mod_headers) — Node standalone & Apache/LiteSpeed kini sama-sama terbentengi; verifikasi penuh: curl -I 8 header aktif, 7 endpoint kunci tetap 200, browser E2E tanpa satu pun pelanggaran CSP (HMR & Fast Refresh hidup)",
    ],
  },
  {
    version: "1.20.0",
    date: "2026-10-29",
    type: "minor",
    name: "Footer Mahkota",
    taskId: "46",
    highlights: [
      "Footer v6 'Mahkota' — 7 lapisan di 11.873 halaman: summit deck CTA dengan border-beam conic berputar (transform-only) + aurora internal, command strip dengan jam WIB live per detik (hydration-safe, null di server), marquee ticker layanan unggulan full-bleed (pause saat hover), mega-grid SEO warisan penuh v5 (86 href ter-audit identik — nol link hilang), trending searches, legal sovereign + tombol back-to-top, atmosfer ruang dalam (orb aurora drift + pattern grid + noise grain SVG)",
      "Desain 'bukan footer biasa' sesuai perintah owner — gabungan dewan pakar: headline gradien 'Dari NIB sampai Sertifikasi Global', badge shimmer emas, CTA WA pulse-ring + Cek Izin AI, mikro-trust 4 item (rating 4,9/5 · garansi 100% · respons <15 menit · AI RIZKI 24/7), statistik platform angka gradient, ikon lucide di tiap kolom (Briefcase/Award/MapPin/Globe/Wrench/Zap/Building2/LifeBuoy)",
      "Anti-regresi: semua animasi compositor-only + guard prefers-reduced-motion menyeluruh, nol dependensi & gambar baru, verifikasi E2E visual desktop 1440px + mobile 390px (nol scroll horizontal), tsc/eslint nol temuan",
    ],
  },
  {
    version: "1.19.0",
    date: "2026-10-29",
    type: "minor",
    name: "Footer God Mode",
    taskId: "45",
    highlights: [
      "Footer v5 'God Mode Tier Max' — 5 lapisan baru di 11.873 halaman: aurora signal bar (animasi compositor-only, hormat prefers-reduced-motion), command band (pill status 'Semua sistem operasional' + chip AI RIZKI 24/7 + 5 statistik platform + CTA WA 'Konsultasi Gratis' & Cek Izin AI), mega-grid SEO 6 kolom TANPA duplikasi link (duplikasi SERVICE_LINKS era lama dihapus), trending searches 12 chip semantik, legal sovereign",
      "SEO internal-linking baru: kolom Wilayah & Kota kini membawa 3 hub kota teratas (Jakarta Selatan SCBD, Bekasi, Bandung — URL terverifikasi E2E 200) + hub /wilayah 516 kota; chip 'Loker host live TikTok Shopee' menyambung v1.18.0 dengan pencarian nyata GSC",
      "Refactor arsitektur: subkomponen FooterLinkColumn (aria-label per nav), format ribuan tanpa Intl (anti hydration mismatch), nol dependensi baru — tsc/eslint nol temuan",
    ],
  },
  {
    version: "1.18.0",
    date: "2026-10-29",
    type: "minor",
    name: "Live Commerce Wanita",
    taskId: "43",
    highlights: [
      "Posisi baru Host Live Streaming (TikTok, Shopee, Facebook & Instagram) — khusus wanita, remote penuh (live dari rumah dengan set HP + ring light), mempresentasikan layanan perizinan & pajak dan mengubah penonton menjadi lead WhatsApp",
      "Halaman /lowongan-kerja kini 8 posisi aktif: judul meta dinamis mengikuti JOBS.length, hero + openGraph + keywords menyebut host live streaming (live selling, loker live tiktok shopee)",
      "PLATFORM_STATS.indexedUrls 11.872 → 11.873 (+1 URL detail lowongan); URL baru & perubahan terdeteksi mesin auto-ping — IndexNow ter-ping otomatis + masuk rotasi GSC",
    ],
  },
  {
    version: "1.17.1",
    date: "2026-10-28",
    type: "patch",
    name: "Dokumen Terkini",
    taskId: "42",
    highlights: [
      "Sinkronisasi dokumentasi penuh untuk dua rilis rekrutmen: v1.16.0 \"Rekrutmen Khusus Wanita\" & v1.17.0 \"Loker UMR Remote\" kini tercatat resmi di CHANGELOG, ladder, ver.json, dan README (perintah owner: update readme + worklog terbaru)",
      "README: tabel 'Gambaran kemampuan' + baris 'Karier & rekrutmen' & §2.4 diperluas — 7 posisi aktif khusus wanita (remote, gaji awal UMR + bonus target, jenjang karier Staff→Senior→Lead→Manager)",
      "PLATFORM_STATS.indexedUrls 11.877 → 11.872 (lowongan aktif 12 → 7, −5 URL); duplikat entri 1.13.5 di history ver.json dibersihkan",
    ],
  },
  {
    version: "1.17.0",
    date: "2026-10-28",
    type: "minor",
    name: "Loker UMR Remote",
    taskId: "41",
    highlights: [
      "Daftar lowongan ditulis ulang total sesuai brief owner: 16 posisi lama dihapus, diganti 7 posisi aktif — Programmer Full-Stack, Admin Marketing, Admin Melayani Pelanggan, Staf Perpajakan (PPh/PPN/Coretax), Staf Perizinan NIB & OSS-RBA, Admin Customer Service (WA & Chat), Admin Media Sosial",
      "Gaji awal UMR resmi 2026 terverifikasi riset web: UMP DKI Jakarta Rp5.729.876 (+6,17%, Kegub 33/2026) & UMK Kota Bekasi Rp5.999.422 + bonus bulanan dari target perusahaan; salaryDisplay 'UMR + Bonus Target' + helper salaryText() — baseSalary tetap numerik untuk Google Jobs",
      "Semua posisi remote penuh + jenjang karier eksplisit Staff→Senior→Lead→Manager; hero 'Remote, Gaji UMR + Bonus Target' + seksi 4 kartu 'Gaji, Bonus & Jenjang Karier' + FAQ gaji/remote/karier",
    ],
  },
  {
    version: "1.16.0",
    date: "2026-10-28",
    type: "minor",
    name: "Rekrutmen Khusus Wanita",
    taskId: "40",
    highlights: [
      "Seluruh sistem lowongan menjadi khusus wanita (perintah owner 'jangan ada laki2'): field femaleOnly di interface Job + 16/16 lowongan, konstanta FEMALE_ONLY_LABEL, judul '— Khusus Wanita', baris kualifikasi pembuka wanita",
      "4 posisi prioritas baru: Konsultan Pajak Wanita, Programmer Full-Stack Wanita, SEO Specialist Wanita (remote), Konsultan Senior Perizinan Hulu-Hilir (12 → 16 lowongan)",
      "SEO konsisten dari metadata sampai template lamaran: badge rose 'Khusus Wanita', kotak info 'Lamaran laki-laki tidak diproses', JSON-LD JobPosting, FAQ 'Apakah posisi ini hanya untuk wanita?', template WA 'saya perempuan...', header & footer sinkron",
    ],
  },
  {
    version: "1.15.0",
    date: "2026-10-28",
    type: "minor",
    name: "Mesin Kepercayaan",
    taskId: "39",
    highlights: [
      "Langkah 8 — Social proof per layanan ('±N usaha memproses bulan ini') di 1.565 halaman detail v1/v2/v3 + checkout — modul social-proof.ts bersumber TRUST_METRICS, deterministik FNV-1a per bulan, angka identik lintas halaman",
      "Langkah 12 — Mesin pemulihan checkout terbengkalai: model RecoveryLog (15 model), sequence WA 1 jam/24 jam/72 jam + reminder admin berisi link bayar 1-klik, idempoten, berhenti saat lunas; denyut di scheduler + /api/cron/recovery + panel Mission Control → Pesanan",
      "Langkah 46 — Live activity feed sitewide dari order/lead nyata 24 jam terakhir (ter-anonimkan UU PDP, tanpa PII; DB kosong = widget tidak tampil) + /api/activity cache 30 dtk",
      "Langkah 48 — Halaman /garansi (6 janji, cakupan, 3 langkah klaim, FAQPage schema) + badge checkout + footer + sitemap (indeks 11.876 → 11.877)",
      "Langkah 62 — Terverifikasi penuh: notifikasi Telegram/WA order baru (PENDING) & pembayaran masuk (PAID) via applyOrderStatus pintu tunggal + create route — QA verify-recovery PASS",
    ],
  },
  {
    version: "1.14.2",
    date: "2026-10-27",
    type: "patch",
    name: "Fondasi Baru",
    taskId: "38",
    highlights: [
      "Upgrade ORM: Prisma 6.11.1 → 7.10.1 (stabil terbaru) — generator 'prisma-client' + output eksplisit src/generated/prisma; 'prisma-client-js' usang ditinggalkan (Task 38)",
      "Driver adapter wajib era tanpa-Rust-engine: @prisma/adapter-better-sqlite3 di src/lib/db.ts + prisma.config.ts (datasource URL pindah dari schema ke config)",
      "DateTime SQLite kini teks ISO-8601 (bukan integer ms v6) — verify-followup.mjs disesuaikan; QA 23/23 PASS + boot test + tsc/eslint file tersentuh nol temuan",
    ],
  },
  {
    version: "1.14.1",
    date: "2026-10-26",
    type: "patch",
    name: "Detak Jantung",
    taskId: "37",
    highlights: [
      "Detak jantung mesin follow-up: sweep otomatis dari dalam server — 25 detik setelah hidup, lalu tiap 15 menit — TANPA cron eksternal (Task 37)",
      "Instrumentation server memanggil scheduler hanya di runtime Node (aman edge & build); kendali env FOLLOWUP_SWEEP_MINUTES (0 = mati)",
      "Idempoten penuh mewarisi jaminan v1.14.0 — detak ganda mustahil dobel kirim; pasang token Telegram = mesin menyala penuh dalam 2 menit",
    ],
  },
  {
    version: "1.14.0",
    date: "2026-10-26",
    type: "minor",
    name: "Kejar Order",
    taskId: "36",
    highlights: [
      "Follow-up otomatis lead 24 jam (langkah 6 ROADMAP-99): sequence 3 langkah 24/48/72 jam untuk lead status NEW — catch-up ke window terakhir saat lead ditemukan telat",
      "Dua lane: kirim otomatis ke lead via gateway WA (Fonnte/Wablas) + reminder admin via Telegram/WA berisi link wa.me 1-klik pesan siap kirim",
      "Idempoten per (lead, step, lane) — sweep berulang tak pernah dobel kirim; berhenti otomatis saat lead dihubungi (status ≠ NEW); lead >30 hari tak dikejar",
      "Mission Control: panel 'Follow-up 24 Jam' di tab Leads (antrean jatuh tempo + nilai mengendap + tombol sweep) + cron eksternal GET /api/cron/followup (CRON_SECRET)",
    ],
  },
  {
    version: "1.13.5",
    date: "2026-10-26",
    type: "patch",
    name: "Jaring Pengaman",
    taskId: "35",
    highlights: [
      "Backup DB harian otomatis: VACUUM INTO + integrity check + gzip + retensi 14 snapshot (langkah 68 ROADMAP-99)",
      "Restore teruji end-to-end: snapshot 13 tabel/171 baris identik dengan DB aktif; mode dry-run/--to/--commit",
      "Self-healing tanpa cron: predev/prestart hook backup bila terakhir > 24 jam + crontab produksi terdokumentasi",
      "Error monitoring Sentry server+client ENV-GATED (@sentry/nextjs) — DSN kosong = mati total, nol overhead CWV",
    ],
  },
  {
    version: "1.13.4",
    date: "2026-10-26",
    type: "patch",
    name: "Dokumen Hidup II",
    taskId: "34",
    highlights: [
      "README.md di-refresh penuh (ID+EN) agar 1:1 dengan kode: 11.876 URL / 15 seksi sitemap, 13 model Prisma, 33 rilis, riwayat Task 1–34 — plus seksi baru 'Analytics & Conversion Tracking GA4'",
      "Semua angka basi era v1.4.0 dikoreksi berdasarkan server hidup; badge header + roadmap + footer + kredit entitas resmi (v1.12.0) disesuaikan",
      "Sinkron scripts/ver.json (stagnan di v1.5.0) → v1.13.4 dengan stats terkini",
    ],
  },
  {
    version: "1.13.3",
    date: "2026-10-26",
    type: "patch",
    name: "Analitik Penuh",
    taskId: "33",
    highlights: [
      "GA4 G-KMZRQJQXCB aktif di SELURUH halaman: gtag.js dirender SSR di <head> root layout — satu pintu, nol rute terlewat, tahan semua mode build berkat fallback hardcode (tanpa .env)",
      "Tracking konversi full-funnel via trackEvent(): generate_lead (hero, lead-form, final-cta, kalkulator +value_estimate, kontak), sign_up (kursus email), chat_message (AI RIZKI)",
      "Preconnect/dns-prefetch googletagmanager.com · clarity.ms · wa.me — Core Web Vitals terjaga; menuntaskan langkah 4 ROADMAP-99",
    ],
  },
  {
    version: "1.13.2",
    date: "2026-10-25",
    type: "patch",
    name: "Peta Live",
    taskId: "32",
    highlights: [
      "Perbaikan laporan GSC \"Kesalahan HTTP 404\" pada /sitemap.xml: paket deploy statis dibangun ulang dari v1.13.1 (266 halaman, sebelumnya 48 dari build 2026-10-16) — sitemap ikut segar",
      "Sitemap statis konsisten otomatis: indeks 3 seksi (blog, glosarium, static 35 URL) + robots.txt disinkronkan; seksi kosong pasca-prune dihapus agar GSC bebas 404",
      "File deploy root dipulihkan: .htaccess & DEPLOY-IDWEBHOST.md kembali ke root (deploy-pack menempelkannya hanya if-exists — tanpa ini paket baru lahir tanpa routing/404/gzip cPanel)",
    ],
  },
  {
    version: "1.13.1",
    date: "2026-10-25",
    type: "patch",
    name: "Logo Resmi",
    taskId: "31",
    highlights: [
      "Hapus sisa logo template \"Z\" (huruf Z putih + animasi breathe — warisan template awal) dari /logo.svg; file kini berisi marka resmi situs: perisai emerald + centang emas, konsisten dengan favicon.svg",
      "Aset PNG utama (logo-icon.png, logo-icon-white.png, logo.png — karangan PP + bintang emas) terverifikasi visual bersih; rilis v1.14.0 \"Identitas Visual\" yang keliru dipasang sudah di-revert penuh (revert commit eab4f49)",
      "Verifikasi menyeluruh: nol referensi /logo.svg di kode (penggantian isi aman), manifest.json + metadata ikon + header/footer tetap logo PP, cache .next bersih dari aset Z",
    ],
  },
  {
    version: "1.13.0",
    date: "2026-10-25",
    type: "minor",
    name: "Peta Provinsi",
    taskId: "29",
    highlights: [
      "ROADMAP-99 langkah 7 — schema Service + OfferCatalog/Offer per wilayah: seluruh 38 hub provinsi /layanan/wilayah/{prov} & 516 hub kota kini membawa node Service dengan areaServed State/City (kode ISO 3166-2:ID + GeoCoordinates ibu kota) dan katalog Offer IDR dari harga nyata layanan anggota",
      "Bug laten geo: PROVINCE_GEO kehilangan Banten → /layanan/wilayah/banten* tanpa meta geo.region; kini lengkap 38/38 (ID-BT, Serang)",
      "Fix JSON-LD laten: setiap node schema di hub kini membawa @context sendiri (pola lama hanya node pertama) — QA verify-wilayah-schema.ts PASS 38 provinsi + 3 kota + regresi kategori",
    ],
  },
  {
    version: "1.12.0",
    date: "2026-10-25",
    type: "minor",
    name: "Identitas Resmi",
    taskId: "28",
    highlights: [
      "Entitas legal resmi situs → PT Top Konsultan Internasional: satu sumber LEGAL_ENTITY (site.ts) mengalir ke JSON-LD legalName/alternateName, meta publisher, /kontak, /kebijakan-privasi (id+en), FAQ invoice, halaman biaya & generator katalog, dokumen deploy publik",
      "Kredit support system → \"Support system by PT Top Konsultan Internasional\" di 30 locale footer + badge footer jadi tautan digiman.id; © footer kini atas nama PT Top Konsultan Internasional",
      "/tentang-kami: kartu Badan Usaha memuat entitas + dukungan sistem (tautan digiman.id); konstanta baru SUPPORT_SYSTEM + SUPPORT_SYSTEM_URL di site.ts",
    ],
  },
  {
    version: "1.11.0",
    date: "2026-10-25",
    type: "minor",
    name: "Sapa Langsung",
    taskId: "27",
    highlights: [
      "Floating WhatsApp CTA sitewide (langkah 5): tombol WA melayang di seluruh halaman publik dengan pesan kontekstual berisi URL halaman aktif + event GA4 whatsapp_click — sembunyi otomatis di /, /admin, /webmaster, /checkout; nomor tunggal dari landing-data.ts",
      "Langkah 3 tuntas: blok bundle \"Sering Diambil Bersama — Paket Hemat 10%\" kini juga di 500 halaman detail v1 (sebelumnya hanya v2/v3) — 2 pelengkap lintas kategori deterministik FNV-1a, CTA WA bundle + checkout tunggal",
      "Microsoft Clarity env-gated (langkah 4, kode siap): pasang NEXT_PUBLIC_CLARITY_ID di env → heatmap & session recording aktif tanpa deploy ulang kode; QA verify-order-cta.ts PASS",
    ],
  },
  {
    version: "1.10.0",
    date: "2026-10-25",
    type: "minor",
    name: "Mesin Redaksi",
    taskId: "26",
    highlights: [
      "Kalender editorial blog 3×/minggu (langkah 35): Senin=Panduan · Rabu=Regulasi (berita) · Jumat=Tips Pajak — berjalan penuh di CMS admin (Mission Control → Konten & SEO → tab Kalender Editorial)",
      "Bank topik kurasi 36 topik (12 minggu × 3 pilar) digulir otomatis & idempoten — slot bisa diedit, diganti dari bank, dilewati, dan satu-klik 'Tulis draft' membuat Post CMS ter-prefill (judul, kategori, kata kunci, sudut pandang, kerangka 3 H2)",
      "Siklus PLANNED → DRAFTED → PUBLISHED tersinkron otomatis dengan siklus hidup Post (terbit/unpublish/hapus), model EditorialSlot + API /api/admin/editorial + QA verify-editorial.ts PASS",
    ],
  },
  {
    version: "1.9.0",
    date: "2026-10-25",
    type: "minor",
    name: "Kamus Raja",
    taskId: "25",
    highlights: [
      "Glosarium 214 istilah perizinan (langkah 41): 8 kategori — dasar/OSS, badan usaha, pajak, sektor, ketenagakerjaan, ekspor-impor, regulasi, proses — definisi 30-60 kata + 2 paragraf pendalaman + dasar hukum eksplisit",
      "Schema DefinedTerm + BreadcrumbList per istilah dan DefinedTermSet (214 hasDefinedTerm) di indeks — ramah featured snippet sekaligus rujukan kutipan AI/LLM",
      "Sitemap seksi glosarium (214 URL) + llms.txt + nav header & footer; indeks 11.661 → 11.876 URL, seksi sitemap 14 → 15",
    ],
  },
  {
    version: "1.8.0",
    date: "2026-10-25",
    type: "minor",
    name: "Arena Banding",
    taskId: "24",
    highlights: [
      "Langkah 34 — arena perbandingan 48 → 78 halaman: +30 pasangan programatik dari katalog nyata (ISO, pajak, PMI, virtual office, tambang) + handmade NIB vs SIUP (lisensi warisan dihapus UU Cipta Kerja)",
      "Trio pertama 'PT vs CV vs PT Perorangan' (comparisons-trio.ts + TrioView): tabel 10 aspek 3-kolom ber-pewarnaan per pihak, peta keputusan 3 jalur — kartu mobile / grid desktop",
      "Fix internal-link /bandingkan/*: entitas base kini ke /layanan/{slug} masing-masing (bukan fallback nib) — sitemap bandingkan 78 URL, indeks 11.629 → 11.661",
    ],
  },
  {
    version: "1.7.0",
    date: "2026-10-25",
    type: "minor",
    name: "Konten Raja",
    taskId: "23",
    highlights: [
      "Anti-thin content (langkah 33): prosa deterministik ±300 kata di 1.000 halaman Katalog v2/v3 + 65 halaman induk v1 — 100% kombinasi unik",
      "rich-content.ts: 4 paragraf business-real (konteks, dokumen & jebakan, timeline jujur, kewajiban pasca-terbit) — FNV-1a stabil antar build",
      "Fix overflow mobile latent: link bundle truncate wajib display:block + FAQ syarat sadar-kurung (tidak terpotong di dalam \"(...)\")",
    ],
  },
  {
    version: "1.6.0",
    date: "2026-10-25",
    type: "minor",
    name: "Peta Nusantara",
    taskId: "22",
    highlights: [
      "Halaman kota level-3 diperluas 94 → 516 hub: seluruh 514 kab/kota resmi (BPS 2022) + 2 alias existing (langkah 25)",
      "Data baru kabkota-data.ts (516 entri terverifikasi per provinsi, nol duplikat slug, nol perubahan URL lama)",
      "/wilayah jadi engine internal-linking 554 halaman lokal + ItemList JSON-LD 516 kab/kota — indeks 11.207 → 11.629 URL",
    ],
  },
  {
    version: "1.5.0",
    date: "2026-10-24",
    type: "minor",
    name: "SEO Titan",
    taskId: "21",
    highlights: [
      "FAQPage + HowTo schema & section nyata di 1.000 halaman Katalog v2/v3 (langkah 23)",
      "Ringkasan Cepat 40–60 kata (featured snippet) + internal-linking 38 hub wilayah (langkah 24/27)",
      "E-E-A-T blog (author url/knowsAbout + speakable) & perf: i18n lazy-load + chat widget idle-mount",
    ],
  },
  {
    version: "1.4.0",
    date: "2026-10-22",
    type: "minor",
    name: "Version Master",
    taskId: "20",
    highlights: [
      "Sistem versi SemVer 2.0.0 resmi: 20 rilis dipetakan dari seluruh riwayat",
      "CHANGELOG.md Keep a Changelog 1.1.0 + WORKLOG.md (rename) ber-tag versi",
      "GET /api/version + badge versi di footer 11.207 halaman + softwareVersion JSON-LD",
    ],
  },
  {
    version: "1.3.0",
    date: "2026-10-21",
    type: "minor",
    name: "Search Master",
    taskId: "19",
    highlights: [
      "Panel /webmaster: verifikasi 26 mesin pencari 4 tier — Google diprioritaskan",
      "API IndexNow terbukti hidup (ping 202 diterima jaringan nyata)",
      "Meta verifikasi 6 mesin via env + robots.txt diperbaiki (2 sitemap hilang)",
    ],
  },
  {
    version: "1.2.0",
    date: "2026-10-21",
    type: "minor",
    name: "Blueprint 99",
    taskId: "18",
    highlights: [
      "ROADMAP-99.md: 99 langkah penyempurnaan dalam 12 fase (TERSIMPAN, belum dieksekusi)",
      "Quick Wins Top-10 + 3 Horison pertumbuhan + milestone kuartalan",
    ],
  },
  {
    version: "1.1.0",
    date: "2026-10-21",
    type: "minor",
    name: "Emerald Docs",
    taskId: "17",
    highlights: [
      "README bilingual ID/EN 1.427 baris dengan full design animatif (53/53 anchor valid)",
      "WORKLOG terlengkap 650 baris + Lampiran statistik & peta artefak",
    ],
  },
  {
    version: "1.0.1",
    date: "2026-10-21",
    type: "patch",
    name: "Restart",
    taskId: "fix-preview",
    highlights: [
      "Fix preview hanya logo Z: dev server mati antar sesi — restart + E2E penuh",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-10-21",
    type: "major",
    name: "Mesin Revenue",
    taskId: "16",
    highlights: [
      "KepatuhanPRO MRR 6 SKU (Rp 499rb–39,9jt) + Instant Order 1.500 layanan",
      "Bundle hemat 10% + social proof di 1.000 halaman + hub /wilayah 38 provinsi",
      "Harga dikunci server-side (anti-manipulasi) — 11.207 URL terindeks",
    ],
  },
  {
    version: "0.10.0",
    date: "2026-10",
    type: "minor",
    name: "Pro v3",
    taskId: "4-a/b/c, 5 (Sesi 2)",
    highlights: [
      "Katalog v3: 500 layanan PP3-XX-NNN (6 kategori baru, lifecycle) → 11.206 URL",
    ],
  },
  {
    version: "0.9.1",
    date: "2026-10",
    type: "patch",
    name: "Phoenix",
    taskId: "1 reinstall (Sesi 2)",
    highlights: ["Clone ulang sandbox + seed 132 data demo + resep OOM-safe"],
  },
  {
    version: "0.9.0",
    date: "2026-10",
    type: "minor",
    name: "Premium v2",
    taskId: "14",
    highlights: [
      "Katalog v2: 500 layanan PP-XX-NNN dari file 'Terlengkap Se Asia' → 10.706 URL",
      "Total hemat katalog Rp 3,55 M — integrasi aditif, nol URL rusak",
    ],
  },
  {
    version: "0.8.0",
    date: "2026-10",
    type: "minor",
    name: "Kemitraan",
    taskId: "13",
    highlights: ["Program Kemitraan /mitra: 3 tier komisi + simulasi profit"],
  },
  {
    version: "0.7.0",
    date: "2026-10",
    type: "minor",
    name: "Funnel Emas",
    taskId: "12 / 12-b",
    highlights: [
      "4 halaman dedikasi CTA + 19 CTA sitewide diarahkan + 2 bug produksi dimitigasi",
    ],
  },
  {
    version: "0.6.1",
    date: "2026-10",
    type: "patch",
    name: "Dokumen Hidup",
    taskId: "11",
    highlights: ["README 959 baris berbasis kode aktual"],
  },
  {
    version: "0.6.0",
    date: "2026-10",
    type: "minor",
    name: "Mesin Deploy",
    taskId: "10",
    highlights: [
      "/download + AdminDeploy + pipeline static export cPanel (MD5, badge kesegaran)",
    ],
  },
  {
    version: "0.5.0",
    date: "2026-10",
    type: "minor",
    name: "Kepercayaan Visual",
    taskId: "8–9",
    highlights: ["5 foto kantor asli + mega-dropdown 5 grup + galeri beranda"],
  },
  {
    version: "0.4.1",
    date: "2026-10",
    type: "patch",
    name: "Patch Sitemap",
    taskId: "7",
    highlights: [
      "EMERGENCY: fix sitemap 500 sitewide → arsitektur sitemap permanen",
    ],
  },
  {
    version: "0.4.0",
    date: "2026-10",
    type: "minor",
    name: "Gerak & Presisi",
    taskId: "6-a/b/c/final",
    highlights: [
      "Motion system compositor-only + audit SEO 25 masukan + rebuild /kontak",
    ],
  },
  {
    version: "0.3.0",
    date: "2026-10",
    type: "minor",
    name: "Nusantara 30 Bahasa",
    taskId: "4-a/b, 4, 5",
    highlights: [
      "UI 30 bahasa (RTL penuh) + FAQ 51 Q&A + privasi v2.0 (UU PDP + GDPR)",
    ],
  },
  {
    version: "0.2.0",
    date: "2026-10",
    type: "minor",
    name: "Katalog 500",
    taskId: "3",
    highlights: ["500 layanan BU-XX-NNN + sitemap 10.201 URL + rebranding"],
  },
  {
    version: "0.1.1",
    date: "2026-10",
    type: "patch",
    name: "Verifikasi Pertama",
    taskId: "2",
    highlights: ["E2E agent-browser: lead → SQLite → dashboard admin"],
  },
  {
    version: "0.1.0",
    date: "2026-10",
    type: "minor",
    name: "Fondasi",
    taskId: "1",
    highlights: [
      "Instalasi repo GitHub penuh: 12 model Prisma + Admin + checkout + 5 alat AI",
    ],
  },
];

/** Entri rilis berjalan (elemen pertama RELEASES). */
export const CURRENT_RELEASE: ReleaseEntry = RELEASES[0];

/** Statistik platform yang dikirim /api/version — singkron dengan site.ts. */
export const PLATFORM_STATS = {
  // FIX Task 76 (v1.45.0): tiga angka stale dikoreksi — prismaModels 15 → 30
  // (MoEntry masuk sejak Task 75), sitemapSections 15 → 16 (seksi layanan-cms
  // sejak Task 74), indexedUrls 11.897 → 11.898 (mengikuti ver.json Task 75).
  // FIX Task 100 (v1.68.0): prismaModels 30 → 35 — dua drift dilunasi:
  // ClientUser (v1.63.0) tidak pernah dihitung (klaim 30, nyata 31), lalu
  // +4 model ERP HRIS langkah 100 (Employee, AttendanceRecord, LeaveRequest,
  // EmployeeDocument) → 35. Daftar model README disinkronkan.
  // Task 101 (v1.69.0): +3 model Payroll langkah 101 (PayrollPeriod, Payslip,
  // InternalExpense) → 38.
  // Task 103 (v1.71.0): sitemapSections 16 → 18 — dua drift dilunasi:
  // seksi layanan-v5 (2.306 URL) ternyata TIDAK PERNAH terdaftar di robots.txt
  // sejak katalog v5 dirilis v1.69.0 (lupa sinkron robots), dan seksi baru
  // layanan-v5-hubs (65 hub jelajah Task 103) masuk. robots.txt kini memuat
  // 1 index + 18 seksi. indexedUrls tetap 11.898 (angka GSC terukur, bukan
  // turunan dataset — akan naik setelah Google meng-crawl URL baru).
  indexedUrls: 11898,
  sitemapSections: 18,
  orderableServices: 1500,
  subscriptionSkus: 6,
  languages: 30,
  aiTools: 5,
  provinces: 38,
  prismaModels: 38,
} as const;

/** Ringkasan ringkas untuk tampilan footer/chip. */
export function versionLabel(): string {
  return `v${APP_VERSION}`;
}

/** Label panjang, mis. "v1.4.0 — Version Master". */
export function versionFullLabel(): string {
  return `v${APP_VERSION} — ${RELEASE_NAME}`;
}

/** Validasi ringan format SemVer (dipakai API untuk sanity check). */
export function isSemVer(v: string): boolean {
  return /^\d+\.\d+\.\d+$/.test(v);
}

/** Rilis berikutnya pada antrean ROADMAP-99 (turunan konstanta — anti-stale,
 * FIX Task 76: dulu /api/version menampilkan "v1.42.0" saat versi berjalan 1.44). */
export const NEXT_RELEASE_NOTE =
  "Unreleased — antrean ROADMAP-99 (lihat ROADMAP-99.md)";
