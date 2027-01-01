// ============================================================
// PUSATPERIZINAN.COM — Next Config
// DEV/PRODUCTION: Next.js standalone output for Node.js hosting.
// Use Webpack for production builds to avoid the Hostinger Turbopack
// CSS worker process failure observed in the deployment logs.
// ============================================================

import type { NextConfig } from "next";
import path from "path";

// PERF-17: webpack module di-require lewat CJS (menghindari kebutuhan
// @types/webpack) untuk penggantian polyfill legacy.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const webpackCjs: any = require("webpack");

// NEXT_CPU_COUNT is an application-defined build variable (not a built-in
// Next.js environment variable). Default to 2 on constrained builders and
// clamp overrides to 1..4 so a generous reported CPU count cannot create
// an oversized worker pool.
const requestedBuildCpus = Number(process.env.NEXT_CPU_COUNT ?? "2");
const buildCpus =
  Number.isInteger(requestedBuildCpus) && requestedBuildCpus > 0
    ? Math.min(requestedBuildCpus, 4)
    : 2;

// ============================================================
// SECURITY HEADERS — ROADMAP-99 langkah 69 (v1.21.0 "Benteng Digital")
// ============================================================
// Satu sumber kebenaran untuk seluruh header keamanan pada deployment
// Node standalone (VPS Hostinger). Jalur hosting statis (Apache/LiteSpeed
// via .htaccess) telah dihapus sejak v1.32.0 — cukup ubah file ini bila
// daftar origin integrasi berubah.
//
// Mode CSP: default ENFORCE. Untuk rollout aman di produksi, set
// CSP_REPORT_ONLY="true" di env → CSP dikirim sebagai
// Content-Security-Policy-Report-Only (laporan pelanggaran tanpa
// memblokir apa pun) sampai laporan bersih, lalu matikan lagi.
//
// Origin integrasi (semua env-gated di kode, hanya dimuat bila kunci
// produksi terpasang): GA4 (googletagmanager/google-analytics),
// Microsoft Clarity (clarity.ms), Sentry (ingest.sentry.io),
// Midtrans Snap (app.midtrans.com / app.sandbox.midtrans.com).
// PERF-10 (v1.35.0): connect-src kini mengizinkan analytics.google.com &
// www.google.com — beacon GA4 (endpoint /g/collect) sebelumnya DIBLOKIR
// CSP (6 error konsol di laporan PSI; data konversi hangus di sisi
// analytics). Server-side calls (Telegram/Fonnte/Wablas/Tripay) tidak
// lewat browser, sehingga tidak masuk CSP.
// ============================================================
const isDev = process.env.NODE_ENV !== "production";
const cspReportOnly = process.env.CSP_REPORT_ONLY === "true";
const CSP_HEADER_NAME = cspReportOnly
  ? "Content-Security-Policy-Report-Only"
  : "Content-Security-Policy";

const CSP_PARTS = [
  "default-src 'self'",
  // 'unsafe-inline' script: diperlukan bootstrap/hydration Next.js.
  // 'unsafe-eval' hanya dev (React refresh + Turbopack HMR).
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.clarity.ms https://app.midtrans.com https://app.sandbox.midtrans.com https://*.sentry.io`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://analytics.google.com https://www.google.com https://*.clarity.ms https://*.ingest.sentry.io https://*.sentry.io${isDev ? " ws: http://localhost:* http://127.0.0.1:*" : ""}`,
  "frame-src 'self' https://app.midtrans.com https://app.sandbox.midtrans.com",
  "worker-src 'self' blob:",
  // Modern replacement X-Frame-Options — larang semua embed/iframe pihak luar.
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  // Naikkan http → https (produksi; dev http lokal dikecualikan).
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
];
const CSP_VALUE = CSP_PARTS.join("; ");

const SECURITY_HEADERS: Array<{ key: string; value: string }> = [
  { key: CSP_HEADER_NAME, value: CSP_VALUE },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=(), interest-cohort=()",
  },
  // Browser mengabaikan HSTS di http — aman dikirim di dev/prod.
  // "preload" sengaja belum dipakai (komitmen permanen; nyalakan setelah
  // seluruh subdomain siap HTTPS).
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  // same-origin-allow-popups: popup Midtrans Snap tetap bisa postMessage
  // ke halaman checkout (COOP "same-origin" akan memutus komunikasi itu).
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/orm-postgres"],
  // output standalone = salinan node_modules ter-trace ke .next/standalone
  // (±2-3 GB). Untuk smoke build CI berdisk kecil (PP_SMOKE_BUILD=1)
  // standalone dimatikan — `next start` biasa tetap bisa diuji.
  output: process.env.PP_SMOKE_BUILD === "1" ? undefined : "standalone",
  // KATALOG v5 (kode PP-XXXX): konten penuh per halaman dibaca via fs
  // (src/content/katalog-v5/<folder>/<slug>.json) saat prerender/ISR —
  // daftarkan ke tracing agar file ikut ke artefak output standalone
  // (tanpa ini, revalidasi ISR di server produksi gagal baca konten).
  outputFileTracingIncludes: {
    "/layanan/[...slug]": ["./src/content/katalog-v5/**/*.json"],
  },
  // Hardening: jangan bocorkan stack/framework di header respons.
  poweredByHeader: false,
  // BP-01 (v1.81.0): source maps pihak pertama untuk produksi —
  // melunasi insight PSI "Tidak ada peta sumber untuk JavaScript
  // pihak pertama berukuran besar" (debug produksi + data Lighthouse).
  // Biaya: file .map hanya utk static/chunks klien (±7 MB → ±20 MB)
  // — tidak menyentuh .next/server per-halaman, aman thd kuota EDQUOT.
  productionBrowserSourceMaps: true,
  // PERF-10: format gambar modern — AVIF lebih kecil ~20-30% dari WebP
  // untuk foto kantor & OG image (fallback WebP otomatis).
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        // Berlaku untuk semua rute (HTML, API, aset) — "/:path*" mencakup "/".
        source: "/:path*",
        headers: SECURITY_HEADERS,
      },
      {
        // PERF-10: aset statis publik (logo, foto kantor, QRIS, font, OG)
        // di-cache 1 tahun immutable — sebelumnya hanya 7 hari, sehingga
        // pengunjung berulang mengunduh ulang ±300KB aset yang tak berubah.
        // Hash konten tak berlaku di /public, tapi nama file gambar brand
        // jarang berubah; saat berubah, cukup ganti nama file (bump URL).
        // v1.36.0: pola "/:path*.(ext)" TERNYATA TIDAK PERNAH MATCH file
        // di root /public (terbukti di laporan PSI 06/12: logo-icon.png
        // masih 7 hari) — path-to-regexp butuh segmen + literal .ext, file
        // root hanya SATU segmen ber-dot. Fiks: entri eksplisit per file
        // brand root + pola per-subfolder yang benar.
        source: "/logo-icon.png",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/logo-icon.webp",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        source: "/:path*.(png|jpg|jpeg|webp|avif|svg|ico|woff2|woff)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  experimental: {
    cpus: buildCpus,
    // Lower per-worker page-generation concurrency for process-limited builders.
    staticGenerationMaxConcurrency: 2,
    // PERF-11 (v1.36.0): inlineCss — seluruh CSS Next.js di-inline <style>
    // ke <head>, menghapus 2 request render-blocking (35KB + 2.4KB) yang
    // menahan FCP/LCP ±1,3 detik di jaringan lambat (Insight PSI:
    // "Render-blocking requests — est savings 1,280 ms"). CSP style-src
    // sudah mengizinkan 'unsafe-inline'. Total HTML naik ~8KB gzip —
    // jauh lebih murah daripada 1 RTT + unduhan CSS sebelum render.
    //
    // PERF-15 (v1.79.0 "Gerbang", Task 112): inlineCss DIBALIK ke false
    // — trade-off TELAH BERBALIK dengan data build: CSS Tailwind kini
    // 240 KB (dulu 35 KB saat PERF-11 diambil). Dengan inlineCss:true,
    // CSS dikirim DUPLIKAT di setiap respons halaman: 240 KB sebagai
    // <style> inline + 240 KB LAGI sebagai string di payload RSC
    // (self.__next_f — pengukuran build v1.79.0: chunk terbesar flight
    // 239.747 char = teks tailwindcss persis) = ±480 KB = 32% dari
    // 1,50 MB HTML beranda; gzip-nya menambah ±30 KB pada SETIAP
    // unduhan HTML di 11.960 halaman tanpa cache lintas-halaman.
    // Dengan false: CSS jadi 1 file eksternal (~35 KB gzip, cache
    // immutable PERF-10, dibagikan semua halaman) — HTML beranda
    // 1,50 → ±1,02 MB (−32%) dan payload RSC bebas CSS; biaya = 1 RTT
    // render-blocking sekali per browser (cache immutable selanjutnya).
    // Item checker agent-readiness "Page fits a reasonable token budget
    // — trim inline scripts, styles" langsung terbantu ±480 KB/halaman.
    // PERF-11 (v1.36.0) → PERF-15 (v1.79.0) → PERF-16 (v1.81.0) →
    // PERF-17 (v1.84.0): inlineCss KEMBALI KE FALSE — dengan MEKANISME
    // BARU yang melunasi dilema PERF-15/16 sekali untuk selamanya:
    //   • PERF-15 (false): CSS eksternal → flight bersih, TAPI render
    //     delay LCP 1.830 ms (hosting full-buffer: link CSS baru
    //     terlihat setelah seluruh HTML selesai diunduh).
    //   • PERF-16 (true): paint cepat, TAPI string CSS (±192 KB)
    //     TERDUPLIKASI di flight setiap halaman → HTML beranda 1,78 MB,
    //     melewati titik gagal checker token-budget agentic 1,50 MB.
    //   • PERF-17 (false + scripts/perf17-inline-css.mjs): next build
    //     menghasilkan flight BEBAS CSS; script post-build menambal
    //     SEMUA HTML prerendered — <link stylesheet> → <style> inline.
    //     Paint tetap diblokir CSS inline (LCP cepat tanpa unduhan
    //     kedua), flight ramping, HTML beranda < 1,50 MB. Menang di
    //     ketiga sisi tanpa trade-off.
    inlineCss: false,
    // PERF-11: lucide-react diimpor di puluhan komponen; tanpa optimasi,
    // tree-shaking kurang agresif (chunk 240KB). Dengan opsi ini impornya
    // di-transform jadi per-icon sehingga bundle ikut mengecil.
    optimizePackageImports: ["lucide-react"],
  },
  // ============================================================
  // PP-BUILD-LEAN (v1.73.0 — anti-EDQUOT): persistent cache webpack
  // (.next/cache/webpack, terukur ±0,61 GB per build rilis) DIMATIKAN
  // untuk build produksi. Build di panel hosting selalu one-shot (clone
  // baru → install → build), sehingga cache persisten TIDAK PERNAH
  // dipakai ulang — murni pemborosan kuota disk yang ikut menabrak
  // EDQUOT ("Unknown system error -122") saat Next.js menyalin artefak
  // ke .next/standalone. Dev (NODE_ENV != production) tetap memakai
  // cache agar rebuild cepat. Set PP_BUILD_CACHE=1 untuk memaksa cache
  // aktif di build rilis bila suatu saat buildnya inkremental.
  // ============================================================
  webpack: (config, { dev }) => {
    if (!dev && process.env.PP_BUILD_CACHE !== "1") {
      config.cache = false;
    }
    // PERF-17 (v1.84.0): polyfill-module Next.js (Array.at/flat/flatMap,
    // Object.fromEntries/hasOwn, trimStart/trimEnd — ±38,7 KB gzip)
    // DI-STUB. Semua fitur tersebut native di target browserslist modern
    // (chrome/edge/firefox >= 90, safari/ios >= 14, android >= 90) —
    // melunasi insight PSI "JavaScript Versi Lama" dan memangkas
    // Script Evaluation di jalur kritis. Lihat scripts/empty-polyfill.js.
    if (!dev) {
      config.plugins.push(
        new webpackCjs.NormalModuleReplacementPlugin(
          /polyfill-module\.js$/,
          path.resolve(__dirname, "scripts/empty-polyfill.js")
        )
      );
    }
    return config;
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/sitemap.xml", destination: "/api/sitemap-index" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // ========================================================
      // PULIHAN GSC "Tidak ditemukan (404)": 12 slug lowongan lama
      // (dihapus saat rekrutmen di-restrukturisasi) masih dikunjungi
      // Google dari sitemap versi lama. 301/308 ke hub lowongan agar
      // sinyal lama menyatu, tidak terbuang sebagai 404.
      // ========================================================
      { source: "/lowongan-kerja/account-executive-pajak", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/content-writer-seo", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/coordinator-penempatan-pmi", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/data-entry-oss-lkpm", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/digital-marketing-specialist", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/graphic-designer", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/konsultan-junior-perizinan-umkm", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/legal-officer", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/marketing-consultant-perizinan", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/staf-administrasi-legalitas", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/telemarketing-inside-sales", destination: "/lowongan-kerja", permanent: true },
      { source: "/lowongan-kerja/trainer-bahasa-jepang-lpk", destination: "/lowongan-kerja", permanent: true },
    ];
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  reactStrictMode: false,
};

export default nextConfig;
