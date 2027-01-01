<div align="center">
<a id="top"></a>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:059669,50:10b981,100:f59e0b&height=170&section=header&text=CHANGELOG&fontSize=54&fontColor=ffffff&fontAlignY=34&desc=PusatPerizinan.com%20%C2%B7%20Riwayat%20Versi%20Resmi%20%C2%B7%20Official%20Version%20History&descSize=17&descAlignY=58&animation=fadeIn" width="100%" alt="CHANGELOG — PusatPerizinan.com"/>

<br>

[![Versi Saat Ini](https://img.shields.io/badge/Versi_Saat_Ini-v1.86.1_Baja_Segar-059669?style=for-the-badge&logo=semanticweb&logoColor=white)](#v1-86-1)
[![SemVer](https://img.shields.io/badge/Versioning-Semantic_2.0.0-3178C6?style=for-the-badge&logo=semver&logoColor=white)](#aturan)
[![Format](https://img.shields.io/badge/Format-Keep_a_Changelog_1.1.0-8B5CF6?style=for-the-badge&logo=markdown&logoColor=white)](#aturan)
[![Status](https://img.shields.io/badge/Channel-stable-059669?style=for-the-badge&logo=vercel&logoColor=white)](#top)

![Total Rilis](https://img.shields.io/badge/Total_Rilis-113_(0.1.0_%E2%86%92_1.86.0)-059669?style=flat-square)
![Entri Worklog](https://img.shields.io/badge/Entri_Worklog-121_task-059669?style=flat-square)
![Rilis Berikutnya](https://img.shields.io/badge/Rilis_Berikutnya-v1.87.0_(Unreleased)-f59e0b?style=flat-square)
![Zona Waktu](https://img.shields.io/badge/Zona_Waktu-Asia%2FJakarta_(WIB)-059669?style=flat-square)

<br>

**📆 `pusatperizinan.com` → sekarang berjalan di `v1.86.0 — "Kokpit"`**

<sub>Versi terlihat hidup di: footer setiap halaman (11.898 URL) · <a href="/api/version"><code>GET /api/version</code></a> · <code>package.json</code> · JSON-LD <code>softwareVersion</code> · dokumen ini</sub>

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:059669,100:f59e0b&height=3&section=footer" width="100%" alt=""/>

</div>

---

## 📖 Konvensi Dokumen Ini

| Aspek | Standar |
|---|---|
| Format | [Keep a Changelog 1.1.0](https://keepachangelog.com/id/1.1.0/) — kategori `Added / Changed / Fixed / Removed / Security / Docs` |
| Versioning | [Semantic Versioning 2.0.0](https://semver.org/lang/id/) — `MAJOR.MINOR.PATCH` |
| Zona waktu | `Asia/Jakarta` (WIB, UTC+7) — tanggal rilis memakai WIB |
| Sumber kebenaran | [`WORKLOG.md`](./WORKLOG.md) (rekam jejak 1:1) · `src/lib/version.ts` (data mesin) · `package.json` (runtime) |
| Ritme | **1 task/permintaan user = 1 nomor versi baru** — fitur → `MINOR`, perbaikan → `PATCH`, perombakan arah produk → `MAJOR` |
| Presisi tanggal | Era `0.x` (Sesi 1–2) direkonstruksi dari metadata file & jejak invoice (`INV-20261021`) → presisi bulan; era `1.x` → presisi hari (terverifikasi) |
| Rilis berikutnya | **`v1.87.0`** — diisi dari kerja ROADMAP-99 lanjutan |

> 🔗 Navigasi cepat: **[Tabel Lengkap Rilis](#ladder)** · **[Aturan Versioning](#aturan)** · **[WORKLOG.md](./WORKLOG.md)** · **[README.md](./README.md)** · **[ROADMAP-99.md](./ROADMAP-99.md)**

---

<a id="v1-63-0"></a>

## 🪶 [1.63.0] — 2026-12-16 — 🧑‍💼 "Portal Klien — Satu Akun Semua Layanan" (Task 94)

Fitur akun pertama yang bekerja TANPA gateway eksternal: login nomor WhatsApp + password, riwayat pesanan lintas layanan otomatis tersambung. ROADMAP-99 langkah 51 selesai.

### ✨ Added
- **Model `ClientUser`** (contract.prisma): phone unique (format 62xxx — sama dengan `Order.customerPhone`), passwordHash scrypt, migrasi `db init` advanced-ref terverifikasi.
- **`src/lib/client-auth.ts`**: scrypt bawaan Node (salt acak, perbandingan timing-safe) — **tanpa dependency baru**; token sesi HMAC-SHA256 terikat userId, expiry 30 hari, cookie httpOnly/sameSite-lax; secret produksi wajib `CLIENT_AUTH_SECRET`/`ADMIN_SECRET`.
- **4 API** (semua ber-tier rate limit): `register` · `login` (pesan error generik anti user-enumeration) · `logout` · `me` (profil + ≤100 pesanan + timeline `OrderEvent`).
- **`/portal`** — form masuk/daftar dua-tab (noindex, utilitas) · **`/portal/dashboard`** — riwayat server-truth: badge status LUNAS/MENUNGGU, rupiah, timeline per pesanan, tautan halaman bayar; guard cookie server-side. Pintas dari footer.
- Normalisasi nomor otomatis (0812…/812…/+62… → 62xxx) sehingga pesanan yang pernah dibuat via checkout langsung muncul tanpa setup.

### 🔒 Keamanan
- Password tak pernah tersimpan mentah; token tak bisa dipalsukan tanpa secret; rate limit ketat (tier `write`) pada endpoint auth; pesan login sengaja identik untuk nomor salah/password salah.

### 🧪 QA
- `tsc` 0 · `eslint` 0 · build SUCCESS · smoke 24/24 (portal) + regresi 25/25 & 28/28 · E2E browser: daftar→dashboard→pesanan LUNAS tampil; tanpa sesi → redirect; login salah → generik; duplikat → 409. Data uji dihapus.

---
<a id="v1-62-0"></a>

## 🪶 [1.62.0] — 2026-12-16 — 🌏 "Bahasa Utuh — Seksi Pajak & PMI untuk 28 Bahasa" (Task 93)

Debt terjemahan dari v1.61.0 dilunasi: 30 bahasa kini utuh 178 kunci. ROADMAP-99 langkah 90 kini PENUH.

### ✨ Added
- **896 terjemahan baru** (32 kunci × 28 bahasa) untuk seksi "Jasa Perpajakan" (tax*) + "Penempatan Pekerja Migran Indonesia" (pmi*) + 2 nav — file baru `src/lib/i18n/translations-missing.ts`, typed per-partisi A–D mengikuti kamus lama.
- **Merge non-destruktif** di `ensureTranslations`: dict partisi selalu menang; file ini hanya mengisi yang belum ada — kamus lama tak tersentuh satu byte.
- Terminologi dijaga lintas bahasa: NPWP, Coretax DJP 2025, BNSP, SISKOP2MI, PPTKIS, LPK, G2G, tiket BI tidak diterjemahkan; nomor regulasi ditulis gaya lokal; angka pajak utuh.

### 📊 QA akhir (scripts/qa-translations.ts)
- HARD-FAIL **0** · KOSONG **0** · KUNCI-HILANG **0** · ANCHOR-HILANG **0** · PLACEHOLDER **0**.
- Sisa **59 REVIEW-SERUMPUN** (jv 44 + ms 15): bahasa serumpun dengan kesamaan leksikal wajar — dilaporkan transparan untuk review manusia. 5 kognat di-whitelist terverifikasi ("Gratis" = es/it/nl; "Kalkulator" = pl/ms).

### 🧪 QA
- `tsc` 0 · build SUCCESS · smoke 24/24 · E2E browser: `?lang=zh` → seksi Pajak berbahasa China (税务, Coretax) + PMI (劳工) + navTax.

---
<a id="v1-61-0"></a>

## 🪶 [1.61.0] — 2026-12-15 — 🌐 "QA 30 Bahasa & SOP Internal" (Task 92)

Rilis kualitas: sistem QA terjemahan yang menemukan bug nyata + dokumen operasional staf. ROADMAP-99 langkah 90 + 63-lanjutan selesai.

### ✨ Added (langkah 90 — QA terjemahan AI 30 bahasa)
- **Sistem QA** `scripts/qa-translations.ts`: paritas kunci lintas 30 bahasa · string kosong · placeholder `{token}` · deteksi belum-terjemahan · **anchor terminologi hukum & merek** (NIB, BPOM, KBLI, KepatuhanPRO, …) dengan pencarian word-boundary + kebijakan transliterasi native RTL (واتساب/וואטסאפ sah untuk "WhatsApp").
- **Audit pertama menemukan 1.321 pelanggaran nyata** — dan memunculkan BUG UI tersembunyi: 349 nilai string kosong lolos fallback provider (`"" ≠ nullish`) dan bisa menampilkan teks blank.

### 🐛 Fixed
- `t()` di provider kini memperlakukan nilai kosong = kunci hilang (fallback id) — satu perubahan mencegah seluruh kelas bug blank-UI, termasuk untuk data masa depan.
- 4 nilai `sitemapTHigh` (ja/tr/ko/pa) menghilangkan merek **PusatPerizinan.com** → dikembalikan (kata yang di-highlight adalah merek).
- 1 nilai `servicesT2` fa kosong → dilengkapi dengan mirror struktur id (High dipisah, akhiran jadi T2).

### 📋 Debt terdokumentasi (jujur)
- 896 kunci (seksi Pajak & PMI: 32 kunci × 28 bahasa) ber-fallback **id by design** — konsisten dengan hreflang id-kanonik; tercatat di output QA setiap dijalankan.
- 55 nilai jv identik dengan id (karakteristik bahasa dekat).

### ✨ Added (langkah 63 lanjutan — SOP dokumen internal)
- **`/webmaster/sop`** — playbook operasional staf (noindex/nofollow, off-sitemap): alur kerja T0–T5 per 6 lini layanan (PayrollPRO, HR & Legal Retainer termasuk — angka SLA disinkronkan dengan `/sla`), **4 template pesan WhatsApp** (WA-1 onboarding, WA-2 update, WA-3 serah terima, WA-4 eskalasi — dengan aturan "placeholder tak boleh kosong"), checklist QA 10 titik versi staf, eskalasi internal + daftar "yang TIDAK boleh" (nomor personal, janji durasi instansi, edit catatan). Pintas merah dari panel `/webmaster`.

### 🧪 QA
- `tsc --noEmit` 0 · `eslint .` 0 · build SUCCESS · smoke 25/25 (termasuk QA-terjemahan exit 0 & WCAG-contrast 0 gagal) · E2E browser: `?lang=zh` → html lang="zh", teks China tampil, tanpa kebocoran teks id pada seksi terjemahan penuh.

---
<a id="v1-60-0"></a>

## 🪶 [1.60.0] — 2026-12-15 — 🌓 "Halus & Nyaman — Mode Gelap, WCAG AA & Micro-interactions" (Task 91)

Rilis kenyamanan visual: mode gelap penuh, aksesibilitas terukur, dan animasi ringan yang tidak membebani. ROADMAP-99 langkah 56 selesai.

### ✨ Added (langkah 56 — mode gelap penuh)
- Palet `.dark` oklch (semua token) yang sudah ada kini **dikawal penuh**: skrip inline **anti-FOUC** di `<head>` (localStorage `pp-theme` → `prefers-color-scheme` → `colorScheme` native untuk scrollbar/kontrol form), **ThemeToggle** di header desktop & menu mobile (ikon Sun/Moon, `aria-pressed`), persistensi lintas halaman.
- **DARK SWEEP**: satu blok CSS memetakan ±1.600 kelas hardcode terang (`bg-white`, `text-stone-*`, emerald/amber/red solid & soft) di 40+ file era light-first ke token dark — semua halaman ikut gelap tanpa edit massal; teks dekoratif di permukaan gelap by-design dibiarkan asli.

### ✨ Added (WCAG AA terukur)
- `scripts/wcag-contrast.py`: rasio kontras **20 pasangan token** (light + dark) dihitung dari oklch→sRGB — 18 lulus langsung; 2 pasang marginal mode terang (4.30/4.42) diperbaiki → **20/20 PASS AA (≥4.5)**.
- Skip-link keyboard `#konten-utama` (terlihat saat focus, tak mengganggu visual) + target landmark.

### ✨ Added (micro-interactions ringan — semua transform/opacity, hormat prefers-reduced-motion global)
- `html.theme-anim`: transisi warna 180 ms **hanya saat saklar tema berpindah** lalu class dilepas — nol biaya permanen.
- `.hover-lift` (naik 3 px + bayangan, pasangan dark) di kartu SLA/afiliasi/ekspansi; `active:scale-[0.97]` pada seluruh Button sitewide; **ScrollProgress** bar baca 2 px gradient (rAF + `scaleX`).
- Infra lama terverifikasi utuh: fade-up hero, io-reveal stagger `--d`, aurora ambient, WA ping — semua otomatis mati di bawah reduced-motion.

### 🧪 QA
- `tsc --noEmit` 0 · build SUCCESS · smoke 25/25 · E2E browser: toggle → `.dark` + localStorage; reload → persist; balik → terang; `/paket` gelap dengan kartu `bg-white` termapping ke token card (computed style diverifikasi).

---
<a id="v1-59-0"></a>

## 🪶 [1.59.0] — 2026-12-15 — 🤝 "Program Afiliasi — Komisi 10–15% & Atribusi 90 Hari" (Task 90)

Rilis pertumbuhan: jalur distribusi baru tanpa iklan — afiliator dikomisikan, atribusi terekam server-truth di setiap pesanan. ROADMAP-99 langkah 77 selesai.

### ✨ Added (langkah 77 — program afiliasi/referral)
- **`src/lib/referral.ts`** (client): klik `?ref=KODE` → localStorage `pp-ref-v1` dengan masa geser **90 hari** (klik terakhir menang antar kode); `RefCapture` dipasang sitewide di layout (`trackEvent("referral_capture")`).
- **Atribusi server**: `/api/payment/create` menerima field opsional `referral` (validasi 3–24 alfanumerik; format invalid **diabaikan**, bukan error) → dicatat sebagai `Ref: KODE` di catatan pesanan — **terverifikasi di DB**: `Kupon: TUTUPTAHUN (−Rp 45.500) · Ref: BUDIUMKM` (gabung rapi dengan mesin kupon langkah 11; tanpa perubahan skema — gate hash kontrak lintas-repo aman).
- **Halaman `/afiliasi`**: 4 kartu keunggulan (komisi 10–15% — 15% KepatuhanPRO berulang 3 bulan; atribusi 90 hari; dibayar bulanan; tanpa biaya & target) + **generator tautan afiliator** (kode → tautan beranda + 6 paket populer siap-salin) + pendaftaran via jalur leads resmi (`source: afiliasi`) + FAQ 5 (perhitungan, rekap komisi, batasan iklan berbayar, minimum pencairan Rp 250rb).
- Footer "Program Afiliasi". Dashboard afiliator self-service menyusul bersama portal akun klien (langkah 51).

### 🧪 QA
- `tsc --noEmit` 0 · `eslint .` 0 · build SUCCESS · smoke 28/28 (termasuk verifikasi atribusi ke DB via postgres single-user mode; referral invalid diabaikan) · E2E browser: `?ref=` tersimpan, pendaftaran terkirim, generator menampilkan tautan ber-tag, checkout mengirim referral.

---
<a id="v1-58-0"></a>

## 🪶 [1.58.0] — 2026-12-15 — ⏳ "Perasaan Cepat — Skeleton, Empty States & CWV" (Task 89)

Rilis polish UX/performa: setiap fetch async kini punya wujud. ROADMAP-99 langkah 59 + 75 (parsial, jujur) selesai.

### ✨ Added (langkah 59 — skeleton & empty states)
- **KBLI recommender**: skeleton 4 kartu (layout sama dengan hasil) selagi fetch + **empty state 0 hasil** (SearchX + ajakan deskripsi spesifik → /kbli & konsultasi) + `aria-live` pada counter.
- **Halaman status pesanan**: spinner diganti **skeleton sesuai bentuk akhir** (header, badge status, aksi — `aria-busy`).
- **Checkout**: skeleton grid metode pembayaran selagi config dimuat — hilang sendiri di mode demo/manual (tanpa flash berlebihan).

### ✨ Changed (langkah 75 — CWV targeted)
- `width`/`height` eksplisit di **28 `<img>` logo** (26 halaman layanan/KBLI + media-kit + not-found) — insurance CLS.
- Preconnect GA4 + Clarity + wa.me **terverifikasi sudah terpasang** sejak sesi PERF-10.
- Jujur di tick roadmap: audit PSI penuh (LCP < 2,5 s semua template) butuh URL produksi — didokumentasikan, bukan diklaim.

### 🧪 QA
- `tsc --noEmit` 0 · build SUCCESS · smoke 28/28 · regresi alur lama hijau.

---
<a id="v1-57-0"></a>

## 🪶 [1.57.0] — 2026-12-15 — 📏 "SLA Terukur & Lini Ekspansi — Payroll, HR, Legal Retainer" (Task 88)

Rilis kepercayaan & LTV: komitmen layanan yang bisa ditagih + 3 lini layanan baru. ROADMAP-99 langkah 63 + 81 selesai.

### ✨ Added (langkah 63 — SOP & SLA terukur)
- **Halaman `/sla`**: tabel SLA **7 lini layanan** (respons awal / deliverable / update — angka SAMA dengan janji di checkout ≤15 mnt, kepatuhan ≤30 mnt, Enterprise ≤15 mnt kontrak); tahapan standar **T0–T5** (konsisten skema refund); **checklist QA 10 titik** sebelum serah terima (verifikasi keaslian di portal instansi, kalender kewajiban, briefing penggunaan, arsip 90 hari, konfirmasi tertulis); jalur eskalasi **L1→L2→L3** dengan penalti + CTA eskalasi langsung.
- Footer "SLA & Standar Layanan".

### ✨ Added (langkah 81 — ekspansi lini layanan)
- Kategori baru **`ekspansi`** di `pricing.ts` (+ `PAKET_LABEL` + `COMPLEMENT` upsell) dengan **3 paket**: **PayrollPRO Bulanan** (Rp 1,25jt — ≤10 karyawan: slip gaji, BPJS TK+Kes, PPh 21), **HR Retainer** (Rp 2,15jt — kontrak kerja, handbook, SOP HR, kepatuhan UU 13/2003 jo. UU Cipta Kerja & PP 35/2021), **Legal Retainer** (Rp 4,75jt — review kontrak tanpa kuota halaman, legal opinion, somasi, pendampingan negosiasi).
- Strip **"Baru — Ekspansi"** di `/paket`; otomatis mengalir ke checkout, search index & JSON-LD Offer (dipakai `Record<PaketCategory>` TS — tsc memaksa seluruh konsumen ikut, nol titik putus).

### 🧪 QA
- `tsc --noEmit` 0 · `eslint .` 0 · build SUCCESS · smoke 28/28 · regresi: trial/enterprise/solusi/newsroom/dpa/sw.js tetap hijau.

---

<a id="v1-56-0"></a>

## 🪶 [1.56.0] — 2026-12-15 — 🛰️ "Platform Tangguh — PWA Offline, DPA, Lighthouse CI & Voice Search" (Task 87)

Rilis platform: situs kini TETAP TERPAKAI saat koneksi hilang, punya halaman legal DPA siap-procurement, audit CWV otomatis berkala, dan pencarian bisa lewat SUARA. ROADMAP-99 langkah 57 + 74 + 76 + 88 selesai.

### ✨ Added (langkah 57 — PWA offline shell)
- **Service worker baru `public/sw.js`** — strategi konservatif: navigasi network-first dengan fallback halaman `/offline.html`; aset immutable (`/_next/static`, ikon, webp/svg) stale-while-revalidate; **API & semua non-GET network-only** (harga/status pesanan tidak pernah basi).
- `SwRegister` dipasang sitewide di layout — registrasi HANYA pada build production (dev HMR tidak terganggu); kegagalan SW = situs tetap normal (progressive enhancement).
- Halaman offline `public/offline.html` berbahasa Indonesia bergaya brand; manifest (sudah ada sejak lama) kini punya pendamping nyata.

### ✨ Added (langkah 74 — halaman DPA)
- **`/dpa`** — Perjanjian Perlindungan Data kerangka pengendali–prosesor mengacu UU PDP Art. 20–26: 7 pasal (ruang lingkup, objek, keamanan, sub-prosesor, hak individu, pengembalian data, pengaktifan) + **tabel 5 sub-prosesor aktif** (GA4 & Clarity fail-closed, gateway pembayaran tanpa menyimpan kartu, IndexNow tanpa data pribadi, WhatsApp) — konsisten dengan Kebijakan Privasi v2.1 & banner consent v1.49.0.
- Jalur "Minta DPA Tertandatangani" (WA → e-signature langkah 14); footer +1 link "DPA (Perjanjian Data)".

### ✨ Added (langkah 76 — Lighthouse CI)
- **`.github/workflows/lighthouse.yml`** (workflow_dispatch + mingguan Senin 03:00 UTC — sengaja bukan per-push agar CI utama ramping) + `lighthouserc.json`: audit 4 halaman kunci (`/`, `/kbli`, `/kepatuhan-pro`, `/kalkulator-kebutuhan`) dengan **assertion ERROR bila performance/accessibility/best-practices/seo < 90**; report ke temporary-public-storage.

### ✨ Added (langkah 88 — voice search)
- Tombol mic di dialog pencarian: **Web Speech API id-ID** — bicara → transcript mengisi query → hasil muncul otomatis; tombol tersembunyi bila browser tidak mendukung; `trackEvent("voice_search")`; 100% client-side tanpa biaya.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · build compile-mode SUCCESS · smoke 28/28 (12 halaman 200, sw.js & offline.html dilayani, trial/enterprise/solusi/newsroom/dpa markers, footer, jalur leads trial).

---
<a id="v1-55-0"></a>

## 🪶 [1.55.0] — 2026-12-15 — 🏭 "Solusi Industri & Newsroom Regulasi" (Task 86)

Rilis SEO & kredibilitas: 6 halaman baru yang menjawab pencarian long-tail per industri dan menunjukkan kepemilikan regulasi. ROADMAP-99 langkah 20 + 36 selesai.

### ✨ Added (langkah 20 — landing vertikal industri)
- **Hub `/solusi` + 5 halaman SSG `/solusi/{konstruksi,fnb,klinik,logistik,digital}`** — tiap industri: intro siapa untuk siapa, **3 pain point khas** (kualifikasi tender, halal/BPOM paralel, SIP tak sinkron, sertifikat armada kedaluwarsa, PSE saat onboarding partner), dan **rekomendasi layanan yang DI-RESOLVE dari katalog resmi via kode** (24 kode terverifikasi ada di KATALOG_V2/V3 — harga, slug, estimasi waktu server-truth, bukan hardcode).
- Estimasi total paket inti per industri + seksi "Izin terbit — lalu apa?" (hubung ke KepatuhanPRO trial) + FAQ 3 per industri dengan JSON-LD (`Service` AggregateOffer + `FAQPage`) + navigasi antar industri; footer "Solusi per Industri".

### ✨ Added (langkah 36 — newsroom regulasi)
- **`/newsroom`** — 8 regulasi yang paling mengenai klien, semuanya SUDAH dikutip di halaman legal situs (UU PDP 27/2022, PP 80/2019 PMSE, UU 8/1999, UU 25/2009, Permeninvest/BKPM 5/2025 OSS-RBA, Peraturan BPS 7/2025 KBLI 2025, Permendag 19/2026, UU 6/2023 Cipta Kerja): ringkasan + **dampak praktis bahasa awam** + tautan ke **pencarian JDIH/BPK resmi** (selalu valid — bukan deep-link dokumen yang bisa mati) + halaman internal tempat kami menerapkannya.
- Form langganan alert regulasi via `/api/subscribe` (jalur subscriber resmi); footer "Newsroom Regulasi".

### 🧪 QA
- `tsc --noEmit` 0 error · build SUCCESS · smoke: 8 halaman baru 200 + marker konten (PBG Pabrik/Halal/PSE Terdaftar/JDIH) terverifikasi.

---
<a id="v1-54-0"></a>

## 🪶 [1.54.0] — 2026-12-15 — 🎁 "Gratis untuk Mencoba — Trial 7 Hari & Enterprise Plan" (Task 85)

Rilis monetisasi: entry-point KepatuhanPRO tanpa friksi (trial tanpa kartu) + tier atas untuk grup usaha. ROADMAP-99 langkah 17 + 21 selesai.

### ✨ Added (langkah 17 — trial 7 hari KepatuhanPRO)
- **`TrialKepatuhan` di `/kepatuhan-pro`** (CTA hero "Coba 7 Hari Gratis" → #trial-pro): pilih paket trial (Starter/Growth) → registrasi via **jalur leads resmi `/api/leads`** (source `trial-kepatuhanpro` — server-truth, masuk pipeline CRM) → status trial di perangkat (`pp-trial-v1`): "hari X dari 7" + tanggal berakhir + ekspektasi hari ke-7.
- **Transparan**: kartu TIDAK diminta di depan; hari ke-7 tim mengirim tautan pembayaran bulan pertama (VA/QRIS) — tanpa konfirmasi, trial berhenti otomatis tanpa tagihan. Auto-charge penuh menyusul bersama gateway owner (langkah 1/2).

### ✨ Added (langkah 21 — Enterprise plan)
- **Paket baru `kepatuhan-enterprise`** di `pricing.ts` (Rp 12,5jt/bln, kontrak tahunan): SLA terukur dalam kontrak (respons ≤15 menit jam kerja + eskalasi berjenjang), invoicing termin 2×/bulan per PO, dedicated account manager senior + jalur WA prioritas, multi-entitas ≤5 badan usaha, laporan siap-audit/due diligence.
- Section khusus di `/kepatuhan-pro` (4 value props + CTA `/checkout?paket=kepatuhan-enterprise`); otomatis mengalir ke `/paket`, checkout, search index, JSON-LD Offer.

### 🧪 QA
- `tsc --noEmit` 0 error · build SUCCESS · smoke: enterprise muncul di search index `paket:kepatuhan-enterprise`; jalur leads trial `success:true`; CTA & harga tampil.

---
<a id="v1-53-0"></a>

## 🪶 [1.53.0] — 2026-12-15 — ⚡ "Checkout Sekali Jalan — Profil Tersimpan" (Task 84)

Rilis P1 flagship: repeat order kini sekali klik. ROADMAP-99 langkah 9 selesai.

### ✨ Added (langkah 9 — profil tersimpan)
- **`src/lib/profil.ts`** (client): profil pemesan di localStorage `pp-profil-v1` (name, phone, email, notes, **namaUsaha**, savedAt) — load/save/clear; data TIDAK pernah jadi entitas server (UU PDP friendly).
- **Integrasi `checkout-client.tsx`**: autofill bidang kosong saat mount; banner "Data diisi otomatis dari profil tersimpan di perangkat ini" (+ tanggal) dengan tombol **"Lupakan data saya"** (hapus instan); field baru **"Nama badan usaha (opsional)"** (`autoComplete="organization"`, ikut ke catatan pesanan sebagai "Badan usaha: X" — API tak berubah); opt-in **"Simpan data pemesan di perangkat ini"** (default ON) menyimpan profil di jalur sukses **SEBELUM redirect gateway**; autoComplete HTML standar (name/tel/email); `trackEvent` profil_autofill/profil_saved/profil_cleared.
- Checkout memang sudah satu halaman sejak Task 40-an — langkah 9 kini tuntas sepenuhnya dengan sisi profilnya.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · build SUCCESS.
- **E2E browser**: isi form → pesan (mode demo `INV-…`) → profil tersimpan (nama/telepon/email/badan usaha/savedAt) → kembali ke `/checkout` → banner muncul + seluruh bidang terisi otomatis.

---

<a id="v1-52-0"></a>

## 🪶 [1.52.0] — 2026-12-15 — 🧰 "Perangkat Konversi — Kalkulator Kebutuhan, Template Dokumen & Media Kit" (Task 83)

Rilis perangkat self-service: pengunjung kini bisa MENEMUKAN kebutuhannya sendiri sebelum bicara dengan konsultan. ROADMAP-99 langkah 37 + 42 + 49 selesai.

### ✨ Added (langkah 37 — kalkulator kebutuhan usaha)
- **Halaman baru `/kalkulator-kebutuhan`** — wizard 4 pertanyaan (bentuk usaha → sektor → skala → alamat) → **3 rekomendasi layanan katalog + estimasi total fee jasa**, langsung bisa masuk keranjang (`+Keranjang` / `Pesan`) atau dibayar bersama di `/checkout`.
- Mesin `src/lib/wizard-kebutuhan.ts` (server-only, deterministik): profil kata kunci per jawaban menandai 1.518 item KATALOG_V2/V3 (nama ×3, deskripsi ×1), diversifikasi kategori, tiebreak termurah, fallback aman NIB/konsultasi; harga **server-truth** via `POST /api/wizard-kebutuhan` (tier `read`) — client tidak pernah mengirim angka.
- FAQ 3 Q&A dengan JSON-LD (`WebApplication` + `FAQPage`); breadcrumb ke `/kalkulator`; melengkapi — bukan menggantikan — `/kalkulator` (biaya single-service) dan `/kalkulator-pajak`.

### ✨ Added (langkah 42 — template dokumen gratis)
- **Halaman baru `/template-dokumen`** — 3 template auto-fill: **Checklist Dokumen Pengurusan** per layanan (24 layanan terkurasi server-side dari field `requirements` katalog, checkbox interaktif), **Surat Pernyataan Kepemilikan Usaha** (nama/NIK/alamat/usaha/kota), dan **Kuitansi Jasa** dengan konverter angka→terbilang Indonesia (maks miliaran).
- Semua diproses **100% di perangkat pengguna** — tanpa upload, tanpa daftar; cetak via iframe tersembunyi (anti popup-blocker) dengan stylesheet dokumen serif + blok tanda tangan; tombol Salin Teks + `trackEvent template_copy`; disclaimer "template umum, bukan nasihat hukum" + CTA konsultasi.

### ✨ Added (langkah 49 — media kit & halaman pers)
- **Halaman baru `/media-kit`** — fakta kunci terukur dari `TRUST_METRICS` (klien 1.247, izin 3.890, rating 4,9/5 dari 890 ulasan, 38 provinsi/514 kota, katalog 1.500+, KBLI 1.559), boilerplate siap-salin (boleh dikutip dengan kredit), identitas visual (logo terang/gelap + kode warna `#059669`/`#f59e0b` + aturan nama), badan usaha & kantor pusat, kontak pers WhatsApp/email.
- Footer: +3 tautan (Template Dokumen Gratis, Kalkulator Kebutuhan Usaha, Media Kit (Pers)).

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · `next build --experimental-build-mode compile` SUCCESS.
- Smoke 20/20 + browser: wizard 4 jawaban → 3 rekomendasi + total terhitung; checklist 24 layanan toggle & salin; 3 halaman baru HTTP 200 dengan marker konten; tanpa horizontal overflow di 375px.

---
<a id="v1-51-0"></a>

## 🪶 [1.51.0] — 2026-12-15 — 📱 "Navigasi Mobile & Percobaan — Bottom Nav & A/B Testing" (Task 82)

Rilis mobile-first + fondasi eksperimen: jalur konversi di ponsel kini sependek aplikasi, dan setiap perubahan CTA kini bisa DIUKUR, bukan ditebak. ROADMAP-99 langkah 60 + 16 selesai.

### ✨ Added (langkah 60 — bottom navigation mobile)
- **`src/components/landing/bottom-nav.tsx`** — nav ala aplikasi di breakpoint `<md`: Beranda · Katalog · Paket · Konsultasi · WhatsApp (slot "Akun" disiapkan untuk portal klien langkah 51); state aktif per path; `env(safe-area-inset-bottom)` untuk iPhone; spacer agar konten bawah tidak tertutup; sembunyi di `/checkout`, `/admin`, `/webmaster`; slot WA memicu `trackEvent("whatsapp_click", {source:"bottom_nav"})`.
- `FloatingWhatsApp` dinaikkan `bottom-[4.75rem]` di mobile (sebelumnya `bottom-5`) agar tidak bertabrakan dengan nav; desktop tidak berubah.

### ✨ Added (langkah 16 — framework A/B testing)
- **`src/lib/ab.ts`** — A/B ringan tanpa service eksternal: varian **deterministik FNV-1a** atas UID anonim localStorage (`pp-uid`) + id eksperimen → stabil lintas muat & halaman; `useAbVariant` SSR-safe (kontrol sebelum mount — nol hydration mismatch); `ab_view` sekali per sesi (sessionStorage guard), `ab_convert` saat konversi; GrowthBook/Vercel Edge Config menyusul bila traffic membesar.
- **Eksperimen pertama live**: `hero-cta-label` — label tombol submit form hero (kontrol `t("btnSubmit")` vs varian "Minta Estimasi Harga — Gratis"), konversi ditandai di jalur `generate_lead` sukses. Analisis: GA4 Explorations (dimensi custom event params).

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · build compile-mode SUCCESS.
- Browser 375px: nav tampil 5 tautan fixed full-width, tanpa tabrakan dengan FloatingWhatsApp, tanpa horizontal overflow.

---
<a id="v1-50-0"></a>

## 🪶 [1.50.0] — 2026-12-15 — 🔎 "Temukan & Pahami — Search Universal & Rekomendasi KBLI" (Task 81)

Rilis discoverability: 3.000+ konten situs (paket, 1.500 layanan katalog, 1.559 KBLI) kini bisa dicari dari SATU kotak, dan "KBLI apa untuk usahaku?" kini bisa dijawab mesin tanpa antre konsultasi. ROADMAP-99 langkah 53 + 55 selesai.

### ✨ Added (langkah 53 — search universal di header)
- **Dialog pencarian cmdk** di header (⌘K/Ctrl+K; trigger desktop `xl:flex` + mobile `xl:hidden`), debounced 250 ms → `GET /api/search?q=` (tier `read`, `no-store`).
- **Index memori `src/lib/search-index.ts`** (server-only, dibangun sekali saat module-load): 13 paket + 1.518 layanan katalog (V2/V3) + 1.559 kode KBLI — **tanpa IO/DB** (respons ±9 ms).
- **Typo tolerance 3 lapis**: prefix (+60) → substring (+34) → token match (+12) → **Levenshtein terpotong** (distan ≤1 utk token ≥5 huruf, ≤2 utk ≥8, ≤3 utk ≥10 — "ptperorangn" tetap menemukan PT Perorangan); bonus multi-token penuh.
- UI: hasil tergrup **Paket Siap-Bayar / Layanan Katalog (1.500+) / Kode KBLI (1.559)** dengan harga & teaser; daftar "Paling dicari" saat kosong; footer hitungan+latensi; klik → navigasi (paket langsung ke `/checkout?paket=`); Dialog+Command manual `shouldFilter={false}` (ranking di server, bukan filter cmdk lokal); `trackEvent("site_search_click")`.

### ✨ Added (langkah 55 — rekomendasi KBLI cerdas)
- **`POST /api/kbli-recommend`** — deskripsi usaha bahasa bebas → 3–5 kode KBLI: tokenizer Bahasa Indonesia + stopword + **kamus sinonim kurasi (60+ kata percakapan → istilah KBLI)** + bonus bila kode ditulis langsung; skor overlap terhadap judul + kategori + deskripsi 1.559 kode; **deterministik, nol biaya AI** — jalur pendampingan penuh tetap ke AI Roadmap `/roadmap`.
- **Widget `KbliRecommender` di `/kbli`**: textarea + contoh sekali-klik, hasil berupa kartu (kode, judul, seksi, badge tingkat risiko, **alasan pencocokan transparan** "cocok karena: kopi, kedai…"), tip kombinasi KBLI; `trackEvent("kbli_recommend")`.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · build compile-mode SUCCESS.
- Smoke + browser: query "nib" ketemu; typo "ptperorangn" fuzzy OK; kode "56101" langsung ke KBLI; "kopi kedai" → 10 hasil lintas grup; klik hasil navigasi ke `/checkout?paket=pt`; deskripsi kopi → KBLI pertanian/pengolahan kopi.

---

<a id="v1-49-0"></a>

## 🪶 [1.49.0] — 2026-12-15 — 🛡️ "Transparansi Patuh PDP — Status Publik & Cookie Consent" (Task 80)

Rilis kepercayaan: website kini **menunjukkan kesehatannya sendiri secara publik** dan **mematuhi UU PDP untuk semua analytics**. ROADMAP-99 langkah 71 + 72 selesai (plus langkah 73 dilunasi secara pencatatan).

### ✨ Added (langkah 71 — status page & uptime)
- **Halaman publik `/status`** — 5 komponen dievaluasi LIVE saat halaman dimuat (bukan cache): Database PostgreSQL, Gateway Pembayaran (midtrans/tripay/demo/manual — status konfigurasi, tanpa kredensial), Notifikasi ops Telegram/WA, IndexNow, Penjaga endpoint cron (CRON_SECRET fail-closed). Ringkasan besar hijau/merah, uptime proses + memori, stempel waktu WIB. `noindex` — halaman operasional, indeks SEO tetap 11.898.
- **`GET /api/health`** — JSON kesehatan untuk uptime monitor eksternal (UptimeRobot/Better Stack/panel VPS): `200` sehat · `503` terdegradasi · `Cache-Control: no-store`. Respons boolean/enum saja — nol kebocoran kredensial.
- **`GET /api/cron/uptime`** — cron pemantau fail-closed (401 tanpa `CRON_SECRET`; Bearer didahulukan, pola v1.46.0 P-01/P-02): komponen kritis merah → alert Telegram env-gated dengan **dedup 30 menit per komponen** (cron per menit tidak membanjiri grup ops). Mesin tunggal `src/lib/uptime.ts` dipakai ketiga konsumen (halaman, health, cron).
- Tautan **"Status Sistem (Real-Time)"** di footer (COMPANY_LINKS).

### ✨ Added / 🔒 Security (langkah 72 — cookie consent UU PDP)
- **Banner persetujuan cookie sitewide** (`src/components/landing/cookie-consent.tsx` + `src/lib/consent.ts`): dua pilihan — **"Terima Semua"** / **"Hanya Esensial"**; keputusan tersimpan `localStorage pp-consent-v1` (bukan cookie — nol cookie non-esensial sebelum persetujuan) + `CustomEvent pp-consent-change` sehingga analitik aktif tanpa reload; tampil ditunda 1,2 detik agar tidak berebut LCP; sembunyi di `/admin` & `/webmaster`; link ke Kebijakan Privasi.
- **GA4 + Microsoft Clarity kini fail-closed di belakang persetujuan**: `<Analytics/>` (client) hanya memuat gtag.js/Clarity setelah consent "granted"; tanpa keputusan → **nol script pihak ketiga**. Sekaligus beres: loader gtag.js hardcode di root layout (sisa era PERF-10) menyebabkan **dobel pemuatan** bila env terpasang — kini pemuatan tunggal; `dataLayer` stub di `<head>` dipertahankan (event yang lebih dulu antre & replay otomatis); tetap `lazyOnload` — CWV tidak terdampak.
- **Kebijakan Privasi v2.1** (`privacy-content.ts`, id+en): seksi "Cookie, LocalStorage & Teknologi Serupa" direvisi jujur & lengkap — membedakan penyimpanan esensial (`pp-lang`, `pp-cart-v1`, `pp-consent-v1`) vs analitik opsional (GA4 `anonymize_ip`, Clarity), cara mengubah keputusan, janji pembaruan kebijakan SEBELUM teknologi baru aktif; `PRIVACY_VERSION` 2.0 → 2.1, tanggal 15 Desember 2026. Tabel Retensi Data sudah ada (tetap).
- **Langkah 73 dicentang retroaktif** (koreksi pencatatan, bukan fitur baru): `/ketentuan-refund` (5 tier, 14 pasal, SOP klaim) + checkbox persetujuan di checkout + tautan footer sudah terpenuhi pada rilis sebelumnya yang masuk seksi [Unreleased] tanpa bump SemVer — WORKLOG Task 71 sudah mencatat; kotak ROADMAP kini dilunasi.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · `next build --experimental-build-mode compile` SUCCESS.
- Smoke: `/status` 200 dengan 5 komponen live; `/api/health` 200 (database OK); banner consent tampil & pilihan tersimpan; analytics tidak dimuat sebelum consent.

---
<a id="v1-48-0"></a>

## 🪶 [1.48.0] — 2026-12-15 — 🚧 "Perisai API Total — Rate Limit Semua /api/*" (Task 79)

Melanjutkan hardening publik Task 76 (yang hanya melindungi 5 endpoint berbiaya), seluruh permukaan `/api/*` kini berperisai. ROADMAP-99 langkah 70 selesai.

### 🔒 Security
- **Tabel tier terpusat `API_TIER_LIMITS`** di `src/lib/api-rate-limit.ts` (request/menit/IP, sliding window in-memory — pola repo; bila nanti multi-replika → Redis): `ai` 10 (chat, roadmap, license-checker, document-checker) · `restricted` 10 · `indexnow` 10 · `write` 12 (payment/create, payment/demo-pay, refund, subscribe, signature, leads, coupon/validate) · `read` 60 (payment/config, payment/service-resolve, payment/status, order/track, activity, stats, og, health) · `cron` 120 · `internal` 120 (revalidate) · `webhook` 120 (midtrans/tripay — signature-verified, retry gateway aman) · `beacon` 300 (vitals — ramai NAT kantor).
- **Guard satu baris `enforceRateLimit(req, pathname)`** terpasang di **25 handler route dinamis**; fallback default tier `read` untuk rute baru yang belum terdaftar (fail-safe: rute masa depan tidak pernah tanpa perisai).
- **5 endpoint ber-guard lama (Task 76) kini membaca limit dari tabel terpusat** (`API_TIER_LIMITS.ai` dst.) — batas tidak lagi bisa drift antara kode dan dokumentasi, dan tidak ada dobel hitung (guard lama diganti, bukan ditumpuk).
- Route `force-static` (`/api/kbli-index`, `/api/katalog-merger-data`, `/api/sitemap-index`, `/api/version`) dieksekusi saat build — tidak berjalan per-request, sehingga tidak dipasangi guard (guard di sana = kode mati). `/api/rekrutmen/final-test` mempertahankan limiter lokalnya (60/mnt) sebagai defense-in-depth.
- Respons throttle standar: **HTTP 429 + `Retry-After` + `X-RateLimit-Limit-Per-Minute`** — body JSON `ok:false` yang aman untuk browser, gateway, maupun monitor.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · build compile-mode SUCCESS; smoke 429 manual pada tier `write` dan lintas endpoint terverifikasi.

---
<a id="v1-47-0"></a>

## 🪶 [1.47.0] — 2026-12-15 — 🎟️ "Mesin Promo — Kupon Flash Sale & Upsell Cerdas" (Task 78)

Konversi checkout naik kelas: kupon & flash sale engine (ROADMAP-99 langkah 11) + upsell cerdas (langkah 13) — keduanya server-truth, nol ketergantungan skema database.

### ✨ Added (langkah 11 — kupon & flash sale)
- **Engine `src/lib/coupons.ts` (server-only)**: kode promo dengan `startsAt`/`endsAt` (jendela waktu → countdown di UI), **kuota total per kode** (`used` tersimpan `.data/coupon-usage.json` — tulis atomik tmp+rename, cache memori, idempoten per `orderNo`), scope `categories`/`packageIds`/`catalogPrefixes` (v1 `BU-*`, v2 `PP-*`, v3 `PP3-*`), `minAmount`, `maxDiscount`, saklar `active`. Owner cukup edit array `COUPONS` — tanpa deploy database; **skema `contract.prisma` TIDAK tersentuh** (CI hash-gate lintas repo tetap hijau).
- **Anti-tamper penuh**: diskon SELALU dihitung server di `/api/payment/create` — client hanya mengirim kode; kupon invalid/expired/kuota-habis/out-of-scope/bawah-minimum = **HTTP 400 dengan alasan berbahasa Indonesia** (tidak ada diskon "diam-diam diabaikan"); harga final = harga server − diskon, dicatat sebagai `amount` order (server truth); kupon tercatat di `notes` order (`Kupon: CODE (−Rp N)`) untuk visibilitas ops; kuota dikunci hanya setelah order sukses dibuat.
- **Endpoint pratinjau `POST /api/coupon/validate`** (tier `write`): menerima daftar id item, me-resolve ulang seluruh harga via pricing.ts/service-order.ts, mengembalikan diskon per item + total + `endsAt` + sisa kuota — respons yang sama yang ditampilkan UI.
- **UI checkout**: input kode promo (uppercase), badge diskon berlabel, **countdown berjalan** (client-only setelah mount — anti SSR mismatch), sisa kuota, baris "Total bayar setelah kupon", **revalidasi senyap** saat isi keranjang berubah (kupon out-of-scope dilepas otomatis dengan pesan jelas). 3 kupon starter siap flash sale: `TUTUPTAHUN` (10%, maks Rp 500 rb, kuota 100, s/d 31 Des 2026) · `UMKM150` (Rp 150 rb untuk NIB/SS-NPWP/PT Perorangan, kuota 50) · `BADANUSAHA15` (15% CV/PT, maks Rp 1 jt, kuota 20).

### ✨ Added (langkah 13 — upsell cerdas)
- **`src/lib/upsell.ts`** — "Klien seperti Anda juga mengambil…": rekomendasi **deterministik FNV-1a** (pola repo: social-proof.ts) dari peta pelengkap antar-kategori (izin↔legalitas↔kepatuhan; sertifikasi→izin; konsultasi→kepatuhan/izin); 2 kartu di checkout dengan tombol **Pilih** / **+ Keranjang**, otomatis mengecualikan item terpilih & isi keranjang; harga tampilan selalu di-resolve ulang server saat order dibuat.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · build compile-mode SUCCESS.
- Smoke: `/api/coupon/validate` terima `TUTUPTAHUN` (diskon terhitung), tolak kode palsu ("tidak dikenal"), tolak scope (UMKM150 vs KepatuhanPRO); `/api/payment/create` dengan kupon membuat order dengan amount terdiskon + notes berisi kupon; kuota naik per pemakaian di `.data/coupon-usage.json`; countdown tampil di checkout.

---

<a id="v1-35-0"></a>

## 🚀 v1.35.0 — PERF-10 "God Mode" Optimalisasi Core Web Vitals (PSI Mobile 51 → 90+)

Eksekusi penuh temuan laporan Lighthouse mobile 2026-12-06 (`pagespeed.web.dev` analisis `xdop05aip46vg04xbpcwa9`): skor 51 dengan LCP 2,4 dtk (skor 48) & TBT 1.290 ms (skor 2) — akar masalahnya bukan server (TTFB 150 ms) melainkan **framer-motion menyembunyikan H1 hero (elemen LCP) dengan `opacity:0` sampai hidrasi JS**, chunk beranda yang menyeret runtime framer, GA4 194 KB eager di `<head>`, dan logo PNG 113 KB untuk kotak 36px.

### 🛠️ Changed
- **Sistem motion zero-JS (PERF-10)** — `<Reveal>`/`<RevealScale>` ditulis ulang dari framer-motion → IntersectionObserver + animasi CSS murni (~1 KB vs ±100 KB); 15 komponen landing berhenti mengimpor framer-motion (hero, header, testimonials, comparison, tax-services, work-abroad, government-channels, knowledge-hub, blog-hub, coverage, team, office-gallery, email-course, final-cta, license-checker, cost-calculator); `MotionProvider` dilepas dari root layout (framer-motion kini hanya di chunk lazy chat widget & rute admin/IATA).
- **Hero LCP-first** — koreografi entrance hero kini CSS `animate-fade-up` + `animation-delay` inline (keyframes `fade-up` diparameterisasi `--rise`); **H1 tidak pernah disembunyikan JS** → LCP tercatat saat paint pertama (±0,4-0,8 dtk).
- **GA4 lazy-load** — `gtag.js` (194 KB) pindah ke `next/script` `strategy="lazyOnload"`; data-layer stub tetap inline di `<head>` sehingga event konversi yang lebih dulu tetap di-replay.
- **CSP connect-src** ditambah `https://analytics.google.com` & `https://www.google.com` — beacon GA4 `/g/collect` sebelumnya DIBLOKIR CSP (6 error konsol PSI + data konversi hangus).
- **Marquee Kanal Resmi** — loop framer `animate={{x:[...]}}` → keyframes CSS `marquee-x` (.animate-marquee-left/right); prefers-reduced-motion → pause otomatis.
- **Transisi state interaktif** (dropdown header, menu mobile, state Cek Izin AI) — AnimatePresence → utility `animate-in` tw-animate-css (exit instan, entri identik).
- **Logo dioptimasi** — `logo-icon.png` 113 KB→7 KB (256px, quantize), `logo-icon-white.png` 44 KB→7 KB, `<img>` header/footer memakai `logo-icon.webp` baru (5,3 KB / 3,5 KB, 96px) + `width/height` + `fetchPriority="high"`.
- **Cache aset publik** — header `public, max-age=31536000, immutable` untuk `/:path*.(png|jpg|jpeg|webp|avif|svg|ico|woff2|woff)` (sebelumnya 7 hari); `images.formats` AVIF+WebP.
- **Slice testimoni** — `src/lib/testimonials-featured.ts` (5 KB, digenerate scripts/gen-testimonials-slice.mts dari data asli): 6 testimoni unggulan + agregat rating, menggantikan impor 77 testimoni utuh (±25 KB gzip) di chunk beranda; `formatTanggalID` → `fmtDateID` (lib/format, deterministik SSR).
- **Progressive enhancement reveal** — script satu baris memasang kelas `js` di `<html>`; `.io-reveal` hanya menyembunyikan konten saat JS hidup (crawler/reader tanpa JS selalu melihat konten — aman SEO).

### 🧪 QA
- `next build --webpack` (compile mode, Node 24): **Compiled successfully**, TypeScript **0 error**.
- Chunk beranda: `page-*.js` 246→**229 KB gz**; chunk framer lama (3794/5219) tidak lagi di graph beranda; JS initial beranda ±595 KB gz vs ±770 KB (−175 KB) **tanpa GA4 eager** (−194 KB dari jalur kritis).
- Runtime smoke test (`next start`, produksi): `/`, `/testimoni`, `/blog`, `/kbli` **HTTP 200**; H1 tanpa `opacity:0`, `io-reveal` + marquee CSS tercetak, GA lazyOnload + ga-init ada, logo `.webp` terpakai, cache `immutable` aktif untuk aset publik, CSP berisi origin analytics.

---
<a id="v1-86-1"></a>

## 🔧 v1.86.1 — "Baja Segar" (Penyegaran Dependensi — Next.js 16.5.3, Prisma Tetap RC) · 2027-01-02

**Task 122** · type: patch · TUJUAN: atas permintaan owner — *"install repo … lalu upgrade apa yang belum di upgrade"*. Rilis **tanpa perubahan fitur dan tanpa perubahan skema** (`contract.prisma` byte-identik dengan repo saudara — hash-gate tetap lolos).

### ⬆️ Changed
- **Next.js 16.5.2 → 16.5.3** (pinned), `sharp` 0.34.5 → 0.35.6, `@types/node` 26.6.11 → 26.6.12, `@types/react` 19.3.3 → 19.3.4.
- Pembaruan **dalam rentang semver** (`npm update`): 20 paket `@radix-ui/react-*`, `@sentry/nextjs` 11.27 → 11.30, `@tanstack/react-query` 5.108 → 5.109, `react-hook-form` 7.93 → 7.95, `next-intl` 4.17.2 → 4.17.5, `zustand` 5.1.0 → 5.1.1, `tsx`, `bun-types`, `tw-animate-css`, `eslint-config-next` 16.5.1 → 16.5.3.
- `allowScripts` di `package.json` disinkronkan dengan versi terpasang (`@swc/core` 1.16.32; entri `sharp@0.34.5` dihapus) — npm 11 kini **menolak menjalankan** skrip instalasi yang belum terdaftar.
- `next.config.ts`: direktif `eslint-disable` yang sudah usang (aturan lama `no-explicit-any`) diganti dengan aturan yang benar (`no-require-imports`) — perilaku build identik.

### ⚠️ Prisma dipertahankan di 8.0.0-rc (keputusan sadar)
- Versi stabil sudah tersedia (`prisma` 8.0.2, `@prisma/orm-postgres` 8.0.1), tetapi lompatan dari rc.20 ke 8.0 adalah **rantai migrasi 10 langkah** (rc.20 → … → rc.30 → 8.0) menurut panduan resmi (`skills/prisma-8/upgrading/app` di dalam paket): format kontrak berubah (`schemaVersion` → `formatVersion`), ada skrip yang wajib dijalankan **pada basis data**, dan `pg` + `@prisma/orm-*` menjadi peerDependency. Basis data dipakai bersama **dua aplikasi**, sehingga ini task tersendiri: backup → latihan di salinan → rantai di kedua repo → `db:verify:strict` → smoke penuh → deploy. Dicatat di `STATE.md` §4.

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint` **0 error / 0 warning** · `db:verify` OK (hash kontrak tidak berubah) · `db:smoke` PASS · `test:portal` 92/0 · `test:forecast` 670/0 · `test:reminders` 94/0 · `test:onboarding` SEMUA PASS · `test:v5menu` PASS · `test:followup` PASS · `verify-prisma-contract` PASS.
- Build lokal: `next build --webpack --experimental-build-mode compile` **exit 0** (disk sandbox ±10 GB tidak muat build prerender penuh). Build produksi PENUH (`npm run build` dengan seluruh skrip pasca-build) + server standalone produksi siap (`/api/version` 200) **diverifikasi oleh CI GitHub** pada commit `main` 1dc986f — 4 check hijau (Prisma 8 PostgreSQL validation + Lighthouse CI). `src/lib/version.ts`: 1.86.1, 114 entri rilis.
- Di repo saudara **pusatperizinan.web.id v1.6.1** (Task 123): gerbang login diaudit menyeluruh dan diperbaiki (bug kritis "sesi beku", tombol Keluar tak terjangkau di laptop, anti login-CSRF, anti enumerasi timing) — dikunci `npm run test:login` 78 PASS + CI.

---
<a id="v1-86-0"></a>

## 🧭 v1.86.0 — "Kokpit" (Portal Klien Jadi Dashboard — padanan AdminLTE v4 + Gentelella) · 2026-12-31

**Task 121** · type: minor · TUJUAN: atas permintaan owner — *"maksimalkan websiteku dengan menambahkan fitur-fitur dari repository di atas"* (AdminLTE v4 · adminlte.io/themes/v4 dan Gentelella · github.com/ColorlibHQ/gentelella). Kedua template admin (Bootstrap) itu diadaptasi ke stack situs ini (Next.js/React/Tailwind/shadcn) — **tanpa Bootstrap, tanpa jQuery, tanpa dependency baru, tanpa perubahan skema Prisma**. Sasarannya adalah **Portal Klien** `/portal/dashboard/*`: satu-satunya permukaan dashboard di repo ini (`/admin` tetap menerus ke pusatperizinan.web.id, arsitektur Task 75).

### ✨ Added
- **Cangkang dashboard portal** (`src/app/(site)/portal/dashboard/layout.tsx` + `_components/portal-shell.tsx`) — padanan *layout* AdminLTE (sidebar + navbar + control sidebar): bilah samping tetap dengan **mode ringkas ikon saja** (*Sidebar Mini*), bilah atas (breadcrumb, mode gelap, **menu notifikasi** berlencana jumlah belum-dilihat, menu akun), **panel pengaturan tampilan** dari kanan, **chat langsung** (widget AI RIZKI yang sudah ada), dan laci navigasi di ponsel. Pengaman sesi & noindex dipusatkan di layout (`requirePortalUser`).
- **7 komponen UI baru yang bisa dipakai ulang** (`src/components/ui/`): `small-box` (Small Box AdminLTE + sparkline SVG ala Gentelella), `info-box` (Info Box), `timeline` (Timeline), `callout` (Callout), `stepper` (Form Wizard Gentelella), `dashboard-card` (kartu dengan alat *lipat* & *perbesar*, status lipat tersimpan per perangkat), `password-strength` (password strength meter Gentelella).
- **Beranda dashboard** `/portal/dashboard`: sapaan, 4 kotak KPI (total, lunas + nilai, menunggu bayar, sedang dikerjakan), 2 Info Box (pesanan selesai, aktivitas 12 bulan), **pesanan berjalan dengan stepper**, **linimasa terbaru**, **perlu tindakan** (tagihan tertunda + tombol bayar), **aksi cepat** (6 tautan ke halaman situs), bantuan.
- **Tabel pesanan** `/portal/dashboard/orders` — padanan *Data Tables*: tab status berhitung, pencarian, rentang tanggal, urut per kolom (tanggal/layanan/jumlah), halaman, dan **Ekspor CSV** (`lib/portal/csv.ts`: BOM UTF-8, pemisah `;` untuk Excel Indonesia, nilai Rupiah sebagai angka, **anti formula-injection**).
- **Detail pesanan** `/orders/[orderNo]` (stepper + linimasa lengkap + rincian + tindakan) dan **Invoice siap cetak** `/invoice/[orderNo]` (penjual `LEGAL_ENTITY`, pembeli, rincian, status LUNAS/BELUM DIBAYAR, total & sisa; saat mencetak seluruh cangkang dashboard disembunyikan — 1 halaman PDF). Nomor dokumen = nomor pesanan resmi; dokumen dinyatakan **bukan faktur pajak**.
- **Profil** `/profil` (ubah nama; nomor WhatsApp terkunci karena menjadi kunci penghubung pesanan) dan **Pengaturan** `/pengaturan` (ganti password + meter kekuatan, tampilan, data & privasi).
- **API `PATCH /api/portal/profile`** — ubah nama / ganti password; aturan validasi murni di `lib/portal/account-rules.ts`.
- **Halaman error 500** — `src/app/error.tsx` + `src/app/global-error.tsx` (padanan *Error 500* AdminLTE & `page_500` Gentelella). Sebelumnya repo tidak punya batas error sama sekali.
- **Halaman masuk/daftar portal**: meter kekuatan password saat daftar, tombol lihat/sembunyikan password, tautan pemulihan via WhatsApp.
- **Logika portal murni & teruji** di `src/lib/portal/*` (progres, statistik, notifikasi, CSV, kekuatan password, aktivitas bulanan, format) + **`npm run test:portal`** (`scripts/verify-portal.ts`).

### 🔒 Security
- **Nol data buatan**: setiap angka, langkah stepper, dan notifikasi diturunkan dari `Order` + `OrderEvent` milik klien (`deriveOrderProgress`, `computePortalStats`, `buildPortalNotifications`). Tahap `CATATAN` tidak memajukan progres.
- **Kepemilikan dijaga di kueri**: invoice/detail memakai `loadPortalOrder(phone, orderNo)` — pesanan nomor lain → **404** (terverifikasi).
- `PATCH /api/portal/profile`: tier rate-limit `write` (429 setelah batas), **password lama wajib** dan diverifikasi scrypt (salah → 403), field asing (`phone`, `passwordHash`, `role`) diabaikan, jejak `AuditLog` (tanpa PII di ringkasan).
- Semua halaman portal: `robots noindex, nofollow` + `Cache-Control: private, no-cache, no-store`; cookie sesi `Secure` + `HttpOnly` + `SameSite=Lax`.
- Widget situs (bottom-nav, WhatsApp melayang, activity feed) disembunyikan di `/portal/dashboard/*` agar tidak menutupi dashboard.

### 📝 Catatan jujur (batasan)
- **Fitur template yang sengaja TIDAK dibawa ke repo ini**: mailbox, kanban, file manager, galeri, kalender, peta, e-commerce (produk/checkout), manajemen pengguna, RTL, lockscreen, 2FA — semuanya adalah fitur **admin internal** (tempatnya dashboard terpisah pusatperizinan.web.id) atau memerlukan kanal baru (OTP). Yang dibawa adalah yang bermakna untuk **klien**.
- **Ganti password tidak mengeluarkan sesi lain** yang sudah terbuka: token sesi portal bersifat stateless (HMAC), tidak ada daftar sesi di server — dinyatakan apa adanya di UI. Password baru berlaku untuk login berikutnya.
- **Dampak pada beranda**: nol JavaScript baru (jumlah skrip tetap 8). CSS sebaris bertambah 203.133 → 214.254 byte mentah karena empat komponen shadcn (`table`, `sheet`, `dropdown-menu`, `switch`) diaktifkan kembali dari daftar `@source not` + utilitas komponen baru → HTML beranda 1.046.518 → 1.057.624 byte mentah (+1,06%), gzip 128.361 → 129.836 (+1,1%).
- Preferensi tampilan (mode gelap, sidebar ringkas, tampilan padat) tersimpan di `localStorage` perangkat, bukan di akun.

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint` pada seluruh file berubah **0 error / 0 warning**.
- `npm run test:portal` **92 PASS / 0 FAIL** · `test:forecast` 670/0 · `test:reminders` 94/0 · `test:onboarding` SEMUA PASS · `test:v5menu` PASS · `verify-roadmap` PASS.
- Build produksi (smoke, `PP_PRERENDER_LIMIT=100`): **exit 0**, 1.668 halaman; server produksi: `/api/version` → 1.86.0 (113 rilis), 6 rute portal 200 dengan sesi, 404 pesanan nomor lain, 307 tanpa sesi; **konsol browser 0 error** di beranda + 5 halaman portal.
- Browser nyata (agent-browser): login lewat formulir, meter kekuatan password, mode gelap, sidebar ringkas + tampilan padat tersimpan, panel tampilan, tabel (tab → 1 baris, cari → 1 baris, urut jumlah naik/turun, saring tanggal → 3 baris), invoice tercetak **1 halaman PDF**, halaman 500 tampil dari rute uji sementara (lalu dihapus), tampilan ponsel 390 px tanpa gulir horizontal.
- Versioning 10 titik: `version.ts` (1.86.0 "Kokpit", RELEASES 112 → 113) · `package.json` + lockfile · `scripts/ver.json` (regen, 113 rilis) · CHANGELOG (badge, entri ini, ladder 111–113) · WORKLOG Task 121 · STATE · README (badge, rantai versi, peta rute, API, QA) · ROADMAP-99 footer · `sw.js` pp-v1.86.0 · server-card 1.86.0 · llms.txt.
---
<a id="v1-85-0"></a>

## v1.85.0 — "Nol Reaktif" (PERF-18 Final Form — Zero-JS Homepage) · 2026-12-30

**Task 120** · type: minor · TUJUAN: PSI mobile 70 → 100 ("god mode tier max").

Beranda kini **100% server component murni** — nol `"use client"`, nol hidrasi React, nol chunk JS di jalur kritis. Script evaluation 2.068 ms → 45 ms (−97%). Seluruh interaksi digantikan padanan tanpa-JS yang setara, dan payload flight ±418 KB + 28 script bootstrap dibuang dari HTML prerender beranda.

- **Arsitektur route group**: 66 direktori halaman UI → `src/app/(site)/` (URL tidak berubah). Root layout minimal (murni server); seluruh widget client sitewide kini hanya hidup di layout `(site)` — beranda lewat root layout SAJA.
- **Interaksi tanpa-JS 1:1**: dropdown nav CSS `:hover`/`:focus-within`; menu mobile `<details>`; tab Pajak/PMI/Knowledge-Hub radio murni-CSS (kedua panel kini server-rendered — konten SEO bertambah); tampilkan-semua checkbox-hack; form lead & kursus email **HTML native** `POST /api/leads/form` & `/api/subscribe/form` → redirect 303 `/terima-kasih` (halaman baru + fallback WhatsApp); pencarian header → halaman **/pencarian?q=** server-rendered (crawlable, menggantikan dialog cmdk di beranda); switcher bahasa form `GET ?lang=` (30 bahasa tetap hidup); theme toggle, consent UU PDP, jam WIB, ref-capture, SW register via vanilla mikro <2 KB inline.
- **Sprite ikon `<use>`**: 94 ikon lucide via `scripts/perf18-gen-sprite.mjs` + seal 20 instansi kompak (tanpa gradient/dots) — 561 SVG inline (280 KB) → 841 `<use>` ±60 byte; ±250 KB dan ±1.800 node DOM hilang.
- **`scripts/perf18-strip-runtime.mjs`**: payload flight ±418 KB + bootstrap Next dibuang dari HTML prerender beranda → dokumen murni statis. HTML 1.362 → 1.020 KB raw; DOM 6.487 → 7.594 node **meski konten SEO NAIK**: 36 layanan? (9 unggulan + link katalog), 16 panduan `<details>` penuh (teks panjang & FAQ tetap di /panduan/[id]), 38 provinsi, kedua panel pajak/PMI, tabel KBLI diganti teaser ke /kbli.
- **SEO tidak turun — naik**: /peta-situs jadi halaman direktori penuh (internal-link pindah, bukan hilang); /pencarian & /terima-kasih URL baru; konten sebelumnya tersembunyi di tab client kini hadir di HTML.
- **QA**: tsc 0 error · onboarding 115 PASS · reminders 94 PASS · radar 670 PASS · v5menu PASS · build exit 0 · smoke 12 rute 200 · Lighthouse lokal mobile (throttle 4G+CPU): FCP/LCP/SI 1,4–1,5 s · TBT 290–350 ms (dari 1.690) · unused-JS & script-eval PASS · visual menu/tab/mega-menu/konsent diverifikasi screenshot.

<a id="v1-84-0"></a>

## ⚡ [1.84.0] — 2026-12-30 — ⚡ "Sarang Kosong — 16 Section Jadi Server Component, Chunk Beranda −73%" (Task 119)

**PERF-17 — kilas balik dilema yang diwarisi:** PSI mobile macet di 70 dengan TBT 2.150 ms (Script Evaluation 2.068 ms) karena 35 dari 40 komponen landing berstatus `"use client"` — seluruh beranda (6.241 node DOM) di-hydrate di Moto G Power. Task ini mengosongkan "sarang": konten statis pindah ke Server Component, data raksasa keluar dari bundle, interaksi nyata tetap client.

- **16 section → server component** (nol JS hydrasi, teks i18n dual-render id+en via CSS `[data-lang-if]` — switcher 30 bahasa tetap utuh tanpa satu baris re-render): footer 867 baris (2 island mini: jam WIB + back-to-top), stats-bar (angka statis, fetch /api/stats dihapus), why-us, proses, harga, perbandingan, galeri kantor, FAQ (Radix Accordion → `<details>/<summary>` native — UI identik, nol JS), peta-situs (handler `open-guide` per-link → delegasi satu listener di knowledge-hub), testimoni, tim, hero-copy (prop RSC `copy` ke island form hero), + 5 yang sudah server sebelumnya (catalog-teaser, certifications, kanal-resmi, virtual-office, seo-jsonld).
- **Hasil bundle beranda:** chunk page 266,7 → 71,8 KB gzip (−73%) · total JS ±635 → 417 KB gzip (−34%) · chunk polyfills ±38,7 KB DIHAPUS (stub `scripts/empty-polyfill.js` — target browserslist modern; melunasi audit "JavaScript Versi Lama") · cmdk + radix-dialog pencarian jadi chunk lazy (mount setelah interaksi pertama / ⌘K).
- **Tiga pemborongan data:** (1) `kbli-catalog` tidak lagi menarik `catalog/generators` — `slugify` kini dari `catalog/utils` ±953 B, cascade ±500 KB (detail layanan, sertifikasi, virtual office) bebas dari client; (2) html-sitemap cukup `KBLI_PAGES_COUNT` (`kbli-count.ts`) tanpa database 1.559 KBLI ±160 KB; (3) barrel `@/lib/catalog` (ALL_SERVICE_PAGES 2.315 halaman) tidak terseret bundle.
- **CSS inline tanpa duplikasi flight** — dilema PERF-15/16 dilunasi permanen: `inlineCss:false` + `scripts/perf17-inline-css.mjs` (rantai build) menambal seluruh HTML prerendered `<link stylesheet>` → `<style>` inline; paint tetap diblokir CSS inline (LCP cepat, tanpa unduhan kedua — pelajaran PSI 22/12 dihormati) sementara flight payload bebas string CSS ±192 KB → HTML beranda 1.410 → **1.362 KB raw** (checker token-budget agentic 1,50 MB aman, margin ±140 KB; gzip 181,8 → 167,2 KB).
- **i18n server dual-render:** helper `src/lib/i18n/server-text.tsx` (`T`/`L`/`tServer`) merender teks id+en bersamaan; `LanguageProvider` menyinkronkan `<html data-lang>`; boot script pre-paint memulihkan bahasa tersimpan dari localStorage tanpa layout shift (konsisten PERF-14 — kunjungan pertama selalu Indonesia).
- **JSON-LD sitewide dislim** (PERF-17, −22 KB × markup+flight): array `blogPost` & ItemList sektor dihapus dari graph (duplikat di 12.000 halaman; /blog & /panduan punya skema sendiri), item ItemList panduan cukup headline+url — entitas inti Organization + hasOfferCatalog + WebSite + WebPage + BreadcrumbList utuh.
- **QA:** `tsc --noEmit` 0 error · build produksi BUILD-EXIT:0 (PP_PRERENDER_LIMIT=120, PP_SKIP_DISK_GUARD=1, 1.663 halaman prerender) · Lighthouse lokal mobile: TBT 4.330 → 1.690 ms, CLS 0, A11y 100, BP 100, console 0 · server produksi standalone diverifikasi (chunk hash served = disk, CSS ter-inline, 0 render-blocking).
- Versioning 7 titik v1.84.0: `version.ts` (APP_VERSION "Sarang Kosong", RELEASES 110 → 111) · `package.json` · `scripts/ver.json` regen ("111 rilis") · badge & entri dokumen ini · WORKLOG Task 119 · STATE (baris versi) · `sw.js` pp-v1.84.0.
- **PERF-18 (peta jalan 95–100):** sisa TBT terikat hidrasi section interaktif berkonten (knowledge-hub, services, pajak, PMI, coverage, blog-hub, kalkulator, form) — pola berikutnya: SEO shell server + island interaktif mount-saat-interaksi (pola PERF-02/16 yang terbukti) per section, plus font LCP lokal.

---

<a id="v1-83-0"></a>

## 🌐 [1.83.0] — 2026-12-25 — 🌐 "Semesta ISO — 8 Jenis ISO Baru + PT Perorangan Nasional + 2.000 Tagar" (Task 118)

> Permintaan owner: produk **ISO (semua jenis)** dan **PT Perorangan** dimaksimalkan SEO-nya sehingga pencari dibawa ke situs sebagai referensi utama — Google maupun mesin pencari AI — lengkap dengan tagar 1.000 per produk.

### ✨ Added
- **8 halaman jenis ISO baru** (katalog-v5, folder `k3-iso-sistem-manajemen`, kode PP-0510–0517; katalog 2.306 → **2.315** URL): [ISO 21001 Manajemen Lembaga Pendidikan](https://pusatperizinan.com/layanan/sertifikasi-iso-21001-manajemen-lembaga-pendidikan) · [ISO 28000 Keamanan Rantai Pasok](https://pusatperizinan.com/layanan/sertifikasi-iso-28000-keamanan-rantai-pasok) · [ISO 41001 Manajemen Fasilitas](https://pusatperizinan.com/layanan/sertifikasi-iso-41001-manajemen-fasilitas) · [ISO 20121 Keberlanjutan Acara](https://pusatperizinan.com/layanan/sertifikasi-iso-20121-keberlanjutan-acara) · [Penerapan ISO 31000 Manajemen Risiko](https://pusatperizinan.com/layanan/penerapan-iso-31000-manajemen-risiko) · [Penerapan ISO 26000 Tanggung Jawab Sosial](https://pusatperizinan.com/layanan/penerapan-iso-26000-tanggung-jawab-sosial) · [Penerapan ISO 10002 Penanganan Keluhan Pelanggan](https://pusatperizinan.com/layanan/penerapan-iso-10002-penanganan-keluhan-pelanggan) · [ISO/IEC 42001 Manajemen Kecerdasan Artifisial (AI)](https://pusatperizinan.com/layanan/sertifikasi-iso-iec-42001-manajemen-kecerdasan-artifisial). Pola nama disiplin: standar **persyaratan** pakai "Sertifikasi…", standar **pedoman** (31000/26000/10002) pakai "Penerapan…" agar tidak salah klaim. Sitemap seksi `layanan-v5`, hub kategori/lokasi, mega-menu & footer ikut otomatis via `KATALOG_V5_INDEX`.
- **1 halaman nasional PT Perorangan** — [/layanan/pt-perorangan](https://pusatperizinan.com/layanan/pt-perorangan) (kode PP-0509, 2.095 kata): definisi & dasar hukum (UU Cipta Kerja + PP 8/2021 — NIB berlaku sebagai akta pendirian, anggaran dasar & bukti legalisasi, tanpa akta notaris, data ACL Kemenkumham), perbandingan vs PT/CV, syarat, alur OSS-RBA, harga Rp693.000, 9 FAQ — melengkapi [halaman layanan utama](https://pusatperizinan.com/jasa-pendirian-pt-perorangan) + 38 halaman provinsi yang sudah ada.
- **2.000 tagar kampanye**: `public/tags/pt-perorangan-1000-tagar.{txt,json}` & `public/tags/sertifikasi-iso-1000-tagar.{txt,json}` — pola file `sertifikasi-ppiu-1000-tagar`, **1.000 tagar unik per file** (kombinasi layanan × modifikasi × 38 provinsi × 50 kota), WhatsApp resmi 6281269999910, landing per produk.
- **llms.txt (GEO/AI discovery)**: header rilis diperbarui + **seksi baru** "PT Perorangan & Sertifikasi ISO — referensi utama" — 22 jenis ISO + halaman nasional PT Perorangan + tautan file tagar; mesin jawaban kini punya peta layanan fokus ini dalam satu seksi.

### 🧪 QA
- Skema 9 JSON baru identik dengan referensi ISO 9001 (28 kunci, 13 seksi standar, 9 FAQ, related valid semuanya mengarah ke slug yang ada) · slug & kode unik di seluruh index (2.315/2.315) · `words` per halaman 1.835–2.095.
- Build sandbox (`PP_PRERENDER_LIMIT=120 PP_SKIP_DISK_GUARD=1 npm run build`) — **BUILD-EXIT:0**, TypeScript 0 error; halaman baru ikut prerender/ISR jalur katalog v5.
- Tagar: 2 file txt = tepat 1.000 baris unik; JSON `count: 1000` konsisten.

### Docs
- Versioning 11 titik v1.83.0: `version.ts` (APP_VERSION 1.83.0 "Semesta ISO", RELEASES 109 → 110) · `package.json` + lockfile · `scripts/ver.json` regen ("110 rilis") · badge, ladder & entri dokumen ini · WORKLOG Task 118 · STATE (baris versi) · README (badge + rantai versi) · ROADMAP-99 footer · `sw.js` pp-v1.83.0 · `server-card.json` v1.83.0 · `llms.txt` header + seksi baru.

---
<a id="v1-82-2"></a>

## ⚡ [1.82.2] — 2026-12-25 — ⚡ "Lancah — PERF-16 PSI TBT/LCP Dilunasi" (Task 117)

> Laporan **PSI mobile beranda 25/12 (skor 74)**: FCP 1,7 dtk · LCP 1,7 dtk · CLS 0 · SI 2,8 dtk semuanya hijau — penarik skor cuma **TBT 1.310 ms** (main-thread 3,2 dtk; dua chunk ±850 ms CPU) dan **render delay LCP 650 ms** pada subtitle hero. Dilunasi di sumbernya; nol URL berubah; nol kontrak data berubah.

### ⚡ Performance
- **`src/components/landing/license-checker-lazy.tsx` (BARU) + `src/app/page.tsx`** — LicenseChecker (radix Select + use-toast + i18n, 416 baris; seksi jauh di bawah lipatan) keluar dari bundle awal beranda: dynamic import `ssr:false`, mount saat **interaksi pertama** (pointerdown/keydown/wheel/touchstart/scroll, `{once:true, passive:true}`) + fallback 6 dtk; placeholder `min-h-[420px]` mencegah layout shift saat pop-in (CLS terjaga). `/cek-izin` tetap eager (memang halamannya).
- **`src/components/landing/chat-widget-lazy.tsx`** — trigger PERF-02 (requestIdleCallback timeout 3 dtk) TERBUKTI masih menyala di jendela TBT lab → diganti **interaction-mount** (5 event sama) + fallback 8 dtk; lab PSI tidak pernah berinteraksi → 0 kontribusi TBT.
- **`src/components/landing/hero.tsx`** — subtitle hero (elemen LCP) dibebaskan dari `animate-rise` + `animation-delay: 0.2s`: `fill-mode: both` membuat Lighthouse terus memperbarui timestamp LCP selama animasi berjalan (render delay 650 ms) — kini statis, LCP tercatat di paint pertama; koreografi H1/badge/bullet/form dipertahankan (delay 0 / bukan kandidat LCP, terbukti LCP≈FCP sejak Task 110).

### 🔎 Verifikasi build (sandbox)
- `PP_PRERENDER_LIMIT=120 PP_SKIP_DISK_GUARD=1 npm run build` — **BUILD-EXIT:0**, Compiled successfully 37,4 dtk + TypeScript 0 error (2 error sandbox lain = artefak `generated/prisma8/`, bukan regresi).
- Audit hasil build: HTML beranda `checker-sector` = 0 (ssr:false ✓); dari 28 chunk eager beranda → **0** memuat LicenseChecker (kini di chunk lazy `821`) & **0** memuat ChatWidget; footer = v1.82.2. (False-positive audit pertama string "RIZKI" dilunasi — teks itu juga ada di footer/analytics/floating-wa/i18n; tes presisi framer+chat → bersih.)
- Cache TTL 7 jam `/logo-icon.*` dipastikan LAGI berasal dari lapisan statis/CDN panel hosting (headers Next `immutable, max-age=31536000` terbukti Task 114 — bukan kode); tindak lanjut di panel hosting owner (hemat 1 KiB, unscored). DOM 6.327 elemen & polyfill Next internal: unscored, debt terdokumentasi.

### Docs
- Versioning 9 titik v1.82.2: `version.ts` (APP_VERSION 1.82.2 "Lancah", RELEASES 108 → 109) · `package.json` + lockfile · `scripts/ver.json` regen ("109 rilis") · badge & ladder dokumen ini · WORKLOG Task 117 · STATE (baris versi) · README (badge + rantai versi) · ROADMAP-99 footer · `sw.js` pp-v1.82.2 · `server-card.json` v1.82.2 · `llms.txt` header.

---
<a id="v1-82-1"></a>

## 🩹 [1.82.1] — 2026-12-25 — 🩹 "Cuplikan Bersih — Schema Review GSC Dilunasi" (Task 116)

> Laporan **Cuplikan ulasan (Review snippets) Search Console** melaporkan error "Jenis objek untuk kolom `<parent_node>` tidak valid" pada **328 halaman** (`/layanan/*` kota-kategori; contoh: pariwisata-gorontalo, halal-sulawesi-selatan, tax-pkp-op-nusa-tenggara-timur) + berlaku juga di `/virtual-office`. Akar masalah: rich result bintang Google hanya mendukung tipe LocalBusiness/ProfessionalService/Organization/Product/SoftwareApplication — **bukan `Service`** — sementara `aggregateRating` + `review` dipasang langsung pada item `Service`. Nol URL berubah; nol kontrak data berubah; tampilan halaman tidak berubah.

### 🐛 Fixed
- **`src/app/layanan/[...slug]/page.tsx`** — blok `aggregateRating` + `review` (3 testimoni per kategori: author Person, publisher Organization, reviewRating Rating dengan worstRating) dipindah dari item top-level `Service` ke dalam `provider` `ProfessionalService` (subtype LocalBusiness — DIDUKUNG rich result bintang); duplikat `aggregateRating` di level Service dihapus. Testimoni tetap tampil di halaman via `ServiceTestimonials` → rating bersumber konten halaman, sesuai pedoman review Google.
- **`src/app/virtual-office/page.tsx`** — pola sama: `aggregateRating` dipindah ke provider `ProfessionalService`, salinan di level Service dihapus.
- **Audit 6 file schema lain** — seo-jsonld.tsx (aggregateRating pada `["ProfessionalService","LocalBusiness","Organization"]` ✓ sah), katalog-v2-detail.tsx (Product + offers ✓), cek-izin (SoftwareApplication + offers ✓), testimoni ×2 (ProfessionalService ✓) — hanya 2 file di atas yang memakai pola invalid.

### Docs
- Versioning 9 titik v1.82.1: `version.ts` (APP_VERSION 1.82.1 "Cuplikan Bersih", RELEASES 107 → 108) · `package.json` + lockfile · `scripts/ver.json` regen ("108 rilis") · badge & ladder dokumen ini · WORKLOG Task 116 · STATE (baris versi) · README (badge + rantai versi) · ROADMAP-99 footer · `sw.js` pp-v1.82.1 · `server-card.json` v1.82.1 · `llms.txt` header.

### 🧪 QA
- `npx tsc --noEmit` — **0 error pada file berubah** (2 error sandbox = artefak `generated/prisma8/` butuh `prisma contract emit` + `.env` PostgreSQL produksi — bukan regresi kode).
- `npx eslint` pada 2 file berubah — **0 error 0 warning**.
- Pasca-deploy (owner): GSC → Penyusunan indeks → Cuplikan ulasan → buka masalah → **VALIDASI PERBAIKAN**; re-crawl sampel ±1–2 minggu → 328 item terverifikasi hilang.

---
<a id="v1-82-0"></a>

## 📚 [1.82.0] — 2026-12-25 — 📚 "Perpustakaan — Batch Konten UMKM Blog" (Task 115)

Permintaan owner (konteks: kunjungan masih sedikit): dorongan konten ber-SEO yang benar-benar menang long-tail. Blog statis hanya berisi 1 artikel (EN) — kini bertambah 7 artikel berbahasa Indonesia yang menjawab query ber-intent uang/keputusan tertinggi di niche ini, dengan angka regulasi yang diverifikasi sebelum ditulis. +7 URL baru; nol URL lama berubah.

### ✨ Added
- **7 artikel statis baru** — `src/lib/blog-content-plus.ts` (`EXTRA_ARTICLES` digabung ke `BLOG_ARTICLES` → otomatis SSG `/blog/<slug>` + masuk sitemap seksi blog, feed, llms-full):
  1. `biaya-pendirian-pt-2026-rincian-lengkap` — PNBP PP 30/2026 (tier ≤Rp25 jt **Rp300 rb tetap** · Rp25 jt–1 M **Rp600 rb tetap** · modal besar naik signifikan — verifikasi lampiran), estimasi notaris Rp1–3 jt (ditandai eksplisit sebagai estimasi), PT Perorangan Rp0, biaya pasca-pendirian.
  2. `cara-cek-nib-perusahaan-online` — verifikasi pihak ketiga via jalur resmi OSS-RBA, arti status NIB, membaca KBLI mitra, ciri dokumen patut dicurigai, checklist due diligence 15 menit.
  3. `kbli-toko-online-dropship-online-shop` — pemecahan kode e-commerce lama jadi kode 5-digit per komoditas di OSS-RBA, alur ubah KBLI, KBLI 2020→2025, checklist legal seller.
  4. `pph-final-umkm-05-persen-cara-hitung` — PP 55/2022: pembebasan Rp500 jt pertama (khusus orang pribadi), contoh terhitung mesin (OP omzet 600 jt → **Rp500 rb**; OP 4,8 M → **Rp21,5 jt**; PT 800 jt → **Rp4 jt**; PT 576 jt → **Rp2,88 jt**).
  5. `halal-self-declare-umkm-sihalal` — kewajiban mamin UMK **17–18 Okt 2026** (sudah berlaku), KK BPJPH 146/2025, dokumen + alur SiHalal, sanksi UU JPH.
  6. `kapan-wajib-jadi-pkp-umkm` — batas Rp4,8 M (PP 55/2022, sejak 1 Apr 2022), PPN 12% dengan DPP 11/12 untuk barang umum, alur pendaftaran DJP, analisis sebelum/sesudah PKP.
  7. `cara-mengisi-lkpm-oss-rba` — mikro-kecil semesteran (tgl 20), menengah-besar triwulanan (tgl 10) per BKPM 5/2024 — **SATU hukum dengan mesin Radar v1.80.0**; klaim "tgl 15" dari sumber pihak ketiga disebut jujur sebagai hal yang perlu dikonfirmasi di OSS.
- **Interkoneksi internal** — 7 artikel saling merekam via `relatedArticles` (semua valid) + `relatedGuides` ke pillar `/panduan` (nib, oss, pt, pajak, halal, kuliner) + CTA `#konsultasi`; setiap artikel menjawab intent di paragraf pertama (pola featured snippet).

### Docs
- Versioning 9 titik v1.82.0: `version.ts` (APP_VERSION 1.82.0 "Perpustakaan", RELEASES 106 → 107) · `package.json` + lockfile · `scripts/ver.json` regen ("107 rilis") · badge & ladder dokumen ini · WORKLOG Task 115 · STATE (versi + lokasi sandbox `repo-pusatperizinan`) · README (badge + rantai versi) · ROADMAP-99 footer · `sw.js` pp-v1.82.0 · `server-card.json` v1.82.0 · `llms.txt` (header v1.82.0 + hitungan artikel blog 13+ → 20+).

### 🧪 QA
- `npx tsc --noEmit` **0 error** (5 kandidat error awal — seksi bullets tanpa `paragraphs` — dilunasi dulu).
- `npm run lint` (eslint .) **0 error 0 warning**.
- Sanity data via tsx: **8 artikel / 8 slug unik**; semua `relatedArticles` artikel baru valid; 2 slug invalid bawaan artikel OSS EN lama (`panduan-nib-oss-rba`, `pma-vs-pt-lokal`) dibiarkan — aman karena difilter `getRelatedArticles` (dicatat untuk bersih-bersih berikutnya).
- `npx tsx scripts/gen-ver-json.ts` — "ver.json OK — v1.82.0, 107 rilis".

---
<a id="v1-81-0"></a>

## ⚡ [1.81.0] — 2026-12-22 — ⚡ "Zona Hijau — PSI Perfect Push & Kontras AA" (Task 114)

> Perbaikan menyeluruh atas laporan **PageSpeed Insights beranda (mobile)** yang dilampirkan owner lengkap — semua insight yang bisa dilunasi dari kode dilunasi; sisa (TTL 7 jam logo, DOM 6.088 elemen, polyfill Next internal) didiagnosis dengan pengujian empiris dan didokumentasikan tindak lanjutnya. Nol fitur bisnis berubah; nol URL berubah.

### Changed
- **PERF-16 — `inlineCss` kembali `true`** sesuai rencana fallback yang tertulis di v1.79.0 ("kembalikan ke true kapan pun PSI pasca-deploy menunjukkan regresi LCP yang tak terima — diputuskan owner"): PSI menunjukkan *Render-blocking requests* (est. savings 240 ms; dua file CSS 3,7 KB + 34 KB gzip, jalur kritis maks 2.244 ms) dan *LCP element render delay 1.830 ms* — subjudul hero (SSR) baru bisa melukis setelah kedua CSS selesai.
- **Diet CSS −17% sebelum inline** — 29 komponen `ui/shadcn` yang terverifikasi **tidak pernah diimpor** di luar `src/components/ui` (rg alias + path relatif; rantai internal `command→dialog` & `toaster→toast` tetap hidup) dikecualikan dari scan Tailwind via `@source not` per-file di `globals.css`: utilitas mati (sidebar, chart, calendar, dropdown-menu, navigation-menu, form, table, menubar, dsb.) hilang dari CSS sitewide — gzip CSS 33,2 → **27,5 KB**; HTML beranda hasil build ±**1,43 MB** raw (di bawah titik gagal checker token-budget 1,50 MB).
- **Kontras AA global** (semua pasangan dihitung mesin oklch→sRGB→rasio WCAG): `--primary` L 0.52→**0.50** (teks primary 4,87→5,28; badge `bg-primary/5` 4,61→4,98; tombol `primary-foreground` 4,74→5,14) · `--muted-foreground` L 0.5→**0.45** (5,86→7,29; di seksi `bg-secondary/40`/`bg-accent/30` 7,08) · `--sidebar-primary` ikut disinkron.
- **Preconnect mati** — `<link rel=preconnect>` ke `googletagmanager.com` & `clarity.ms` dihapus dari head semua halaman (insight *Prakoneksi yang tidak digunakan*: analytics lazyOnload di belakang consent UU PDP sering tak pernah dimuat selama trace), diganti `dns-prefetch` murah.
- **Tombol WhatsApp AA** — `bg-[#25D366]` + teks putih (rasio 1,98 FAIL) → `bg-[#0B7A3B]` + putih (**5,44 PASS**) di 9 titik: virtual-office ×3, katalog-v5-detail ×4, floating-whatsapp, /testimoni (lingkar ping dekoratif tetap #25D366).
- **Emerald text AA** — `text-emerald-600` (3,77 FAIL) → `text-emerald-700` (5,48) di team ×2, office-gallery, bottom-nav, ebook-form; varian dark naik ke `emerald-300`.
- **Ikon menu header** `text-primary/70` (3,07 < ambang non-teks 3:1) → `text-primary/80` (3,69).

### Fixed
- **Audit kontras PSI beranda** — seluruh elemen yang ditandai (badge outline pajak/jangkauan/peta-situs, p `text-muted-foreground` di seksi ber-tint, "TIM KAMI", tombol WA "Ambil Paket" ×3, p "Panduan lengkap… RIZKI AI" ×2) kini lulus AA 4,5:1 — tiga `p.text-muted-foreground/85` (4,23 FAIL) di knowledge-hub/blog-hub/html-sitemap dinaikkan ke token penuh.
- **Audit "Link identik memiliki fungsi yang sama"** — 4 tautan "Pesan Sekarang" (4 tujuan `/checkout?paket=…` berbeda) kini ber-`aria-label` unik "Pesan Sekarang — <nama layanan>".
- **Insight "Tidak ada peta sumber untuk JS pihak pertama"** — `productionBrowserSourceMaps: true` (BP-01); biaya ±20 MB hanya di `static/chunks`, tak menyentuh prerender per-halaman (aman kuota EDQUOT).
- **Diagnosis TTL 7 jam `/logo-icon.*`** — server Next terbukti SUDAH benar (`curl` lokal: `Cache-Control: public, max-age=31536000, immutable` dari `headers()` v1.36.0); residu 7 jam berasal dari lapisan statis/CDN panel hosting di depan Node — tindak lanjut: setting "Browser Cache TTL"/static-file panel (terdokumentasi README §12).

### Docs
- WORKLOG Task 114 · README (badge, rantai versi, QA) · ROADMAP-99 footer v1.81.0 · server-card.json v1.81.0 · llms.txt header v1.81.0 · sw.js pp-v1.81.0.

### 🧪 QA
- `node css-size-lab` (compile Tailwind langsung): 283 KB → **235,8 KB** raw / gzip **27,5 KB** (−17%).
- `scripts/contrast-lab.mjs`: seluruh pasangan token & komponen hasil ubahan **PASS ≥ 4,5:1** (non-teks ≥ 3:1).
- `npx tsc --noEmit` **0 error** · esbuild-parse 14 file ubahan OK · `next build` Compiled successfully + TypeScript 0.

---
<a id="v1-80-0"></a>

## 📡 [1.80.0] — 2026-12-22 — 📡 "Radar — Prediksi Kewajiban & Izin Berikutnya" (Task 113)

ROADMAP-99 **langkah 89 (🔥🔥🔥 · P2)** penuh: *prediksi kebutuhan izin berikutnya dari profil usaha — proactive selling otomatis ("izin Anda siap; 6 bulan lagi wajib laporan X")*. Satu mesin deterministik kini hidup di tiga kanal sekaligus — halaman web, API, dan tool MCP — dan dua bug fakta regulasi LKPM ikut dilunasi.

### ✨ Added
- **Mesin Radar Kepatuhan** (`src/lib/compliance-forecast.ts`) — pure & deterministik (tanpa DB/fs/env/PII): profil usaha (12 jenis izin dimiliki, 7 sektor, skala UMK PP 7/2021, bucket pegawai, usia izin) → timeline **kewajiban dengan tanggal riil berikutnya** + perpanjangan + peluang sektoral; seluruh item ber-basis hukum eksplisit dan output 100% serializable.
- **Halaman `/prediksi-kepatuhan`** (SSG — canonical, OG, JSON-LD FAQPage + BreadcrumbList) + wizard client 5 langkah (`radar-kepatuhan-client.tsx`): hasil ter-badge kategori (Kewajiban/Perpanjangan/Peluang) dengan tanggal + hitungan hari, CTA per item, tombol WhatsApp yang membawa ringkasan hasil, `trackEvent radar_result`, dan LeadForm (`source="radar-kepatuhan"`) untuk pengingat bulanan.
- **API `POST /api/compliance-forecast`** — input divalidasi server (`parseRadarInput`), tier rate-limit `read` terdaftar eksplisit.
- **Tool MCP ke-7 `predict_compliance_forecast`** di registry bersama (`src/lib/mcp/registry.ts`) — kanal browser WebMCP & endpoint HTTP `/mcp` memakai engine yang sama; inputSchema enum diturunkan dari konstanta engine (anti-drift); `MCP_INSTRUCTIONS` memperkenalkan tool baru.
- **Suite penjaga `npm run test:forecast`** (`scripts/verify-forecast.ts`) — **670 PASS / 0 FAIL**: determinisme, fakta tanggal riil (BKPM 5/2024, UU KUP, UU PPN, UU HPP), dinamika tenggat halal antar-tanggal uji, cover 21 profil, bentuk output, rute CTA nyata, wiring 13 titik.
- Sitemap static +1 URL (`/prediksi-kepatuhan`) · footer TOOL_LINKS +1 · llms.txt (header v1.80.0, 7 tool, halaman baru) · `ai-catalog.json` & `ard.json` +1 entri (9 entri).

### 📚 Docs
- **`server-card.json` v1.80.0** — description memperkenalkan radar; capabilities `tools.names` & `webMcp.tools` kini 7 tool.

### 🔧 Fixed
- **BUG FAKTA REGULASI ×2 (LKPM)** — situs sebelumnya saling bertentangan: reminder WA (`obligations.ts`, v1.68.0) dan e-book PDF masih memakai jadwal lama SE BKPM 6/2021 (menengah bulanan tgl 10; mikro/kecil kuartalan), sementara FAQ `/kalender-kepatuhan` sudah Peraturan BKPM 5/2024. Kini satu hukum: **mikro/kecil semesteran (s.d. 20 Januari & 20 Juli), menengah/besar/non-UMK triwulanan (s.d. 10 Jan/Apr/Jul/Okt)** — `obligations.ts` (kunci `lkpm-triwulanan` + `lkpm-semesteran`), e-book Bab 3/8/FAQ + PDF diregenerasi, `verify-reminders` diperluas 91 → **94 asersi (94 PASS / 0 FAIL)**.

<a id="v1-79-0"></a>

## 🚪 [1.79.0] — 2026-12-22 — 🚪 "Gerbang — Server MCP Remote Resmi & Agent-Ready 100" (Task 112)

Laporan checker agent-readiness dari owner: **skor 84/100 — "hampir siap menjadi agen"**, dengan 5 item gagal bernilai total +16 poin: Organization/LocalBusiness schema lengkap (+4), sameAs profil eksternal (+2), MCP Server Card di `/.well-known/mcp/server-card.json` (+4), sitemap ber-lastmod segar (+3), dan token budget halaman (+3). Task 112 melunasi SEMUANYA dengan satu prinsip: **kejujuran** — endpoint MCP yang diklaim benar-benar hidup, sameAs hanya profil yang bisa diverifikasi publik, lastmod hanya tanggal yang deterministik.

### ✨ Added
- **Server MCP remote resmi (read-only) di `/mcp`** — `src/app/mcp/route.ts` + registry bersama `src/lib/mcp/registry.ts`, transport **Streamable HTTP** (JSON-RPC 2.0): `initialize` (negosiasi protokol `2025-06-18`/`2025-03-26` + `serverInfo` + `instructions`) · `ping` · `tools/list` · `tools/call`; notifikasi/respons → 202 tanpa body (per spesifikasi); GET/DELETE → 405 (stateless, tanpa stream SSE); OPTIONS → CORS preflight; body cap 64 KB; batching JSON-RPC ditolak rapi (`-32600` — dihapus spesifikasi 2025-06-18); error JSON-RPC sah `-32700/-32600/-32601/-32602/-32603`; kegagalan tool = `result.isError:true` — endpoint TIDAK PERNAH jatuh. Rate limit tier baru **`mcp` (120/menit/IP)** terdaftar di `api-rate-limit`. Tanpa auth, tanpa DB, tanpa secret, tanpa operasi tulis.
- **Registry tool tunggal dua kanal** — `src/lib/mcp/registry.ts`: 6 tool read-only yang sejak Task 109 hanya hidup di browser (`webmcp-tools.tsx`) kini satu sumber yang sama dipakai kanal browser DAN kanal HTTP; `webmcp-tools.tsx` di-refactor mengimpor registry (perilaku identik, data tidak mungkin beda antara browser dan server).
- **`llms.txt` + seksi baru "# Endpoint mesin"** (MCP remote, kartu server, Markdown beranda, sitemap index) dan **`robots.txt` + blok "MCP AGENT DISCOVERY"** — agen pembaca robots/llms menemukan pintu MCP dari kedua file petunjuk standar.
- **ARD manifest diperluas**: `/.well-known/ai-catalog.json` + alias `ard.json` — entri baru `urn:air:pusatperizinan.com:mcp-server` (8 entri; validasi field wajib `identifier`/`type`/XOR `url`/`data` lolos).

### 📝 Changed
- **MCP Server Card ditulis ulang ke skema registry MCP `2025-10-17`** (SEP-1649/2127) — semula jujur `remoteMcp.available=false` (tanpa endpoint → item checker +4 gagal), kini endpoint-nya BENAR-BENAR ADA: `$schema`, `name` reverse-DNS `com.pusatperizinan/mcp` (pola `^[a-zA-Z0-9.-]+/[a-zA-Z0-9._-]+$` resmi), `title`, `description`, `version`, `websiteUrl`, `repository` (github), `icons`, **`remotes: [{type:"streamable-http", url:"https://pusatperizinan.com/mcp"}]`**, `capabilities` (tools+webMcp+remoteMcp `available:true`+contentNegotiation), `transport`, `authentication`, `contact`, `machineReadable` — empat hal yang diminta checker (name, version, endpoint URL, capabilities) lengkap.
- **JSON-LD Organization diperlengkapi** (`seo-jsonld.tsx`): `@type` menjadi **array `['ProfessionalService','LocalBusiness','Organization']`** (rantai sub-tipe schema.org — validator yang mencocokkan nama tipe literal ikut mengenali; Google tetap membaca tipe paling spesifik), **`contactPoint`** ditambah (customer service, jam konsisten `openingHoursSpecification`), dan **`sameAs` untuk pertama kalinya TERISI** — 2 profil yang bisa diverifikasi publik tanpa akses owner: `instagram.com/pusatperizinan` (akun resmi bisnis, nama & bio identik) dan `github.com/gunaracorp` (organisasi pemilik repo). `SITE_SOCIAL_PROFILES` di `site.ts` terisi + catatan keputusan pemilik diperbarui.
- **Sitemap index `/sitemap.xml` membawa `<lastmod>` per entri `<sitemap>`** — nilai = tanggal konten TERBARU seksi (hasil nyata `buildSection`, bukan tanggal file — tetap setia prinsip anti-lastmod-palsu); fail-safe: seksi gagal → entri terbit tanpa lastmod; dev-guard: mode dev melewati perhitungan (OOM sandbox, lihat `app/sitemap/[id]/route.ts`), produksi menghitung penuh saat build.
- **`stableLastmod` segar kembali** (`src/lib/seo.ts`): ujung jendela 334 hari **diangkor ke hari BUILD** (semula dibekukan 1 Okt 2026 → seluruh lastmod menua tanpa batas & checker membaca "stale"); kini lastmod maksimum = hari deploy, monoton (maju ≤1 hari per hari antar-build — deploy = momen refresh konten nyata), deterministik per build (badge "Diperbarui" halaman & sitemap selalu konsisten), rentang tetap 334 hari.
- **PERF-15 — `inlineCss` dibalik `true` → `false`** (`next.config.ts`): trade-off PERF-11 (v1.36.0) terbukti BERBALIK — CSS Tailwind tumbuh 35 KB → 240 KB, dan dgn inlineCss:true CSS dikirim DUPLIKAT di setiap respons (240 KB `<style>` + 240 KB lagi sebagai chunk terbesar payload RSC) = ±480 KB = 32% dari 1,50 MB HTML beranda. Setelah dibalik: CSS jadi 1 file eksternal cache immutable (PERF-10) — **HTML beranda 1,50 → 1,01 MB (−32,2%), payload RSC 466 → 223 KB, rasio teks 3,7% → 5,45%, .next 2,1 GB → 657 MB**; biaya = 1 RTT render-blocking sekali per browser (pernah menghemat ±1,3 s saat CSS masih 35 KB — sekarang inline justru menambah ±30 KB gzip tiap unduhan HTML). Knob 1 baris; PSI pasca-deploy diukur owner.
- **Diet token blok JSON-LD sitewide**: `hasOfferCatalog` → **3 sub-katalog per `serviceType`** (Perizinan Usaha / Jasa Perpajakan / Penempatan PMI), field `position` & `serviceType` per-offer dihapus (kategori cukup sekali per sub-katalog) — hemat ±65 B × 65 offer × semua 11.960 halaman, bagian item checker "token budget"; semantik & harga server-truth tetap utuh.
- **`sw.js` CACHE_VERSION → `pp-v1.79.0`**; badge & rantai versi 9 titik diperbarui.

### 🧪 QA
- `tsc --noEmit` 0 · `eslint .` 0 · `npm run ver:gen` OK (104 rilis) · server-card.json valid JSON + sesuai pola `name` skema resmi · ai-catalog/ard validasi field wajib lolos (8 entri) · **suite baru `npm run test:mcp` — 34 PASS / 0 FAIL pada server produksi nyata**: initialize (negosiasi + fallback versi) · tools/list 6 tool · tools/call list_services (36 layanan harga server-truth) · get_service_details nib · error paths (isError:true, -32602, -32601, batch -32600, -32700/HTTP 400, 415) · notifikasi 202 · GET/DELETE 405 · OPTIONS 204 + CORS · ping · server-card (name reverse-DNS + remotes endpoint) · sitemap index lastmod (17/18 seksi; 1 seksi CMS kosong = fail-safe by-design) · markdown negotiation · llms.txt · ai-catalog · beranda (sameAs ×2, contactPoint, @type array, CSS eksternal) · build smoke produksi 1.655/1.655 halaman.

---
<a id="v1-78-0"></a>

## 🧲 [1.78.0] — 2026-12-22 — 🧲 "Magnet — E-Book Lead Magnet Utama & Notifikasi Klien Otomatis" (Task 111)

Sesi berburu bug full-scope atas permintaan owner ("aku mau berburu bug fix semua bug yang ada lalu lanjutkan phase atau kerjaan2 yang belum selesai sempurnakan websiteku"). Hasil perburuan: **NOL bug runtime** pada 11.960+ URL — semua suite QA hijau, audit browser E2E + crawler 793 tautan internal bersih. Sesi lalu berlanjut ke ROADMAP-99: dua langkah P1 yang bisa dieksekusi penuh tanpa kredensial owner dilunasi — langkah 40 (e-book lead magnet) dan langkah 52 (notifikasi klien otomatis).

### ✨ Added
- **E-book lead magnet utama (langkah 40, P1)**: "Panduan Lengkap Izin Usaha 2026" — PDF 12 halaman (34 KB) dari generator `scripts/gen-ebook-panduan-izin.py` (pola `gen-checklist-47.py` Task 97). 9 bab faktual tanpa satu angka karangan: kerangka OSS-RBA berbasis risiko (PP 5/2021), memilih bentuk badan usaha (tabel perbandingan Perseorangan/PT Perorangan/CV/PT), alur KBLI→NIB 7 langkah, peta izin sektoral per industri, kewajiban pasca-terbit (LKPM PP 5/2021, PPh final UMKM 0,5% UU HPP, BPJS — konsisten `obligations.ts` Task 100), biaya & waktu **server-truth dari `pricing.ts`**, 9 kesalahan paling mahal, kalender kepatuhan tahunan, FAQ 12.
- **Halaman landing `/panduan-izin-usaha`** (SSG + canonical + OG image + JSON-LD FAQPage/BreadcrumbList): hero + benefit, 9 kartu isi e-book, FAQ accordion 4 pertanyaan, CTA lanjutan (kalkulator-kebutuhan, kalender-kepatuhan, katalog) + audit kepatuhan WhatsApp. **Form lead magnet** (`src/components/landing/ebook-form.tsx`) mengirim ke `/api/subscribe` yang SUDAH ADA — upsert anti-duplikat + otomatis terdaftar Kursus Perizinan 7 Hari (langkah 18) → funnel utuh tanpa endpoint baru; tautan unduh langsung tersedia sebagai jalur anti-frustrasi. Footer TOOL_LINKS +1 entri; sitemap seksi static +1 URL (61 → 62).
- **Notifikasi klien otomatis (langkah 52, P1)** — `src/lib/client-notify.ts`: sisi "dashboard klien" telah hidup sejak Task 94; kini sisi notifikasinya dilunasi. Dua pemicu: (1) `notifyClientOrderPaid()` dipanggil di jalur transisi PAID (`orders.ts`, hanya pemenang transisi CAS); (2) `sweepClientOrderEvents()` di denyut detak jantung + cron baru **GET/POST `/api/cron/client-notify`** (Bearer `CRON_SECRET`, P-01 fail-closed, tier `cron` di `api-rate-limit`). Memindai `OrderEvent` baru ≤14 hari pada pesanan PAID; stage VERIFIKASI/DIPROSES/DOKUMEN ("dokumen jadi")/SELESAI/CATATAN memakai label konsisten `STAGE_META` /lacak.
- **Kanal env-gated fail-closed**: email Resend (`RESEND_API_KEY`, hanya bila `Order.customerEmail` ada; template HTML ber-brand seperti onboarding) + WhatsApp gateway dari `getEffectiveSettings()` dengan **TARGET = nomor klien** (normalize 62xxx) — tanpa kredensial = NOL attempt, rencana menunggu (pola onboarding/reminder Task 97/100). Dokumentasi `.env.example` seksi baru.
- **Suite penjaga baru `scripts/verify-client-notify.ts`** (npm run `test:client-notify`) — **30 PASS / 0 FAIL**: konstanta anti-flood, label stage, idempotensi DB nyata (attempt dobel → skip idempoten tanpa baris audit baru), sweep idempoten penuh, pesanan PENDING diabaikan, wiring 6 file (orders/scheduler/tier/cron/.env/sitemap), PDF + halaman lead magnet, cleanup data uji bersih.

### 🔒 Keamanan & Idempotensi
- Dedupe tiga arah via `NotificationLog` (source `client-order`, kunci `leadId = order:<orderNo>:<eventId|PAID>`): **sent → deduped final** (cek ulang pre-send menutup jendela sweep paralel lintas proses) · **skipped → idempoten tanpa baris audit baru** (retry-when-ready saat kredensial terpasang) · **failed → dicoba lagi** denyut berikutnya. Kap `MAX_PER_SWEEP = 30`/denyut + jendela `WINDOW_DAYS = 14` + guard `sweeping` anti-denyut-paralel; mesin TIDAK PERNAH throw — kegagalan notifikasi tak boleh mengganggu transaksi/webhook/denyut lain; tanpa model Prisma baru (skema ter-hash-gate lintas repo).
- Identitas klien TIDAK PERNAH keluar dari server: respons cron = ringkasan angka tanpa PII.

### 🧪 QA
- `tsc --noEmit` 0 · `eslint .` 0 · verify-roadmap PASS (105 langkah, 13 fase) · `test:v5menu` PASS (partisi 2.306) · onboarding 118 · reminders 82 · followup PASS · db smoke PASS · **client-notify 30/0** (baru) · `/api/version` = 1.78.0 "Magnet" · cron client-notify 401 tanpa secret / 200 dengan Bearer (ringkasan tanpa PII) · sitemap static 62 URL termasuk halaman baru.
- **Perburuan bug sesi ini** (per hasil = nol temuan runtime): audit browser E2E 10 halaman kunci + katalog v5 interaktif (cari "halal" → 154, muat-lagi 24→48, filter kategori+provinsi) nol error konsol; portal register→login→dashboard (pesanan PAID tersambung otomatis via nomor WA); wizard 4 langkah → rekomendasi harga server-truth; checkout UI penuh create→demo-pay→PAID→tampil di portal; crawler 24 seed → **793 tautan internal unik → NOL tautan mati**; JSON-LD valid semua sampel; canonical/robots/CSP/HSTS lengkap; i18n `?lang=en` → `pp-lang` persist OK; dark mode OK; mobile 390px NOL overflow horizontal (11 halaman); proteksi cron ×3 fail-closed; OG image 1200×630; RSS OK. Catatan: 3× SIGKILL dev server sandbox = OOM akibat crawler paralel 12 thread (batas RAM 4 GB), bukan bug kode — audit ulang dengan konkurensi rendah bersih.

<a id="v1-77-0"></a>

## 🎯 [1.77.0] — 2026-12-20 — 🎯 "Presisi — Bedah Metrik PSI 20/12: CLS, LCP, Agentic 1/3 → 3/3" (Task 110)

Lanjutan langsung Task 109 setelah owner menjalankan PSI pada deploy v1.76.0: **Performa 90 (dari 44!) · Aksesibilitas 100 · Praktik Terbaik 100 · SEO 100 · Penjelajahan Agentic 41 dengan 1/3 audit lulus**. Sisa metrik dibedah satu per satu dari laporan, akarnya dicari di source, lalu diperbaiki presisi — tanpa menyentuh satu pun fitur bisnis.

### 📝 Changed
- **Akarnya CLS 0,183 + sebagian TBT 1.660 ms ditemukan & dilepas**: `language-provider.tsx` meng-auto-detect bahasa browser PASCA-hidrasi → seluruh halaman dirender ulang (id→en; terbukti dari teks EN di laporan PSI) → `<ul>` hero berubah tinggi (CLS 0,183) + 903 ms CPU di dokumen utama. Kini ganti bahasa HANYA via sinyal eksplisit: parameter `?lang=` (tautan) atau pilihan tersimpan `localStorage` (ditulis saat user memakai switcher) — auto-detect browser dilepas; fitur 30 bahasa + switcher UTUH; kunjungan pertama (termasuk bot/agen) tidak pernah menyaksikan swap teks.
- **Akarnya LCP 6,7 s (render delay elemen 2.790 ms) ditemukan & dilepas**: elemen LCP adalah `<p>` subtitle hero dengan `animate-fade-up` (mulai `opacity: 0` + `animation-delay: 0.2s` via helper `enter()`) — elemen baru jadi kandidat LCP setelah animasinya jalan. Seluruh teks/kartu above-fold hero (badge, subtitle, 3 bullet, bukti sosial, kolom form) beralih ke `animate-rise` (transform-only, `opacity` tetap 1 sejak paint) — koreografi delay tetap terasa, SEMUA elemen ter-paint di frame pertama. Komentar lama "fade-up di bawah/kecil tak mengunci LCP" dikoreksi dengan catatan bukti PSI.
- **PERF-14 kontinu**: placeholder kosong LicenseChecker `animate-in fade-in` (audit "animasi tidak tergabung" — properti filter memindahkan piksel) → statis; `content-visibility: auto` + `contain-intrinsic-size` (utility `.cv-fold`) pada 4 seksi terberat di bawah lipat (peta-situs, jangkauan, testimoni, perbandingan) memangkas biaya Style & Layout awal (694 ms); `sw.js` CACHE_VERSION → `pp-v1.77.0`.

### ✨ Added
- **ARD manifest (Agentic Resource Discovery)**: `/.well-known/ai-catalog.json` + alias `/.well-known/ard.json` — 7 entri NYATA (homepage, beranda-Markdown, llms.txt, llms-full.txt, MCP server card, sitemap index, robots.txt) dengan `identifier` konvensi `urn:air:pusatperizinan.com:*`, `representativeQueries`, `tags`, `updatedAt` RFC 3339. **Divalidasi LOLOS `ConformanceTester` ARD resmi Lighthouse** (validator pihak ketiga yang sama dipakai audit `ard-schema`), diiklankan via `<link rel="ai-catalog">` + `<link rel="ard">` di head semua halaman. Ini menyasar audit kedua kategori Agentic Browsing yang sebelumnya gagal.
- **Integritas a11y untuk agen**: dua segmented control Radix Tabs (`tax-services.tsx`, `work-abroad.tsx`) terbukti me-render `aria-controls` ke id `TabsContent` yang TIDAK PERNAH ada (panel dirender manual di luar Tabs; diverifikasi di HTML build: 13 `aria-controls` vs hanya 4 id konten radix) → audit `aria-valid-attr-value` + integritas accessibility tree gagal. Diganti tombol toggle `aria-pressed` setara visual 1:1 (kelas dasar TabsTrigger direplikasi), tanpa referensi menggantung; komponen rating bintang (testimoni + hero) mendapat `role="img"` agar `aria-label` sah.

### 🧪 QA
- Build produksi + type-check + eslint 0 · HTML build: 0 dangling `aria-controls` radix (grup LicenseChecker utuh dengan TabsContent-nya) · `<link rel=ai-catalog>` hadir · ARD manifest lolos ConformanceTester (`true`) · smoke 36/36 PASS (route/header/markdown/server-card/robots/Content-Sitemap/legal) · `/api/version` 1.77.0 · Lighthouse lokal (chrome-headless-shell 159, mobile simulated) dijalankan untuk validasi arah sebelum push — skor final resmi tetap diukur owner via PSI setelah deploy.

---
<a id="v1-76-0"></a>

## ⚡ [1.76.0] — 2026-12-20 — ⚡ "Kilat — WebMCP, Server Card & Agent-Readiness Beranda" (Task 109)

Permintaan owner: **"god mode tier max … dikasih skor 44 untuk performa di mobile"** (laporan PageSpeed Insights mobile pusatperizinan.com). Task 109 mengambil dua sisi masukan itu sekaligus: (1) **agent-readiness** — situs kini bisa "diajak bicara" oleh agen/LLM secara terstandar (WebMCP, MCP Server Card, Markdown negotiation, Content-Signal); (2) **performa** — pengurangan beban head yang tidak perlu (preload font mono sitewide) + pekerjaan performa lanjutan (diet bobot halaman) tetap terjadwal sebagai Task berikutnya. Semua data yang diekspos ke agen = data statis publik yang PERSIS sama dengan yang dirender halaman — nol endpoint karangan, nol klaim kemampuan yang belum ada.

### ✨ Added
- **WebMCP — 6 tool baca-saja via `navigator.modelContext.registerTool`** (`src/components/webmcp/webmcp-tools.tsx`, dipasang di root layout): `get_business_information` · `list_services` · `get_service_details` · `get_contact_information` · `get_process_steps` · `get_frequently_asked_questions` — progressive enhancement sejati: feature-detect ketat (`navigator.modelContext` + `registerTool` fungsi), browser tanpa dukungan = no-op total (nol JS eksekusi berarti, nol console error); guard registrasi modul-level (idempoten — aman dari re-register hydration/route-transition/hot-reload); input divalidasi manual tanpa dependensi baru; output `{ok, data}` / `{ok:false, error}` terstruktur; nol eksekusi kode, nol secret/env, nol operasi destruktif; sumber data = `site.ts` + `landing-data.ts` yang sama dengan halaman (nol tool yang mengarang).
- **Anotasi WebMCP di form publik**: `toolname="request_perizinan_consultation"` + `tooldescription` jujur (deskripsi fungsi form) di form hero & form final CTA — agen pengisi form paham konteks; browser biasa mengabaikan atribut tak dikenalnya (tipe React diaugmentasi via `src/types/webmcp-attributes.d.ts` agar type-check lolos).
- **MCP Server Card `/.well-known/mcp/server-card.json`** (file statis di `public/.well-known/mcp/` — HTTP 200, Content-Type application/json, tanpa redirect, tanpa login): mengikuti pola SEP-1649 dengan kejujuran penuh — `capabilities.webMcp.available=true` (in-browser), `remoteMcp.available=false` + `endpoint: null` + catatan eksplisit *"server MCP remote perlu disediakan terpisah sebelum endpoint dapat dinyatakan aktif"* (TIDAK mengklaim endpoint yang belum ada); memuat transport, authentication (public metadata only), kontak resmi, dan tautan machine-readable (robots/sitemap/llms.txt).
- **Content negotiation Markdown untuk beranda**: request `GET /` dengan `Accept: text/markdown` (tanpa `text/html`) → respons Markdown murni `text/markdown; charset=utf-8` via proxy rewrite ke `/api/home-markdown` (route handler `force-static`): nama bisnis, ringkasan, daftar layanan + harga + durasi, 4 langkah proses, FAQ lengkap, kontak resmi, tautan halaman penting, dan tautan kanonik — tanpa HTML wrapper/script/tracking, tanpa data internal. Dokumen Markdown juga tersedia eksplisit di `GET /api/home-markdown`.
- **Header `Vary: Accept` pada SEMUA respons `/`** (HTML & Markdown) — cache CDN/browser tidak mungkin menukar dua representasi; **Link header RFC 8288** ke alternat yang benar-benar ada: `</>; rel="alternate"; type="text/markdown"` + `</llms.txt>; rel="alternate"; type="text/plain"` (dikombinasikan aman via append — tidak menimpa Link yang sudah ada).
- **`Content-Signal: search=yes, ai-train=yes, ai-input=yes` di robots.txt** — mendeklarasikan eksplisit kebijakan konten yang memang sudah dijalankan sejak v1.25.0 (grup GPTBot/ClaudeBot/PerplexityBot di-Allow sengaja); komentar anotasi menjelaskan tiap sinyal + referensi.
- **Node `WebPage` beranda di JSON-LD** (`@id` kanonik `/`, `isPartOf` → `#website`, `about` → `#organization`, `breadcrumb` → `#breadcrumb`) + `@id` eksplisit pada `BreadcrumbList` (kini dirujuk silang valid).
- **Slot konfigurasi `sameAs`** (`SITE_SOCIAL_PROFILES` di `src/lib/site.ts`): kosong = field `sameAs` TIDAK disertakan sama sekali dalam schema (dilarang nilai kosong/placeholder & dilarang menebak URL profil); pengisian + verifikasi adalah keputusan pemilik — panduan pengisian tertulis inline.

### 📝 Changed
- **JSON-LD sitewide: 6 blok `<script>` terpisah → SATU blok `@graph`** (`seo-jsonld.tsx`): Organization/ProfessionalService, WebSite+SearchAction, WebPage beranda, ItemList panduan, ItemList sektor, Blog, BreadcrumbList — nol duplikasi deklarasi `@context`, seluruh referensi silang `@id` valid di dalam satu graf (pola resmi schema.org untuk multi-node; render browser & parser Google tidak berubah).
- **llms.txt diperbarui ke v1.76.0** (baris "Terakhir diperbarui" kini menjelaskan kemampuan agent baru: WebMCP tools, server-card, Markdown negotiation, Content-Signal, @graph).
- **`sw.js` CACHE_VERSION `pp-v1.53.0` → `pp-v1.76.0`** — precache offline shell naik versi bersama rilis (pemegang cache lama otomatis ter-sapu handler activate).
- **PERF-13: `Geist_Mono` `preload: false` di root layout** — font mono hanya dipakai 5 halaman internal (tanda-tangan order, pelacakan, tools afiliasi, wizard, chart admin), tetapi sebelumnya `<link rel=preload>` woff2 mono-nya dicurahkan ke HEAD SEMUA halaman publik; kini preload hilang dari seluruh halaman yang tak memakainya (CSS variable tetap terdefinisi, font tetap terload on-demand di halaman pemakai) — HTML head lebih ramping tanpa mengubah satu piksel desain.

### 🧪 QA
- Build produksi webpack: kompilasi + type-check lolos (augmentasi tipe atribut WebMCP via d.ts) · `npm run ver:gen` — ver.json OK v1.76.0, 101 rilis · smoke test route lokal: `/` (200 HTML + Vary + Link), `GET /` Accept text/markdown (200, Content-Type benar, tanpa HTML), `/api/home-markdown` (200), `/.well-known/mcp/server-card.json` (200 application/json, JSON valid, tanpa endpoint palsu), `/robots.txt` (200, berisi Content-Signal), `/sitemap.xml` (200 XML), `/tentang-kami`, `/kontak`, `/syarat-ketentuan`, `/kebijakan-privasi` (200), `HEAD /` (200), JSON-LD beranda: satu blok `@graph` 7 node valid (parse JSON ok, @id unik, referensi silang terpenuhi, sameAs absen karena profil belum terverifikasi) · nol perubahan URL & nol perubahan visual.

---
<a id="v1-75-1"></a>

## 🪞 [1.75.1] — 2026-12-20 — 🪞 "Cermin — README Sinkron Website Terbaru" (Task 108)

Masukan owner: **"kenapa readme ini belum di-updates sesuai dengan website terbaru kita"** — benar. Task 107 memutakhirkan rantai versi + menambah runbook, tetapi bagian deskriptif README (peta halaman, ringkasan API, badge) tertinggal beberapa rilis. Task 108 menyinkronkan seluruhnya **berbasis inventarisasi kode** (101 `page.tsx` + 31 folder `src/app/api/`), bukan dari ingatan — setiap rute/endpoint yang didokumentasikan dicek file-nya benar-benar ada. Nol perubahan kode runtime, nol perubahan URL.

### 📝 Changed
- **Peta Halaman (seksi 03) — ±25 rute publik yang belum terdaftar kini lengkap**: Portal Klien `/portal` + `/portal/dashboard` (Task 94), 65 hub katalog-pp Task 103 (`/layanan/katalog-pp`, `/layanan/kategori-pp/[folder]` ×25, `/layanan/lokasi/[provinsi]` ×39), `/afiliasi`, `/dewan-pakar`, `/garansi`, `/sla`, `/ketentuan-refund`, `/dpa`, `/lacak`, `/status`, `/tanda-tangan/[id]`, `/template-dokumen`, `/tim`, `/newsroom`, `/media-kit`, `/masa-depan`, `/logo`, `/kalkulator-kebutuhan`, `/katalog-merger`, `/kbli/benchmark-harga`, `/solusi` + `/solusi/[industri]`, `/jasa-pembuatan-company-profile`, `/jasa-pembuatan-website-company-profile`, landing `/pengurusan-perizinan-kbli-85520`, `/webmaster/sop`; duplikat baris `/solusi-korporat` & `/bumdes` (lama vs gabungan baru) dirapikan.
- **Ringkasan API (seksi 10) — diluruskan pasca-Task 75**: 13 endpoint `/api/admin/*` yang sudah TIDAK ADA di repo ini dihapus dari tabel (stale sejak v1.39.0) dan diganti 3 tabel hasil inventarisasi nyata: *Portal klien, pesanan & layanan mandiri* (`/api/portal/register|login|logout|me`, `/api/order/track`, `/api/refund`, `/api/signature/[id]`, `/api/rekrutmen/final-test`, `/api/wizard-kebutuhan`) · *Data katalog & pencarian* (`/api/katalog-v5`, `/api/katalog-merger-data`, `/api/kbli-index|recommend`, `/api/search`, `/api/coupon/validate`, `/api/activity`) · *Internal & infrastruktur* (`/api/internal/revalidate` Bearer `REVALIDATE_SECRET`, `/api/cron/seo-ping`, `/api/health`, `/api/og`, + catatan resmi penghapusan `/api/admin/*`).
- **Area privat (seksi 03)**: baris `/admin` ("Login dan dashboard admin") dan `/api/admin/*` diluruskan — kini `/admin` hanya redirect ke `ADMIN_SITE_URL` + catatan eksplisit Task 75 (panel pindah ke repositori dashboard pusatperizinan.web.id); ditambah `/portal/dashboard`, `/api/internal/revalidate`, `/api/cron/seo-ping`.
- **Diagram arsitektur (seksi 04)**: simpul "Panel Admin" → "Dashboard terpisah (pusatperizinan.web.id — memicu revalidate via webhook)".
- **Badge README "Versi-aplikasi" 1.70.0 → 1.75.1** — drift 5 rilis yang lolos 9 task karena badge tidak masuk checklist versioning (lihat Fixed).
- **Tabel QA (seksi 13) +3 baris**: `npm run test:v5menu`, `npm run ver:gen`, `npm run clean:deep -- --dry-run`. **Dokumen Pendukung (seksi 16) +3**: SEO-PLAYBOOK-2026.md (Task 104), RECOVERY-EDQUOT.md (Task 106), PP-CONTENT-OS-AUDIT.md. **Gambaran kemampuan (seksi 01) +2 baris**: "Portal klien & layanan mandiri" dan "Kepercayaan & kepatuhan publik".

### 🐛 Fixed
- **Akar masalah drift badge ditutup**: checklist "Aturan Versioning Proyek Ini" ternyata masih menulis **"5 titik sinkronisasi"** (stale — praktik nyata sejak lama sudah 8-9 titik) dan badge README tidak tercantum sama sekali; kini diperbarui menjadi **9 titik eksplisit dengan badge `Versi-aplikasi_X.Y.Z` ditandat WAJIB** — penyebab tertahannya badge di 1.70.0 sejak Task 102 dilunasi dari akarnya.

### 🧪 QA
- Inventarisasi: `find src/app -name page.tsx` (101) & `ls src/app/api` (31 folder) dicocokkan baris-per-baris ke tabel README; setiap endpoint yang didokumentasikan diverifikasi file route-nya ada (`portal ×4` ✓, `order/track` ✓, `refund` ✓, `signature/[id]` ✓, `rekrutmen/final-test` ✓ — koreksi sendiri: `/api/rekrutmen` dasar tidak ada, ditulis `final-test` saja; `/api/coupon` → `/api/coupon/validate`) · `tsc --noEmit` 0 · `verify-roadmap` PASS · `ver:gen` "ver.json OK — v1.75.1, 100 rilis, models 38, sitemap 18 seksi" · nol perubahan kode runtime & URL.

---
<a id="v1-75-0"></a>

## 🚪 [1.75.0] — 2026-12-20 — 🚪 "Pintu Utara — Verifikasi Yandex Aktif Default + Runbook Kuota VPS" (Task 107)

Dua permintaan owner dalam satu sesi: (1) **"tambahkan meta tag yandex-verification agar terindex oleh yandex"** (kode `fb505a25f403f701`, properti https://pusatperizinan.com di Yandex Webmaster) dan (2) **"delete build yang tidak terpakai & cache — banyak build memenuhi VPS"**. Task 107 membuka "pintu utara" (Yandex) sekaligus mengunci alur perawatan kuota VPS jadi runbook resmi — nol perubahan URL, nol perubahan perilaku aplikasi selain +1 meta tag.

### ✨ Added
- **Meta verifikasi Yandex AKTIF DEFAULT** (`src/app/layout.tsx`): `<meta name="yandex-verification" content="fb505a25f403f701">` kini tertanam di `<head>` SELURUH halaman sebagai fallback — tag muncul **tanpa set env panel hosting sekalipun** (dulu: hanya dirender bila env `NEXT_PUBLIC_YANDEX_VERIFICATION` diisi). Env tetap didukung untuk rotasi kode tanpa sentuh kode. Setelah deploy, langkah owner tinggal 2: klik **Verify** di Yandex Webmaster → submit **satu URL** `https://pusatperizinan.com/sitemap.xml` (indeks otomatis menarik 18 seksi).
- **Clean-param YandexBot di robots.txt**: grup `User-agent: YandexBot` terpisah dengan direktori `Clean-param: utm_source&utm_medium&utm_campaign&utm_term&utm_content&ref&gclid&fbclid&mc_cid&mc_eid` — URL berparameter pelacak dianggap duplikat kanonik sehingga crawl budget Yandex tidak terbakar di jutaan kombinasi URL ber-param; kanonik tetap id (hreflang `id-ID` + `x-default`). `?lang=` sengaja TIDAK masuk daftar (saklar 30 bahasa mengubah konten yang dilihat pengguna). Grup terpisah valid RFC 9309 — mesin lain mengabaikan direktori yang tak dikenalnya.
- **Petunjuk operasional Yandex di robots.txt** (paralel petunjuk GSC Task 104): verify → submit satu URL sitemap → YandexBot sudah `Allow` penuh sejak v1.25.0 → ping instan via IndexNow (`api.indexnow.org` — Yandex co-founder protokol, sudah terpasang di `scripts/seo/auto-ping.mjs` & `/api/indexnow`). Jalur indeks Yandex kini lengkap: **meta → robots → sitemap → ping**.
- **Runbook Pemeliharaan VPS di README** (seksi baru "Pemeliharaan VPS & Kuota"): audit mengonfirmasi pemakan kuota terbesar ada DI LUAR repo — build lama panel `hbuilds/<uuid>` (node_modules ±150.000 inode + `.next` ±3-6 GB per build), `~/.npm` ±436 MB/install, `~/.cache`, `error_log` — dan alur resminya kini 3 langkah: `npm run clean:deep -- --dry-run` (lihat rencana + ukuran) → `npm run clean:deep` (hapus dengan konfirmasi y/N; server hidup terlindungi `pgrep`; build lama panel ikut disapu sejak v1.74.0) → deploy ulang (prebuild-clean v2 melaporkan sisa build lama + perintah `rm -rf` presisi di log). Rujukan silang `docs/RECOVERY-EDQUOT.md`.

### 📝 Changed
- **`src/lib/webmaster-tools.ts`** (data halaman `/webmaster`): entri Yandex diperbarui — metode verifikasi kini menyatakan meta AKTIF default (env hanya untuk rotasi) + note memuat status langkah owner pasca-deploy.
- **`.env.example`**: blok verifikasi mesin pencari diberi pengecualian Yandex — didokumentasikan bahwa kode sudah tertanam default dan variabel hanya diisi bila memutar kode baru.
- **Header robots.txt** diberi anotasi Task 107 di samping v1.25.0 Task 53.

### 🐛 Fixed
- **(bug laten) Meta Yandex tak pernah bisa muncul di produksi tanpa konfigurasi panel**: hook env-nya ada sejak awal, tetapi tidak ada bukti env terpasang di panel — kode verifikasi yang owner berikan kini tertanam langsung, menghapus seluruh dependensi konfigurasi.
- **`hosting-clean.sh`: `tsconfig.tsbuildinfo` terdaftar DOBEL** di rencana pembersihan (baris eksplisit + glob `*.tsbuildinfo` memuat path yang sama) — baris eksplisit dihapus, glob cukup (`add()` sudah memeriksa keberadaan file); terbukti via dry-run ulang (2 baris → 1).
- **README seksi SEO stale**: "Sitemap index dan 15 bagian" → 18 bagian (stale sejak Task 103 menambah seksi ke-17/18 — pola drift yang sama dgn komentar robots.txt yang dikoreksi Task 104).

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint` **0 temuan** (3 file TS berubah) · `bash -n hosting-clean.sh` **OK** · `node --check` prebuild-clean/postbuild **OK** · `npm run ver:gen` **99 rilis, v1.75.0** ("ver.json OK — v1.75.0, 99 rilis, models 38, sitemap 18 seksi") + `scripts/ver.json` valid JSON · grup Clean-param direview RFC 9309 · nol perubahan URL & nol perubahan runtime selain +1 meta tag (±100 byte/halaman).

---
<a id="v1-74-0"></a>

## 🩺 [1.74.0] — 2026-12-20 — 🌬️ "Nafas Lega — AUTO Cap Anti-EDQUOT + Pemindai Build Lama Panel" (Task 106)

Retry build panel atas v1.73.0 MATI LAGI — kali ini lebih awal: di tengah prerender halaman 5.289/7.053 (`ENOENT mkdir` ×2 + `UNKNOWN: unknown error, write` errno -122 dari trace writer). Konklusi tegas: **prerender penuh 7.053 halaman (±23 GB peak) secara fisik tidak mampu dilalui kuota per-akun hosting ini berapa kali pun di-retry** — berapa pun artefak basi dibersihkan di dalam repo, puncak penggunaan kuota tetap melebihi sisa kuota. Task 106 membalik approach: build yang MENYESUAIKAN DIRI pada kuota, bukan kuota yang dipaksa menampung build.

### 🔍 Diagnosis (log panel build #2, commit c7cf5bb)
- **Kegagalan lebih awal dari build #1** (5.289/7.053 vs finalizing): sisa kuota akun semakin sempit — bersih-bersih di dalam repo (.next, ~/.npm) tidak mengembalikan cukup ruang karena pemakan terbesar ada DI LUAR repo (build lama panel `hbuilds/`, log, cache global).
- **`ENOENT mkdir` pada `.segments` adalah gejala EDQUOT**, bukan race condition: ribuan halaman sebelumnya sukses dibuat di path yang sama; saat kuota penuh, alokasi file bisa gagal dgn errno aneh (perilaku filesystem overlay/ploop panel hosting).
- **`UNKNOWN write errno -122` di trace writer Next.js** = EDQUOT murni — penulis trace hanya menulis log build.
- Hitungan peak: node_modules ±1 GB + `.next/server` (1,5 MB/halaman × 7.053) ±11 GB + **duplikasi standalone ±4-5 GB** + static/public → ±23 GB, sedangkan sisa kuota akun saat build #2 ≈ 9-10 GB.

### ✨ Added
- **AUTO CAP default (kontrak build baru)** — `src/lib/build-limits.ts` v2: tanpa env apa pun, dataset besar diprerender sebagian: Katalog v2 **150/500** · v3 **150/500** · v5 **300/2.306** · KBLI **450/1.580**; core 156 + hub 559 + ±1.452 halaman kecil tetap PENUH → **±3.200 halaman, peak ±7 GB** (dari ±23 GB). Halaman di luar cap **tetap hidup on-demand ISR 300 s** (kontrak Task 77 — `dynamicParams=true`): URL, metadata, JSON-LD & sitemap tak berubah; permintaan pertama membalas HTML penuh — Googlebot aman.
- **Knob presisi**: `PP_FULL_PRERENDER=1` (prerender penuh utk mesin disk lega) · `PP_AUTO_PRERENDER=0` · `PP_AUTO_V2_CAP` / `PP_AUTO_V3_CAP` / `PP_AUTO_V5_CAP` / `PP_AUTO_KBLI_CAP` · `PP_PRERENDER_LIMIT` (legacy CI guard) tetap berlaku DI ATAS hasil AUTO. Kedua catch-all (`layanan/[...slug]`, `kbli/[...slug]`) diubah memanggil `autoSlice()` dgn komentar kontrak baru.
- **Pemindai BUILD LAMA PANEL** (`prebuild-clean.mjs` v2): naik dari cwd mencari ancestor `hbuilds`, ukur tiap child `du -sb`, lapor ukuran + perintah `rm -rf` presisi per folder — folder leluhur build aktif TERLINDUNGI, TIDAK ada penghapusan otomatis (aman; penghapusan via File Manager / `npm run clean:deep`).
- **`docs/RECOVERY-EDQUOT.md`** — panduan pemulihan kuota 5 langkah (cek kuota panel → hapus build lama → bersih pelampiasan → deploy ulang → verifikasi) + tabel diagnosis + daftar JANGAN; melunasi referensi stale `RECOVERY-EDQUOT.md` di hosting-clean.sh (file tak pernah ada sejak Task 71).
- **Laporan bobot publish** (`postbuild.mjs`): `.next` total = server + standalone + mode AUTO/FULL — angka kuota yang benar-benar dipakai panel utk memantau efektivitas cap.
- **`.env.example`** — seksi "MESIN BUILD ANTI-EDQUOT" mendokumentasikan seluruh knob dgn angka terukur.

### 📝 Changed
- **`scripts/hosting-clean.sh` v2** (`npm run clean:deep` — perintah yang direkomendasikan panel hosting): seksi baru 4b menyapu **build lama panel** (`hbuilds/<uuid>` selain leluhur repo aktif) dgn konfirmasi y/N; folder yang menampung server hidup dilindungi via `pgrep` per-folder; teks SARAN diperbarui: AUTO ±3.200 halaman (±7 GB) / FULL ±7.053 (±23 GB).
- **Pesan gagal-cepat `prebuild-clean`** diperbarui dgn angka requirement AUTO; tambahan laporan kuota akun (`quota -s` bila CLI tersedia) + inode filesystem (`df -i`).

### 🐛 Fixed
- **Build panel EDQUOT beruntun** — jalur lolos pasti: AUTO cap default (tanpa seting apa pun) memangkas peak ±23 GB → ±7 GB; sisa kuota ~9-10 GB kini lega ±7 GB ke atas.
- **Urutan kolom `df -i` terbalik** di prebuild-clean (mount point ditukar dgn total inode) — koreksi cols[1]/cols[2]/cols[5].

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint` **0 temuan** · `node --check` ×2 + `bash -n` **OK** · uji unit `build-limits` **6 perilaku benar** (default 300 · env override 777 · FULL null · AUTO-off null · legacy limit di atas AUTO · mapping kind v2/v3/v5/kbli) · build smoke **SUKSES ×2**: mode AUTO **1.752/1.752** dgn 4 log cap persis (kbli 450/1559 · v2 150/500 · v3 150/500 · v5 300/2306) — `.next` 2,3 GB; mode FULL (PP_FULL_PRERENDER=1) **1.752/1.752** dgn **0 log cap** (opt-out terbukti) · simulasi pemindai hbuilds terbukti (2 build lama terdeteksi dgn ukuran, build aktif terlindungi, perintah rm -rf presisi) · `npm run ver:gen` **98 rilis, v1.74.0**.

---
<a id="v1-73-0"></a>

## 🧹 [1.73.0] — 2026-12-20 — 🏗️ "Panggung Ramping — Build Produksi Anti-EDQUOT" (Task 105)

Panel hosting melaporkan build mati `Unknown system error -122` saat menyalin artefak ke `.next/standalone` setelah 7.053 halaman selesai digenerate. Akar masalah dibedah dgn pengukuran nyata di sandbox (bukan tebakan), lalu dimatikan satu per satu — nol perubahan runtime & URL.

### 🔍 Diagnosis (terukur, smoke build 1.752 halaman)
- **EDQUOT (errno -122) = kuota akun hosting habis** — BUKAN bug kode: `df` melaporkan ribuan GB bebas, tetapi kuota per-akun (block/inode) habis duluan tepat saat Next.js menduplikasi `.next/server` (±10 GB pada 7.053 halaman) ke `.next/standalone`.
- **Cache webpack persisten ±0,61 GB** ditulis tiap build padahal panel build selalu one-shot (clone baru → install → build) sehingga tak pernah terbaca ulang.
- **Cache npm global `~/.npm` ±436 MB** ikut kuota akun — dijamin terisi besar karena `npm install` panel berjalan tepat sebelum build.
- **Blok JSON-LD org sitewide 27,4 KB/halaman** (±60 `Offer` berisi `description` panjang) terduplikasi 3× per halaman (HTML + `.rsc` + `.segments`).
- Trace `node_modules` standalone terukur **ramping 19,9 MB (81 file)** — file tracing Next.js sudah sehat, tak perlu `outputFileTracingExcludes`.

### ✨ Added
- **Knob `PP_BUILD_CACHE=1`** (next.config.ts): persistent cache webpack kini DIMATIKAN default utk build rilis (hemat 0,61 GB, tak pernah dipakai ulang di panel one-shot); dev tetap pakai cache; opt-in bila suatu saat buildnya inkremental.
- **Knob operasional kuota** dipromosikan di pesan gagal-cepat `prebuild-clean`: `PP_PRERENDER_LIMIT` di env panel hosting (mis. `1500`) → hanya N path/route diprerender, sisanya tetap hidup **on-demand ISR 300 s** (URL, metadata & sitemap tak berubah — kontrak Task 77) → peak build turun dari ±26 GB ke ±6-8 GB; opsi ketiga: minta penyedia hosting menaikkan kuota disk/inode.

### 📝 Changed
- **`scripts/prebuild-clean.mjs`** — cache npm global `~/.npm` dibersihkan otomatis tiap prebuild (±436 MB/install ikut kuota akun); laporan df diberi catatan jujur "ruang filesystem ≠ kuota akun"; pesan gagal-cepat kini memberi 3 pilihan presisi (clean:deep · PP_PRERENDER_LIMIT · upgrade kuota) alih-alih angka butuh disk yang stale.
- **`src/components/landing/seo-jsonld.tsx`** — katalog offer sitewide dirampingkan: `description` per-offer dihapus (tetap `name` + `serviceType` + `price` + `position`); blok org 27,4 → 18,5 KB × 3 artefak/halaman; deskripsi lengkap tiap layanan tetap hidup di halaman masing-masing (Service JSON-LD per halaman + konten) — sinyal schema.org tidak berkurang, redundansi antar-halaman hilang.
- **`src/app/globals.css`** — scan Tailwind v4 dideklarasikan eksplisit (`source(none)` + `@source "../**/*.{ts,tsx}"`): auto-scan lama membaca SEMUA file non-gitignore (arsip `halaman-layanan/` 130 MB, `src/content/katalog-v5/` 70 MB JSON, `package-lock.json`, log) — kini hanya TS/TSX sumber; berfungsi sebagai pengunci drift bloat CSS di masa depan.

### 🐛 Fixed
- **Build produksi EDQUOT di panel hosting** — paket hemat penuh: cache webpack −0,61 GB · `~/.npm` −0,44 GB · JSON-LD −±0,19 GB (skala penuh) · total peak ±26 → ±25 GB pada build penuh, dan **±6-8 GB dgn `PP_PRERENDER_LIMIT`** — build 7.053 halaman kini punya jalur pasti untuk lolos di kuota apa pun.
- **`tailwind.config.ts` mati tanpa diketahui** — repo memakai Tailwind v4 CSS-first (`@import "tailwindcss"`) sehingga blok `content` di config tidak pernah dibaca; kini digantikan deklarasi `@source` eksplisit di CSS (dibuktikan nol regresi: 2.328 kelas terjaga, uji markup-vs-CSS atas 1.752 halaman smoke nol kelas hilang; kelas custom footer ternyata hidup via `<style>` inline JSX — bukan Tailwind).

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint` **0 temuan** · build smoke **SUKSES** (PP_SMOKE_BUILD=1, 1.752 halaman, `.next` 3,67 → **2,97 GB**, `.next/cache` 0,61 → **0 GB**) · JSON-LD org terukur 27,4 → 18,5 KB · uji integritas kelas CSS: setiap kelas di markup hasil render ada di CSS baru (lucide-* = marker ikon tanpa rule, bukan regresi) · `npm run ver:gen` **97 rilis, v1.73.0** · nol perubahan runtime & URL.

---
<a id="v1-72-0"></a>

## 📈 [1.72.0] — 2026-12-20 — 🔍 "Dominasi Pencarian — Playbook SEO 2026 & Mastery Search Console" (Task 104)

Permintaan owner ("**sitemap yang di updates untuk mendeteksi seluruh halaman apa saja yang harus aku submit ke google search console? tolong maksimalkan seo nya agar perusahaan ku menjadi terus nomor 1 di google sebagai konsultan perizinan terbesar di indonesia berikan tips keluarkan semua super idea brilliantmu**"). Strategi SEO lengkap dikunci jadi dokumen hidup di repo, panduan GSC disinkronkan dengan realitas kode — nol perubahan runtime, nol URL berubah.

### ✨ Added
- **`docs/SEO-PLAYBOOK-2026.md` — playbook strategi no.1 Google** (14 seksi): jawaban resmi "sitemap mana yang disubmit" (cukup indeks `/sitemap.xml` — 18 seksi otomatis) · peta cluster keyword (money / comparison / informasi / lokal) yang diikat ke halaman nyata situs · topical authority pillar→cluster di atas aset eksisting (11.898 URL terindeks, 500+ layanan, 516 hub kab/kota, glosarium 214 istilah, panduan, katalog merger) · local SEO (Google Business Profile per cabang + hub `/wilayah` + ulasan) · E-E-A-T (dewan-pakar, tim, garansi, kanal-resmi) · link earning & digital PR 10 ide konkret · AEO/GEO (llms.txt hidup, FAQ schema, jawaban definisi) · CRO funnel WhatsApp + kepatuhan-pro recurring · KPI + ritual mingguan · roadmap 90 hari 3 fase · daftar "JANGAN" (doorway spam, backlink murahan, lastmod palsu).

### 📝 Changed
- **`docs/SEARCH-CONSOLE-ANALYTICS.md` ditulis ulang mengikuti realitas kode**: instruksi placeholder lama `pusatperizinan-gwt-token` (tidak ada lagi di `layout.tsx`) diganti 3 jalur verifikasi aktif — properti **Domain via DNS** (direkomendasikan), **file HTML** (dua token sudah terpasang di `public/`), **meta env-driven** `NEXT_PUBLIC_GSC_VERIFICATION`; submit sitemap **SATU URL** + rotasi URL Inspection 20 halaman prioritas + 4 laporan wajib mingguan + rujukan dashboard `/webmaster` & automasi `seo:ping`/`seo:google`.
- **robots.txt** — petunjuk operasional GSC eksplisit di komentar (submit cukup indeks; 18 seksi diambil otomatis; cadence mingguan).
- **README** — peta `docs/` + seksi analitik menaut playbook; **ROADMAP-99** footer v1.72.0; **STATE.md** seksi 4 diperbarui.

### 🐛 Fixed
- **STATE.md "Versi aplikasi" tertinggal di v1.70.0** (stale sejak Task 103 — rilis berjalan sudah v1.71.0) → disinkronkan ke versi berjalan; pola drift yang sama pernah jadi bug versioning v1.40.2 — kini bagian ritual QA tiap rilis.
- **Komentar robots.txt "indeks + 16 seksi" stale** (18 seksi sejak Task 103) → dikoreksi.

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint` **0 temuan** · `npm run ver:gen` **96 rilis, v1.72.0** · `npm run test:v5menu` **PASS** · build smoke **SUKSES** (PP_SMOKE_BUILD=1 + PP_PRERENDER_LIMIT=60) · grep residu versi lama pada dokumen status **nol** — murni perubahan dokumen + metadata versi.

---
<a id="v1-71-0"></a>

## ✨ [1.71.0] — 2026-12-20 — 🧭 "Jelajah Layanan — Menu Layanan Sinkron Katalog PP-XXXX" (Task 103)

Permintaan owner ("**updates menu layanan harusnya kan kita bisa pilih dimana mencari layanan yang baru kamu buat itu, tolong syncronkan menu sayang god mode tier max**"). 2.306 halaman katalog v5 (PP-XXXX) kini TERJANGKAU dari menu layanan — pengunjung memilih kategori & provinsi; nol URL lama berubah, +66 URL baru.

### ✨ Added
- **Browser interaktif "Katalog Terbaru — 2.306 Layanan (Kode PP-XXXX)"** di `/layanan#katalog-pp` (`src/app/layanan/katalog-v5-browser.tsx`): pencarian debounced 250 ms (nama + kode item), filter kategori (25), filter provinsi (38 + Nasional), sort (populer/harga ↑↓/nama A–Z), hasil batch 24 + tombol "Muat lagi", state kosong dgn reset, state error dgn coba-lagi — animasi hover compositor-only, hormat prefers-reduced-motion, target sentuh 44px, `aria-live` status.
- **Endpoint data slim `GET /api/katalog-v5`** (force-static, cache `max-age=86400 + stale-while-revalidate=604800`, pola katalog-merger-data v1.46.0): 2.306 item bentuk slim ±400 KB raw / ±90 KB gzip diambil ON-DEMAND saat interaksi pertama — muatan awal /layanan tetap 24 item unggulan nasional (props RSC deterministik, nol hydration mismatch, LCP/TBT tak tersentuh).
- **65 hub statis SEO baru** (satu sumber kebenaran `src/lib/katalog-v5-hubs.ts` — semua angka turunan index.json, nol duplikasi data):
  - `/layanan/katalog-pp` — indeks MASTER: 25 kartu kategori (dgn harga terendah per kategori) + 39 lokasi + 3 langkah "Cara Menemukan Layanan" + JSON-LD CollectionPage + BreadcrumbList + ItemList 25 kategori.
  - `/layanan/kategori-pp/<folder>` ×25 — daftar lengkap item kategori (nama, kode PP-XXXX, provinsi, harga), rentang harga, provinsi yang dicakup + tautan silang 39 lokasi & 25 kategori + JSON-LD CollectionPage/ItemList(100).
  - `/layanan/lokasi/<slug>` ×39 — 38 provinsi + "Nasional (Se-Indonesia)" (482 layanan): JSON-LD **Service + areaServed** (State + GeoCoordinates ISO 3166-2:ID dari PROVINCE_GEO; nasional = Country Indonesia) + **OfferCatalog 40 offer IDR** (pola HubPage wilayah v1.13.0) + tautan silang kategori/lokasi.
- **Sitemap seksi baru `layanan-v5-hubs`** (65 URL: 1 master + 25 kategori + 39 lokasi, priority 0.8-0.9) + **SITEMAP_SECTION_IDS 17→18**; sitemap index otomatis.
- **Menu tersinkron di semua permukaan**: header mega-menu desktop & mobile +2 entri ("Katalog Baru — 2.306 Layanan" → /layanan/katalog-pp · "Cari Layanan per Provinsi" → /layanan/katalog-pp#lokasi); chip statis no-JS 25 kategori + 39 provinsi di /layanan; footer.

### 🐛 Fixed
- **Bug laten SEO: seksi sitemap `layanan-v5` TIDAK PERNAH terdaftar di robots.txt** sejak katalog v5 dirilis v1.69.0 (16 seksi terdaftar, 17 nyata) — 2.306 URL tak terindikasi di robots. Kini robots.txt memuat 1 index + **18 seksi** (termasuk `layanan-v5.xml` + `layanan-v5-hubs.xml` baru); PLATFORM_STATS.sitemapSections 16→18.
- **Label jumlah halaman stale**: header "Semua Layanan — 1.500+" & footer "Semua 1.000+" (angka era katalog lama) → **12.300+**; stat /layanan "Total halaman layanan" kini grand-total **12.335+** (katalog v1 9.029 + v2 500 + v3 500 + v5 2.306) — sebelumnya hanya menghitung dataset lama.

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint` **0 temuan** (10 file tersentuh).
- **`scripts/verify-v5-menu.ts` PASS** (npm run test:v5menu): partisi kategori 25 & lokasi 39 = 2.306 (nol bocor), slug/href konsisten `v5Slug`/`v5LokasiSlug`, PROVINCE_GEO lengkap utk 38 provinsi, 24 unggulan valid & unik & nasional, slim 2.306 valid ±407 KB, filter client = count data, anti-tabrakan route (slug rata; katalog-pp tak tertelan resolver).
- **Build smoke SUKSES** (PP_SMOKE_BUILD=1 + PP_PRERENDER_LIMIT=60): 1.543 halaman, `.next` 3,1 GB; artefak baru ter-emit: katalog-pp.html, route kategori-pp/lokasi, api/katalog-v5, sitemap/layanan-v5-hubs.xml **65 URL**.
- **Runtime produksi** (`next start`): 200 OK ×8 (/, /layanan, /layanan/katalog-pp, kategori-pp ×2, lokasi ×3, /api/katalog-v5 = 2.306 item JSON) + **404 benar** utk `/layanan/kategori-pp/tidak-ada` & `/layanan/lokasi/tidak-ada` + regresi `/layanan/nib` & `/layanan/pt-perorangan-aceh` 200; nol `NaN`; `"undefined"` di HTML hanya marker internal RSC `$undefined` (bukan konten).
- **Browser E2E (agent-browser)**: initial grid 24 unggulan → pilih kategori "Badan Usaha & Pendirian" → "Menampilkan 24 dari 469" → Muat lagi 24→48 → pencarian "halal" 154 hasil; state kosong (kombinasi filter + "merek") pesan reset muncul; mega-menu berisi 2 entri baru (total 20 item), klik navigasi → /layanan/katalog-pp (title benar); menu mobile accordion +2 entri; **nol error konsol** di semua halaman uji.

### 📚 Docs
- WORKLOG Task 103 · STATE §4o · README (menu layanan & arsitektur hub jelajah) · ROADMAP-99 footer versi.

---
<a id="v1-70-0"></a>

## ✨ [1.70.0] — 2026-12-20 — 🧹 "Menyatu Sempurna — Sapu Bersih Bug Katalog v5, Animasi Menyatu & Penguat CI" (Task 102)

Perburuan bug full-scope atas permintaan owner ("**fix semua bug yang ada, fix semua dan sempurnakan juga poles dengan animasi agar indah websiteku sayang please readme dan worklog super sempurnakan dengan sangat details god mode tier max**"). Nol perubahan URL — seluruh 11.898 URL terindeks aman; katalog v5 (2.306 halaman PP-XXXX) menjadi fokus penyucihan data.

### 🐛 Fixed
- **412 judul SEO terpotong** di katalog v5 — pola `"X di | pusatperizinan.com"` (nama wilayah hilang di `<title>`, warisan generator HTML lama; contoh: `Pendirian Perseroan Perorangan di | pusatperizinan.com` kini `Pendirian Perseroan Perorangan di Kepulauan Bangka Belitung | pusatperizinan.com`). Dibangun ulang utuh dari `name` resmi → index.json + file konten sinkron.
- **1.986 meta description terpotong keras** di batas 160 char — ekor menggantung `"…dan seluruh."`, `"…Konsultasi"`, `"…Harga mulai."`, `"…kabupaten di."`, `"…com, mencakup."` (warisan generator lama). Deskripsi dibangun ulang **deterministik via tangga template 6 tingkat** (selalu ≤160 char, kalimat utuh, kata kunci di depan, tahun 2026, harga `mulai RpX`, brand, provinsi) — 1.824/1.824 halaman wilayah kini menyebut provinsi; 320 deskripsi sehat dipertahankan apa adanya.
- **4.039 tautan terkait "Se-kategori" menunjuk 26 slug hantu** (target tak punya halaman di seluruh situs — 404: `pendirian-pt`, `pendirian-pt-pma`, `pendirian-pt-umum`, `pendirian-cv`, `halal-reguler`, `halal-self-declare`, `halal-logistik`, `pengukuhan-pkp`, `pelaporan-lkpm-berkala`, `pbg-rumah-sederhana`, `slf-rumah-usaha`, `hgu-pemberian-perpanjangan`, `perizinan-angkutan-online-kupaj`, `apostille-legalisasi-dokumen`, `kite-kawasan-berikat`, `laporan-keberlanjutan-esg`, `ulog-uji-laik-operasional-game`, `perizinan-spklu`, `legal-due-diligence`, `perjanjian-kerjasama-bisnis`, `akta-jual-beli-saham`, `merek-dagang-1-kelas`, `merek-jasa-1-kelas`, `merek-umkm`, `merek-internasional-madrid`, `paket-legalitas-kreator-konten`). Diganti slug v5 se-folder nyata (deterministik FNV-1a, tanpa self/duplikat) — audit ulang **0 tautan mati**.
- **Tiga tautan mati lintas-situs**: pencarian populer "Sertifikasi Halal" → `/layanan/sertifikasi-halal` (404) kini `/layanan/halal`; `src/app/dpa/page.tsx` (2 titik) & `src/app/newsroom/page.tsx` `/privasi` (404) kini `/kebijakan-privasi` — hasil audit crawler 858 tautan internal unik: **nol mati**.
- **Manifest `halaman-layanan/hasil-produksi.csv` diregenerasi** sinkron dgn data baru (judul & jumlah kata per slug).

### ✨ Added
- **CI guard disk-kecil `PP_PRERENDER_LIMIT=<N>`** (src/lib/build-limits.ts, diwire ke 2 route monster: catch-all `/layanan/*` ~3.5rb path & `/kbli/*` 1.580 path): smoke build di runner disk kecil memotong daftar prerender per-route; slug di luar potongan tetap hidup on-demand (`dynamicParams = true` + ISR 300 s) — URL/metadata/sitemap tak berubah. **Tanpa knob → build rilis penuh byte-identik**.
- **Mode smoke `PP_SMOKE_BUILD=1`**: skip `output: standalone` (salinan node_modules ±2-3 GB) + validasi standalone postbuild — `next start` biasa tetap bisa diuji; untuk rilis Hostinger standalone tetap default.
- **Bahasa gerak menyatu ke seluruh halaman layanan** (perintah owner "poles dengan animasi"): `Reveal` (IO + CSS compositor-only ~1 KB, once, hormati `prefers-reduced-motion`) kini membungkus hero/fitur/syarat/timeline/FAQ/sidebar **halaman katalog v1** (`layanan/[...slug]/page.tsx`) & **HubPage** (breadcrumb, hero stagger, kartu anggota `hover:-translate-y-1`, FAQ, chip kota) — menyatu dengan katalog v5 & landing (satu bahasa: durasi 0,6 s, ease `cubic-bezier(0.22,1,0.36,1)`, stagger 0,08 s, rise 24 px).
- **Micro-interaksi CTA**: `active:scale-[0.98]` pada semua tombol WhatsApp/Form Konsultasi (compositor-only) + aturan reduced-motion menetralisirnya (WCAG 2.3.3) + `html { scroll-behavior: smooth }` motion-safe utk anchor `#harga`/`#faq`.
- **Validasi HTML `<ul>/<ol>`**: anak Reveal dalam list kini `as="li"` (li anak langsung — menghapus div ilegal dalam ul/ol); timeline dalam div tetap tanpa `as`.

### 🧪 QA
- `tsc --noEmit` **0 error** · `eslint .` **0 temuan** · build produksi `next build --webpack` **SUKSES** (smoke mode, 1.553 halaman prerender, .next 3,1 GB).
- **Audit data 5 lapis** (skrip scripts/audit-*.mjs): slug duplikat 0 · index↔file 2.306↔2.306 sinkron · field wajib lengkap (h1/name/price/sections/termasuk) · hemat% vs harga konsisten · dangling-scan semua field teks — bersih.
- **Crawler runtime 144 URL lintas segmen** (beranda, statis, v5 40+26 folder, katalog lama, v2/v3, kbli, glosarium, hub, biaya/syarat/bandingkan, sitemap/robots/feed/llms): nol 500 · nol `undefined`/`NaN` bocor · nol title kosong di HTML · 404 test 3/3 benar.
- **Audit tautan internal 858 URL unik** dari 24 halaman kunci: **nol mati** (sebelumnya 4 target 404).
- **Agent-browser 5 tipe halaman** (beranda, detail v1, hub, v5, kbli): nol error konsol · nol error halaman · reveal menyala saat scroll (beranda 133 elemen di bawah lipatan terungkap bertahap; hub 41/3; detail v1 24/4; v5 73/5) · `scroll-behavior: smooth` aktif.
- Suite regresi hijau: verify-roadmap **PASS** (105 langkah, 13 fase) · verify-reminders **82 PASS/0 FAIL** · verify-onboarding **115 PASS/0 FAIL** · verify-followup **PASS** · verify-glossary **PASS (214 istilah)** · verify-prisma-contract **PASS** · `prisma db verify` **PASS (38 tabel)**.
- Sitemap: `/sitemap/layanan-v5.xml` **2.306 entri** · `/api/og` PNG 1200×630 · `/api/health` ok (DB terkoneksi) · robots.txt & llms-full.txt utuh.

### 📚 Docs
- **README.md disempurnakan** (super detail): arsitektur katalog v5, dua knob CI baru, panduan audit data & perbaikan, bahasa gerak menyatu, tabel QA.
- WORKLOG **Task 102** (super detail, bukti per langkah) · STATE.md seksi 4 · ROADMAP-99 footer versi · ver.json regen (94 rilis).

---

<a id="v1-69-0"></a>

## 💰 [1.69.0] — 2026-12-18 — 💵 "Payroll Internal — ERP Payroll & Keuangan Internal" (Task 101)

ROADMAP-99 langkah 101 PENUH (FASE 13 "Company OS" — modul ERP kedua) + audit bug menyeluruh atas permintaan owner ("sempurnakan batch berikutnya … fix semua bug yang ada"). Kontrak skema dikelola repo ini; modul hidup bersama rilis dashboard **pusatperizinan.web.id v1.5.0**.

### ✨ Added
- **Kontrak skema langkah 101** (`contract.prisma` +3 model, **35 → 38 model**, hash-gate sinkron pola Task 77): `PayrollPeriod` (tahun+bulan `@@unique`, siklus **forward-only** DRAFT → APPROVED → PAID, approvedBy/approvedAt/paidAt) · `Payslip` (period+employee `@@unique`, `slipNo` unique `PS-<tahun>-<bulan>-NNN`, baseAmount *snapshot* `salaryBase` HRIS, bonusAmount bonus tim, commissionAmount komisi afiliasi langkah 77, deductionAmount potongan, totalAmount **dihitung server** = pokok+bonus+komisi−potongan) · `InternalExpense` (occurredOn, 8 kategori OPERASIONAL/SEWA/UTILITAS/PAJAK_INTERNAL/MARKETING/ALAT/GAJI/LAINNYA, amount, receiptUrl tautan bukti).
- **Modul dashboard `ERP · Payroll`** (repo saudara v1.5.0): 5 kartu ringkasan · tabel 24 periode · generate slip **idempoten** dari karyawan AKTIF (skip yang sudah ber-slip; catatan otomatis bila gaji pokok belum di-set) · edit bonus/komisi/potongan hanya pada DRAFT (setelah APPROVED → 409 terkunci) · APPROVE wajib ≥1 slip · PAID menandai paidAt serentak periode + slip · biaya operasional catat/edit/hapus dgn tautan bukti · **arus kas keluar 12 bulan** (gaji PAID + biaya internal) · ekspor CSV slip.
- **API `/api/admin/payroll`** (GET/POST/PATCH/DELETE) ber-RBAC `hasRole` OWNER/ADMIN/MANAGER server-side (pola Task 78) + `AuditLog` di tiap tulis — prasyarat langkah 105 Company OS.
- **Bonus infra dashboard**: generator `scripts/ver.json` (`npm run ver:gen`, pola Task 76) — ver.json kini mirror 1:1 `version.ts`, kelas drift manual dihapus.

### 🧪 QA
- Audit bug menyeluruh kedua repo atas permintaan owner — **NOL bug pada basis berjalan**: `tsc --noEmit` 0 & `eslint .` 0 (kedua repo) · verify-roadmap PASS (105 langkah) · verify-reminders 82 PASS · verify-onboarding 118 PASS · verify-followup PASS · smoke-prisma8 PASS · smoke-hris 28 PASS · kontrak sha256 identik kedua repo (`2a0154f2…`).
- QA baru dashboard: smoke E2E `scripts/smoke-payroll.mjs` **47 PASS / 0 FAIL** (RBAC 401, duplikat periode 409, bulan invalid 400, generate idempoten, no slip unik & berurut, total server, nilai negatif aman, kunci pasca-APPROVED, PAID forward-only, arsip tak terhapus, arus kas, biaya validasi, cascade cleanup, audit berjejak 23 entri) + E2E browser (login → tab Payroll → buat periode → detail → hapus DRAFT → console bersih).
- `prisma contract emit` + `db init` + `db sign` + `db verify` PASS — 38 tabel nyata di PostgreSQL embedded.
- FIX QA tercatat: TS typing `nextSlipNo` (cursor facade `AnyRecord[]`) & tipe respons callApi; dev server sandbox restart demi memuat delegasi baru (bukan bug kode); artefak QA lintas-run dibersihkan penuh + smoke kini membersihkan periode QA otomatis.

### 📌 Roadmap
- **Langkah 100 (ERP HRIS) dicentang PENUH** bersama rilis ini — modul hidup sejak dashboard v1.4.0 (kontrak 4 model + UI + smoke 28 PASS + E2E browser); anotasi bukti ditulis di ROADMAP-99.md.
- Progres roadmap: **58/105** penuh + 1 parsial (75) — footer dihitung mesin `verify-roadmap.mjs`.

<a id="v1-68-0"></a>

## 🪶 [1.68.0] — 2026-12-18 — 🗓️ "Sinyal Kepatuhan — Reminder Kewajiban Bulanan via WhatsApp" (Task 100)

ROADMAP-99 langkah 19 PENUH: "Reminder kewajiban bulanan via WhatsApp — nilai nyata tiap bulan → retensi MRR naik". Setiap tanggal 1–10, pendaftar trial KepatuhanPRO dan subscriber menerima KALENDER KEPATUHAN bulan berjalan — bukan jualan, tapi nilai yang diharapkan tiap bulan.

### ✨ Added
- **Engine `src/lib/obligations.ts`** (server-only): kalender kewajiban deterministik `buildMonthlyCalendar(tahun, bulan)` — LKPM bulanan s.d. tgl 10 (PP 5/2021 Pasal 39 + SE BKPM 6/2021) · LKPM kuartalan mikro/kecil (10 Jan/Apr/Jul/Okt) · setor PPh 21/23/4(2) ±10 hari kerja · SPT Masa PPh ±20 hari kerja · SPT Masa PPN s.d. akhir bulan (UU PPN 16B) · PPh Final UMKM 0,5% tgl 15 (UU HPP 15C + PP 55/2022) · BPJS Kesehatan tgl 15 (Peraturan BPJS Kesehatan 1/2014) · SPT Tahunan OP 31 Maret & badan 30 April — tanggal konkret dihitung per bulan; hitungan hari kerja Mon–Fri dinyatakan jujur tanpa kalender libur nasional (pesan menyuruh cek kalender DJP).
- **Pool penerima retensi MRR**: Lead `source="trial-kepatuhanpro"` (≠ CLOSED_LOST — pipeline v1.54.0) + Subscriber ber-WA; dedupe per nomor ternormalisasi (pola `normalizeWaDigits`), lead-MRR diprioritaskan.
- **Anti-spam 3 lapis**: jendela kirim tgl 1–10 · satu pesan per bulan per nomor (state `.data/reminder-bulanan-state.json` atomik tmp+rename — TANPA model Prisma baru) · kap 25 per denyut; stoplist `stopReminder()` untuk balasan "BERHENTI".
- **Pengirim gateway WA** (Fonnte/Wablas via Mission Control → Notifikasi) env-gated fail-closed — tanpa gateway: rencana dihitung, `skippedNoChannel` dilaporkan, NOL attempt; tiap attempt → `NotificationLog` (source `reminder-bulanan`).
- **Wiring**: denyut menyatu detak jantung (scheduler) · `GET/POST /api/cron/reminders` (Bearer `CRON_SECRET`, pola P-01/P-02) · tier cron di `ROUTE_TIERS` · dokumentasi `.env.example` + jadwal cron harian yang disarankan.
- **Kontrak skema FASE 13 langkah 100 masuk repo ini**: +4 model ERP HRIS — `Employee` (profil/kontrak/jabatan/struktur tim; NIK & NPWP ditandai data pribadi sensitif UU PDP), `AttendanceRecord` (absensi, @@unique employee+date), `LeaveRequest` (cuti UU 13/2003, siklus PENDING→APPROVED/REJECTED), `EmployeeDocument` (arsip dokumen + kedaluwarsa) → **35 model**; dijalankan bersama rilis dashboard `pusatperizinan.web.id` v1.4.0 (hash-gate sinkron pola Task 77).

### 🐛 Fixed
- **Drift PLATFORM_STATS.prismaModels**: klaim "30 model" padahal nyata 31 sejak `ClientUser` v1.63.0 tidak pernah dihitung — kini 35 (31 + 4 HRIS); daftar model di README dilengkapi.

### 🧪 QA
- Suite baru `scripts/verify-reminders.ts` (`npm run test:reminders`): **82 PASS / 0 FAIL** — kalender deterministik (Des/Jan/Mar/Apr 2026-2027, fakta tenggat & kuartalan), hari-kerja Mon–Fri + kabisat Februari, render (item, dasar hukum, CTA wa.me, keluar BERHENTI, tanpa undefined/NaN), plan 11 skenario (jendela, dedupe, stoplist, kap 25, prioritas MRR), state IO (roundtrip, korup, versi asing, stoplist), wiring 6 file, integrasi DB fail-closed (di luar jendela → nol attempt).
- Kontrak: `prisma contract emit` OK (35 model) · `db init` + `db sign` + `db verify` PASS (35 tabel nyata, termasuk 4 HRIS).
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · `ver.json` regen (`v1.68.0, 92 rilis, models 35`).

---
<a id="v1-67-0"></a>


## 🪶 [1.67.0] — 2026-12-18 — 🏢 "Company OS — ERP & CRM Seluruh Karyawan" (Task 98)

Peta jalan diperluas **99 → 105 langkah**: FASE 13 baru "ERP & CRM Seluruh Karyawan (Company OS)" — langkah 100–105. Menjawab pertanyaan owner: sistem manajemen untuk **seluruh karyawan = ERP**; manajemen lead & pelanggan = **CRM** — yang sudah lama masuk peta lewat FASE 8 "Ops, CRM & Automasi Internal" (langkah 61, 65, 66, 87). ERP belum punya satu pun langkah — kini dilengkapi.

### ✨ Added
- **FASE 13 — ERP & CRM Seluruh Karyawan** di `ROADMAP-99.md` (langkah 100–105): ERP HRIS & Organisasi (100) · ERP Payroll & Keuangan Internal (101) · ERP Operasi & Dispatch Order (102) · ERP Pengetahuan & SOP Karyawan (103) · CRM Akun Korporat (104) · Company OS satu atap dgn RBAC + audit trail (105) — modul hidup di dashboard `pusatperizinan.web.id` (arsitektur Task 75); repo ini tetap pemilik kontrak skema ber-hash-gate (pola Task 77).
- Sinkronisasi peta: badge header **Total Langkah 105 · Fase 13** · Strategi 3 Horison H3 memuat fase 13 + fokus "ERP & Company OS" · Tabel B Q4 memuat langkah 93–105 + indikator "ERP & CRM seluruh karyawan" · catatan ekspansi di seksi "BACA INI DULU" butir 5.
- **Suite QA baru `scripts/verify-roadmap.mjs`** (nol dependency) — penjaga integritas ROADMAP-99.md: kontinuitas nomor, badge/rentang fase/footer = kotak nyata, anotasi rilis wajib.

### 🐛 Fixed
- **Drift hitungan progres roadmap** (tertangkap penjaga baru): footer mengklaim "57/99" lalu "58/99 penuh" padahal kotak centang nyata **55 ✅ + 1 ⏳ parsial** — dikoreksi; kini footer dihitung dan dijaga mesin, bukan manual.
- **5 langkah ✅ tanpa anotasi rilis** (#23, #24, #26, #27, #62) dilengkapi anotasi historis terverifikasi dari WORKLOG/CHANGELOG (v1.5.0 "SEO Titan" Task 21 · v1.15.0 "Mesin Kepercayaan") — sesuai aturan "Dokumen hidup: centang + bukti di samping item".
- Footer roadmap masih menulis "v1.65.0" padahal aplikasi berjalan v1.66.0 — ikut tersinkron.

### 🧪 QA
- `node scripts/verify-roadmap.mjs` **PASS**: 105 langkah · 13 fase · kontinuitas 1..105 tanpa bolong/duplikat · badge = hitungan nyata · 13 rentang FASE cocok isinya · nol langkah yatim · footer 55/105 + 1 parsial = kotak nyata · 55 ✅ + 1 ⏳ beranotasi.
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · `ver.json` regen dari single source of truth (`npm run ver:gen`).

---
<a id="v1-66-0"></a>

## 🪶 [1.66.0] — 2026-12-18 — 📬 "Sambutan Otomatis — Onboarding Email 5 Langkah" (Task 97)

ROADMAP-99 langkah 18 PENUH. Melunasi janji yang sudah lama tampil di landing (EmailCourse: "Materi Hari 1 sedang meluncur ke email Anda") namun sebelumnya TIDAK PERNAH dikirim — kini mesin onboarding email otomatis benar-benar mengirim seluruh kurikulum 7 hari + bonus, dengan audit kepatuhan gratis sebagai hook CTA tiap email.

### ✨ Added
- **`src/lib/onboarding.ts` — mesin onboarding server-only**: kurikulum **5 email** (roadmap) yang mengirim SELURUH 7 hari materi janji UI EmailCourse + bonus Hari 8 (superset — janji UI tetap 100% benar); jadwal `delayDays` 0/1/3/5/7; render text+HTML inline-styled; anti-spam `MIN_GAP` 20 jam antar email; retry backoff 6 jam; kap `MAX_PER_SWEEP` 25 email/denyut; satu email per subscriber per denyut (backlog menetes aman).
- **Pengirim Resend env-gated** (pola `notify.ts`): tanpa `RESEND_API_KEY` mesin tetap menyusun rencana & mencatat (fail-closed) — TIDAK mengirim, TIDAK pernah melempar error ke jalur pendaftaran (`startOnboarding` fire-and-forget dari `POST /api/subscribe`).
- **State `.data/onboarding-state.json`** atomik tmp+rename (pola `coupons.ts`) — TANPA model Prisma baru (kontrak `contract.prisma` ter-hash-gate lintas repo); audit trail tiap attempt ke `NotificationLog` (source `email-course`).
- **`GET /api/unsubscribe?e=`** — berhenti 1 klik (janji UI), redirect 307 ke halaman konfirmasi; **anti user-enumeration** (respons identik untuk email tak dikenal); sweep menghormati unsub seketika.
- **`/berhenti-kursus`** — halaman konfirmasi noindex/nofollow + janji "daftar lagi kapan saja"; re-pendaftaran eksplisit via form = konsen baru (kursus mulai ulang).
- **`GET/POST /api/cron/onboarding`** — pemicu sweep eksternal (pola P-01/P-02: Bearer `CRON_SECRET`, fail-closed 401; kompatibilitas admin cookie); terdaftar tier `cron` di tabel terpusat.
- **Detak jantung diperluas** (`scheduler.ts`): sweep onboarding denyut sama dgn follow-up & recovery — try/catch terpisah, kegagalan tidak pernah mengganggu denyut berikutnya.
- **Bonus PDF nyata** `public/checklist-47-izin.pdf` — Template Checklist 47 Izin per Sektor (8 sektor) dari item katalog NYATA situs (NIB, Halal BPJPH, PIRT, BPOM MD/ML, PKRT, SBU+SIUJK, PBG, SLF, SPPL/UKL-UPL/AMDAL, PPIU/PIHK/BPW/TDUP, RPTKA/KITAS, PSE, ISO, HAKI, dst.); generator reproducible `scripts/gen-checklist-47.py` (ReportLab, 4 halaman A4) — janji UI "Bonus Hari ke-8: Template Checklist 47 Izin per Sektor (PDF)" kini TERPENUHI.

### 🔧 Changed
- `POST /api/subscribe` memicu `startOnboarding()` (fire-and-forget) setelah upsert — kontrak respons API tidak berubah.
- `scheduler.ts` + komentar header diperluas menyebut sweep onboarding.
- `src/lib/api-rate-limit.ts`: rute baru di-tier-kan (`/api/cron/onboarding` cron, `/api/unsubscribe` read).

### 🧪 QA
- **`scripts/verify-onboarding.ts`** QA suite baru: **118 PASS · 0 FAIL** — kurikulum (paritas judul dgn komponen UI, coversDays 1-7 utuh), render (token, tautan valid origin/wa.me, unsubscribe link, anti undefined/NaN), jadwal planSweep deterministik (delay, MIN_GAP, backoff, backlog, kap, urutan stabil, entry rusak), state IO (roundtrip, korup, versi asing, unsub), wiring file, aset PDF, + integrasi DB ringan (startOnboarding nyata → NotificationLog failed dgn alasan → reset re-subscribe → cleanup).
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · build compile-mode SUCCESS (rute `/berhenti-kursus` terdaftar).
- E2E dev-server: POST subscribe → state dibuat + WA ternormalisasi 0812→62 + attempt Hari 1 dicatat failed `RESEND_API_KEY` (fail-closed) → unsubscribe 307 → state unsub → cron tanpa auth 401 / Bearer salah 401 / Bearer benar 200 `skippedNoKey` & `channelReady:false` → backoff 6 jam menghormati (anti spam) → `/checklist-47-izin.pdf` 200 `%PDF-` → semua data uji dihapus (subscriber, NotificationLog, state).
- Regresi 12 suite repo hijau: smoke-prisma8 · verify-followup · verify-recovery · verify-kabkota (516 entri) · verify-glossary (214) · verify-comparisons (78) · verify-order-cta · verify-rich-content · verify-wilayah-schema · verify-content-os 9/9 · verify-rag 34/34 · verify-order-coupon · verify-prisma-contract.

### 📚 Docs
- ROADMAP-99 langkah 18 dicentang (58/99 penuh + 1 parsial); WORKLOG Task 97; STATE.md; README seksi onboarding; `.env.example` komentar kanal email kursus.

---

<a id="v1-65-0"></a>

## 🪶 [1.65.0] — 2026-12-18 — 🧠 "Asisten Perizinan RAG" (Task 96)

ROADMAP-99 langkah 54 PENUH. Chat AI RIZKI dinaikkan dari retrieval katalog sederhana (6 layanan keyword, era 2.0) menjadi **Asisten Perizinan RAG penuh**: setiap pesan pengguna di-retrieve terhadap korpus pengetahuan situs dan sumber terpilih disuntikkan ke prompt dengan sitasi — jawaban bersumber dari data server, bukan halusinasi.

### 🛍️ Added
- **`src/lib/rag.ts` — engine RAG server-only**: korpus 2.791 dokumen = 1.018 layanan orderable (PACKAGES 18 + KATALOG_V2 500 + KATALOG_V3 500, filter harga > 0) + 1.559 kode KBLI 2025 (judul/deskripsi/cakupan/keywords via KBLI_PAGES) + 214 istilah glosarium (term/abbr/en/definisi inti); indeks in-memory lazy singleton per proses — nol IO, nol biaya API, pemanasan ±ms.
- **Retrieval deterministik**: tokenizer Indonesia (stopword domain) + kamus sinonim kurasi 100+ entri (skincare→kosmetik/BPOM, kafe→kedai minuman, haji→PPIU/PIHK, dll) + token pendek domain (pt/cv/nib/oss/pbg/slf/iso/sni) + toleransi typo Levenshtein ≤1 (token ≥5 huruf, judul) + bonus frasa; tie-break urutan korpus stabil → kueri sama = hasil identik. Latensi terukur: rata-rata 10,0 ms, terburuk 14,2 ms (20 kueri probe).
- **Chat RIZKI 3.0** (`POST /api/chat`): blok `=== SUMBER PENGETAHUAN SERVER (RAG) ===` per giliran berisi 8 layanan + 6 KBLI + 4 glosarium paling relevan (kode, harga, durasi, slug, link order server-truth) + 6 ATURAN GROUNDING — WAJIB kutip sumber `[Sx]/[Kx]/[Gx]`, dilarang mengarang kode KBLI/harga/slug di luar blok; prompt era 2.0 "MODE AGEN PENJUALAN" diperluas (bukan diganti) — perilaku sales & penangkapan lead tetap.
- **`scripts/verify-rag.ts`** — QA suite baru: 34 asersi PASS (integritas korpus, kode KBLI unik 1.559/1.559, kualitas retrieval 8 kueri populer perizinan, kontrak blok grounding, sanitizer 4 jalur, determinisme, latensi).

### 🔧 Changed
- `POST /api/chat`: `buildCatalogBlock()` era 2.0 diganti `buildRagBlock()` dari rag.ts; sanitisasi balasan diperluas `sanitizeSourceLinks()` (link /checkout + /kbli + /glosarium) + `sanitizeKbliCodes()` (kode berkonteks); header route & komentar di-update ke era RIZKI 3.0 — kontrak respons, rate limit, lead capture, dan penyimpanan ChatMessage TIDAK berubah.

### 🔒 Security (anti-halusinasi 4 lapis)
- (1) Grounding rules di system prompt; (2) link `/checkout?paket=` tervalidasi PACKAGES/katalog (warisan v1.45.0); (3) **BARU**: link `/kbli/{slug}` & `/glosarium/{slug}` tervalidasi slug-set resmi — slug fiktif dipangkas menjadi teks biasa (pengunjung tak pernah menerima rujukan 404); (4) **BARU**: kode KBLI berkonteks ("KBLI 99999" / "kode KBLI: 99999") wajib ada di 1.559 kode resmi — kode fiktif diganti "dari tim kami", angka tanpa konteks (harga, pajak) tak tersentuh.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint` 0 temuan pada file ubahan · build compile-mode SUCCESS · **verify-rag.ts PASS 34/34** · E2E dev-server: chat "jualan skincare online dari rumah" → jawaban bersitasi [G1]/[K2]/[S1] dgn rekomendasi BPOM + KBLI; chat "berapa harga pendirian PT" → harga server-truth Rp 4.550.000/650.000 + sitasi [S1][S2]/[G2]; sanitizer: kode fiktif 99999 dilucuti, link slug palsu dipangkas, link & kode nyata utuh.
- FIX QA suite stale: `verify-order-cta.ts` menuntut `strategy afterInteractive` yang sudah tidak ada sejak Task 80 (v1.49.0 — loader GA4/Clarity kini fail-closed di belakang consent dgn `lazyOnload`) → checker disinkronkan (lazyOnload + gating persetujuan cookie) dan suite kembali PASS; regresi 11 suite repo hijau (smoke-prisma8, kabkota, glossary, comparisons, content-os, followup, recovery, rich-content, wilayah-schema, order-cta, order-coupon).

### 📚 Docs
- `STATE.md` seksi status baru (Task 95-96), ROADMAP-99 langkah 54 dicentang, README seksi fitur AI diperbarui ke era RAG.

---

<a id="v1-64-0"></a>

## [1.64.0] — 2026-12-18 — ⚖️ "Ketentuan Refund Berjenjang & Dewan Pakar" (Task 95)

Instruksi owner: lengkapi website dengan **Ketentuan Refund resmi** — paling cepat **45 Hari Kerja** (Tier 1) hingga paling lama **24 bulan kalender** (Tier 5, mandat lintas negara yang disepakati tertulis), dari hulu ke hilir dengan dasar hukum terverifikasi.

### 🛍️ Added
- **`/ketentuan-refund`** — halaman kebijakan pengembalian dana v2.1 FINAL: peta 5 tier (45 Hari Kerja / 90 Hari Kerja / 180 Hari Kalender / 12 bulan / 24 bulan), tahapan pekerjaan T0–T5, **naskah lengkap 14 pasal** (identitas, definisi, prinsip perhitungan, tier, nilai pekerjaan, biaya pihak ketiga, pembatalan/wanprestasi, prosedur klaim, force majeure, mandat lintas negara, sengketa, PDP, penutup), prosedur klaim 5 langkah, FAQ 6 Q&A (JSON-LD FAQPage sinkron), dan **dasar hukum terverifikasi** via JDIH/BPK per November 2026 (UUPK 8/1999, KUHPerdata, PP 80/2019 Pasal 69–74, Permendag 19/2026, UU 6/2023 + PP 28/2025 + Permeninves 5/2025, UU 25/2009, UU PPN Pasal 16B, UU 27/2022 PDP, Perpres 2/2021 Apostille, UU 24/2009 Pasal 31, Keppres 34/1981 + UU 30/1999, UU 31/1999 jo. UU 20/2001, PP 43/2015 jo. PP 61/2021; catatan Putusan MK 006/PUU-II/2004 & 126/PUU-XXIV/2026).
- **`/dewan-pakar`** — halaman role activation: 46 domain kepakaran lintas bidang (hulu ke hilir), 46 kursi spesialisasi hukum, protokol kerja 6 langkah, dan transparansi kapasitas (kerangka analisis, bukan klaim jumlah advokat nyata).
- Link **Ketentuan Refund** & **Dewan Pakar** di footer (COMPANY_LINKS + baris legal) dan entri `/sitemap/static.xml`.

### 🔧 Changed
- **`/garansi`**: klaim lama "refund maks. 7 hari kerja" diganti seluruhnya (metadata, JSON-LD, langkah klaim) menjadi pencairan mengikuti tier Ketentuan Refund (garansi disetujui = Tier 1, paling lama 45 hari kerja); tautan silang ke `/ketentuan-refund`.
- **`/syarat-ketentuan`**: seksi baru "Ketentuan Refund & Pengembalian Dana" (ringkasan tier + prinsip) dengan rujukan ke halaman lengkap.
- **Revisi instruksi owner (anti-janji refund cepat)**: SLA hari kerja di `/garansi` (3 hari) dan `/ketentuan-refund` (5 hari) kini eksplisit **hanya pemeriksaan administratif/konfirmasi penerimaan klaim** — ditandai BUKAN putusan refund dan BUKAN pencairan dana. "Putusan tertulis maks. 3 hari kerja" dihapus; keputusan tertulis dinyatakan mengikuti kompleksitas mandat dengan penjelasan rekonsiliasi pihak ketiga (instansi, notaris, PNBP, legalisasi). Pasal 9 ayat (2) ditambah kalimat pelindung yang sama; FAQ Tier 1 disederhanakan menjadi satu pemicu hitungan (Klaim Lengkap diterima).

### 🧪 QA
- `tsc --noEmit`: **0 error** repo-wide (setelah `prisma contract emit` di-generate).
- eslint pada 6 file ubahan: **0 temuan**.
- Dev server runtime: `/ketentuan-refund`, `/dewan-pakar`, `/garansi`, `/syarat-ketentuan` semua **HTTP 200**; verifikasi string konten (5 tier, 14 pasal, dasar hukum, footer link) **LOLOS**; tidak ada residu "7 hari kerja".
- `/sitemap/static.xml`: kedua rute baru tercantum.
- Revisi anti-janji refund cepat tervalidasi ulang: tsc 0 error, eslint 0 temuan, `/garansi` & `/ketentuan-refund` HTTP 200, penanda "BUKAN putusan refund dan BUKAN pencairan" tampil di kedua halaman, tanpa residu "Putusan tertulis maks".

### 📚 Docs
- Konsistensi pola: batas tier dinyatakan eksplisit sebagai batas layanan kontraktual (bukan tenggat undang-undang), tanpa penghangusan dana otomatis, tanpa pemotongan persentase default — sesuai mandat kepatuhan UUPK (klausula baku).

---

<a id="v1-46-0"></a>

## 🪶 [1.46.0] — 2026-12-14 — ⚡ "Hemat & Ramping — Selective Prerender, ISR & Webhook Penuh" (Task 77)

Eksekusi rencana optimasi hasil AUDIT ARSITEKTUR (P0–P2 + P3/P6) yang disetujui owner. Akar masalah: setiap build memprerender ±13.700 halaman (±29 GB artefak) hanya karena satu edit kecil, dan salinan deploy Hostinger menumpuk hingga storage >100 GB / inode 578 ribu. Rilis ini memangkas akar masalahnya di level kode: build hanya membakar inti SEO, halaman lain digenerate on-demand dengan ISR, payload halaman terberat dipecah, dan rantai konten CMS→publik ditutup penuh — **tanpa mengubah satu URL pun**.

### ⚡ Performance (P2 — selective prerender, inti penghematan)
- **`generateStaticParams` katalog `/layanan` dipangkas ±9.900 → ±1.300 path** (`src/app/layanan/[...slug]/page.tsx` + fungsi baru `getCoreSlugs()` di `src/lib/catalog/generators.ts`): build kini hanya membakar halaman induk layanan + sertifikasi (kind base), seluruh hub kategori/wilayah/kota (kind hub), dan 1.000 katalog v2/v3. Matriks wilayah/kota/VO/negara-sektor (±6.900 path, kontributor terbesar ±20 GB) kini **on-demand + ISR `revalidate = 300`** — permintaan pertama tetap membalas HTML penuh + metadata + JSON-LD (nol kehilangan kemampuan terindeks), lalu tersimpan cache dan menyegarkan tiap 5 menit.
- **Proyeksi ukuran build: ±29 GB → ±7–10 GB** (−65–75%); kebutuhan disk bebas build turun dari 35 GB ke ±8–10 GB — EDQUOT/kuota Hostinger tidak lagi tercapai oleh build. Terukur otomatis: script baru `scripts/build-report.mjs` (menempel di rantai `npm run build`) menulis `.next/build-report.json` berisi jumlah halaman diprerender per segmen + ukuran `.next`.
- **Index `/kbli` ramping ±700 KB → ringan** — 1.559 kartu tidak lagi dikirim sebagai props RSC dobel (HTML+RSC); data kini via endpoint statis baru `/api/kbli-index` (diprerender sekali, cache browser 1 hari) diambil `KbliBrowser` saat mount dengan skeleton loading. Jalur crawl dipertahankan: seksi baru "Jelajah 21 Seksi" server-rendered me-link halaman per kode; seluruh `/kbli/<slug>` tetap prerender penuh + sitemap.
- **`/katalog-merger` ramping ±2,6 MB (HTML+RSC dobel 1,3 MB) → shell ringan** — JSON union 1.559×500 kini via `/api/katalog-merger-data` (statis + cache 1 hari, fetch on-demand) dengan skeleton; hero, statistik, metodologi & JSON-LD Dataset tetap server-rendered.

### 🔒 Security
- **`/api/internal/revalidate` ber-whitelist seksi + logging** (temuan audit P-03): hanya path pada seksi konten resmi (root, layanan, blog, kbli, glosarium, katalog, paket, industri, biaya, syarat, bandingkan, panduan, lowongan, roadmap, testimoni, feed, sitemap) yang boleh direvalidate — Bearer yang bocor pun tidak bisa dipakai merusak cache path arbitrer (mis. `/api/*`); setiap panggilan dicatat (jumlah path + daftar) untuk audit trail.
- **Endpoint cron fail-closed** (temuan P-01): `/api/cron/followup` & `/api/cron/recovery` & `/api/cron/seo-ping` kini menolak (401/501) saat `CRON_SECRET` kosong — dulu terbuka tanpa secret; jalur admin cookie tetap hidup untuk tombol "Jalankan Sweep". P-02: header `Authorization: Bearer` kini jalur utama; `?secret=` masih diterima demi cron lama namun dicatat DEPRECATED di log (migrasi bertahap tanpa mematikan sweep berjalan).

### 🛠️ Fixed (P0)
- **Lockfile kini di-commit** (temuan P-08, severity High-ops): `.gitignore` tidak lagi menolak `package-lock.json`/`bun.lock`; lockfile riil ikut repo — dulu setiap `npm install` di server/CI menyelesaikan versi dependensi dari nomor rentang, sehingga build TIDAK reproducible (penyebab gagal acak di Hostinger) — kini daftar belanja terkunci.
- **Drift komentar `contract.prisma` kedua repo ditutup** (temuan I-11/P6): file kini **byte-identik** dengan dashboard (sha256 `299751c7…` sama di kedua repo): komentar role `AdminUser` diselaraskan ke daftar 7 role yang akurat, dan hitungan register MoEntry koreksi **19 → 17** (terukur langsung dari `MO_REGISTERS` di dashboard — bukan tebakan).
- **CI hash-gate kontrak dua arah** (P6): workflow `prisma8-migration.yml` kedua repo kini membandingkan sha256 `contract.prisma` repo ini vs repo pasangan (fetch raw.githubusercontent) — berbeda = CI gagal dengan pesan perbaikan; juga diperbaiki `pull_request.branches` yang sebelumnya rusak (`ain]`).
- **`.env.example` +2 variabel build** (`CSP_REPORT_ONLY`, `NEXT_CPU_COUNT`) sesuai temuan audit P0; komentar `prebuild-clean.mjs` diselaraskan dengan kebutuhan disk pasca-selective-prerender; komentar stale "148 kode" di `kbli/[...slug]` dikoreksi (temuan P-09).

### 🔗 Changed (P3 — receiver)
- Kontrak webhook revalidate tetap 1–50 path/batch (pengirim batch otomatis di sisi dashboard v1.2.0); respons kini memuat `rejected` untuk visibilitas path yang ditolak whitelist.

### 📊 Stats
- URL terindeks: 11.898 (tetap — **nol URL berubah**) · Halaman diprerender: ±13.700 → **±4.000** (proyeksi; terukur via build-report) · Model data: 30 · Sitemap seksi: 16 · Dependensi baru: 0.

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · `ver.json` regenerasi OK (v1.46.0, 70 rilis).
- **Build produksi penuh GitHub Actions (ubuntu, npm run build) = SUCCESS** — build-report terukur: **4.633 halaman diprerender** (/layanan 1.720 · /kbli 1.582 · /glosarium 215 · industri 162 · biaya 119 · syarat 119 · bandingkan 79 · katalog 32 · panduan 25 · sitemap 16), **ukuran .next akhir 14,7 GB** (dulu ±25-29 GB untuk ±13.700 halaman — −48%; cache 0 B karena pasca-build dibersihkan). Inti SEO utuh: /kbli 1.582, glosarium 215, landing, biaya/syarat/industri diprerender penuh.
- Smoke runtime lokal: `/kbli`, `/katalog-merger`, `/layanan/nib`, `/layanan/nib-jawa-barat` (matriks on-demand) = 200; `/api/kbli-index` 1.559 item; `/api/katalog-merger-data` 1.559×500; whitelist revalidate menolak `/api/stats` & traversal `../`, menerima `/blog` & `/layanan/nib`.
- Fix lanjutan pasca-push (Task 77): nama step CI hash gate dikutip — dulu `kanonik: repo` di dalam nama memecah parse YAML (workflow invalid → run gagal tanpa job).

---
<a id="v1-45-0"></a>

## 🛡️ [1.45.0] — 2026-12-13 — 🔒 "Perisai Publik — Keamanan, Anti-Drift & Sinkronisasi" (Task 76)

Mandat owner: fix semua bug di kedua repo, naikkan versi setiap update, rapikan dokumen. Audit keamanan & konsistensi menyeluruh menemukan 1 kredensial ter-commit, 5 endpoint tanpa batas, 1 kebocoran memori, 1 race condition, dan 12 ketidaksesuaian versi/dokumen — semuanya ditutup di rilis ini tanpa mengubah satu pun URL terindeks.

### 🔒 Security
- **Kredensial HRD literal dihapus dari kode publik** — `src/app/api/rekrutmen/final-test/route.ts` memuat fallback `key === "PPZ2026"` yang ter-commit: siapa pun bisa menarik seluruh data kandidat (nama, WhatsApp, jawaban — PII) via `GET ?key=PPZ2026`. Kini kunci HRD hanya dari env `REKRUTMEN_HRD_KEY` (minimal 12 karakter, diperiksa `timingSafeEqual`), tanpa fallback `ADMIN_PASSWORD`.
- **Rate limit 5 endpoint publik** (modul baru `src/lib/api-rate-limit.ts`, per-IP sliding window): `/api/chat` 10/menit, `/api/roadmap` 10/menit, `/api/license-checker` 8/menit, `/api/document-checker` 6/menit (semua AI berbiaya), `/api/indexnow` 10/menit (melindungi kuota IndexNow dari penyalahgunaan; dulu tanpa guard) — melewati batas = `429` + header `Retry-After`.

### 🛠️ Fixed
- **Race condition webhook pembayaran ditutup** (`src/lib/payment/orders.ts`): `applyOrderStatus` pola find→cek→update tidak atomik — dua webhook bersamaan (PAID vs EXPIRED) bisa saling menimpa (lost-update). Kini Compare-And-Set transaksional: update hanya jalan bila status DB masih persis sama dengan yang baru dibaca (baca ulang maksimum 3 kali).
- **Kebocoran memori `/api/chat`** — Map `conversations`/`sessionLangs` tidak pernah di-evict; server standalone long-run membengkak tanpa batas. Kini maksimum 400 sesi dengan eviction FIFO + refresh urutan.
- **Bug sintaks asli di trim riwayat chat** — `const trimmed = istory[0], ...history.slice(-20)];` (kurang `[` dan `h`) sudah benar menjadi `[history[0], ...history.slice(-20)]`.
- **`/api/version` `nextRelease` stale** (regresi kelas Task 66) — dulu hardcode `"v1.42.0"` saat versi berjalan 1.44; kini `nextRelease` turunan konstanta `NEXT_RELEASE_NOTE` di version.ts (anti-stale struktural).
- **`PLATFORM_STATS` dikoreksi** — `prismaModels` 15 → **30** (MoEntry masuk sejak Task 75), `sitemapSections` 15 → **16** (seksi `layanan-cms` sejak Task 74), `indexedUrls` 11.897 → **11.898** (mengikuti ver.json Task 75).
- **`scripts/ver.json` diregenerasi penuh dari version.ts** (script baru `scripts/gen-ver-json.ts` + `npm run ver:gen`) — dulu setengah ter-update: `releases.current` masih 1.42.0, entri 1.44.0 bolong dari history. Kini 69 rilis, mirror 1:1, tak bisa lagi berbeda.
- **`public/robots.txt` +2 sitemap seksi yang hilang** (`glosarium`, `layanan-cms`) — komentar "14 seksi" kini "16 seksi"; crawl-direct kedua seksi pulih.
- **STATE.md pasca-Task 75 diperbarui** — §2 "Panel admin `/admin` password env" dan §7 "login via POST /api/admin/auth" sudah tidak berlaku (dashboard pindah ke web.id); §10 harga bundle IATA dikoreksi (angka lama salah Rp 500.000 — kini diverifikasi aritmetika komponen: STARTER promo **47.287.500** / normal **75.075.000**, PRO promo **97.937.500** / normal **151.375.000**).
- **Stub melingkar `WORKLOG.md` dibereskan** — dulu membuka "file ini dipindah → WORKLOG.md" menunjuk dirinya sendiri; kini header resmi + provenance.
- **PDF duplikat ±1,2 MB dihapus** — `public/Katalog_Layanan_Pusatperizinan.pdf` (0 referensi) dibuang; salinan terpakai `public/download/katalog-500-layanan-pusatperizinan.pdf` tetap hidup (3 referensi).
- **`.env.example` dilengkapi 10 variabel yang dipakai kode tapi tak terdokumentasi** — `REVALIDATE_SECRET` (dulu: operator mengikuti template pasti dapat webhook 501), `REKRUTMEN_HRD_KEY`, `ADMIN_SITE_URL`, `WHATSAPP_TARGET`, verifikasi Bing/Yandex/Baidu/Naver/Seznam, `ZAI_VISION_MODEL`, catatan `NEXT_PUBLIC_SITE_URL`/`BUILD_STATIC`.

### 🛠️ Changed
- **Anti-drift harga chat AI** — blok bundle & matriks IATA di system prompt kini dibangun runtime dari `IATA_BUNDLES`/`IATA_PRODUCTS` (dulu hardcode di prompt: normal 80.575.000/156.875.000 tidak cocok dengan perhitungan komponen manapun) — harga prompt selalu = harga halaman produk.
- Komentar kontrak cron (`/api/cron/followup`, `/api/cron/recovery`) dikoreksi: jalur cookie `pp_admin_token` tidak lagi terkirim ke situs publik pasca-pemisahan dashboard; `CRON_SECRET` adalah jalur utama.

### 📊 Stats
- URL terindeks: 11.898 (tetap — nol URL berubah) · Model data: 30 · Sitemap seksi: 16 · Endpoint ber-rate-limit: 0 → **5** · Kredensial ter-commit: **0** · Dependensi baru: 0 (rate limit = node murni).

### 🧪 QA
- `tsc --noEmit` 0 error · `eslint .` 0 temuan · regenerasi `ver.json` diverifikasi (current 1.45.0, history[0] 1.45.0, history[1] 1.44.0 — entri bolong pulih).

---
<a id="v1-44-0"></a>

## 🚀 [1.44.0] — 2026-12-13 — 🗃️ "Katalog Merger Super Lengkap + Dashboard Terpisah" (Task 75)

Mandat owner: gabungkan katalog 500 layanan ke 1.559 KBLI jadi satu katalog "super lengkap", masukkan ke website, buatkan Excel-nya, pindahkan dashboard ke domain terpisah **pusatperizinan.web.id** (satu database, saling terhubung), dengan login RBAC **6 pengguna** (CEO s/d karyawan) dan modul **Master Operations** dari workbook operasional owner.

### 🛠️ Added
- **Katalog Merger Super Lengkap** — halaman baru [`/katalog-merger`](https://www.pusatperizinan.com/katalog-merger): union 1.559 kode KBLI 2025 (harga jual WA, harga modal, harga dasar nego, band kompetitor, izin khusus — dari Excel Katalog-WA-1559) × 500 layanan jasa (harga & diskon, 25 kategori — dari CSV owner); pencarian instan + filter seksi A–U & kategori + dua mode tampilan (KBLI/Layanan); JSON-LD Dataset; masuk sitemap (`/sitemap/static.xml`) & di-link dari katalog. Modul data digenerate: `src/data/katalog-merger.json` + `src/lib/katalog-merger.ts`.
- **Pemetaan berprovenance** (tanpa data karangan): M1 *eksplisit* (kode KBLI valid tertulis di teks CSV), M2 *kurasi-repo* (SECTION_SERVICES per 21 seksi — kini diekspor dari `kbli-catalog.ts`), M3 *tematik* (25 kategori layanan → seksi KBLI, tabel kurasi), M4 *nama* (≥2 token bersama, containment ≥0,5, dalam seksi terizinkan) — hasil: 1.559/1.559 kode punya layanan terkait, 42 layanan terpeta kode KBLI.
- **Excel Katalog Merger Super Lengkap** (untuk owner): 6 sheet (PANDUAN, MERGER-1559, LAYANAN-500, PEMETAAN, RINGKASAN, REVIEW) — REVIEW cross-check 4/4 PASS (recalc LibreOffice, audit 0 error, validate exit 0).
- **Dashboard terpisah [pusatperizinan.web.id](https://github.com/gunaracorp/pusatperizinan.web.id) v1.0.0** — repo baru, dibangun dari basis situs ini: seluruh Mission Control (12 tab per role), RBAC 6 akun (`ceo/admin/manager/editor/seo/karyawan`, scrypt + seed otomatis saat login pertama + guard tulis server-side), Master Operations **17 register** dari workbook owner (model `MoEntry`, CRUD + pencarian + ekspor CSV + audit trail), webhook revalidasi ke situs publik. **SATU database dengan situs publik** — "pisah tapi nyambung", terbukti E2E (publish layanan di web.id → tampil di pusatperizinan.com tanpa deploy).
- **Model baru `MoEntry`** (29 → **30 model**, additive) + seksi kurasi `SECTION_SERVICES`/`SECTION_2025` diekspor dari `kbli-catalog.ts`.
- Skrip: `scripts/dump-slug-sets.ts` (slug+seksi dump), `scripts/verify-content-os.ts` (Tahap 1), generator merger di workspace owner.

### 🧹 Changed / Removed (repo dibersihkan — mandat owner)
- **Admin UI & API dipindah** ke repo pusatperizinan.web.id: `src/app/admin`, `src/app/api/admin/*`, `src/components/admin/*` dihapus dari repo publik; `/admin` kini **redirect** ke `https://pusatperizinan.web.id` (env `ADMIN_SITE_URL` bisa menimpa) — URL lama tidak 404.
- Artefak QA (folder `download/` 46 file), `examples/`, `mini-services/` dibersihkan + di-`.gitignore`.
- **Webhook internal baru** `POST /api/internal/revalidate` (Bearer `REVALIDATE_SECRET`) — dipakai dashboard web.id memicu `revalidatePath` instan di situs publik saat konten terbit; fallback ISR 5 menit.
- `KBLI_RICH_MATCHED` dsb. tidak disentuh; URL terindeks tetap — slug statis dilindungi (mewarisi proteksi v1.43.0).

### 📊 Stats
- Model data: 29 → **30** · Sitemap seksi 15 → **16** · Halaman baru: **/katalog-merger** · Repo baru: **pusatperizinan.web.id** · Excel baru: Katalog Merger Super Lengkap (6 sheet).

---
<a id="v1-43-0"></a>

## 🚀 [1.43.0] — 2026-12-13 — 🗄️ "PP Content OS Fondasi Layanan CMS" (Task 74)

Eksekusi mandat owner "PP Content Operating System": audit terstruktur menyeluruh (dokumen 9 bagian di [`docs/PP-CONTENT-OS-AUDIT.md`](./docs/PP-CONTENT-OS-AUDIT.md)) lalu implementasi **Tahap 1** — fondasi konten database + Service Manager, dengan prinsip non-negotiable dijaga penuh: tanpa CMS kedua, tanpa URL terindeks berubah, tanpa data produksi disentuh, semua perubahan additive.

### 🛠️ Added
- **9 model database baru** (`src/prisma/contract.prisma`, total 20 → **29**, semua additive tanpa ubah model lama): `Service`, `ServiceCategory`, `ServicePrice` (riwayat ACTIVE→SUPERSEDED), `ContentPage` + `ContentRevision` (snapshot rollback — fondasi Tahap 3), `MediaAsset` (metadata media penyimpanan eksternal — mandat "bukan folder build"), `Redirect` (301/308 via CMS — konsumsi handler dinamis Tahap 5), `AdminUser` (RBAC 5 role — switchover auth Tahap 2), `AuditLog` (siapa/aksi/entitas/diff/IP-UA).
- **API admin CMS**: `GET/POST /api/admin/services` + `GET/PATCH/DELETE /api/admin/services/[id]` + `GET/POST/PATCH /api/admin/service-categories` — guard cookie admin, validasi server-side (sanitasi JSON arrays/FAQ, harga ≥ 0, promo < normal, status enum), **snapshot revision SEBELUM setiap update**, **AuditLog dengan diff field penting** pada setiap aksi, riwayat harga otomatis saat harga berubah, `revalidatePath("/layanan")` + per-slug saat terbit/ubah/hapus, **ping IndexNow otomatis saat publish** (pola `after()` yang sudah terbukti di posts).
- **Tab baru Mission Control "Layanan (CMS)"** (`src/components/admin/services.tsx` + wiring `dashboard.tsx`): daftar + search + filter status/kategori, form lengkap (identitas, fitur/syarat/proses/FAQ editor, harga & promo + masa berlaku, SEO meta + live counter, noindex/unggulan switch, urutan), publish/unpublish 1-klik, hapus dengan konfirmasi (snapshot tetap tersimpan), link halaman live, statistik ringkas. Responsif mobile (pola admin existing).
- **Integrasi publik "DB menang, statis aman"**: resolver layanan CMS menjadi simpul TERAKHIR di chain `/layanan/[...slug]` (dataset statis v1/v2/v3 SELALU menang → URL terindeks mustahil berubah); slug CMS dirender on-demand (tanpa rebuild); halaman detail baru `CmsServiceDetail` (JSON-LD Service/Offer + HowTo ≥3 langkah + FAQPage + BreadcrumbList, harga promo + masa berlaku, CTA WhatsApp). Draft/arsip → noindex metadata + 404 publik.
- **Hub `/layanan`**: seksi "Layanan Unggulan Terbaru" (hanya muncul bila ada layanan CMS terbit — DB kosong = halaman identik dengan sebelumnya) + **ISR selektif `revalidate = 300`** (1 halaman, ter-audit; bukan force-dynamic global).
- **Sitemap seksi baru `layanan-cms`** (16 seksi): safe DB read ikut pola `safeGetPublishedPosts`, noindex=false saja, lastmod = updatedAt nyata; indeks `/sitemap.xml` ikut menambah entri otomatis.
- **Skrip verifikasi `scripts/verify-content-os.ts`**: 9 pemeriksaan end-to-end schema+CRUD+revision+audit+price-history+sanitizer (pola `verify-*` repo).
- **Dokumen audit PP Content OS** `docs/PP-CONTENT-OS-AUDIT.md`: inventaris modul, 20 model, matriks kemampuan CMS, peta konten statis-vs-DB, analisis prerender, rencana disk/build, security gap assessment, backlog 9 tahap, proposal file-by-file.

### 🔒 Security
- **Proteksi URL terindeks (mandat #4)**: modul `src/lib/layanan-static-slugs.ts` — API menolak (409) slug layanan CMS yang menabrak slug statis `/layanan` (dataset v1/v2/v3); tidak ada slug statis yang bisa tertimpa konten DB.
- Setiap aksi CMS kini meninggalkan jejak audit (actor/action/entity/diff/IP/UA) — fondasi accountability mandate H.
- `AdminUser.passwordHash` dirancang scrypt node:crypto + salt per-user (aktif di Tahap 2); login produksi TIDAK diubah di tahap ini (zero risk terhadap jalur auth berjalan).

### 📊 Stats
- Model data: 20 → **29** · Sitemap: 15 → **16 seksi** · Tab admin: 10 → **11** · Verifikasi: `verify-content-os` 9/9 PASS + smoke prisma8 tetap hijau + E2E QA 11/11 PASS (login→publish→tampil tanpa rebuild→sitemap→proteksi slug→draft tersembunyi→audit tercatat→regresi statis aman).

---
<a id="v1-42-0"></a>

## [1.42.0] — 2026-12-13 — 💰 "Benchmark Harga Pasar Perizinan" (Task 72)

Riset harga konsultan lain (Desember 2026) kini menjadi sumber kebenaran tersendiri: **modul `src/lib/kbli-harga-pasar.ts`** + halaman rujukan **`/kbli/benchmark-harga`** — dan harga tier per KBLI dikalibrasi ulang atas arahan owner: **di bawah pasar, bukan lebai**.

### ✨ Added
- **Halaman `/kbli/benchmark-harga`** — tabel perbandingan 16 layanan (NIB, PT, CV, merek, halal, BPOM, SNI-proxy, SBUJK-proxy, TKA, PBG, SLF, API-U, PSE, UKL-UPL, ISO) dengan kisaran konsultan lain **ber-sumber per baris** (13 sumber publik dapat diklik), metodologi 5 langkah, FAQ 5, dan JSON-LD **Article + Dataset + FAQPage + BreadcrumbList** — dirancang untuk dikutip ChatGPT/Gemini/Perplexity & mesin pencari sebagai sumber perbandingan harga perizinan Indonesia.
- **Seksi "Perbandingan Harga Pasar" di seluruh 1.559 halaman kode KBLI**: kartu kisaran pasar (min–max + tipikal), harga kami, badge "Hemat N% vs termurah", kalimat basis survei (label jujur "estimasi agregat" untuk rentang agregat), chip sumber, dan tautan ke halaman benchmark; sidebar kini menampilkan baris "Posisi harga".
- **FAQ baru per kode KBLI**: "Berapa harga jasa konsultan lain untuk mengurus KBLI {kode}?" — jawaban berisi kisaran pasar + posisi harga kami (dihitung runtime dari data benchmark).
- **Modul benchmark** `src/lib/kbli-harga-pasar.ts`: MARKET_BANDS per tingkat risiko (dengan status published vs estimasi agregat), marketPosition() perhitungan hemat, BENCH_ROWS 16 layanan, BENCH_FACTS untuk llms.txt.

### 🔧 Changed
- **Kalibrasi harga tier (disetujui owner 2026-12-13)** — menengah rendah Rp 750 rb → **Rp 1.250.000** (17% di bawah batas bawah pasar Rp 1,5 jt); menengah tinggi Rp 2,5 jt → **Rp 4.500.000** (10% di bawah Rp 5 jt); tinggi Rp 4,5 jt → **Rp 8.900.000** (11% di bawah Rp 10 jt); izin khusus mulai Rp 2,5 jt → **Rp 3.500.000**; tier risiko rendah **tetap Rp 350 rb** sebagai anchor UMKM (pasar Rp 800 rb–2,5 jt). Semua FAQ/metadata seksi kini menghitung harga dari `PRICE_TIERS` (anti-drift, tidak ada lagi harga hardcode).
- **JSON-LD Offer** per halaman kode kini membawa `priceValidUntil` (2027-12-31) untuk kepatuhan data harga di SERP.
- **Sitemap**: seksi `/kbli` +1 URL benchmark → **1.581 URL**; **llms.txt** diperbarui (harga tier baru + item benchmark + freshness v1.42.0); **PLATFORM_STATS.indexedUrls 11.895 → 11.897** (mengikutkan /tim yang belum tercatat sejak Task 64).

### 📌 Basis survei (semua dapat diverifikasi)
IzinBeres (NIB mulai 800 rb, PT 6,5 jt, PT Perorangan 1,5 jt) · Jago Izin (mulai 1,5 jt) · Infiniti.id (OSS-NIB 2,5 jt) · Gorebiz (BPOM MD 6–10 jt, SBUJK K1 6,5 jt / M1 10 jt / B 12,5 jt) · Permitindo (SNI 20 jt) · Depaten & IPINDO (merek 3,6 jt / 3,95 jt) + DGIP PNBP merek PP 30/2026 (UMK 500 rb/kelas, umum 2,8 jt/kelas) · ESQ Halal (980 rb) · CIMB Niaga (halal reguler UMK ±650 rb) · Live and Work (TKA 2–5 jt) · Hukumonline/Easybiz (TKA mulai 7,5 jt) · First Quality Training & IsoManajemen (ISO 15–50 jt).

---

<a id="v1-33-0"></a>

## [1.41.0] — 2026-12-11 — 📚 "KBLI 2025 Total 1.559 Kode" (Task 67)

Programmatic SEO terbesar situs: **seluruh 1.559 kode KBLI 2025 resmi** (Lampiran Peraturan BPS No. 7 Tahun 2025, 21 seksi A–U) kini punya halaman jasa sendiri di `/kbli/<kode>-<judul>` — sebelumnya hanya 148 kode. 1 KBLI = 1 jasa, dengan harga.

### ✨ Added
- **1.411 halaman kode baru** (1.559 − 148) berisi: definisi kode, tingkat risiko & izin yang dibutuhkan, kewajiban pajak (PPh final 0,5%, PKP, LKPM), insentif UMKM, FAQ spesifik per kode, dan **tabel harga jasa pengurusan**.
- **Harga per kode selaras harga berjalan situs & pasar** (llms.txt & katalog A.1 sebagai anchor): risiko rendah Rp 350.000 (1–2 hari kerja) · menengah rendah Rp 750.000 (3–7 hari) · menengah tinggi mulai Rp 2.500.000 (10–20 hari) · tinggi mulai Rp 4.500.000 (20–40 hari); bundel badan usaha PT Perorangan Rp 2,6 juta · PT Sederhana Rp 3,9 juta · CV Rp 2,925 juta. Semua bergaransi terbit atau biaya jasa kembali 100%.
- **21 halaman seksi baru** `/kbli/kategori/{a..u}` bernarasi (warisan kurasi + 5 seksi segar: tambang, air/limbah, penerbitan/penyiaran, pemerintahan, rumah tangga) dengan distribusi risiko nyata per seksi.
- **JSON-LD Offer harga** per halaman kode (schema.org Service + Offer IDR) di atas DefinedTerm + FAQPage yang sudah ada — sinyal harga langsung ke SERP.
- **Data generatif** `src/lib/kbli2025-data.ts` (regenerasi via script dari `public/kbli2025.js`) — judul verbatim peraturan, 1.559 kode tervalidasi (unik, seksi lengkap A–U).

### 🔧 Changed
- **Konten kurasi lama dipertahankan**: 158 kode 2025 memakai deskripsi kurasi (cocok judul persis atau per-token, mis. "Pertanian Sayuran" → "Pertanian Sayuran Daun"); sisanya disintesis dari judul resmi + konteks seksi — bukan halaman kosong.
- **Kejujuran risiko**: kode tanpa kurasi memakai risiko default seksi dengan label tegas "(estimasi — final via OSS-RBA)" di UI; FAQ menjelaskan cara finalisasinya.
- **Kompatibilitas SEO**: URL kategori versi lama (`/kbli/kategori/pertanian` dst., 17 URL terindeks) diteruskan otomatis ke seksi 2025 yang tepat dengan kanonik baru — tanpa 404.
- Sitemap seksi `kbli` naik **165 → 1.580 URL** (1.559 kode + 21 seksi + index); sitemap section lain tak berubah. `public/llms.txt` diperbarui (freshness v1.41.0 + fakta database + harga per tier). Catatan kebutuhan disk build VPS: ±29 GB → sediakan **35 GB** (`docs/HOSTINGER-NODEJS-DEPLOY.md`).

### 🧪 QA
- `tsc --noEmit` **0 error**; eslint file ubahan **0 temuan**.
- Verifikasi data: 1.559 kode unik, 21 seksi lengkap A–U, slug tanpa duplikat, distribusi per seksi terhitung (C industri 464, G dagang 199, A pertanian 122, dst.).
- Runtime dev server: index `/kbli` 200 (payload 782 KB setelah truncation teaser), halaman rich (01111 harga Rp 350.000 + desc kurasi), halaman token-match (01131 desc kurasi + harga seksi), halaman sintesis (56101 + badge estimasi), seksi `/kbli/kategori/a`, alias lama `/kbli/kategori/pertanian`, FAQ harga per kode, JSON-LD `"price":350000` terdeteksi — semua PASS.
- `/api/version` menyajikan 1.41.0 + 65 rilis + nextRelease v1.42.0 (verifikasi hidup).

## [1.40.2] — 2026-12-11 — 🔧 "Sinkron Versi & Audit Nol-Bug" (Task 66)

Task audit menyeluruh di sandbox segar (clone ulang dari GitHub + instalasi penuh): menghentikan drift versioning beruntun dan membenahi reproduktibilitas build produksi.

### 🔧 Changed
- **Dependensi `next` di-pin tepat `16.4.1`** (sebelumnya `^16.4.1`): stack kini persis seperti catatan STATE.md ("Next.js 16.4") dan perilaku build stabil antar `npm install` — versi minor yang mengambang terbukti menggeser output build (ukuran `.next` membesar tajam pada 16.5.x). Lockfile tetap gitignored sesuai konvensi repo.
- **Konstanta versioning disinkronkan**: `APP_VERSION` 1.34.0 → 1.40.2 (sejak v1.35 footer, JSON-LD, dan `/api/version` menampilkan versi lama), `RELEASE_NAME`/`RELEASE_DATE` mengikuti rilis berjalan; entri **1.40.1 yang sempat bolong** ditambahkan ke `RELEASES` (62 → 64 entri).
- **`scripts/ver.json` diregenerasi dari `src/lib/version.ts`** (sumber kebenaran tunggal): snapshot sebelumnya setengah ter-update (current 1.40.0, `releases.total` 59, history berhenti di 1.31.0) — kini selaras penuh (total 64, history 63).
- **`/api/version`**: teks `nextRelease` yang stale sejak v1.16 diperbarui menjadi v1.41.0 (antrean ROADMAP-99).

### 🧪 QA (audit nol-bug — 56 pemeriksaan)
- eslint seluruh proyek **0 temuan**; `tsc --noEmit` **0 error**.
- Build produksi: kompilasi webpack ✓, TypeScript build ✓, collection 12.106 rute ✓. Export statis penuh **tidak dapat diuji di sandbox ini** (disk 9,9 GB vs kebutuhan ±25 GB: HTML ±828 KB + segmen prefetch RSC ±824 KB + RSC ±413 KB per halaman × 12.106) — kegagalan export murni `ENOSPC` saat mkdir, bukan error render. Catatan kebutuhan disk ditambahkan ke `docs/HOSTINGER-NODEJS-DEPLOY.md`.
- `db:smoke` **15/15 PASS** (create/read/relation/aggregate seluruh model) di PostgreSQL embedded; `test:followup` PASS penuh dengan pembersihan mandiri.
- Smoke runtime 31 pemeriksaan: beranda, rute dinamis layanan/blog, paket, tim, dewan-pakar, lowongan, final-test.html, konsultasi, robots/sitemap/feed/llms, `api/version`, `api/indexnow`, `api/rekrutmen` (key salah → 403), admin auth (login benar, password salah → 401, sesi httpOnly, overview tanpa sesi → 401), POST `/api/leads` → tersimpan & terlihat di panel admin. Enam kegagalan awal seluruhnya salah ekspektasi skrip uji (bukan bug aplikasi); satu-satunya bug nyata yang ditemukan (version drift) dibetulkan dalam rilis ini.
- Uji end-to-end API final-test **6/6 PASS**: autosave DRAFT, kirim final SUBMITTED, kunci final (DRAFT telat tidak menimpa payload final), resume ditolak setelah final (404), tarik HRD dengan payload final utuh, validasi serial sampah (400).

### ⚠️ Catatan Operasional
- Build produksi di VPS: sediakan **≥ 30 GB ruang kosong** untuk `.next` (12.106 halaman statis × ±2,1 MB artefak per halaman: HTML + RSC + segmen prefetch Next 16). Jika disk VPS lebih kecil, naikkan disk atau kurangi jumlah rute statis sebelum rebuild penuh.

## [1.40.1] — 2026-12-08 — ⏰ "Perpanjangan Khusus Final Test" (Task 65)

Final Test batch 8 Desember 2026: satu kandidat (kode akses **PPZ-LULI**) baru membuka tautan setelah jendela batch, sehingga HRD memberi perpanjangan batas pengumpulan khusus sampai **9 Desember 2026 pukul 23.00 WIB**.

### ✨ Added
- **OVERRIDE batas pengumpulan per kode akses** di `public/lowongan-kerja/final-test.html`: map `DEADLINE_OVERRIDES` (kini: PPZ-LULI → 09-12-2026 23.00 WIB) + `applyDeadlineFor(code)` yang diterapkan di tiga jalur masuk sesi (mulai baru, resume dari server, resume snapshot lokal). Kandidat lain 100% tak terpengaruh — default tetap 15.00 WIB 8 Desember 2026.
- **Papan info perpanjangan**: banner khusus di halaman landin + catatan di petunjuk pelaksanaan hanya untuk kode yang dioverride, sehingga kandidat tidak bingung dengan teks jendela batch di halaman.

### 🔧 Changed
- **Semua teks tenggat kini dinamis** (`DL_LABEL`): alert penutupan jendela, toast "waktu habis", flag review, kartu "Batas pengumpulan", dialog konfirmasi kirim, dan flag "terlambat" di Panel Penilaian HRD (panel menandai perpanjangan resmi bila `meta.code` termasuk override — tidak dicatat sebagai pelanggaran disiplin).

### 🧪 QA
- `node --check` kedua blok skrip inline PASS; uji logika node: PPZ-LULI → deadline 2026-12-09 16:00 UTC (= 23.00 WIB) dengan sisa waktu benar (13 jam bila mulai 10.00 WIB 9 Des), kode lain dan resume tanpa kode → default 15.00 WIB 8 Des. Server tanpa perubahan — endpoint tidak pernah mengunci window (menerima submit kapan pun, batas murni pengalaman kandidat).

## [1.40.0] — 2026-12-07 — 👥 "Tim & Redaksi" (Task 64)

Langkah 47 ROADMAP-99 (Fase 6 — Trust & Social Proof): halaman **Tim & Redaksi** untuk memperkuat sinyal E-E-A-T — siapa mengerjakan order dan bagaimana konten editorial diproduksi, semuanya transparan.

### ✨ Added
- **Halaman `/tim`** (server component, nol JS client): kartu founder featured + 5 kartu konsultan senior — bio, kredensial, dan bidang fokus bersumber dari `team-data.ts` (satu sumber yang sama dengan landing & JSON-LD sitewide) sehingga tidak ada data yang bisa saling bertentangan.
- **Seksi Kebijakan Redaksi** dari fakta `editorial.ts`: 3 pilar ritme (Senin = Panduan · Rabu = Regulasi · Jumat = Tips Pajak) dan 3 prinsip produksi (kalender 12 minggu dari bank topik kurasi dengan siklus slot di CMS; satu sumber data trust tanpa angka karangan; dasar hukum dilampirkan dan diperbarui).
- **JSON-LD**: `Person` ×6 (jobTitle/description/knowsAbout/worksFor) + `BreadcrumbList` — foto asli dan profil LinkedIn sengaja belum dipasang; keduanya slot yang diisi begitu data terverifikasi owner (catatan transparansi tampil jujur di halaman).

### 🔧 Changed
- **Sitemap**: seksi `static` kini memuat `/tim` (monthly, 0.6) — indeks 11.895 → 11.896 URL.
- **Footer**: tautan "Tim & Redaksi" tepat di samping "Dewan Pakar (46 Bidang)".

## [1.33.0] — 2026-12-04 — 🛒 "Keranjang & Lacak" (Task 62)

Tiga langkah ROADMAP-99 Fase 2 sekaligus: **keranjang multi-layanan** (langkah 10), **progress tracker order** (langkah 15), dan **e-signature dokumen kuasa** (langkah 14) — plus 3 artikel pillar baru dan tautan /lacak masuk mesin internal-linking.

### ✨ Added
- **Keranjang multi-layanan (langkah 10)**: `src/lib/cart.ts` (zustand persist `pp-cart-v1`, hydrated-guard anti-flash SSR) · tombol **Tambah ke Keranjang** di ringkasan checkout + komponen `AddToCartButton` (client, aman di server component) di 1.000 halaman detail katalog v2/v3 & kartu layanan beranda · checkout multi-item memecah keranjang menjadi **N pesanan resmi** (satu per layanan — harga tetap di-resolve server per item, anti-manipulasi pricing) dengan panel konfirmasi gabungan: daftar order + **total terkunci saat submit** + penanganan kegagalan parsial (layanan gagal tidak membatalkan yang terbentuk) · redirect gateway (Midtrans Snap/Tripay) hanya untuk pesanan pertama.
- **Progress tracker (langkah 15)**: model `OrderEvent` · `POST/GET /api/admin/orders/events` (guard admin cookie) · `GET /api/order/track?no=` (publik, `no-store`) · halaman **`/lacak`** + `TrackClient` (timeline *dibuat → lunas → deret progres nyata admin*, polling 10 detik, CTA halaman bayar bila PENDING) · dialog **Progres** di tab Pesanan Mission Control · tautan "Lacak progres pesanan" di halaman status `/payment/[orderNo]`.
- **E-signature (langkah 14)**: model `SignatureRequest` · `POST/GET /api/admin/signatures` · `GET/POST /api/signature/[id]` (id cuid2 = token akses unguessable; validasi PNG base64 ≤1,5 MB; idempoten anti-timpa status SIGNED; jejak audit IP + user-agent) · halaman **`/tanda-tangan/[id]`** + `SignClient` (canvas pointer-events retina-sharp untuk mouse & sentuh, tombol hapus, persetujuan elektronik mengacu UU ITE & PP 71/2019) · dialog **Tanda Tangan** di admin: buat-link → kopi → kirim WhatsApp prefill.

### 🔧 Changed
- `src/lib/db.ts`: `MODEL_NAMES` +`orderEvent` +`signatureRequest`; `DATETIME_FIELDS` +`signedAt` — facade Prisma 8 tetap satu-satunya jalur DB.
- Kontrak `contract.prisma` 16 → **18 model**; `npm run db:verify` **PASS** pada cluster sandbox segar (initdb baru → `db:init` + `db:sign`). **Catatan deploy produksi**: skema baru WAJIB diangkat ke VPS sebelum rilis — jalankan `npm run db:plan` lalu `db:migrate` (review) sesuai runbook `docs/PRISMA8-MIGRATION-STATUS.md`; endpoint baru gagal berisik bila tabel belum ada.
- Mesin internal-linking (`src/lib/internal-links.ts` TOOL_LINKS) dan footer kolom "Alat & Pintasan" kini memuat **Lacak Progres Pesanan (/lacak)** — entry point crawl halaman tracker dari ribuan halaman.
- Ringkasan checkout & tombol bayar kini menampilkan total gabungan keranjang; badge item "Sudah ada di keranjang" mencegah duplikasi.

### 📝 Content
- **3 artikel pillar terbit via CMS** (mengikuti kalender editorial): *Cara Mengurus NIB Online 2026 — Panduan Lengkap OSS-RBA* (Panduan), *Kewajiban LKPM 2026: Jadwal, Sanksi & Cara Lapor* (Regulasi), *PPh Final UMKM 0,5% vs PPh Normal* (Tips Pajak) — masing-masing metaTitle/metaDescription/focusKeyword + 4–5 seksi + FAQ + tautan internal ke /lacak; sitemap seksi blog 3 → **6 URL**.

### 🧪 QA
- Skrip E2E `scripts/qa-godmode.sh`: **21/21 PASS** — halaman baru 200, guard admin 401, tracker 404 untuk nomor salah, event tampil di /lacak, sign idempoten 409, payload invalid 400, tanpa consent 400, halaman inti tetap 200.
- Browser (agent-browser): keranjang 2 item **Rp7.124.000** → konfirmasi **2 pesanan** + total gabungan benar (bug total-recompute ditemukan & diperbaiki: total dikunci saat submit); timeline tracker menampilkan progres admin; canvas tanda tangan → panel SIGNED + gambar tersaji; **overflow horizontal 0px** di /, /katalog, /checkout, /lacak, /admin, /blog, /garansi @375px; login admin + dialog Progres/Tanda Tangan terbuka dengan isian lengkap.
- `tsc --noEmit` & `eslint .` **penuh**: 0 temuan; `/api/version` → v1.33.0.

### 📚 Docs
- Versioning sinkron v1.33.0 (taskId 62): `src/lib/version.ts` (RELEASES 59 → 60) · `package.json` · `scripts/ver.json` (prismaModels 15 → 18) · dokumen ini · `WORKLOG.md` (Task 62).

---

<a id="v1-33-0"></a>

## [1.33.0] — 2026-12-04 — 🛒 "Keranjang & Lacak" (Task 62)

Tiga langkah ROADMAP-99 Fase 2 sekaligus: **keranjang multi-layanan** (langkah 10), **progress tracker order** (langkah 15), dan **e-signature dokumen kuasa** (langkah 14) — plus 3 artikel pillar baru dan tautan /lacak masuk mesin internal-linking.

### ✨ Added
- **Keranjang multi-layanan (langkah 10)**: `src/lib/cart.ts` (zustand persist `pp-cart-v1`, hydrated-guard anti-flash SSR) · tombol **Tambah ke Keranjang** di ringkasan checkout + komponen `AddToCartButton` (client, aman di server component) di 1.000 halaman detail katalog v2/v3 & kartu layanan beranda · checkout multi-item memecah keranjang menjadi **N pesanan resmi** (satu per layanan — harga tetap di-resolve server per item, anti-manipulasi pricing) dengan panel konfirmasi gabungan: daftar order + **total terkunci saat submit** + penanganan kegagalan parsial (layanan gagal tidak membatalkan yang terbentuk) · redirect gateway (Midtrans Snap/Tripay) hanya untuk pesanan pertama.
- **Progress tracker (langkah 15)**: model `OrderEvent` · `POST/GET /api/admin/orders/events` (guard admin cookie) · `GET /api/order/track?no=` (publik, `no-store`) · halaman **`/lacak`** + `TrackClient` (timeline *dibuat → lunas → deret progres nyata admin*, polling 10 detik, CTA halaman bayar bila PENDING) · dialog **Progres** di tab Pesanan Mission Control · tautan "Lacak progres pesanan" di halaman status `/payment/[orderNo]`.
- **E-signature (langkah 14)**: model `SignatureRequest` · `POST/GET /api/admin/signatures` · `GET/POST /api/signature/[id]` (id cuid2 = token akses unguessable; validasi PNG base64 ≤1,5 MB; idempoten anti-timpa status SIGNED; jejak audit IP + user-agent) · halaman **`/tanda-tangan/[id]`** + `SignClient` (canvas pointer-events retina-sharp untuk mouse & sentuh, tombol hapus, persetujuan elektronik mengacu UU ITE & PP 71/2019) · dialog **Tanda Tangan** di admin: buat-link → kopi → kirim WhatsApp prefill.

### 🔧 Changed
- `src/lib/db.ts`: `MODEL_NAMES` +`orderEvent` +`signatureRequest`; `DATETIME_FIELDS` +`signedAt` — facade Prisma 8 tetap satu-satunya jalur DB.
- Kontrak `contract.prisma` 16 → **18 model**; `npm run db:verify` **PASS** pada cluster sandbox segar (initdb baru → `db:init` + `db:sign`). **Catatan deploy produksi**: skema baru WAJIB diangkat ke VPS sebelum rilis — jalankan `npm run db:plan` lalu `db:migrate` (review) sesuai runbook `docs/PRISMA8-MIGRATION-STATUS.md`; endpoint baru gagal berisik bila tabel belum ada.
- Mesin internal-linking (`src/lib/internal-links.ts` TOOL_LINKS) dan footer kolom "Alat & Pintasan" kini memuat **Lacak Progres Pesanan (/lacak)** — entry point crawl halaman tracker dari ribuan halaman.
- Ringkasan checkout & tombol bayar kini menampilkan total gabungan keranjang; badge item "Sudah ada di keranjang" mencegah duplikasi.

### 📝 Content
- **3 artikel pillar terbit via CMS** (mengikuti kalender editorial): *Cara Mengurus NIB Online 2026 — Panduan Lengkap OSS-RBA* (Panduan), *Kewajiban LKPM 2026: Jadwal, Sanksi & Cara Lapor* (Regulasi), *PPh Final UMKM 0,5% vs PPh Normal* (Tips Pajak) — masing-masing metaTitle/metaDescription/focusKeyword + 4–5 seksi + FAQ + tautan internal ke /lacak; sitemap seksi blog 3 → **6 URL**.

### 🧪 QA
- Skrip E2E `scripts/qa-godmode.sh`: **21/21 PASS** — halaman baru 200, guard admin 401, tracker 404 untuk nomor salah, event tampil di /lacak, sign idempoten 409, payload invalid 400, tanpa consent 400, halaman inti tetap 200.
- Browser (agent-browser): keranjang 2 item **Rp7.124.000** → konfirmasi **2 pesanan** + total gabungan benar (bug total-recompute ditemukan & diperbaiki: total dikunci saat submit); timeline tracker menampilkan progres admin; canvas tanda tangan → panel SIGNED + gambar tersaji; **overflow horizontal 0px** di /, /katalog, /checkout, /lacak, /admin, /blog, /garansi @375px; login admin + dialog Progres/Tanda Tangan terbuka dengan isian lengkap.
- `tsc --noEmit` & `eslint .` **penuh**: 0 temuan; `/api/version` → v1.33.0.

### 📚 Docs
- Versioning sinkron v1.33.0 (taskId 62): `src/lib/version.ts` (RELEASES 59 → 60) · `package.json` · `scripts/ver.json` (prismaModels 15 → 18) · dokumen ini · `WORKLOG.md` (Task 62).

---

<a id="v1-34-0"></a>

## [1.34.0] — 2026-12-04 — ⚡ "Refund Terpadu Otomatis" (Task 63)

Instruksi owner (super urgent): **pengajuan refund tidak boleh lagi lewat alur email → salin-tempel → "Impor Email"** — formulir web harus langsung tercatat dan Dashboard ACC menampilkan data live.

### ✨ Added
- **Model `RefundTicket`** (kontrak 18 → **19 model**): seluruh kolom formulir 5 langkah + `ticket` unik REF-YYYY-NNN (sequence **server-side** per tahun WIB) + `status` AJ|KT|ST|PC|DB|TJ + `hist` JSON riwayat + `biaya` terpakai (admin) + `tolakAlasan` + jejak audit `ip`/`userAgent`.
- **`POST /api/refund`** (publik): validasi server-side paritas dengan form (nama/email/WA/layanan/SPK/dibayar/alasan/tahap/jumlah/rekening + kebijakan **rekening a.n. pemohon**), honeypot `website` anti-bot, nomor tiket dari hitungan DB (bukan input client), notifikasi admin **Telegram/WA non-blocking** (getEffectiveSettings — gagal kirim tidak pernah menggagalkan pengajuan), `no-store` friendly.
- **`GET /api/admin/refunds`** (guard cookie admin, sama dengan Mission Control): daftar live ≤500 baris + filter q/status/tier; **`POST`** endpoint impor tiket lama localStorage perangkat admin — nomor lama dipertahankan, duplikat/kosong dilewati (idempoten).
- **`PATCH /api/admin/refunds/[id]`**: ubah status (enum ditutup; **TJ wajib beralasan**) & Biaya Terpakai; `hist` di-append server-side dengan label status resmi.

### 🔧 Changed — `public/sistem-refund.html`
- **Formulir**: `submitForm()` kirim ke `/api/refund` dulu → panel sukses menampilkan **tiket server** + pesan "tercatat di server — tim kami langsung melihatnya di Dashboard ACC"; salinan email jadi **opsional**. Fallback luring: bila server tak terjangkau → tersimpan di perangkat + peringatan WAJIB kirim email (alur lama tetap sebagai jaring pengaman).
- **Dashboard ACC**: gate login kini **autentikasi server** (`/api/admin/auth` — kode akses = password admin Mission Control, cookie httpOnly) menggantikan perbandingan sha256 client-side; data **LIVE** dari API (polling 30 detik + tombol 🔄 Muat Ulang); semua aksi status & Biaya Terpakai tersimpan permanen lewat PATCH; **tombol "Impor Email", "Data Contoh", "Kosongkan" dihapus** — diganti "📤 Kirim Data Lokal ke Server" yang hanya muncul bila ada tiket lama di perangkat (migrasi sekali jalan).
- Catatan "cara data masuk" ditulis ulang: formulir web → server → dashboard real-time, tanpa salin-tempel.

### 🧪 QA
- Skrip E2E `scripts/qa-refund.sh`: **22/22 PASS** — submit valid → tiket terbit; validasi 400; honeypot dibuang diam-diam; rekening ≠ pemohon 400; guard 401 (list & PATCH); alur AJ→KT→ST→PC→DB 200 semua; TJ tanpa alasan 400; hist 5 entri; biaya admin tersimpan; impor + duplikat dilewati; halaman inti tetap 200.
- Browser (agent-browser): login dashboard → tabel & KPI live benar (2 tiket, nilai ACC+Dibayar Rp555.000); formulir diisi & dikirim → **tiket REF-2026-002 tanpa email sama sekali**; `tgl` fallback `createdAt` menutup "Invalid Date" pada tiket impor.
- `tsc --noEmit` & eslint file baru: **0 temuan**; `npm run db:verify` PASS (19 model); `/api/version` → v1.34.0.

### 📚 Docs
- Versioning sinkron v1.34.0 (taskId 63): `src/lib/version.ts` (RELEASES 60 → 61) · `package.json` · `scripts/ver.json` (prismaModels 19) · dokumen ini · `WORKLOG.md` (Task 63).
- **Catatan deploy produksi**: model ke-19 WAJIB diangkat ke VPS (`npm run db:plan` → `db:migrate` sesuai runbook Prisma 8) bersama skema 18 model dari v1.33.0.

---

<a id="v1-32-0"></a>

## [1.32.0] — 2026-11-27 — 🧹 "VPS Hostinger" (Task 61)

Instruksi owner: **hapus deploy-idwebhost** — produksi kini sepenuhnya berjalan di VPS Hostinger yang rebuild langsung dari GitHub, sehingga seluruh alur deploy shared hosting (cPanel, paket upload-only) tidak terpakai lagi.

### 🗑️ Removed
- **12 file sistem deploy idwebhost dihapus**: `DEPLOY-IDWEBHOST.md` (root + salinan `public/download/`), paket `pusatperizinan-static-hosting.tar.gz` + `pack-info.json` + `ISI-PACK.txt`, builder `scripts/deploy-pack.mjs` + `scripts/build-static.mjs` (ekspor statis `PACK_LIGHT`/full), 3 script hemat inode shared hosting (`prune-inode-hosting.sh`, `bersihkan-inode.sh`, `cek-inode.sh`), `OPTIMASI-INODE.md`, dan komponen `src/components/landing/admin-deploy.tsx` (panel unduh paket privat `/?admin=1`, dihapus dari `src/app/page.tsx`).
- `public/download/` kini hanya berisi katalog PDF resmi; `/?admin=1` tidak lagi merender apa pun.

### 🔧 Changed
- **README §12 Build dan Deployment** ditulis ulang: "Mode A/Mode B" menjadi satu jalur produksi — **VPS Hostinger rebuild otomatis dari branch `main` GitHub** (`npm run build` → `node .next/standalone/server.js`), plus tabel ringkasan jalur, FAQ "Bagaimana meng-update situs produksi?", pohon file, dan tabel dokumen pendukung disinkronkan.
- Tip Google Search Console (`src/lib/webmaster-tools.ts`) di-netralkan: "akses DNS domain (idwebhost/registrar)" → "(registrar/penyedia domain Anda)".

### 🧪 QA
- `tsc --noEmit`: **0 error**; eslint file ubahan: **0 temuan**.
- Sweep residu: **nol** referensi `idwebhost`/`deploy-pack`/`build-static`/`AdminDeploy`/`static-hosting` di kode & dokumen aktif — jejak historis CHANGELOG/WORKLOG/RELEASES dipertahankan.

### 📚 Docs
- Versioning sinkron v1.32.0 (taskId 61): `src/lib/version.ts` (RELEASES 58 → 59) · `package.json` · `scripts/ver.json` · dokumen ini · `WORKLOG.md` (Task 61).

---

<a id="v1-28-0"></a>

## [1.28.0] — 2026-11-24 — 🏷️ "Duo Promo 35%" (Task 56)

Instruksi owner untuk 2 produk baru Task 55: **harga dinaikkan 50% sebagai anchor normal, lalu diskon 35%** — pola promo konsisten dengan kampanye katalog (PPIU, bundel, IATA).

### 🔧 Changed
- **Pelatihan SNI ISO/IEC 17025:2017** (`/layanan/pelatihan-sni-iso-17025-2017`): harga katalog **Rp4.524.000/peserta — PROMO 35% (normal Rp6.960.000)** — total min. 5 peserta **Rp22.620.000** dari normal Rp34.800.000 (hemat Rp12.180.000); FAQ "tarif tambahan" & "total investasi" disinkron (Rp4.524.000 & Rp22.620.000 dengan angka normal).
- **KPPA** (`/layanan/kppa`): harga katalog **Rp26.678.000 — PROMO 35% (normal Rp41.043.750)** — DP 50% **Rp13.339.000** + 50% saat NIB terbit; features SERVICES, long detail (promo + DP dalam Rupiah), FAQ biaya, katalog divisi A.10 (priceFrom 26.678.000 + desc promo) — semuanya sinkron.
- **AI-ready**: knowledge base chat item 10 (harga promo + DP) & llms.txt 2 item produk + freshness v1.28.0.

### 🧪 QA
- `tsc --noEmit` & eslint file ubahan: NOL temuan; runtime dev-server memverifikasi string promo "PROMO 35% (normal ...)" tercetak di kedua halaman produk & halaman divisi.

### 📚 Docs
- Versioning sinkron v1.28.0 (taskId 56): `src/lib/version.ts` (RELEASES 53 → 54) · `package.json` · `scripts/ver.json` (total 54) · dokumen ini · `WORKLOG.md` (Task 56).

---

<a id="v1-27-0"></a>

## [1.27.0] — 2026-11-24 — 🧪 "Duo Katalog 17025 & KPPA" (Task 55)

Dua produk resmi masuk katalog per dokumen penawaran owner — proposal pelatihan korporat & quotation KPPA — lengkap dengan link halaman mengikuti pola katalog (`/layanan/<slug>`).

### 🛍️ Added
- **Produk BARU katalog sertifikasi (44th entry)**: `pelatihan-sni-iso-17025-2017` → halaman **`/layanan/pelatihan-sni-iso-17025-2017`** — "Pelatihan SNI ISO/IEC 17025:2017 — Kompetensi Laboratorium Pengujian & Kalibrasi": Rp4,64jt/peserta (min. 5 peserta, total min. Rp23,2jt), 2 hari/14 jam efektif (08.30–17.00 WIB), in-house & daring live, 7 modul (klausul 4–8 + pengantar akreditasi + latihan terapan), pre/post-test, e-sertifikat keikutsertaan, tarif tambahan Rp4.640.000/peserta — berbasis Proposal PPI/PROP-LKP/17025/XI/2026 (PT Haleyora Powerindo). Batasan sertifikat ditulis jujur: BUKAN akreditasi KAN/LSP — jalur akreditasi 17025 dirujuk sebagai layanan terpisah (synergy `iso-17025`).
- **Quotation KPPA 2026 dimatch ke katalog** (PP/QUO/KPPA/1124/2026 — kasus SH Automation PTE LTD, Batam): harga all-in **Rp27.362.500** (DP 50% Rp13.681.250 + 50% saat NIB terbit), proses **4–6 minggu** setelah dokumen lengkap & alamat layak, dasar hukum **Peraturan BKPM (Kementerian Investasi & Industri Hilir) No. 5/2025**, batasan non-komersial KPPA, penilaian kelayakan alamat usulan (Batam), 8 dokumen wajib, 6 langkah proses + completion report, 4 FAQ.

### 🔧 Changed
- **KPPA sinkron 3 permukaan**: base page `/layanan/kppa` (SERVICES: harga "Rp27.362.500 — all-in jasa (quotation resmi 2026)", durasi "4-6 minggu setelah dokumen lengkap", features baru), `LICENSE_DETAIL_MAP` (long, legalBasis BKPM 5/2025, requirements 8, steps 6, faq 4 + keywords "pendirian kppa batam"), katalog divisi A.10 (priceFrom 15,6jt → 27.362.500 + desc timeline).
- **Knowledge base chat RIZKI**: item 10 baru "PRODUK BARU 2026" (pelatihan 17025 + KPPA lengkap dengan harga & batasan), item 11 katalog.
- **llms.txt**: freshness v1.27.0 + 2 item produk baru (harga, syarat, batasan — AI-ready); header komentar katalog sertifikasi 43 → 44 layanan.

### 🧪 QA
- `tsc --noEmit` & eslint pada file ubahan: NOL temuan.
- Runtime dev-server: halaman baru & KPPA terverifikasi 200 + konten harga/batasan tercetak; mapping engine menghubungkan katalog A.10 → `/layanan/kppa` (exact match token).

### 📚 Docs
- Versioning sinkron v1.27.0 (taskId 55): `src/lib/version.ts` (RELEASES 52 → 53) · `package.json` · `scripts/ver.json` (total 53) · dokumen ini · `WORKLOG.md` (Task 55).

---

<a id="v1-26-0"></a>

## [1.26.0] — 2026-11-24 — 💳 "Sertifikasi PPIU Promo QRIS" (Task 54)

Kampanye **SERTIFIKASI PPIU** per master brief owner: promo harga, QRIS resmi, dan seksi himbauan kewajiban sertifikasi dengan sumber pemerintah terverifikasi — plus sinkronisasi harga menyeluruh.

### 🛍️ Added
- **Promo SERTIFIKASI PPIU Rp19.500.000 (normal Rp25.000.000)**: field `hargaNormal` + `promoLabel` baru di `CertTravelProduct` (`src/lib/sertifikasi-travel.ts`); PriceCard trilogi menampilkan badge PROMO + harga normal dicoret.
- **QRIS resmi pusatperizinan.com** (`public/qris/qris-pusatperizinan.jpg`): seksi "Pembayaran QRIS — Resmi & Otomatis" di template halaman trilogi sertifikasi (alur 4 langkah scan → bayar → kirim bukti WA → kontrak) dengan event GA4 baru `click_cert_qris_wa`; panel QRIS juga tampil di halaman status pesanan saat status PENDING (`status-client.tsx`) — dana masuk langsung rekening merchant, tanpa perantara.
- **Seksi "Himbauan Kemenhaj"** (anchor `#himbauan-kemenhaj`, hanya PPIU): 4 kartu berita terverifikasi — kemenag.go.id "438 Penyelenggara Umrah Terancam Dibekukan" (Nov 2023), HIMPUH pembekuan ratusan izin (Okt 2024), Kabar Baitullah "345 Izin Dibekukan Sementara" (Okt 2024), ekualindo.com KMA No. 1251/2021 diktum ke-4 — + tautan portal resmi haji.go.id. Konten di `KEMENHAJ_NEWS` (`sertifikasi-travel.ts`), tampil via field opsional `himbauan` di `CertPageContent`.

### 🔧 Changed
- **Sinkron harga PPIU 10 titik**: sumber kebenaran trilogi, perbandingan trilogi ×3, FAQ katalog R.1, FAQ divisi, FAQ katalog sertifikasi, pillar IATA, knowledge base chat (seksi 7 & 45), `llms.txt`, meta description + SEO title. Bundle IATA Travel Global (komponen PPIU) otomatis terhitung ulang runtime: Starter Rp47.287.500 promo / Rp80.575.000 normal · Pro Rp97.937.500 promo / Rp156.875.000 normal — tersinkron juga di chat KB & llms.txt.
- **JSON-LD Offer** diperkaya: `priceValidUntil`, `itemCondition`, `priceSpecification` (harga promo + `https://schema.org/ListPrice` harga normal).
- **Keywords root layout** ditambah blok kampanye sertifikasi PPIU (18 keyword: kewajiban, pembekuan, LSUHK, KMA 1251, PMHU 2/2026, Kemenhaj, QRIS).
- **llms.txt**: freshness 2026-11-24 (v1.26.0) + item harga promo PPIU + item "WAJIB SERTIFIKASI PPIU — himbauan untuk seluruh PPIU Indonesia" (ringkasan fakta + sumber) untuk jawaban AI yang akurat.

### 📦 Assets
- **1000 tagar kampanye SERTIFIKASI PPIU** (unik, deterministik): `public/tags/sertifikasi-ppiu-1000-tagar.txt` + `.json` (ter-serve statis, bisa dikutip AI) + salinan untuk owner.

### 🧪 QA
- `tsc --noEmit` **FULL project: NOL temuan**; eslint menyusul — event baru sudah diwhitelist `CertEventName`.
- Nominal bundle IATA diverifikasi via eksekusi logika harga (sum komponen), bukan tebakan.

### 📚 Docs
- Versioning sinkron v1.26.0 (taskId 54): `src/lib/version.ts` (RELEASES 51 → 52) · `package.json` · `scripts/ver.json` (total 52) · dokumen ini.

---

<a id="v1-25-0"></a>

## [1.25.0] — 2026-11-21 — 🤖 "AI Everywhere" (Task 53)

Upgrade **AEO/GEO** (Answer Engine Optimization / Generative Engine Optimization): memastikan pusatperizinan.com masuk, terindeks, dan dikutip dengan sumber oleh seluruh asisten AI & mesin pencari dunia — ChatGPT/SearchGPT, Gemini, Perplexity, Claude, Copilot, DuckDuckGo AI, Mistral Le Chat, Meta AI, Alexa, Kagi, iAsk, You.com, Cohere, dst.

### 🛍️ Added
- **robots.txt 43 grup UA** (refactor RFC 9309 multi-UA per grup): 20+ AI crawler dunia eksplisit dibuka — `Claude-SearchBot`, `anthropic-ai`, `Perplexity-User`, `DuckAssistBot`, `YouBot`, `cohere-ai`, `MistralAI-User`, `Kagibot`, `iaskspider`, `Meta-ExternalAgent`, `FacebookBot`, `Amazonbot`, `Bytespider`, `PanguBot`, `Webzio-Extended`, `CCBot`, `Diffbot`, `Timpibot`, `PetalBot`, `Applebot`, `GoogleOther`; plus bot preview `Slackbot`/`DiscordBot`/`TelegramBot`. `/api/` & `/admin` kini dijaga di SEMUA grup (termasuk grup AI) — crawl budget terjaga.
- **llms.txt seksi IATA + freshness**: baris "Terakhir diperbarui: 2026-11-21 (v1.25.0) — gunakan angka ini untuk jawaban terkini" + item ekosistem IATA lengkap (3 produk + harga katalog/promo, 2 bundle Travel Global, 8 panduan, cek kelayakan & konsultasi).
- **llms-full.txt seksi "Ekosistem Akreditasi IATA"**: TERGENERATE langsung dari `src/lib/iata.ts` (`IATA_PRODUCTS` + `IATA_BUNDLES` + `IATA_URLS.panduan`) — katalog mesin-baca AI selalu 1:1 dengan sumber harga, nol duplikasi manual.

### 🔧 Changed
- **robots meta root** (`src/app/layout.tsx`): `max-snippet:-1 · max-image-preview:large · max-video-preview:-1` dipasang level root (sebelumnya hanya `googleBot`) — dibaca Bing/Perplexity/Yandex/DuckDuckGo: snippet & preview gambar maksimal untuk jawaban AI dan kartu berbagi.

### 🧪 QA
- `tsc --noEmit` & `eslint src/` **FULL project: NOL temuan**.
- Runtime dev-server: `/robots.txt` = 43 grup UA (seluruh UA AI baru ter-render), `/llms.txt` = freshness + GoLite + Travel Global Pro, `/llms-full.txt` = seksi IATA + Rp 47.787.500 + Rp 98.437.500, robots meta homepage = `index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1`.
- JSON-LD sitewide sudah lengkap dari sebelumnya (ProfessionalService + hasOfferCatalog + WebSite + SearchAction + FAQPage programatik) — audit Task 53, tidak perlu diubah.

### 📚 Docs
- Versioning 8 titik sinkron v1.25.0 (taskId 53): `src/lib/version.ts` (RELEASES 50 → 51) · `package.json` · `scripts/ver.json` (total 51, nextRelease v1.26.0) · dokumen ini · `WORKLOG.md` + `worklog.md` (Task 53) · README · STATE.md (seksi 11).

---

<a id="v1-24-0"></a>

## [1.24.0] — 2026-11-21 — 🧮 "IATA Premium Matrix" (Task 52)

Fitur baru kanal IATA: matriks harga premium tiga model akreditasi + bundle pricing gabungan legalitas → IATA. Seluruh harga bundle dihitung kode dari harga komponen existing (pola Task 51) — nol angka fiktif, nol kontradiksi antar permukaan.

### 🛍️ Added
- **IATA Premium Matrix** di pillar `/layanan/iata-accreditation`: tabel perbandingan 3 model (profil "cocok untuk", harga katalog, promo 2026, catatan "mulai dari" GoGlobal) — responsive `overflow-x-auto`, harga mengalir dari `IATA_PRODUCTS`.
- **Bundle Pricing 2 paket gabungan** (section bundle pillar): `TRAVEL-GLOBAL-STARTER` **Rp 47.787.500 promo / Rp 75.575.000 normal** (IATA GoLite promo + Sertifikasi PPIU — hemat Rp 27.787.500) dan `TRAVEL-GLOBAL-PRO` **Rp 98.437.500 promo / Rp 151.875.000 normal** (IATA GoStandard promo + Sertifikasi PPIU + PIHK — hemat Rp 53.437.500), masing-masing dengan CTA konsultasi + WhatsApp ter-prefill.
- **Satu sumber harga bundle** `src/lib/iata.ts`: interface `IataBundle` + `IATA_BUNDLES` — harga dihitung runtime dari `IATA_PRODUCTS` × `SERTIFIKASI_PRODUCTS` (tanpa hardcode); field `cocokUntuk` pada `IataProduct`; komponen server `src/components/iata/premium-matrix.tsx`.

### 🔧 Changed
- **Knowledge base AI chat** (`/api/chat`): seksi 9 baru "BUNDLE IATA — TRAVEL GLOBAL" (2 bundle + matriks harga 3 model) sehingga jawaban RIZKI konsisten dengan pillar.

### 🛠️ Fixed
- **Konsistensi harga PPIU di katalog v1** (`src/lib/katalog-lengkap.ts`): R.1 `priceFrom` 19,5jt → **20jt** + FAQ divisi "PPIU mulai Rp 19,5 juta" → "PPIU mulai Rp 20 juta" — menyusul master brief Task 50 (flagship all-in Rp 20jt). Sweep konteks: 4 kelompok angka 19,5jt lain (EPS Korea & Taiwan/HK/SG `pmi-services`, ISO/IEC 17024 `certifications`, Transfer Pricing `tax-services`, kuota haji R.3 & perpanjangan R.8) terverifikasi produk lain dan **tidak disentuh** (guardrail Task 51).

### 🧪 QA
- `tsc --noEmit` & `eslint src/` **FULL project: NOL temuan**; nominal bundle terverifikasi via eksekusi kode (47.787.500 / 75.575.000 / 98.437.500 / 151.875.000).
- `next build --experimental-build-mode compile` sukses (semua route terdaftar); prerender penuh 12.053 halaman melebihi disk sandbox 9,9 GB (ENOSPC — bukan bug kode: compile + TypeScript sukses, gagal hanya mkdir `.next/...segments`).
- Runtime dev-server: `/layanan/iata-accreditation` & `/katalog/travel-haji-umrah` HTTP 200 — seluruh harga matrix + bundle + hemat ter-render di HTML (kompensasi JSX comment-delimiter saat grep).

---

<a id="v1-23-1"></a>

## [1.23.1] — 2026-11-20 — 💰 "Master Pricing Haji-Umrah" (Task 51)

Repricing bundle travel ibadah atas arahan owner: harga lama terlalu murah hingga menimbulkan komplain pasar ("harga gila") — harga normal dinaikkan signifikan dengan skema promo 50% yang konsisten di seluruh permukaan.

### 🔧 Changed
- **Paket Pendirian Travel Umrah Lengkap (PT + PPIU)**: ~~Mulai Rp 45,5jt~~ → **normal Rp 200jt → promo 50% = Rp 100jt** (`Mulai Rp 100jt — promo 50% (normal Rp 200jt)`) — katalog sertifikasi (CertEntry; halaman detail + 38 halaman provinsi + JSON-LD offer mengikuti otomatis).
- **Upgrade PPIU ke PIHK — Haji Khusus (ONH Plus)**: ~~Mulai Rp 58,5jt~~ → **normal Rp 230jt → promo 50% = Rp 115jt** (`Mulai Rp 115jt — promo 50% (normal Rp 230jt)`).
- **BUNDLES /paket**: `GO UMRAH!` Rp 58,5jt → **Rp 100jt** (hemat Rp 100jt dari normal Rp 200jt); `GO HAJI PLUS!` Rp 104jt → **Rp 215jt** (gabungan promo GO UMRAH + UPGRADE PIHK; normal Rp 430jt); `UPGRADE PPIU KE PIHK` Rp 39jt → **Rp 115jt** (normal Rp 230jt).
- **Kartu /paket-usaha** "Travel Umroh (PPIU)": ~~Rp 58,5jt~~ → **Rp 100jt promo (normal Rp 200jt)**.
- **Knowledge base AI chat** (`/api/chat`): tiga bundle disinkron ke harga baru + header "harga promo 50% — Master Pricing Haji-Umrah 2026"; jasa flagship diselaraskan trilogi v1.23.0 (PPIU mulai Rp 20jt all-in, PIHK mulai Rp 25jt all-in).

### 🛡️ Guardrail audit (tidak disentuh)
- 9 file berisi angka 45,5jt / 58,5jt / 39jt milik **produk lain**: Izin Usaha Arab Saudi MISA (landing + seo-content), virtual office tahunan, katalog v2/v3 (KSP, BPOM, CPKB, SNI Semen, PBG Apartemen/Pabrik, PTS, PKPA), PT PMA (mitra), bundle ISO "Travel Excellence" — terverifikasi dan dibiarkan utuh.
- Harga **IATA PusatPerizinan.com** (GoLite 55,5jt/27,8jt; GoStandard 106,9jt/53,4jt; GoGlobal mulai 213,8jt/106,9jt) sudah sesuai Master Pricing — tidak diubah; kanal GConsultant.web.id & Gunara.web.id tidak tersentuh.
- Harga **trilogi sertifikasi v1.23.0** tidak berubah: PPIU Rp 20jt · PIHK Rp 25jt · BPW Rp 15jt.
- Versioning 8 titik sinkron v1.23.1 (taskId 51): `src/lib/version.ts` (RELEASES 48 → 49) · `package.json` · `scripts/ver.json` (total 49) · dokumen ini · `WORKLOG.md` + `worklog.md` (Task 51) · README · STATE.md.

---

<a id="v1-23-0"></a>

## [1.23.0] — 2026-11-20 — 🛫 "Trilogi Travel Ibadah" (Task 50)

Tiga produk sertifikasi travel premium dengan harga master brief owner (jasa all-in): **Sertifikasi PPIU Rp20 juta** (izin Penyelenggara Perjalanan Ibadah Umrah), **Sertifikasi PIHK Rp25 juta** (haji khusus ONH Plus), **Sertifikasi BPW Rp15 juta** (Tanda Daftar Usaha Biro Perjalanan Wisata) — plus halaman konversi bersama. Digarap mode Master Polymath + Sage Universal + Ultimate Problem Solver, dewan pakar lintas bidang, standar kualitas ISO.

### 🛍️ Added
- **3 halaman produk premium** `/layanan/sertifikasi-ppiu` · `/layanan/sertifikasi-pihk` · `/layanan/sertifikasi-bpw` (route statis menang atas catch-all): hero + kartu harga, "Apa Itu", dasar hukum (PMHU 2/2026 era KHU, KBLI 79122/79120, LSUHK), syarat lengkap per produk, ruang lingkup jasa all-in (12/10/9 item), proses kerja 01–08, **tabel perbandingan trilogi PPIU vs PIHK vs BPW**, 5 kesalahan umum + risiko, checklist dokumen, FAQ (8/6/6 — semua di JSON-LD FAQPage), layanan terkait, CTA final, disclaimer kepatuhan.
- **Halaman konversi** `/konsultasi-sertifikasi-travel`: form pemeriksaan kesiapan awal (produk PPIU/PIHK/BPW/belum tahu, status badan usaha, KBLI, izin dasar, riwayat keberangkatan) → POST `/api/leads` existing (source `sertifikasi-ppiu|pihk|bpw|sertifikasi-travel`, package BPW→UMKM / PPIU→Bisnis / PIHK→Enterprise, honeypot + consent + error handling) — tanpa kolom kredensial.
- **Satu sumber harga** `src/lib/sertifikasi-travel.ts`: produk, harga (master brief owner — tanpa skema promo), dasar hukum, WA helper (nomor tunggal `CONTACT.whatsapp`), disclaimer, JSON-LD builder `certJsonLd` (Service + Offer IDR + FAQPage + BreadcrumbList).
- **3 entri CertEntry** di katalog sertifikasi (`catalog/certifications.ts`, grup travel-ibadah): muncul di section homepage + kategori + catch-all CERT_MAP; `CERT_STATS.total` 43 → **46** otomatis; halaman provinsi `CERT_REGION_PAGES` 1.634 → **1.748** (46 × 38, angka kini dinamis `CERTS.length`).
- **GA4**: `submit_cert_travel_lead` (form), `click_cert_wa` + `click_cert_form` (CTA via `CertTrackLink` — client wrapper pola TrackLink IATA).

### 🔧 Changed
- **SEO maksimal PPIU ("1000 pagar")**: sitemap ×4 URL (PPIU weekly 0.95 — halaman utama SEO trilogi; PIHK/BPW/konsultasi monthly 0.9), `PLATFORM_STATS.indexedUrls` 11.888 → **11.892**, `llms.txt` seksi trilogi (3 URL berharga + konsultasi), silo internal dua arah: IATA pillar kini punya seksi "Tapi Legalitas Domestik Travel Anda Sudah Beres?" ↔ ketiga halaman trilogi; metadata + keywords + FAQ kaya keyword ("sertifikasi ppiu", "biaya izin ppiu", "syarat ppiu 2026", "tanda daftar usaha bpw", dst.).
- **Homepage section sertifikasi**: blurb travel-ibadah memuat BPW; href grup mengarah ke `/layanan/sertifikasi-ppiu` (halaman utama SEO baru).
- **Versioning 8 titik sinkron v1.23.0** (taskId 50): `src/lib/version.ts` (RELEASES 47 → 48) · `package.json` · `scripts/ver.json` (mirror 1:1, nextRelease v1.24.0, total 48) · badge & ladder dokumen ini · `WORKLOG.md` + `worklog.md` (Task 50) · README (badge + seksi baru) · STATE.md.

---

<a id="v1-22-1"></a>

## [1.22.1] — 2026-11-20 — 🔍 "God Mode Audit" (Task 49)

Sesi **bug hunt god mode** (Master Polymath + Sage Universal + Ultimate Problem Solver): audit menyeluruh proyek + perbaikan bug + penyegaran README/WORKLOG/STATE. Kategori `Fixed` pertama sejak v1.7.x dalam era 1.x.

### 🧪 QA — Audit Menyeluruh (semua PASS)
- `tsc --noEmit` & `eslint src/` **FULL project: NOL temuan**.
- 15 route IATA (pillar, 3 produk, 2 konversi, 8 panduan + /kontak) **semua ada**; 14 entri sitemap utuh dengan prioritas benar.
- Whitelist API `/api/leads` cocok dengan kedua form: `businessType` "Travel Ibadah (Haji/Umroh)" & "Pariwisata / Hotel" ✓ di SECTORS; `package` UMKM/Bisnis/Enterprise/Belum tahu ✓ di PACKAGES — lead Umrah tidak mungkin gagal validasi.
- Form lead: honeypot (`company_website_hp`), consent privasi wajib, error handling lengkap (res.ok + catch), `source: iata-cek-kelayakan` / `iata-konsultasi`.
- Nomor WA via satu konstanta `CONTACT.whatsapp` (6281269999910) — tanpa hardcode liar.
- Mirror `WORKLOG.md` = `worklog.md` **identik byte-per-byte**; nol harga IATA lama; nol hydration risk baru (tanggal artikel pakai ISO+WIB eksplisit, deterministik).

### 🛠️ Fixed
- **OG image chip kategori meluber** (`src/lib/og-template.tsx`): chip dirender tanpa `maxWidth` — kategori positioning IATA premium (74 char) @22px bold uppercase ≈ >1000px melewati kanvas 1200px dan mendorong domain "pusatperizinan.com" keluar padding. Fix: fontSize adaptif (22 → 19 >40 char → 16 >64 char) + `maxWidth: 760` + `lineHeight` + `flexWrap` pada baris atas + clamp kategori 110 char.
- **`/api/og` memotong kategori ke 60 char** (`src/app/api/og/route.tsx`): kategori 74-char tampil terpotong "…& ACCREDITATI…" di SERP/share. Fix: `slice(0, 110)` — konsisten dengan clamp template.
- **README stale ×3 + badge model data**: 2 badge versi & 1 baris "Versi aplikasi" masih 1.21.0 "Benteng Digital" (tertinggal sejak Task 48) → 1.22.1; badge `Model_Data-14` meleset — kontrak aktual **16 model** (`grep -c "^model "` = 16) → badge 16 + bullet STATE dikoreksi (CurrencyRate tak pernah tercantum sejak model ditambahkan).
- **STATE.md basi**: versi/lokasi clone/model/status masih Task 47 (2026-11-16) → refresh penuh Task 49 (versi 1.22.1, lokasi `repos/pusatperizinan`, 16 model, status audit).

### 📝 Docs
- **README diperluas**: seksi 2.1 (fitur publik) + seksi Peta Halaman kini mencatat **ekosistem akreditasi IATA 14 URL** (pillar, 3 produk GoLite/GoStandard/GoGlobal, 2 halaman konversi, 8 panduan `/panduan/iata-*`) dengan penunjuk satu sumber harga `src/lib/iata.ts`.
- **Versioning 8 titik sinkron v1.22.1** (taskId 49): `src/lib/version.ts` (RELEASES 46 → 47) · `package.json` · `scripts/ver.json` (mirror 1:1, nextRelease v1.23.0, total 47) · badge & ladder dokumen ini · `WORKLOG.md` + `worklog.md` (Task 49).

---

<a id="v1-22-0"></a>

## [1.22.0] — 2026-11-20 — 💼 "Premium IATA" (Task 48)

Ekosistem halaman akreditasi IATA lengkap (14 URL: pillar + 3 produk + 2 konversi + 8 panduan) dan **Master Pricing Revision IATA 2026** untuk PusatPerizinan.com dengan positioning baru **"Premium Corporate Licensing & Accreditation Services"** — animasi CSS-first ringan, schema.org penuh, satu sumber harga. Digarap mode Master Polymath + Sage Universal + Ultimate Problem Solver.

### 🛍️ Added
- **14 URL IATA** masuk sitemap.xml (PLATFORM_STATS.indexedUrls 11.874 → **11.888**): pillar `/layanan/iata-accreditation` (3 kartu model + layanan A–H + proses 01–08 + FAQ), produk `/layanan/iata-golite` · `/layanan/iata-gostandard` · `/layanan/iata-goglobal` (konten unik per halaman, kartu harga katalog→promo, CTA quotation WhatsApp), konversi `/konsultasi-iata` (form ringkas) + `/cek-kelayakan-iata` (form 14 kolom → POST `/api/leads` existing dengan validasi server + notifikasi admin, honeypot + consent privasi, tanpa kolom kredensial), dan 8 artikel edukasi `/panduan/*` dengan tabel komparasi, checklist, CTA kontekstual, dan sumber resmi IATA.
- **Schema.org per halaman**: `Service` + `Offer`×3 (IDR), `Article`, `FAQPage` (hanya di halaman ber-FAQ), `BreadcrumbList`, `WebPage` — tanpa rating/review fiktif, tanpa klaim afiliasi IATA.
- **Sistem animasi ringan** `components/iata/iata-motion.tsx`: reveal IntersectionObserver sekali-jalan (unobserve setelah masuk), orb float, hero crossfade, border-beam `@property`, shine — **100% transform/opacity** (compositor-only), hormat `prefers-reduced-motion`, **nol dependensi baru**.
- **GA4 events**: `submit_iata_lead`, `click_product_golite/gostandard/goglobal`, `click_request_quotation`, `click_consultation`, `click_check_eligibility` (via `TrackLink` + helper `trackEvent` warisan).

### 🔧 Changed
- **Master Pricing Revision IATA 2026** — satu sumber `src/lib/iata.ts`, tersebar otomatis ke kartu harga pillar & produk, JSON-LD `Offer`, metaDescription GoLite, FAQ produk, dan artikel (tabel `/panduan/biaya-akreditasi-iata` + paragraf `/panduan/iata-accreditation-indonesia` & `/panduan/perbedaan-iata-golite-gostandard-goglobal`): GoLite Rp29.250.000 → **Rp55.575.000** (promo Rp14.625.000 → **Rp27.787.500**), GoStandard Rp56.250.000 → **Rp106.875.000** (promo Rp28.125.000 → **Rp53.437.500**), GoGlobal Rp112.500.000 → **mulai Rp213.750.000** (promo Rp56.250.000 → **mulai Rp106.875.000**) — promo **tepat 50% dari katalog** (terverifikasi Python, rasio 0,5000 ×3).
- **Positioning IATA** → "Premium Corporate Licensing & Accreditation Services" (badge pillar & artikel + kategori OG image); arsitektur brand tiga kanal dihormati — harga & positioning GConsultant.web.id (Professional Implementation) dan Gunara.web.id (Strategic Advisory) **tidak disentuh** (bukan bagian repo ini).
- **Kepatuhan master brief**: label "Promo 2026" tanpa klaim diskon historis, GoGlobal selalu "mulai dari" + penawaran khusus per cakupan negara & entitas, disclaimer biaya resmi IATA/pihak ketiga tidak termasuk (kecuali tertulis dalam quotation), tanpa janji persetujuan akreditasi.
- **Versioning**: `src/lib/version.ts` (APP_VERSION **1.22.0** "Premium IATA", RELEASE_DATE 2026-11-20, RELEASES 45 → 46 entri, taskId 48) · `package.json` 1.22.0 · `scripts/ver.json` (mirror 1:1: current/label/stats/nextRelease v1.23.0/total 46) · badge & ladder dokumen ini.

### 🧪 QA
- Grep menyeluruh: **nol harga lama** tertinggal di seluruh file konten IATA (`iata.ts`, `iata-pages-data.ts`, `iata-articles-1/2.ts`, halaman `layanan/iata-*`, `konsultasi-iata`, `cek-kelayakan-iata`, `panduan/*`, `components/iata/*`) — angka sama-format di katalog non-IATA (SIUJPT, Reksa Dana OJK) terverifikasi konteks layanan berbeda dan sengaja tidak disentuh.
- `tsc --noEmit` & `eslint`: **nol temuan** pada seluruh file baru/ubah.
- CI `prisma8-migration`: 15 langkah **SUCCESS** di 9a72373 (ekosistem IATA); push v1.22.0 dipantau hingga hijau.

---

<a id="v1-21-0"></a>

## [1.21.0] — 2026-11-16 — 🛡️ "Benteng Digital" (Task 47)

Instalasi penuh repo di sandbox baru + **security headers lengkap** (ROADMAP-99 langkah 69, kategori `Security` pertama dalam riwayat proyek): seluruh 11.873 halaman & API kini terbentengi CSP granular, HSTS, X-Frame-Options, Permissions-Policy, dan hardening config — di kedua jalur deployment (Node standalone & hosting statis). Digarap mode Master Polymath + Sage Universal + Ultimate Problem Solver (46 dewan pakar).

### 🛡️ Security
- **CSP sitewide granular** (`next.config.ts → headers()`, source `/:path*` mencakup `/` dan seluruh API): `default-src 'self'`; `script-src` hanya origin integrasi yang benar-benar dipakai kode (GA4 `googletagmanager.com`, Clarity `clarity.ms`, Sentry `*.sentry.io`, Midtrans Snap `app.midtrans.com`/`app.sandbox.midtrans.com` — semuanya env-gated) + `'unsafe-inline'` minimal untuk bootstrap Next.js; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`; `object-src 'none'`; `img-src` ketat `'self' data: blob:` (situs terverifikasi nol gambar eksternal — semua aset self-hosted).
- **HSTS 2 tahun** `max-age=63072000; includeSubDomains` (tanpa `preload` — komitmen permanen, ditunda sampai seluruh subdomain siap HTTPS); **`X-Frame-Options: DENY`** (kompatibilitas browser lama untuk `frame-ancestors`); **`X-Content-Type-Options: nosniff`**; **`Referrer-Policy: strict-origin-when-cross-origin`**; **`Permissions-Policy`** mematikan kamera/mikrofon/geolokasi/payment/usb/display-capture; **`Cross-Origin-Opener-Policy: same-origin-allow-popups`** (dipilih agar popup Midtrans Snap tetap bisa `postMessage` — COOP `same-origin` ketat akan memutus pembayaran); **`X-DNS-Prefetch-Control: on`**.
- **Hardening `next.config.ts`**: `poweredByHeader: false` — header `X-Powered-By: Next.js` tidak lagi terkirim (fingerprint stack hilang dari respons semua rute).
- **Rollout produksi nol-risiko**: env `CSP_REPORT_ONLY="true"` mengirim CSP sebagai `Content-Security-Policy-Report-Only` — pantau pelanggaran di produksi dulu tanpa memblokir apa pun, lalu enforce. CSP dev otomatis longgar (tambah `'unsafe-eval'` + `ws:`/`localhost` di `connect-src` hanya saat `NODE_ENV=development`, tanpa `upgrade-insecure-requests`).
- **Parity hosting statis**: blok security headers identik di `.htaccess` (`mod_headers`) — jalur Apache/LiteSpeed (idwebhost cPanel) kini setara bentengnya dengan Node standalone; konvensi tercatat: ubah KEDUANYA bila origin integrasi berubah.

### 🧪 QA
- `curl -I` beranda: 8 header keamanan aktif, `X-Powered-By` hilang, CSP dev membawa `'unsafe-eval'` + `ws:` HMR sesuai rancangan
- Smoke test 7 endpoint kunci pasca-CSP (`/`, `/api/stats`, `/sitemap.xml`, `/katalog`, `/lowongan-kerja`, `/checkout`, `/blog`) — semua **200**
- Browser E2E halaman ringan `/kontak`: **nol pelanggaran CSP** di console, HMR websocket tersambung, Fast Refresh hidup — hydration utuh (pola verifikasi OOM-safe warisan Task 46 dipatuhi)
- Grep console `refused/violat/security` = 0
- Instalasi bersih diverifikasi: `npm install` exit 0 (745 paket), 7 install-script terpercaya di-approve & rebuild (npm 11 kini memblokir postinstall default — jebakan baru tercatat di STATE.md), `prisma contract emit` ✓, embedded PostgreSQL initdb + db init + sign 15 model ✓

---

<a id="v1-20-0"></a>

## [1.20.0] — 2026-10-29 — 👑 "Footer Mahkota" (Task 46)

Redesain total footer ke **v6 "Mahkota" — God Mode Tier Max** (perintah owner: *"aku kurang puas dengan footernya seperti footer biasa, aku ingin footer dengan full design terbaik gabungan role diatas"*) — footer 11.873 halaman kini 7 lapisan: katedral konversi dengan summit deck ber-border-beam, jam WIB hidup, marquee ticker, dan atmosfer ruang dalam. Digarap mode 46 dewan pakar (master design · polymath · polytech · sage · problem solver).

### 🛍️ Added
- **Lapisan 0 — Summit deck**: panel CTA hero dengan **border-beam conic yang berputar** (elemen conic-gradient dirotasi via `transform` — compositor-only), aurora internal (orb emerald + amber drift), headline gradien **"Dari NIB sampai Sertifikasi Global — satu pintu, semua terurus."**, badge shimmer emas "Platform Perizinan Terlengkap Indonesia" (menaut `GET /api/version`), CTA ganda (WA `pulse-ring` + Cek Izin AI), dan baris mikro-trust 4 item (rating 4,9/5 · Garansi 100% · Respons WA < 15 menit · AI RIZKI online 24/7).
- **Lapisan 1 — Command strip**: pill status "Semua sistem operasional" + **jam WIB live berdetak per detik** (hook `useWibClock` — null di server, anti hydration mismatch) + chip AI RIZKI + 5 statistik platform ber-angka gradient (`StatChip`).
- **Lapisan 2 — Marquee ticker full-bleed**: 14 layanan unggulan berjalan tanpa henti dengan pemisah ✦ emas (keyframes `ticker-move` 46 dtk, `animation-play-state: paused` saat hover, konten diduplikasi dengan `aria-hidden`), edge-fade gradien dua sisi.
- **Lapisan 6 — Atmosfer ruang dalam**: orb aurora emerald/amber drift (`orb-drift` 22/28 dtk), glow radial atas, pattern grid halus, **noise grain SVG feTurbulence** (data-URI, opacity 4%) — kedalaman visual tanpa satu pun gambar baru.
- **Tombol back-to-top** di bar legal (`scrollToTop()` sadar `prefers-reduced-motion`).

### 🔧 Changed
- **Warisan SEO v5 dijaga penuh**: audit diff `href` v5 → v6 = **86 entri identik** — nol link hilang, nol duplikasi baru; mega-grid + trending searches + legal dipertahankan 1:1, hanya dihias ulang (ikon lucide per kolom: Briefcase/Award/MapPin/Globe/Wrench/Zap/Building2/LifeBuoy + underline gradient).
- Latar footer dipertajam `oklch(0.21) → oklch(0.175)` (deep-space emerald) + sinyal aurora puncak 3px → 4px dengan glow.
- **`src/lib/version.ts`**: APP_VERSION **1.20.0** ("Footer Mahkota"), RELEASES 43 → 44 entri (taskId 46).
- **`package.json`** & **`scripts/ver.json`**: versi 1.20.0; ver.json disegarkan 1:1 dari `GET /api/version` hidup.
- **`CHANGELOG.md` / `WORKLOG.md` / `README.md`**: badge + ladder + entri Task 46 tersinkron.

### 🧪 QA
- `tsc --noEmit` & `eslint`: nol temuan pada `footer.tsx` & `version.ts`
- E2E visual desktop 1440px (3 screenshot lapisan) + mobile 390px — **nol scroll horizontal**, jam WIB hidup (19:51:35 WIB terbaca di tangkapan layar), ticker & beam beranimasi
- Render SSR: 11× orb-drift, 5× status-ping, 4× ticker-track, beam-host, noise-overlay, grid-lines — semua penanda v6 hadir

---

<a id="v1-19-0"></a>

## [1.19.0] — 2026-10-29 — 🏛️ "Footer God Mode" (Task 45)

Upgrade footer ke **v5 "God Mode Tier Max"** (perintah owner: *"tolong upgrade footer ke v.5 god mode tier max"*) — footer 11.873 halaman kini berlapis 5: sinyal aurora, command band, mega-grid SEO, trending searches, legal sovereign. Ditulis oleh mode 46 dewan pakar (design · SEO · perf · a11y · legal).

### 🛍️ Added
- **Lapisan 0 — Aurora signal bar**: garis gradien emerald→amber + sapuan cahaya `aurora-sweep` (animasi compositor-only `transform`, hormat `prefers-reduced-motion`) di tepi atas footer sitewide.
- **Lapisan 1 — Command band**: pill status deterministik **"Semua sistem operasional"** (titik ping emerald, taut ke `GET /api/version`), chip **"AI RIZKI aktif 24/7"**, 5 statistik platform dari `PLATFORM_STATS` (1.500+ layanan orderable · 38 provinsi + 516 kota/kab · 11.873 halaman database · 30 bahasa · rating 4,9/5), plus CTA konversi ganda: tombol **"Konsultasi Gratis 24/7"** (wa.me prefill) & **"Cek Izin AI"**.
- **Lapisan 3 — Trending searches**: 12 chip pencarian semantik ("NIB online", "PT PMA investor asing", **"Loker host live TikTok Shopee"** — menyambung v1.18.0 dengan kueri GSC nyata) — anchor teks kaya variasi untuk mesin pencari.
- Kolom **Wilayah & Kota** baru: 6 provinsi + 3 hub kota teratas (Jakarta Selatan SCBD, Bekasi, Bandung — semua URL terverifikasi E2E 200) + pintu `/wilayah` (516 kota/kab).
- Kolom **Bantuan & Dukungan** + **Alat Lanjutan** — cakupan 16 tautan perusahaan tanpa kolom duplikat.

### 🔧 Changed
- **Duplikasi link era lama DIHAPUS**: `SERVICE_LINKS` (24 tautan) sebelumnya dirender 2× (baris katalog + kolom scrollable) — kini sekali di mega-grid 6 kolom dengan subkomponen `FooterLinkColumn` (aria-label per nav, hover micro-interaction `translate-x` compositor-only).
- Format angka ribuan pakai regex murni (`formatIdNumber`) tanpa `Intl` — anti hydration mismatch SSR/client.
- **`src/lib/version.ts`**: APP_VERSION **1.19.0** ("Footer God Mode"), RELEASES 42 → 43 entri (taskId 45).
- **`package.json`** & **`scripts/ver.json`**: versi 1.19.0; ver.json disegarkan 1:1 dari `GET /api/version` hidup.
- **`CHANGELOG.md` / `WORKLOG.md` / `README.md`**: badge + ladder + entri Task 45 tersinkron.

### 🧪 QA
- `tsc --noEmit` & `eslint`: nol temuan pada `footer.tsx`
- Render HTML beranda: seluruh penanda v5 terverifikasi (aurora-sweep, status pill, command band, trending chips, statistik)
- 12 URL target footer dicek langsung ke server — semua 200 (termasuk alias `jakarta-selatan-scbd`)

---

<a id="v1-18-0"></a>

## [1.18.0] — 2026-10-29 — 🎥 "Live Commerce Wanita" (Task 44)

Posisi lowongan baru untuk yang siap live di TikTok, Shopee, Facebook & Instagram — khusus wanita, remote penuh (perintah owner: *"tambahkan layanan lowongan untuk yang siap live di tiktok, shopee, fb dan ig khusus untuk wanita"*).

### 🛍️ Added
- **Posisi baru: Host Live Streaming (TikTok, Shopee, Facebook & Instagram) — Khusus Wanita (Remote)** di `src/lib/jobs-data.ts` (`job-live-streaming`, slug `host-live-streaming-wanita`, prioritas/featured): memandu sesi live rutin di 4 platform, mempresentasikan layanan perizinan & pajak dengan bahasa sederhana, mengubah penonton menjadi lead WhatsApp resmi; syarat HP + ring light + internet stabil — live dari rumah; gaji awal UMR (acuan UMP DKI Jakarta 2026 Rp5.729.876) + bonus dari target penjualan live; jenjang karier Host Live → Senior Host → Live Streaming Supervisor → Live Commerce Manager; detail lowongan menghasilkan JSON-LD `JobPosting` siap Google Jobs.
- Halaman `/lowongan-kerja`: judul meta kini **dinamis mengikuti `JOBS.length`** (anti-basi saat posisi bertambah), hero + openGraph + meta description menyebut host live streaming, keywords baru ("lowongan host live streaming wanita", "loker live tiktok shopee wanita"). Lowongan aktif 7 → **8**.

### 🔧 Changed
- **`src/lib/version.ts`**: APP_VERSION **1.18.0** ("Live Commerce Wanita"), RELEASES 41 → 42 entri, PLATFORM_STATS.indexedUrls **11.872 → 11.873** (+1 URL detail lowongan).
- **`package.json`** & **`scripts/ver.json`**: versi 1.18.0; ver.json nextRelease v1.19.0, releases total 42, history +1 entri.
- **README.md**: 3 identitas versi → 1.18.0; 3 baris karier & rekrutmen kini 8 posisi + host live streaming.
- **WORKLOG.md**: entri Task 44 — sekaligus merekam jejak **mesin auto-ping SEO** yang ter-commit tepat sebelum rilis ini (cron IndexNow harian + rotasi 12 URL GSC + endpoint `/api/cron/seo-ping` + hook on-publish + fix bug `publishedAt` era adapter Prisma 7/8).

### 🧪 QA
- `tsc --noEmit`: nol error pada file lowongan/versi
- `/lowongan-kerja` 200 → badge "8 Posisi Aktif"; detail `/lowongan-kerja/host-live-streaming-wanita` 200 + JSON-LD JobPosting; sitemap `jobs.xml` 7 → 8 URL
- Mesin auto-ping mendeteksi URL baru via diff snapshot → IndexNow ter-ping otomatis

---

<a id="v1-17-1"></a>

## [1.17.1] — 2026-10-28 — 📚 "Dokumen Terkini" (Task 42)

Rilis dokumentasi (perintah owner: *"update readme worklog terbaru"*): seluruh dokumen resmi kini 1:1 dengan kode — dua rilis rekrutmen (v1.16.0 & v1.17.0) yang sebelumnya hanya tercatat di WORKLOG kini tercatat penuh di CHANGELOG, ladder, ver.json, dan README.

### 📚 Docs
- **README.md**: 3 identitas versi (badge atas, "Identitas teknis utama", badge footer) → **1.17.1**; tabel "Gambaran kemampuan" + baris baru **"Karier & rekrutmen"**; §2.4 bullet lowongan diperluas — 7 posisi aktif khusus wanita (programmer full-stack, admin marketing, admin melayani pelanggan, staf perpajakan, staf perizinan NIB & OSS, admin customer service, admin media sosial), remote penuh, gaji awal UMR + bonus target, jenjang karier Staff → Senior → Lead → Manager, sumber data `src/lib/jobs-data.ts` + JSON-LD JobPosting (Google Jobs); tabel rute `/lowongan-kerja` diperbarui.
- **`src/lib/version.ts`**: APP_VERSION 1.17.1 ("Dokumen Terkini"), RELEASES 38 → 41 entri, PLATFORM_STATS.indexedUrls **11.877 → 11.872** (lowongan aktif 12 → 7 = −5 URL).
- **`package.json`** & **`scripts/ver.json`**: versi 1.17.1; ver.json history +3 entri, nextRelease v1.18.0, duplikat entri 1.13.5 dibersihkan.
- **WORKLOG.md + worklog.md**: entri Task 40–42 lengkap (Task 42 ditulis di kedua berkas agar rantai sesi terjaga).

### 🧪 QA
- `tsc --noEmit`: nol error pada file versi/lowongan (4 error lama di file lain, pre-existing)
- `GET /api/version` 200 → `1.17.1`; homepage, `/lowongan-kerja` + 7 slug detail 200
- Grep konsistensi: tidak ada sisa badge "1.15.0" di README; ver.json valid JSON

---

<a id="v1-17-0"></a>

## [1.17.0] — 2026-10-28 — 💼 "Loker UMR Remote" (Task 41)

Revisi penuh daftar lowongan sesuai perintah owner: *"aku hanya butuh 7 posisi … gaji nya umr … ingat umr dulu tapi ada jenjang karir … full revisi"*.

### 💼 Added — 7 Posisi Aktif (khusus wanita · remote penuh · UMR + bonus)
- **Programmer Full-Stack** (featured) · **Admin Marketing** (featured) · **Admin Melayani Pelanggan** · **Staf Perpajakan PPh/PPN/Coretax** (featured) · **Staf Perizinan NIB & OSS-RBA** (featured) · **Admin Customer Service (WA & Chat)** · **Admin Media Sosial** (semua platform) — tiap posisi dengan jenjang karier eksplisit **Staff → Senior → Lead → Manager**.
- **Skema gaji UMR**: gaji awal UMR + bonus bulanan dari target yang ditetapkan perusahaan — angka resmi 2026 terverifikasi riset web: **UMP DKI Jakarta Rp5.729.876** (naik 6,17%, Kegub 33/2026) & **UMK Kota Bekasi Rp5.999.422**; field `salaryDisplay` "UMR + Bonus Target" + helper `salaryText()`, konstanta `UMR_NOTE`, `baseSalary` tetap numerik untuk Google Jobs.
- **Hero daftar baru** "Remote, Gaji UMR + Bonus Target" + seksi 4 kartu "Gaji, Bonus & Jenjang Karier"; FAQ detail baru: "Berapa gaji awalnya?", "Apakah bisa dikerjakan remote?", "Bagaimana jenjang kariernya?".

### 🗑️ Removed
- 15 lowongan lama dihapus dari `jobs-data.ts` + sitemap (marketing consultant, staf admin legalitas OSS, konsultan junior, content writer SEO, telemarketing, legal officer, trainer Jepang JFT/JLPT, coordinator PMI, digital marketing ads, data entry OSS-LKPM, graphic designer, AE pajak Coretax, konsultan pajak v1, SEO specialist v1, konsultan senior perizinan v1) — slug lama kini 404 dengan benar.

### 🧪 QA
- tsc 0 error file lowongan; list + 7 slug render 200; slug lama 404 benar; 7/7 kartu berbadge "Khusus Wanita" & "UMR + Bonus Target/bln"; screenshot verifikasi tersimpan di `download/`.

---

<a id="v1-16-0"></a>

## [1.16.0] — 2026-10-28 — 🌸 "Rekrutmen Khusus Wanita" (Task 40)

Perintah owner: *"revisi semua halaman lowongan … khusus wanita yang menguasai IT dari hulu ke hilir … jangan ada laki2 … rubah semuanya"*.

### 🌸 Added
- Kebijakan rekrutmen khusus wanita di seluruh sistem lowongan: field `femaleOnly` (interface Job + 16/16 lowongan saat itu), konstanta `FEMALE_ONLY_LABEL`, judul "— Khusus Wanita", baris kualifikasi pembuka "Wanita — posisi ini diperuntukkan khusus bagi perempuan"; kategori baru "IT & Teknologi" & "Pajak & Keuangan".
- 4 posisi prioritas (semua featured): Konsultan Pajak Wanita (Rp9–15jt), Programmer Full-Stack Wanita (Rp9–16jt), SEO Specialist Wanita remote (Rp7–12jt), Konsultan Senior Perizinan Hulu-Hilir (Rp10–15jt) — total 12 → 16 lowongan.
- Halaman daftar: badge rose "Khusus Wanita — Seluruh Rekrutmen" + kotak info "Lamaran laki-laki tidak diproses"; halaman detail: kotak "Posisi Khusus Wanita" + FAQ "Apakah posisi ini hanya untuk wanita?"; header & footer sinkron.

### 🔄 Changed
- Metadata + keywords SEO ("lowongan kerja khusus wanita", "konsultan pajak wanita", dst); JSON-LD JobPosting diberi paragraf "Khusus Wanita"; template lamaran WA "saya perempuan dan ingin melamar…".

### 🧪 QA
- 16 slug render 200; badge 16/16; tsc 0 error file lowongan; screenshot verifikasi tersimpan di `download/`.

---

<a id="v1-15-0"></a>

## [1.15.0] — 2026-10-28 — 🛡️ "Mesin Kepercayaan" (Task 39)

Rilis lima langkah ROADMAP-99 sekaligus (langkah **8, 12, 46, 48, 62**): mesin kepercayaan & pengejar order — social proof lintas halaman, pemulihan checkout terbengkalai, live activity feed, halaman garansi, dan verifikasi notifikasi ops.

> 🗄️ Catatan infrastruktur sandbox: migrasi Prisma 8 + PostgreSQL dari main kini berjalan penuh di lingkungan dev (embedded PostgreSQL 17 + `prisma contract emit` + `db init`); `prisma.config.ts` & `src/prisma/db.ts` memuat `.env` dengan `override: true` agar `.env` file menjadi sumber DATABASE_URL yang menang atas env warisan sandbox.

### 🛡️ Added — FASE 1/2/6/8
- **Langkah 8 — Social proof per layanan** (`src/lib/social-proof.ts`): "±N usaha memproses layanan ini bulan ini" — bersumber `TRUST_METRICS` (satu-satunya sumber angka trust), deterministik FNV-1a per kunci bulanan WIB → angka identik lintas halaman (detail v1 ⇄ v2/v3 ⇄ checkout). Terpasang di 65 halaman detail v1, 1.000 halaman katalog v2/v3 (klaim kategori lama `monthlyDemand` diganti level-layanan), dan checkout.
- **Langkah 12 — Pemulihan checkout terbengkalai** (`src/lib/recovery.ts`): model **RecoveryLog** (model Prisma ke-15) dengan `@@unique([orderId, step, lane])` — sequence **1 jam → 24 jam → 72 jam** ke pemesan via gateway WA (Fonnte/Wablas) + reminder admin berisi link halaman bayar + prefill `wa.me` 1-klik via Telegram; CATCH-UP window (order ditemukan telat → langsung di window terakhir), **fresh re-check status per kandidat** sebelum kirim (order lunas detik-terakhir tidak dikejar), berhenti saat status ≠ PENDING, order >72 jam tidak dikejar; denyut bersama detak-jantung (tiap 15 menit tanpa cron) + `GET|POST /api/cron/recovery` (CRON_SECRET/cookie admin) + panel **"Pemulihan Checkout"** di Mission Control → Pesanan (statistik, tombol sweep, chat 1-klik, link bayar).
- **Langkah 46 — Live activity feed** (`src/components/landing/activity-feed.tsx` + `GET /api/activity`): widget sitewide bottom-left menampilkan aktivitas order/lead **nyata 24 jam terakhir** — ter-anonimkan server-side (huruf pertama + `***`, tanpa PII/telepon/email; UU PDP friendly); **DB kosong → widget tidak tampil** (nol aktivitas palsu); idle-fetch tanpa dampak LCP/CLS, rotasi 7 detik, sembunyi di /, /admin, /webmaster, /checkout, reduced-motion safe.
- **Langkah 48 — Halaman `/garansi`**: Garansi 100% uang kembali — 6 janji layanan, cakupan termasuk/di luar garansi, 3 langkah klaim (verifikasi ≤3 hari, refund ≤7 hari), FAQPage JSON-LD sinkron dengan teks, CTA WA/katalog; badge garansi di checkout + tautan footer + seksi sitemap static → **indeks 11.876 → 11.877 URL**.
- **Langkah 62 — Notifikasi ops real-time (verifikasi)**: `notifyOrder("PENDING")` dari `/api/payment/create` + `notifyOrder("PAID")` dari `applyOrderStatus` (pintu tunggal seluruh webhook/polling/demo) terbukti mengalir ke Telegram (grup-capable) + WA gateway — dicentang di ROADMAP-99.
- **QA baru** `scripts/verify-recovery.ts`: E2E seed order due → antrean admin (prefill + payUrl + step) → 401 tanpa auth → sweep cron → idempotensi log → cleanup.

### 🗄️ Changed — Infrastruktur
- `prisma.config.ts` + `src/prisma/db.ts`: dotenv `override: true` — `.env` file kini menang atas `DATABASE_URL` warisan shell/sandbox (CI-safety tanpa mengubah desain "no localhost fallback").

---

<a id="v1-14-2"></a>

## [1.14.2] — 2026-10-27 — 🧱 "Fondasi Baru" (Task 38)

Rilis infrastruktur data: ORM naik dari Prisma 6.11.1 → **7.10.1** (stabil terbaru). Mesin follow-up v1.14.0–v1.14.1 terbukti lulus QA penuh di atas fondasi baru — perilaku aplikasi tak berubah, mesin tetap berdenyut.

> ℹ️ Catatan permintaan user "Prisma 8": per Oktober 2026 Prisma 8 masih **RC** (`8.0.0-rc.27`) dengan CLI yang telah berubah total menjadi "Prisma Developer Platform" (perintah cloud), `@prisma/client` v8 stabil belum ada, dan jalur upgrade resmi v8 belum mencakup SQLite. Keputusan teknis: naik ke **7.10.1** agar mesin uang tetap nyala aman; hop ke 8 dieksekusi saat stabil + dukungan SQLite tersedia.

### 🧱 Changed — Upgrade Prisma 7
- **Dependensi**: `prisma` + `@prisma/client` 6.11.1 → **7.10.1**; tambah **`@prisma/adapter-better-sqlite3`** (Prisma 7 tanpa Rust query engine → driver adapter wajib) dan `dotenv`.
- **Generator**: `prisma-client-js` (usang) → **`prisma-client`** dengan output eksplisit wajib → client digenerate ke `src/generated/prisma` (di-gitignore), import via `@/generated/prisma/client` — 3 berkas terdampak: `src/lib/db.ts`, `src/lib/payment/orders.ts`, `src/app/api/admin/overview/route.ts`.
- **Datasource**: properti `url` TIDAK lagi didukung di `schema.prisma` → URL koneksi pindah ke **`prisma.config.ts`** (baru, untuk CLI: `dotenv/config` + `defineConfig`) dan ke adapter di `src/lib/db.ts` (runtime).
- **`PrismaClient`**: kini diinstansiasi dengan `{ adapter }` (PrismaBetterSqlite3, fallback `file:./db/custom.db`); singleton & cache dev-global perilaku lama dipertahankan.
- **Build**: `postinstall: prisma generate` + `build` diawali `prisma generate` — client selalu ada di clone mesin apa pun; `next.config.ts` tambah `serverExternalPackages` (better-sqlite3 = modul native, wajib di luar bundel).
- **Format data**: DateTime SQLite kini **teks ISO-8601** (v6: integer milidetik) — `scripts/verify-followup.mjs` disesuaikan (seed & pre-check pakai `toISOString()`); seluruh tulisan produksi lewat Prisma otomatis format baru, tanpa migrasi data manual.

### 🛠 Fixed
- `scripts/verify-followup.mjs`: path DB hardcode lama `/home/z/my-project/db/custom.db` → kandidat multi-lokasi (tahan relokasi repo).
- Sinkronisasi schema 14 model ke SQLite via `prisma db push` (dengan `prisma.config.ts`) — DB dev kini memuat tabel `FollowUpLog` dll.

### 🧪 QA
- `tsc --noEmit`: **nol error** pada seluruh berkas baru/tersentuh (166 error pra-ada di berkas lain terbukti via baseline — di luar cakupan patch ini)
- ESLint 5 berkas tersentuh: **nol temuan**
- Boot test nyata: `bun run dev` → `✓ Ready in 4.5s` + log `[detak-jantung] ON` (scheduler hidup di atas Prisma 7)
- Smoke engine: `GET /api/version` 200 + homepage 200
- QA E2E `node scripts/verify-followup.mjs`: **23 PASS · 0 FAIL** 🎉 (idempoten, antrean admin, prefill wa.me, bebas PII — semua hijau)
- Diagnostik tulis-baca lintas format (better-sqlite3 ↔ Prisma 7) terbukti konsisten sebelum QA dieksekusi

### 📚 Docs
- `scripts/ver.json` + `src/lib/version.ts` + README (ID/EN) + ROADMAP-99 + WORKLOG tersinkron v1.14.2

---

<a id="v1-14-1"></a>

## [1.14.1] — 2026-10-26 — 🫀 "Detak Jantung" (Task 37)

Rilis aktivasi mesin (lanjutan langsung langkah 6 ROADMAP-99): sweep follow-up kini **berdenyut sendiri dari dalam server** — pasang token Telegram → mesin menyala penuh, tanpa cron eksternal.

### 🫀 Added — Detak Jantung Otomatis
- **Scheduler internal**: `src/lib/scheduler.ts` dipanggil dari `instrumentation.ts register()` — denyut pertama 25 detik setelah server hidup, lalu berkala tiap 15 menit (default); hanya runtime Node.js (guard edge + guard `NEXT_PHASE=phase-production-build`, interval ter-guard sekali-pasang).
- **Kendali env**: `FOLLOWUP_SWEEP_MINUTES=15` (default) · `0` = matikan detak jantung (kembali ke tombol manual Mission Control / cron eksternal `/api/cron/followup`).
- **Aman berdampingan**: sweep idempoten per (lead, step, lane) — cron eksternal + detak jantung boleh aktif bersamaan tanpa pernah dobel kirim; error satu denyut tidak pernah mematikan denyut berikutnya.
- **Log denyut**: `[detak-jantung] ON — sweep follow-up otomatis tiap 15 menit` saat boot; ringkasan scan/sent/failed hanya saat ada aktivitas (sunyi = tidak ada lead jatuh tempo).

### 🧪 QA
- `tsc --noEmit`: nol error pada berkas baru (2 error `instrumentation.ts` pra-ada terbukti via `git stash` — isu tipe @sentry/nextjs bawaan, bukan patch ini)
- ESLint `scheduler.ts` + `instrumentation.ts`: nol temuan
- Boot test nyata: `bun run dev` → `✓ Ready in 4.7s` + log `[detak-jantung] ON`
- Smoke engine: `sweepFollowUps()` langsung → `{"scanned":0,...,"skippedNoChannel":true}` — perilaku benar menunggu kanal terpasang (token Telegram/WA)

---

<a id="v1-14-0"></a>

## [1.14.0] — 2026-10-26 — 🏃 "Kejar Order" (Task 36)

Rilis monetisasi jalur-lancir (ROADMAP-99 langkah **6**, Quick Wins #6 — P1): mesin follow-up yang mengubah lead mengendap jadi order — "80% penjualan datang dari follow-up, bukan klik pertama".

### 🏃 Added — Mesin Follow-up Otomatis
- **Sequence 3 langkah untuk lead status NEW**: step 1 (24 jam, sapaan ramah) → step 2 (48 jam, value-push + tawarkan slot konsultasi) → step 3 (72 jam, pesan terakhir yang sopan + pintu tetap terbuka); **catch-up cerdas** — lead yang baru ditemukan telat (mis. 55 jam) langsung diposisikan di window terakhir yang berlaku, bukan mengulang dari awal
- **Dua lane pengiriman**: lane **lead** — pesan otomatis langsung ke nomor lead via gateway WhatsApp (Fonnte/Wablas, hanya bila gateway terpasang); lane **admin** — reminder ke Telegram/WA admin berisi konteks lengkap (nilai estimasi, umur, sumber) + **link wa.me 1-klik dengan pesan sudah ter-dispatch**
- **Idempotensi absolut**: `@@unique([leadId, step, lane])` + upsert — sweep dipanggil berulang (cron tiap jam + tombol manual) tidak pernah mengirim dobel; baris `failed` otomatis di-retry sweep berikutnya
- **Berhenti dengan sopan**: sequence berhenti seketika begitu lead dihubungi (`status ≠ NEW`); lead lebih tua dari **30 hari** tidak dikejar; step 3 menyatakan eksplisit "pesan terakhir"

### ⚙️ Infrastruktur
- Model Prisma baru **`FollowUpLog`** (14 model total) + relasi `Lead.followUps` — `prisma db push` aditif, nol migrasi merusak
- `src/lib/followup.ts` — engine sweep + antrean + template; `sendTelegram`/`sendWhatsapp` kini diekspor dari `notify.ts` untuk dipakai ulang
- **`GET|POST /api/cron/followup`** — pemicu sweep eksternal (cron-job.org / Vercel Cron): auth `Authorization: Bearer $CRON_SECRET` atau `?secret=` atau cookie admin; respons ringkasan angka **tanpa PII**
- **`GET /api/admin/followup`** — antrean jatuh tempo + statistik + status kanal (dipakai UI)
- **Panel "⏰ Follow-up 24 Jam"** di Mission Control tab Leads: ringkasan (jumlah jatuh tempo, nilai mengendap, selesai sequence), tabel lead dengan tombol **💬 Chat (step N)** + **✓ Dihubungi**, tombol **Jalankan Sweep**, refresh otomatis tiap 60 dtk
- QA: `scripts/verify-followup.mjs` — 23 asersi end-to-end (seed → sweep → idempotensi → catch-up → antrean → auth → PII → cleanup) **23/23 PASS** + verifikasi visual agent-browser

### ✅ Verifikasi
- `eslint` 0 error pada seluruh file baru/ubah · QA 23/23 PASS · panel terverifikasi di browser (14 lead jatuh tempo · Rp 52,5 jt mengendap · catch-up step 3/3 tampil benar)
- Cron produksi: pasang `CRON_SECRET` di env + jadwal jam-an ke `https://pusatperizinan.com/api/cron/followup`

<a id="v1-13-5"></a>

## [1.13.5] — 2026-10-26 — 🛡️ "Jaring Pengaman" (Task 35)

Rilis keandalan (ROADMAP-99 langkah **68**, Fase 8 — P0): mesin yang menjaga data & memberi mata saat produksi bermasalah.

### 🛡️ Ops / Reliability
- **Backup DB harian otomatis**: `scripts/backup-db.mjs` — snapshot konsisten SQLite via `VACUUM INTO` (tanpa dependensi sqlite3 CLI), **integrity check wajib** sebelum snapshot dianggap valid, kompresi gzip (236 KB → 24 KB), retensi otomatis **14 snapshot**, log ke `backups/backup.log`
- **Restore teruji end-to-end**: `scripts/restore-db.mjs` — mode **DRY-RUN** (default, aman), `--to <path>` (uji ke path lain), `--commit` (timpa DB aktif dengan pengamanan `.pre-restore-<stamp>`); verifikasi nyata: snapshot 13 tabel / 171 baris **identik** dengan DB aktif
- **Self-healing tanpa cron daemon**: hook `predev`/`prestart` (`backup-db.mjs --if-stale`) — setiap server menyala, backup diambil bila terakhir **> 24 jam**; baris crontab produksi (`0 22 * * *` = 03:00 WIB) terdokumentasi untuk mesin dengan cron
- **Error monitoring Sentry (server + client) ENV-GATED** sejajar pola GA4: `@sentry/nextjs` — server via `src/instrumentation.ts` (`register()` + `onRequestError`), klien via `src/instrumentation-client.ts` (dynamic import — **DSN kosong = SDK tak dimuat, nol overhead bundle/CWV**); `sendDefaultPii: false` (ramah UU PDP); aktifasi = isi `SENTRY_DSN` + `NEXT_PUBLIC_SENTRY_DSN` di `.env` tanpa menyentuh kode
- Folder `backups/` di-gitignore; `.env` += placeholder komentar Sentry

### ✅ Verifikasi
- `bun run lint` 0 error · homepage/sitemap/`/api/version` HTTP 200 · dev.log bersih · GA4 `G-KMZRQJQXCB` tetap tercetak di SSR
- Uji restore nyata lulus (integrity ok, jumlah tabel & baris identik); `--if-stale` terbukti SKIP saat backup segar

<a id="v1-13-4"></a>

## [1.13.4] — 2026-10-26 — 📚 "Dokumen Hidup II" (Task 34)

Rilis dokumentasi: `README.md` di-refresh penuh agar 1:1 dengan kondisi kode terbaru (terakhir disentuh era v1.4.0 — tertinggal 29 rilis).

### Docs
- **README bilingual ID/EN**: semua angka disinkronkan — **11.876 URL / 15 seksi sitemap** (tabel per-seksi dihitung dari server hidup), **13 model Prisma** (+`EditorialSlot`), **33 rilis**, riwayat diperluas Task 1–34
- **Seksi baru "📈 Analytics & Conversion Tracking — GA4 Full-Funnel"** (ID+EN): tabel 9 event konversi, arsitektur SSR `<head>` + fallback hardcode, preconnect CWV
- Badge header diperbarui (v1.13.4 · 11.876 · GA4); §21 diperluas Task 17–34; §22 roadmap: GA4 ditandai selesai; footer & kredit disesuaikan entitas resmi v1.12.0 (LEGAL_ENTITY = PT Top Konsultan Internasional · SUPPORT_SYSTEM = PT Digital Bisnis Manajemen — digiman.id)
- Sinkron `scripts/ver.json` (stagnan di v1.5.0) → v1.13.4 + stats 11.876/15/13

<a id="v1-13-3"></a>

## [1.13.3] — 2026-10-26 — 📊 "Analitik Penuh" (Task 33)

Eksekusi penuh **langkah 4 ROADMAP-99**: GA4 produksi aktif di seluruh 11.876 halaman.

### Added
- **GA4 `G-KMZRQJQXCB` sitewide**: gtag.js dirender langsung di `<head>` root layout (SSR — tercetak di HTML semua rute, satu pintu nol terlewat); ID via `NEXT_PUBLIC_GA_ID` atau **fallback hardcode** — aktif tanpa `.env` di semua mode build (dev/standalone/static export cPanel)
- **Tracking konversi full-funnel via `trackEvent()`** (no-op aman bila GA off): `generate_lead` ×5 (hero, lead-form reusable bumdes/mitra/korporat/PMA/kalender, final-cta, kalkulator biaya +`value_estimate`, /kontak) · `sign_up` (kursus email 7 hari) · `chat_message` (AI RIZKI)
- **Resource hints Core Web Vitals**: `preconnect` + `dns-prefetch` ke `googletagmanager.com`, `clarity.ms`, `wa.me` di `<head>`

### Changed
- `.env`: `NEXT_PUBLIC_GA_ID=G-KMZRQJQXCB` (dokumentatif — kode tetap aktif tanpa env)

<a id="v1-13-2"></a>

## [1.13.2] — 2026-10-25 — 🗺️ "Peta Live" (Task 32)

Rilis patch deployment: merespons laporan **Google Search Console** — `GET https://pusatperizinan.com/sitemap.xml` → **404** ("Kesalahan HTTP umum", 0 halaman ditemukan). Diagnosis: aplikasi lokal sehat (indeks sitemap 200 + seksi programatik), masalah ada di sisi hosting statis idwebhost — paket yang live adalah build **2026-10-16** (LIGHT, 48 halaman) dan `sitemap.xml` tidak terbaca Google di root domain.

### Fixed
- **Paket deploy statis dibangun ulang dari kode v1.13.1** (`build-static.mjs` PACK_LIGHT + `deploy-pack.mjs`): **266 halaman HTML** (sebelumnya 48), 2.443 file, 28,67 MB — mencakup seluruh pembaruan konten v1.6.0–v1.13.1
- **Sitemap statis konsisten otomatis**: `out/sitemap.xml` (indeks 3 seksi: blog, glosarium, static 35 URL) + `robots.txt` disinkronkan saat build; seksi yang kosong setelah prune (layanan, layanan500, panduan, seo-expansion, testimoni) dihapus — GSC tidak akan menemui 404 pada seksi hantu
- **File deploy root dipulihkan**: `.htaccess` (routing/404/gzip/cache cPanel) & `DEPLOY-IDWEBHOST.md` kembali ke root proyek — sebelumnya hilang, padahal `deploy-pack.mjs` menempelkannya hanya `if existsSync` (paket baru bisa lahir tanpa keduanya)

### Verifikasi
- Isi tar diverifikasi: `sitemap.xml` + 3 seksi + `robots.txt` (4 baris Sitemap, 1:1 dengan file fisik) + `.htaccess` ✓; build-static memulihkan seluruh folder yang digeser; dev server restart → `/` 200 & `/sitemap.xml` 200
- Live site dilindungi challenge anti-bot JS ("Checking your browser") — Googlebot bisa terdampak; sarankan whitelist Googlebot / cek WAF di panel hosting

---

<a id="v1-13-1"></a>

## [1.13.1] — 2026-10-25 — 🛡️ "Logo Resmi" (Task 31)

Rilis patch pembersihan identitas: sisa logo template **"Z"** (huruf Z putih + animasi breathe — warisan template awal proyek) yang masih terlayani di URL `/logo.svg` dihapus dan diganti marka resmi situs. Rilis `v1.14.0 "Identitas Visual"` yang keliru dipasang pada sesi sebelumnya telah **di-revert penuh** (commit revert `eab4f49`) sebelum patch ini dibuat — tidak ada logo baru yang dipasang, website kembali ke logo PP semula.

### Fixed
- **`public/logo.svg` — sisa logo template Z dihapus**: file berisi huruf "Z" putih dengan animasi CSS `z-breathe` (warisan template Next.js awal) kini diganti marka resmi PusatPerizinan.com — perisai emerald + centang emas, geometri identik dengan `favicon.svg` — sehingga seluruh URL aset identitas situs bebas logo Z
- **Audit identitas menyeluruh**: 3 PNG utama (`logo-icon.png`, `logo-icon-white.png`, `logo.png` — karangan PP + bintang emas + "PUSATPERIZINAN.COM") diverifikasi visual; `manifest.json`, metadata `icons` layout, header, footer, dan 27 komponen `<img>` lainnya tetap mengarah ke aset PP; cache `.next` bersih; **nol referensi `/logo.svg` di kode** sehingga penggantian isi berisiko nol

### Removed
- Logo template "Z" (SVG + animasi `z-breathe`) dari aset publik situs — satu-satunya jejak logo Z pada `pusatperizinan.com`

### Verifikasi
- `GET /logo.svg` → marka perisai + centang (tanpa huruf Z, tanpa `z-breathe`); `rg "logo\.svg"` di `src/` → 0 hasil; QA visual PNG (Read) → semua logo PP
- `bun run lint` 0 error · `bunx tsc --noEmit` 178 (baseline v1.11.0) · homepage 200

---

<a id="v1-13-0"></a>

## [1.13.0] — 2026-10-25 — 🗺️ "Peta Provinsi" (Task 29)

Rilis local-SEO schema: **ROADMAP-99 langkah 7** — 38 hub provinsi + 516 hub kota kini membawa schema **Service + OfferCatalog/Offer** dengan `areaServed` State/City (kode ISO 3166-2:ID + koordinat ibu kota) — lapisan sinyal lokal yang sebelumnya belum ada pada lapisan halaman wilayah. Nol URL baru — indeks 11.876 aman.

### Added
- **Schema `Service` + `OfferCatalog` per wilayah** (hub-page.tsx `HubJsonLd`): node `Service` dengan `provider` → `LEGAL_ENTITY` (PT Top Konsultan Internasional), `areaServed` `State` (hub provinsi: nama + `identifier` ISO 3166-2:ID + `GeoCoordinates` ibu kota dari `PROVINCE_GEO`) atau `City` ⊂ `State` (hub kota), dan `hasOfferCatalog` berisi `Offer` per layanan anggota (`priceNumeric` IDR nyata + `itemOffered Service`) — langkah 7 "schema Service + Offer per wilayah" penuh
- **QA `scripts/verify-wilayah-schema.ts`**: sapu 38 hub provinsi + spot-check 3 kota (Denpasar/Bandung/Serang) + regresi hub kategori — semua PASS

### Fixed
- **Bug laten geo**: `PROVINCE_GEO` (geo.ts) kehilangan entri **Banten** → seluruh halaman `/layanan/wilayah/banten*` terkirim tanpa meta `geo.region` dan tanpa koordinat; kini lengkap **38/38** (ID-BT, ibu kota Serang)
- **Bug laten JSON-LD**: pola lama hanya menaruh `@context` pada node pertama array top-level — node ke-2+ (FAQPage/ItemList) berada di luar konteks schema.org saat diparse; kini **setiap node membawa `@context` sendiri**

### Verifikasi
- `bun run lint` → **0 error, 0 warning**; `tsc --noEmit` → **178 error pre-existing** (baseline v1.11.0 persis — nol error pada berkas sentuhan)
- QA `verify-wilayah-schema.ts` → **PASS**: 38/38 provinsi (Service + Offer + areaServed + ISO), 3/3 kota (City ⊂ State), regresi non-wilayah bersih
- curl: `/layanan/wilayah/banten` → `"@type":"Service"` + `hasOfferCatalog` + `ID-BT` + `geo.region` ✓; `/layanan/wilayah/jawa-barat` → State + GeoCoordinates ✓; `/layanan/wilayah/bali/denpasar` → City + containedInPlace ✓; `/layanan/kategori/pajak` → tanpa `#service` (tak berubah) ✓
- `version.ts`: `APP_VERSION 1.13.0 "Peta Provinsi"`, `RELEASES` +1 entri (Task 29) — **nol URL publik baru → indeks 11.876 URL tetap**; `package.json` 1.13.0; `/api/version` `nextRelease → v1.14.0`

---

<a id="v1-12-0"></a>

## [1.12.0] — 2026-10-25 — 🏛️ "Identitas Resmi" (Task 28)

Rilis identitas: entitas legal resmi **pusatperizinan.com** kini **PT Top Konsultan Internasional**, dengan kredit **support system by PT Digital Bisnis Manajemen (digiman.id)** — konsisten di schema, metadata, footer 30 bahasa, halaman legal, hingga invoice.

### Changed
- **Entitas legal sitewide** — `LEGAL_ENTITY` (site.ts, satu sumber): `PT Digital Bisnis Manajemen` → **`PT Top Konsultan Internasional`**; mengalir otomatis ke JSON-LD Organization (`legalName` + `alternateName`), meta `publisher` (layout), `ProfessionalService` /kontak (legalName + catatan "dikelola oleh …"), pengendali data /kebijakan-privasi (id+en), FAQ invoice resmi (id+en), halaman biaya & generator katalog (rekening perusahaan resmi), dokumen deploy publik
- **Konstanta baru** di `site.ts`: `SUPPORT_SYSTEM = "PT Digital Bisnis Manajemen"` + `SUPPORT_SYSTEM_URL = "https://digiman.id"`
- **Kredit footer** — `footerMade` 30 locale: "Support system by PT Top Konsultan Internasional — McKinsey Partner Indonesia" → **"Support system by PT Digital Bisnis Manajemen — digiman.id"**; badge footer kini **tautan keluar ke digiman.id** (`target="_blank"`, `rel="noopener noreferrer"`, hover state)
- **`footerRights` 30 locale**: "© {year} PusatPerizinan.com — PT Top Konsultan Internasional"
- **/tentang-kami**: kartu Badan Usaha kini menyebut entitas + dukungan sistem dengan tautan digiman.id
- `version.ts`: `APP_VERSION 1.12.0 "Identitas Resmi"`, `RELEASES` +1 entri (Task 28) — **nol URL publik baru → indeks 11.876 URL tetap**; `package.json` 1.12.0; `/api/version` `nextRelease → v1.13.0`

### Verifikasi
- `bun run lint` → **0 error, 0 warning**; `tsc --noEmit` → **178 error pre-existing** (baseline v1.11.0 tak berubah — nol error pada berkas/baris sentuhan)
- curl runtime: `/` (kredit footer baru + `"legalName":"PT Top Konsultan Internasional"` + `"alternateName"` + `<meta name="publisher">` + `<a href="https://digiman.id">`), `/kontak` (legalName + "dikelola oleh …"), `/tentang-kami` (12× Top Konsultan · 2× Digital Bisnis · 4× digiman.id), `/kebijakan-privasi` ("Pengendali data pribadi Anda adalah PT Top Konsultan Internasional") — **semua 200 & sesuai**
- Sapu grep: nol hardcode "PT Digital Bisnis Manajemen" tersisa di luar konstanta `SUPPORT_SYSTEM`, komentar footer, dan 30 locale `footerMade`; nol sisa "McKinsey"

---

<a id="v1-11-0"></a>

## [1.11.0] — 2026-10-25 — 📣 "Sapa Langsung" (Task 27)

Rilis jalur order & jangkauan — menuntaskan **langkah 3 (paritas bundle di v1)** dan **langkah 5 (Floating WhatsApp CTA)** dari FASE 1 Quick Wins ROADMAP-99, sekaligus melengkapi kode **langkah 4 (GA4 + Microsoft Clarity)** — tinggal pasang ID di env.

### Added
- **Komponen `FloatingWhatsApp`** (langkah 5, 🔥 · 🟢 · P0): tombol WhatsApp melayang bottom-right di **seluruh halaman publik** — ikon WA resmi inline SVG (nol dependensi baru), ikon-saja di mobile → pil **"Konsultasi WhatsApp"** di layar ≥sm, cincin denyut compositor-only yang hilang pada `prefers-reduced-motion` (WCAG 2.2), `aria-label` eksplisit, `rel="noopener noreferrer"`
  - **Kontekstual per halaman**: pesan chat menyertakan URL aktif ("saya sedang membuka: …") — dibangun **saat klik** (nol state/effect → bebas hydration mismatch & lint `set-state-in-effect`); tanpa JS, fallback `wa.me` polos tetap berfungsi
  - **Event GA4 `whatsapp_click`** (params `page`) via `trackEvent()` — no-op aman saat GA belum aktif
  - **Sembunyi otomatis** di `/` (sudah ada chat AI RIZKI fixed bottom-right), `/admin*`, `/webmaster*`, `/checkout*` — dipasang sekali di root layout (z-40, di bawah widget chat z-[60])
  - Nomor tunggal `WHATSAPP_NUMBER` dari `landing-data.ts` (paritas dengan `CONTACT.whatsapp` site.ts terverifikasi QA)
- **Blok bundle "Sering Diambil Bersama — Paket Hemat 10%" di 500 halaman detail v1** (menuntaskan langkah 3 — sebelumnya hanya di 1.000 halaman v2/v3): 2 layanan pelengkap **lintas kategori** dipilih deterministik FNV-1a per kode (500/500 kombinasi unik, stabil antar build), daftar 3 layanan ber-harga dengan tautan internal, total kupon dicoret → harga bundle ×0,9 + chip hemat, CTA ganda: **WA "Ambil Paket Hemat 3 Layanan"** (pesan ter-prefill berisi 3 kode + total katalog) + **checkout "Ambil <kode> saja"**
- **Microsoft Clarity env-gated** di `analytics.tsx` (langkah 4, kode siap): set `NEXT_PUBLIC_CLARITY_ID` (10 karakter alfanumerik) → snippet resmi clarity.ms aktif dengan `strategy=afterInteractive` (tidak menggeser LCP) — heatmap & session recording tanpa deploy ulang kode; GA4 kini koeksisten secara independen
- **QA `scripts/verify-order-cta.ts`**: 6 seksi — determinisme & matematika bundle 500/500, marker blok bundle v1, aturan sembunyi floating WA + mount layout, paritas nomor WA, env-gating analitik — **PASS**

### Changed
- `layout.tsx`: mount `<FloatingWhatsApp />` setelah `<Toaster />` — sitewide, sekali pasang
- `analytics.tsx`: refactor — GA4 & Clarity kini independen; tanpa keduanya komponen tetap `null` (nol script pihak ketiga, performa bersih)
- `version.ts`: `APP_VERSION 1.11.0 "Sapa Langsung"`, `RELEASES` +1 entri (Task 27) — **nol URL publik baru → indeks 11.876 URL tetap**; `package.json` 1.11.0; `/api/version` `nextRelease → v1.12.0`
- CHANGELOG: ladder dilengkapi baris 21–27 (v1.5.0–v1.11.0 yang sebelumnya tertinggal)

### Verifikasi (definisi selesai ROADMAP-99)
- `bun run lint` → **0 error, 0 warning** (1 temuan `react-hooks/set-state-in-effect` pada implementasi awal dihapus lewat refactor klik-saat-ini); `tsc --noEmit` → **178 error pre-existing** (baseline v1.10.0 tak berubah — nol error pada file sentuhan)
- QA script `verify-order-cta.ts`: **PASS** — 500/500 bundle deterministik lintas kategori & hemat −10% valid · 500/500 kombinasi unik (tanpa kolapsi hash) · marker blok lengkap · aturan sembunyi `"/", /admin, /webmaster, /checkout` · paritas WA `6281269999910`
- curl runtime: v1 `/jasa-pendirian-pt-lokal` **200** (floating WA + bundle + 2 CTA + checkout href) · v2 `/layanan/pendaftaran-nib-umkm-perorangan-pp-bu-001` **200** (WA + bundle) · v3 detail **200** (WA) · `/blog`, `/glosarium`, `/katalog` **200** (WA) · `/` **tanpa WA** ✓ · `/checkout` **tanpa WA** ✓
- Verifikasi browser (agent-browser): snapshot v1 menampilkan link **"Chat WhatsApp — konsultasi perizinan gratis"** + label "Konsultasi WhatsApp", blok bundle ter-render (total Rp 16.760.000 → **Rp 15.084.000**, hemat Rp 1.676.000), konsol **bersih**, homepage count WA = **0**; bukti: `download/verifikasi-v1-*.png`

---

<a id="v1-10-0"></a>

## [1.10.0] — 2026-10-25 — 🗓️ "Mesin Redaksi" (Task 26)

Rilis kalender editorial — mengeksekusi **langkah 35 ROADMAP-99 FASE 5** (🔥🔥, P1): **Kalender editorial blog 3×/minggu** (panduan, berita regulasi, tips pajak) yang berjalan penuh di **CMS admin yang sudah ada** (Mission Control → Konten & SEO → tab baru **Kalender Editorial**).

### Added
- **Model Prisma `EditorialSlot`** (prismaModels 12 → 13): satu sel kalender per (minggu-Senin WIB, slotIndex) — unik `[weekStart, slotIndex]`, pilar `PANDUAN | REGULASI | PAJAK`, status siklus `PLANNED → DRAFTED → PUBLISHED` (+ `SKIPPED`), tautan `postId` ke Post CMS, judul kerja + kata kunci + sudut pandang yang bisa diedit admin
- **Modul `src/lib/editorial.ts`**: **bank topik kurasi 36 topik** (12 × 3 pilar) dengan kata kunci fokus + sudut pandang penulisan per topik; helper minggu **WIB (UTC+7, minggu mulai Senin)**; rotasi topik deterministik per minggu absolut (tidak berulang dalam 12 minggu); `ensureUpcomingWeeks()` **idempoten** — menggulir horizonta 12 minggu tanpa menimpa editan admin; scaffold kerangka H2 per pilar (Panduan: Syarat/Langkah/Kesalahan · Regulasi: Isi/Terdampak/Kepatuhan · Pajak: Dasar/Contoh Hitung/Pelaporan)
- **API `/api/admin/editorial`** (terlindungi cookie admin): `GET` papan 12 minggu + statistik (join Post untuk slug/status), `PATCH` slot (`skip`/`unskip`/`update` topik — ditolak bila slot sudah dipakai), `POST {action:"start-draft"}` — satu klik membuat **Post CMS ter-prefill** (slug unik, judul, kategori sesuai pilar, kata kunci, starter excerpt, kerangka 3 H2) dan menautkan slot → `DRAFTED`
- **Tab UI baru "Kalender Editorial"** di CMS admin (switcher Artikel ⇄ Kalender): kartu statistik (Rencana/Draft/Terbit/Dilewati), kartu minggu ber-highlight **MINGGU INI** dengan hitungan status, baris slot ber-chip hari+tanggal & badge pilar berwarna (Senin=Panduan hijau · Rabu=Regulasi biru · Jumat=Tips Pajak kuning), aksi per status — **Tulis draft** (langsung membuka editor terisi), **Edit topik** (inline), **Dari bank** (pemilih topik kurasi), **Lewati/Batalkan**, **Lanjutkan draft/Edit/Lihat** untuk slot berjalan
- **QA baru `scripts/verify-editorial.ts`**: kelengkapan & keunikan bank (judul/kata kunci global unik), rotasi tanpa pengulangan 12 minggu per pilar, helper minggu WIB (Senin, label rentang, tanggal slot +0/+2/+4), scaffold & starter excerpt, **idempotensi DB** (ensure 2× → 36 slot tetap), sinkron pilar↔slotIndex↔hari — **PASS, 0 warning**

### Changed
- **Sinkron siklus hidup**: `PUT /api/admin/posts/[id]` kini memperbarui status slot tertaut (terbit → `PUBLISHED`, unpublish → `DRAFTED`); `DELETE` mengembalikan slot ke `PLANNED` dan melepas tautan — slot tidak pernah menggantung
- Pratinjau draft kalender mengikuti alur CMS yang ada (mode pratinjau admin di `/blog/{slug}`)
- `version.ts`: `APP_VERSION 1.10.0 "Mesin Redaksi"`, `RELEASES` +1 entri (Task 26), `PLATFORM_STATS` — `prismaModels 12 → 13` (nol URL publik baru — alat internal redaksi); `package.json` 1.10.0; `/api/version` `nextRelease → v1.11.0`

### Verifikasi (definisi selesai ROADMAP-99)
- `bun run lint` → **0 error, 0 warning**; `tsc --noEmit` → **181 → 178 error pre-existing** (3 error lama di `posts/helpers.ts` ikut diperbaiki; nol error pada file baru)
- QA script `verify-editorial.ts`: **36/36 topik unik** · rotasi 12/12 minggu tanpa pengulangan × 3 pilar · minggu WIB Senin-tepat · ensure idempoten (36 slot) · pilar↔hari sinkron — **PASS**
- curl runtime (cookie admin): `GET /api/admin/editorial` **200** (12 minggu × 3 slot = 36, minggu-0 MINGGU INI) · skip/unskip **200** · update/restore topik **200** · `start-draft` **201** (slug, DRAFT, kategori Panduan, scaffold 3 H2, excerpt starter) · `PUT` publish → slot `PUBLISHED` · `DELETE` → slot kembali `PLANNED` post-null · tanpa auth **401**
- Verifikasi browser (agent-browser): login → tab Konten & SEO → switcher **Kalender Editorial** ter-render (statistik + kartu minggu + baris slot ber-aksi), klik **Tulis draft** membuka editor CMS ter-prefill (judul + 3 kerangka H2 + panel Skor SEO), konsol bersih

---

<a id="v1-9-0"></a>

## [1.9.0] — 2026-10-25 — 📖 "Kamus Raja" (Task 25)

Rilis glosarium — mengeksekusi **langkah 41 ROADMAP-99 FASE 5** (🔥): **Glosarium 214 istilah perizinan** ramah SEO sekaligus rujukan kutipan LLM/AI search. +215 URL baru (214 istilah + 1 indeks) dengan skema `DefinedTerm` penuh.

### Added
- **Modul data `src/lib/glosarium/`** (types + 8 file kategori + index): **214 istilah** dalam 8 kategori — perizinan dasar & OSS (26), badan usaha & kepemilikan (28), perpajakan (31), izin sektor & sertifikasi (37), ketenagakerjaan & PMI (22), perdagangan & ekspor-impor (17), regulasi & lembaga (24), proses-dokumen & kepatuhan (29)
- Struktur konten per istilah: **definisi inti 30–60 kata** (jawaban langsung siap kutip featured snippet/AI) + **2 paragraf pendalaman** (konteks, cara kerja, praktik, jebakan) + **dasar hukum eksplisit** (UU/PP/Perpres statis, tanpa pola "freshness year") + **729 tautan related** antar-istilah + **207 tautan layanan internal terverifikasi**
- **Halaman indeks `/glosarium`**: 14 kartu "Paling Sering Dicari", **pencarian & filter kategori client-side** (static-export friendly), ringkasan 8 kategori, **indeks A–Z 214 istilah**, CTA WA — JSON-LD **`DefinedTermSet`** dengan 214 `hasDefinedTerm` (nama + URL) untuk citasi AI/LLM
- **Halaman detail `/glosarium/[slug]` × 214**: Definisi Singkat ber-border (blok snippet), Pendalaman & Praktiknya, kartu Dasar Hukum, CTA layanan terkait per istilah, grid Istilah Terkait — JSON-LD **`DefinedTerm`** (`inDefinedTermSet`) + `BreadcrumbList`
- **QA baru `scripts/verify-glossary.ts`**: jumlah ≥200, slug unik & URL-safe, kategori valid, konten minimum (short ≥30 kata, detail ≥2 paragraf ≥30 kata), related resolve tanpa self-ref, href layanan tervalidasi ke `ALL_SERVICE_PAGES` + allowlist statis — **PASS 214/729/207, 0 warning**

### Changed
- **Sitemap**: seksi baru `glosarium` (214 URL, prioritas 0.8) — seksi sitemap **14 → 15**; `/glosarium` masuk seksi static (weekly 0.9)
- **llms.txt**: seksi baru "Glosarium perizinan (rujukan istilah untuk AI & pencari)" — satu baris ringkas 214 istilah + pola URL `{slug}`
- **Navigasi**: header dropdown Informasi + item "Glosarium Perizinan"; footer 2 kolom (+"Database KBLI" company links & quick-links "📖 Glosarium Perizinan (200+ Istilah)")
- `version.ts`: `APP_VERSION 1.9.0 "Kamus Raja"`, `RELEASES` +1 entri (Task 25), `PLATFORM_STATS` — `indexedUrls 11.661 → 11.876`, `sitemapSections 14 → 15`; `package.json` 1.9.0; `/api/version` `nextRelease → v1.10.0`

### Verifikasi (definisi selesai ROADMAP-99)
- `bun run lint` → **0 error, 0 warning**; `tsc --noEmit` → baseline **181 error pre-existing** tidak berubah (nol error pada file glosarium/wiring)
- QA script: **214 istilah** (≥200 ✓) · slug unik & URL-safe · 8 kategori valid (min 17) · **729 related resolve** tanpa self-ref · **207 service-link valid** · sort deterministik PASS
- curl dev: `/glosarium` 200 (DefinedTermSet + hasDefinedTerm + indeks A–Z) · 7 sampel detail (nib, oss-rba, pt-perorangan, halal, rptka, api-u, uu-cipta-kerja, kalender-kepatuhan) 200 dengan DefinedTerm + BreadcrumbList · slug invalid → **404** · `/sitemap/glosarium.xml` **214 `<loc>`** · sitemap index memuat seksi glosarium · llms.txt terisi · footer landing 2 tautan glosarium · `dev.log` bersih
- Indeks 11.661 → **11.876 URL** (+215: 214 istilah + 1 indeks); nol perubahan URL lama → indeks aman

---

<a id="v1-8-0"></a>

## [1.8.0] — 2026-10-25 — ⚖️ "Arena Banding" (Task 24)

Rilis perbandingan programatik — mengeksekusi **langkah 34 ROADMAP-99 FASE 4** (🔥🔥): memperluas `comparisons-generated.ts` menjadi arena perbandingan layanan berskala penuh. Dua contoh eksplisit roadmap kini hidup: **"NIB vs SIUP"** (lisensi warisan yang dihapus UU Cipta Kerja) dan **"PT vs CV vs Perseorangan"** (perbandingan trio pertama).

### Added
- **+30 pasangan programatik** di `comparisons-generated.ts` (38 → 68) — semuanya resolve ke base page katalog nyata: badan usaha & entitas (ekspansi-asing vs PT/PPO, koperasi-yayasan vs CV), sertifikasi (ISO 14001/45001/22000/27001/9001-SMK3, halal-PIRT, BPOM-alkes, higiene sanitasi, halal restoran), pajak (8 pasangan: SPT OP vs Badan, NPWP-PKP Badan, audit-restitusi-sengketa, planning-audit, UMKM-PKP OP, SPT masa OP vs Badan, transfer pricing), PMI (P3MI-LPK, BNSP-P3MI, bahasa-LPK, barat-timur tengah, Korea-Taiwan/HK/SG), tambang (RKAB-IUP), operasional (reklame-PBG, **NIB-LKPM**) & virtual office (2 pasangan)
- **Perbandingan handmade `nib-vs-siup`** (comparisons.ts) — jawaban SEO untuk kueri "perbedaan NIB dan SIUP": 10 aspek status-hukum (NIB berlaku sebagai SIUP sejak Pasal 12 PP 5/2018), FAQ migrasi SIUP lama, SIUPULG PMA, izin khusus komoditas — verdict jujur "ini bukan duel"
- **Engine trio `comparisons-trio.ts` + `TrioView`** — tipe `TrioComparison` (rows 3-sel + `best: 0|1|2|null`), halaman `pt-vs-cv-vs-perseorangan`: tabel 10 aspek 3-kolom berpewarnaan per pihak (crown "Terbaik di aspek ini"), peta keputusan 3 jalur, verdict naik-kelas (PPO → PT biasa, CV → PT), FAQ 5 — kartu mobile per aspek / grid desktop 4 kolom
- **Kartu trio unggulan "Paling dicari"** di index `/bandingkan` (di atas grid) + badge jumlah dinamis `COMPARISONS.length + TRIO_TOTAL`

### Changed
- `SERVICE_SLUG_MAP` di `/bandingkan/[slug]`: fallback kini **id itu sendiri** (`/layanan/{slug}` — semua 114 base page hidup di sana), map alias hanya untuk entitas warisan + `siup: "nib"` — memperbaiki internal-link 30 pasangan baru (iso-14001, lkpm, ekspansi-asing, dst. sebelumnya salah arah ke nib)
- `generateStaticParams` + `generateMetadata` `/bandingkan/[slug]` mendukung trio; sitemap seksi `bandingkan` memasukkan trio (78 URL)
- QA baru `scripts/verify-comparisons.ts`: resolusi pasangan, slug unik lintas sumber, kualitas minimal (≥6 aspek & ≥4 FAQ), winner/best valid, determinisme dua-run

### Verifikasi (definisi selesai ROADMAP-99)
- `bun run lint` → 0 error, 0 warning; `tsc --noEmit` → 0 error pada seluruh file yang disentuh (baseline proyek 181 error pre-existing di scripts/examples tidak tersentuh)
- QA script: 68/68 pasangan programatik resolve · **78 slug unik** · semua ≥6 aspek & ≥4 FAQ · determinisme PASS · prosa rata-rata **405 kata** per perbandingan
- curl dev: `/bandingkan` 200 (badge 78 + kartu trio) · `/bandingkan/nib-vs-siup` 200 FAQPage+BreadcrumbList · `/bandingkan/nib-vs-lkpm` 200 + link `/layanan/lkpm` ✓ · `/bandingkan/ekspansi-asing-vs-pt` link `/layanan/ekspansi-asing` ✓ · `/bandingkan/pt-vs-cv-vs-perseorangan` 200 (10 crown, peta keputusan, verdict, FAQ accordion) · `/sitemap/bandingkan` **78 `<loc>`**
- Indeks 11.629 → **11.661 URL** (+32: 30 programatik + 1 handmade + 1 trio); `PLATFORM_STATS.indexedUrls` disingkronkan

---

<a id="v1-7-0"></a>

## [1.7.0] — 2026-10-25 — 👑 "Konten Raja" (Task 23)

Rilis anti-thin content — mengeksekusi **langkah 33 ROADMAP-99 FASE 4** (🔥🔥🔥): memperkaya halaman detail dengan prosa panjang ±300 kata per layanan. Target: 1.000 halaman Katalog v2/v3 yang sebelumnya hanya berisi blok terstruktur (syarat/langkah/FAQ tanpa prosa) + 65 halaman induk v1 yang sebelumnya seragam-template.

### Added
- **Modul `src/lib/catalog/rich-content.ts`** — generator prosa deterministik (FNV-1a dari kode/id layanan, pola `detail-seo.ts`): 4 paragraf per layanan — ① konteks & urgensi legal, ② dokumen & jebakan umum (2 jebakan dipilih dari 8, interpolasi syarat aktual), ③ timeline jujur (estimasi + alur 5 fase + faktor penundaan), ④ kewajiban pasca-terbit (2 dari 5, masa berlaku, kalender kepatuhan). Bank varian per slot → ruang kombinasi besar anti-doorway
- **Section "Panduan Lengkap"** (judul 4 varian deterministik) di semua 1.000 halaman detail Katalog v2/v3 — ditempatkan setelah "Proses Pengurusan", server-rendered
- **Pengayaan `buildBasePage`** — 4 paragraf rich content ditambahkan ke `longDesc` 65 halaman induk v1, menghapus pola longDesc seragam-template antar layanan
- `splitRequirements()` sadar-kurung — koma di dalam "(...)" tidak dipecah; dipakai juga oleh FAQ `detail-seo.ts`

### Changed
- `KatalogV2Detail` memakai rich content via adapter `RichContentInput` (seed = kode layanan; price terformat IDR); `generators.ts` (seed = id layanan, tanpa validity → kalimat generik instansi)
- QA baru `scripts/verify-rich-content.ts`: word-count, keunikan kombinasi, determinisme dua-run — keluaran di Verifikasi

### Fixed
- **Overflow mobile latent di blok bundle** — `<Link>` dengan `truncate` tetap `display:inline` sehingga teks nama layanan panjang meluber `scrollWidth` (terdeteksi di halaman v3 dengan nama terkait panjang, 529px > 390px) → wajib `block w-full`
- **Syarat FAQ terpotong di dalam kurung** — split koma naif memecah "dokumen 8 SNP (isi, proses, …)" menjadi "…(isi" → kini split sadar-kurung

### Verifikasi (definisi selesai ROADMAP-99)
- `bun run lint` → 0 error, 0 warning
- QA script: 1.000 layanan — min 264 · rata-rata **304** · max 401 kata; **1.000/1.000 (100%) kombinasi paragraf unik** + 1.000 judul unik; 65/65 halaman induk unik (rata-rata 410 kata); determinisme dua-run PASS
- agent-browser (390×844): halaman v2/v3/v1 render section panduan (4 paragraf) tanpa error console; overflow v3 terdeteksi lalu dimitigasi (`scrollW` 529 → 390); `/layanan/nib` 8 paragraf isi (422 kata)
- Nol perubahan URL → indeks 11.629 URL aman; `PLATFORM_STATS` tidak berubah

---

<a id="v1-6-0"></a>

## [1.6.0] — 2026-10-25 — 🗺️ "Peta Nusantara" (Task 22)

Rilis programmatic SEO lokal terbesar dalam sejarah proyek — mengeksekusi **langkah 25 ROADMAP-99 FASE 4**: halaman level kota diperluas dari 94 "kota utama" menjadi **seluruh 514 kabupaten/kota resmi Indonesia** (BPS, pasca pemekaran Papua 2022) + 2 alias yang sudah live. Indeks naik **11.207 → 11.629 URL** (+422), nol URL lama berubah.

### Added
- **Modul data `src/lib/kabkota-data.ts`** — 516 entri kab/kota per 38 provinsi, seluruhnya diverifikasi terhadap rujukan resmi (Wikipedia "Daftar kabupaten dan kota di Indonesia menurut provinsi" + UU pemekaran 14/15/16/13-2022); jumlah per provinsi cocok 1:1 dengan rujukan (Aceh 23, Sumut 33, … total 416 kab + 98 kota = 514)
- **422 halaman hub kab/kota baru** di `/layanan/wilayah/{prov}/{kab-kota}` — mewarisi generator hub kota yang sudah terbukti: 108+ layanan, 5 FAQ lokal, schema BreadcrumbList + FAQPage + rating, breadcrumb 4 level, kota saudara
- **`/wilayah` jadi engine internal-linking penuh** — setiap kartu provinsi kini membuka <details> berisi link ke SELURUH kab/kota provinsi itu (516 link internal + 38 hub provinsi = 554 halaman lokal diperkuat), plus ItemList JSON-LD baru: "Kabupaten & Kota yang dilayani" (numberOfItems: 516)
- **API baru `allCityNames(provIdx)`** di generators.ts + `TOTAL_KABKOTA_HUBS` di wilayah.ts (konsumen UI/sitemap)

### Changed
- `getCityHubs()` kini membangun hub dari **majors + kabkota-data** (dedup per string, majors tetap di depan — slug existing terjaga 100%) dan **di-memoize** (array + Map per-slug) sehingga sitemap, `generateStaticParams`, dan render per-request semuanya O(1) setelah build pertama — penting karena volume halaman naik 3,8×
- `getAnyPage("wilayah/{prov}/{kota}")` kini lookup ke seluruh 514 kab/kota, bukan majors saja
- Sitemap seksi `hubs` otomatis membesar 137 → 559 URL via `getHubSlugs()`; komentar sitemap & worklog disesuaikan ("±654 halaman lokal")
- `PLATFORM_STATS.indexedUrls` 11.207 → 11.629 (terekspose di `/api/version` + JSON-LD softwareVersion)

### Fixed
- **Anchor bersarang di `/wilayah`** — kartu provinsi sebelumnya satu `<Link>` raksasa; dengan <details> berisi 500+ anchor di dalamnya jadi HTML invalid + merusak hidrasi React → kartu dirombak jadi `<div>` berisi beberapa `<Link>` (judul, link kab/kota, CTA)
- **Duplikat Sungai Penuh** (Jambi) — "Sungai Penuh" sudah major existing; entri "Kota Sungai Penuh" di data baru akan membuat 2 halaman untuk kota yang sama → data disamakan dengan string major
- Badge header dokumen ini sebelumnya tertinggal di v1.4.0 meski v1.5.0 sudah rilis — kini singkron

### Verifikasi (definisi selesai ROADMAP-99)
- `bun run lint` → 0 error, 0 warning
- Smoke test data: 516 entri, jumlah per provinsi = rujukan resmi, nol duplikat slug (514 + 2 alias)
- agent-browser: halaman baru (Kabupaten Deli Serdang, Kabupaten Toba, Kota Sukabumi) render H1/breadcrumb/FAQ/schema tanpa error console; `/wilayah` 598 link internal + ItemList 38+516 + tanpa overflow mobile 390px; slug invalid tetap 404; URL existing (Medan, Jambi (Kota), Jakarta Selatan (SCBD), Luwuk, Sorong, Timika (Mimika)) tidak berubah
- sitemap `hubs.xml` = 559 URL; total 14 seksi = 11.629 URL

---

<a id="v1-5-0"></a>

## [1.5.0] — 2026-10-24 — 🦾 "SEO Titan" (Task 21)

Rilis upgrade SEO menyeluruh — mengeksekusi FASE 4 ROADMAP-99 (langkah 23, 24, 26, 27) + perbaikan Core Web Vitals berbasis data PSI mobile produksi (Performance 38 · LCP 9,2 s · TBT 1.520 ms · SEO 100).

### Added
- **FAQPage + HowTo schema & section untuk 1.000 halaman Katalog v2/v3** (langkah 23) — modul baru `src/lib/catalog/detail-seo.ts`: 5 FAQ bisnis-nyata + 5 langkah proses per layanan, semua **deterministik** (FNV-1a dari kode layanan — stabil antar-build). Section on-page server-rendered: "Pertanyaan Umum" (Accordion) + "Proses Pengurusan — 5 Langkah"; schema digabung ke `@graph` Product/Breadcrumb yang ada
- **Blok "Ringkasan Cepat"** di 1.000 halaman detail (langkah 27) — jawaban langsung 40–60 kata (terukur: 55 kata) + dl biaya/estimasi/penerbit; target featured snippet Google untuk query "biaya/jasa pengurusan X"
- **Engine internal-linking "Urus X dari Mana Saja"** (langkah 24) — 6 hub provinsi `/layanan/wilayah/<prov>` deterministik per kode layanan + link induk `/wilayah`; menyalurkan link equity 1.000 halaman katalog ke 200+ halaman lokal
- **HowTo schema di halaman detail v1** (`/layanan/...`) — `page.steps` yang sudah ada kini di-emisi sebagai HowToStep (ambang ≥ 3 langkah)

### Changed
- **E-E-A-T blog** (langkah 26) — `author` Person diperkaya: `url` → profil tim nyata (`/#tim`), `knowsAbout` per kategori artikel (Pajak / Tambang & Energi / Travel Ibadah / default perizinan), + `speakable` (h1 + paragraf pertama) untuk asisten suara & AI-GEO, + `isPartOf` → `#blog`
- **PERF-01 — i18n lazy-load**: 28 bahasa non-inti (≈360 KB sumber) tidak lagi di-bundle statis di semua halaman; hanya core id+en (22 KB) yang statis, sisanya diunduh on-demand via dynamic import per kode bahasa (`ensureTranslations()`), cache per sesi, fallback id tetap aman
- **PERF-02 — ChatWidget idle-mount**: widget chat (framer-motion + chunk sendiri) baru di-mount saat browser idle (`requestIdleCallback`, fallback 1,5 s) via `chat-widget-lazy.tsx` — keluar dari jalur hidrasi kritis

### Fixed
- **Horizontal scroll mobile di halaman detail katalog** — grid item kolom utama tanpa `min-w-0` membiarkan teks `truncate`/nowrap melebarkan track (PSI mobile: sw 543 px vs vw 390 px); kini kolom utama & sidebar diberi `min-w-0`, teks flex panjang dibungkus `span.min-w-0.break-words` — terverifikasi browser: scrollWidth = viewport persis
- **H2 flex baru** tidak lagi memicu overflow (ikon `shrink-0` + teks dalam `span` wrap-able)

---

<a id="v1-4-0"></a>

## [1.4.0] — 2026-10-22 — ⭐ "Version Master" (Task 20)

Rilis pertama dengan **identitas versi resmi**. Seluruh proyek kini punya nomor versi yang hidup di produk, API, dan dokumentasi.

### Added
- **Sistem versi SemVer 2.0.0 resmi** — seluruh riwayat proyek dipetakan ke 20 rilis (`v0.1.0` → `v1.4.0`) tanpa satu pun entri worklog terlewat
- **`CHANGELOG.md`** (file ini) — format Keep a Changelog 1.1.0, bilingual-ringkas, header animatif + 8 badge + tabel ladder 20 rilis + aturan versioning proyek
- **`src/lib/version.ts`** — single source of truth versi di kode: `APP_VERSION`, `RELEASE_NAME`, `RELEASE_DATE`, dan array `RELEASES` (20 entri ber-type/name/taskId/highlights)
- **`GET /api/version`** — API publik metadata rilis (force-static, ikut ter-deploy di 3 mode deployment): versi, nama rilis, tanggal, statistik platform, dan riwayat lengkap semua versi
- **Badge versi di footer seluruh situs** — pil `pusatperizinan.com · v1.4.0` di bottom-bar, tampil di 11.207 halaman, menaut ke `/api/version`
- **`softwareVersion` pada JSON-LD** — schema.org `SoftwareApplication` di `/cek-izin` kini membawa versi aplikasi aktual (sinyal freshness untuk mesin pencari & AI-GEO)

### Changed
- **Rename `worklog.md` → `WORKLOG.md`** (kapital, standard internasional) + stub pointer `worklog.md` agar referensi lama & kebiasaan agent tetap valid
- **Semua 29 entri historis WORKLOG diberi tag rilis aditif** (`> 🏷️ Rilis vX.Y.Z — "Nama" · type`) — nol byte historis diubah, hanya baris baru disisipkan
- **WORKLOG.md** kini punya seksi `🏷️ Peta Versi Resmi (SemVer)` berisi ladder 20 rilis + aturan versioning wajib untuk agent penerus
- **`README.md`** — badge versi for-the-badge di header (ID & EN), callout "Versi Saat Ini", seksi dokumentasi menaut CHANGELOG/WORKLOG/ROADMAP, API Reference + `/api/version`, peta rute + struktur + aturan agent disinkronkan
- **`package.json`** — `name: pusatperizinan`, `version: 1.4.0` (sebelumnya boilerplate `nextjs_tailwind_shadcn_ts` / `0.2.1`)

---

<a id="v1-3-0"></a>

## [1.3.0] — 2026-10-21 — 🔎 "Search Master" (Task 19)

### Added
- **Panel `/webmaster`** (noindex) — alat verifikasi situs untuk **26 mesin pencari dunia** dalam 4 tier (Wajib · Regional · Privasi · AI-GEO), Google diprioritaskan penuh: panduan 5 langkah + 15 URL sitemap siap salin + cheat code Import GSC→Bing; jawaban resmi "ada berapa mesin pencari": **200+ aktif, 6 kategori, ≈10 indeks independen, 3 portal inti menutup 99%+**
- **`src/lib/webmaster-tools.ts`** — katalog terkurasi 26 mesin (pangsa pasar, jenis index, metode verifikasi, meta tag resmi, env var, prioritas P0–P3)
- **API IndexNow `/api/indexnow`** — GET status + POST ping server-side ke `api.indexnow.org`; kunci statis `public/<key>.txt` sesuai spek; **terbukti hidup: HTTP 202 diterima jaringan nyata**
- **Meta verifikasi 6 mesin** di `layout.tsx` via env (Google, Bing, Yandex, Baidu, Naver, Seznam) — tanpa token = tag tidak dirender

### Fixed
- **`robots.txt`** — 2 deklarasi Sitemap hilang (`layanan-pp.xml`, `layanan-pp3.xml`) ditemukan & diperbaiki (12 → 14 baris)
- **Pelajaran lapangan #7** — rewrite `/:param(regex{32}).txt` gagal di Next.js 16 (path-to-regexp tak lagi dukung regex inline) → solusi file statis permanen

---

<a id="v1-2-0"></a>

## [1.2.0] — 2026-10-21 — 🗺️ "Blueprint 99" (Task 18)

### Added
- **`ROADMAP-99.md`** — dokumen strategi **99 langkah penyempurnaan menuju #1 dunia** dalam 12 fase (Monetisasi → World-Class Finishing), tag 3 dimensi per item (Impact 🔥 · Effort 🟢🟡🔴 · Prioritas P0–P3), Tabel Quick Wins Top-10, strategi 3 Horison (bln 1–3 / 3–9 / 9–18), milestone kuartalan Q1–Q4
- **Status: TERSIMPAN — tidak dieksekusi** (permintaan eksplisit owner: "untuk nanti kamu simpan dan nanti tinggal aku buka")
- Callout penunjuk ROADMAP-99 di README.md seksi 22 (versi ID & EN), semua anchor tetap valid

---

<a id="v1-1-0"></a>

## [1.1.0] — 2026-10-21 — 📚 "Emerald Docs" (Task 17)

### Added
- **`WORKLOG.md` terlengkap** — 650 baris: header eksekutif, daftar isi ber-anchor, timeline ringkas, Lampiran A (statistik: 15+ bug produksi tertembang, 100+ skenario E2E kumulatif) & Lampiran B (peta artefak), aturan append-only untuk agent penerus
- **`README.md` standard internasional** — 1.427 baris bilingual penuh 🇮🇩/🇬🇧: header/footer capsule-render animatif, typing-svg 5 baris, 16 badge, 5 diagram Mermaid, 16 blok collapsible, 25 seksi per bahasa
- **Validasi otomatis 53 link internal** via replika algoritma github-slugger → **53/53 valid 100%**

---

<a id="v1-0-1"></a>

## [1.0.1] — 2026-10-21 — 🔌 "Restart" (Task fix-preview)

### Fixed
- **Preview hanya menampilkan logo Z** — root cause: dev server mati antar sesi (port 3000 kosong, bukan bug aplikasi); restart `nohup bun run dev` + verifikasi E2E penuh (beranda, `/kepatuhan-pro`, checkout katalog) — nol perubahan kode

---

<a id="v1-0-0"></a>

## [1.0.0] — 2026-10-21 — 🚀 "Mesin Revenue" (Task 16) — MAJOR

> 🎉 **Rilis mayor pertama** — situs berubah dari "katalog besar" menjadi **mesin revenue lengkap** dengan 4 lever monetisasi aktif. 11.207 URL terindeks.

### Added
- **KepatuhanPRO (MRR engine)** — langganan kepatuhan 6 SKU: Starter/Growth/Scale × Bulanan/Tahunan (Rp 499rb – 39,9jt; tahunan hemat 2 bulan); landing `/kepatuhan-pro` + JSON-LD Service 6 Offer + FAQPage
- **Instant Order 1.500 layanan** — resolver server-side `resolveAnyService()` (katalog v1 `BU-*` · v2 `PP-*` · v3 `PP3-*`), `GET /api/payment/service-resolve`, checkout langsung `/checkout?paket={kode}`
- **Bundle "Sering Diambil Bersama"** — 2 pelengkap lintas kategori deterministik (FNV-1a) dengan total/hemat −10% di 1.000 halaman detail
- **Social proof per kode** — "±N perusahaan memilih layanan sejenis" deterministik per layanan
- **Hub `/wilayah`** — navigasi ItemList 38 provinsi yang memperkuat 200+ halaman local SEO existing (arsitektur anti-kanibalisasi)

### Security
- **Harga permanen server-side** — `/api/payment/create` menolak harga dari client; nilai dikunci dari `pricing.ts`/katalog (anti-manipulasi penuh)

---

## 🏛️ ERA FONDASI — Sesi 1 & 2 (0.x)

> Tanggal presisi bulan (direkonstruksi); detail teknis utuh di [`WORKLOG.md`](./WORKLOG.md).

## [0.10.0] — 2026-10 — 🧬 "Pro v3" (Task 4-a/b/c, 5 · Sesi 2)

### Added
- Generator Katalog v3: 500 layanan `PP3-XX-NNN` (6 kategori baru, lifecycle variants) → total **11.206 URL**, hemat kumulatif Rp 629,2 jt
- Wiring penuh: halaman detail, browser, metadata, sitemap

## [0.9.1] — 2026-10 — 🐦‍🔥 "Phoenix" (Task 1 reinstall · Sesi 2)

### Fixed
- Clone ulang ke sandbox baru + seed 132 data demo + resep OOM-safe (infra pulih tanpa kehilangan artefak)

## [0.9.0] — 2026-10 — 💎 "Premium v2" (Task 14 · Sesi 1)

### Added
- Parser MD→TS 500 layanan `PP-XX-NNN` (file "Terlengkap Se Asia" v1.0) → 500 halaman `/layanan/*-pp-*` + browser premium → **10.706 URL**, total hemat Rp 3,55 M (persis statistik file sumber)
- Integrasi aditif non-destruktif: nol URL lama rusak

## [0.8.0] — 2026-10 — 🤝 "Kemitraan" (Task 13 · Sesi 1)

### Added
- Program Kemitraan `/mitra` — 3 tier komisi + simulasi profit + JSON-LD

### Fixed
- 10 anchor footer mati diperbaiki

## [0.7.0] — 2026-10 — 🧲 "Funnel Emas" (Task 12/12-b · Sesi 1)

### Added
- 4 halaman dedikasi CTA + 19 CTA sitewide diarahkan + sinkronisasi paket/README

### Fixed
- 2 bug produksi dimitigasi (kontrak LeadForm 400 di 6 halaman, dll.)

## [0.6.1] — 2026-10 — 📄 "Dokumen Hidup" (Task 11 · Sesi 1)

### Docs
- README "terlengkap" 959 baris berbasis kode aktual (pendahulu README bilingual `v1.1.0`)

## [0.6.0] — 2026-10 — 🚚 "Mesin Deploy" (Task 10 · Sesi 1)

### Added
- Halaman `/download` + panel AdminDeploy + pipeline static export (PACK_LIGHT/FULL, checksum MD5, badge kesegaran) — siap cPanel/idwebhost

## [0.5.0] — 2026-10 — 🏢 "Kepercayaan Visual" (Task 8–9 · Sesi 1)

### Added
- 5 foto kantor asli (optimasi sharp q82), menu mega-dropdown 5 grup, galeri beranda

## [0.4.1] — 2026-10 — 🚑 "Patch Sitemap" (Task 7 · Sesi 1)

### Fixed
- 🚨 EMERGENCY: konflik route-tree membuat situs **500 sitewide** → arsitektur sitemap permanen (fondasi 14 seksi hari ini)

## [0.4.0] — 2026-10 — 🎬 "Gerak & Presisi" (Task 6-a/b/c/final · Sesi 1)

### Added
- Motion system compositor-only (60fps), audit SEO 25 masukan, rebuild `/kontak`

## [0.3.0] — 2026-10 — 🌍 "Nusantara 30 Bahasa" (Task 4-a/b, 4, 5 · Sesi 1)

### Added
- UI **30 bahasa** (RTL penuh: Arab, Farsi, Urdu, Ibrani), FAQ 51 Q&A, kebijakan privasi v2.0 (UU PDP + GDPR), footer kredit internasional

## [0.2.0] — 2026-10 — 🗂️ "Katalog 500" (Task 3 · Sesi 1)

### Added
- Katalog 500 layanan pertama (kode `BU-XX-NNN`) + sitemap **10.201 URL** + rebranding logo & foto kantor

## [0.1.1] — 2026-10 — ✅ "Verifikasi Pertama" (Task 2 · Sesi 1)

### Verified
- E2E agent-browser pertama: form lead → SQLite → dashboard admin

## [0.1.0] — 2026-10 — 🏗️ "Fondasi" (Task 1 · Sesi 1)

### Added
- Instalasi penuh dari [`github.com/prabudanling/pusatperizinan`](https://github.com/prabudanling/pusatperizinan) → situs hidup di port 3000: 12 model Prisma + SQLite seeded, Admin Mission Control, checkout, blog, 5 alat AI
- Paywall pembayaran mode uji (`PAYMENT_DEMO_MODE=true`) — Midtrans/Tripay menunggu API keys

---

<a id="ladder"></a>

## 🪜 Tabel Lengkap Rilis (114)

| # | Versi | Tanggal (WIB) | Tipe | Nama Rilis | Task WORKLOG | Status |
|---|---|---|---|---|---|---|
| 114 | **[1.86.1](#v1-86-1)** | 2027-01-02 | patch | Baja Segar — Penyegaran Dependensi (Next.js 16.5.3; Prisma tetap RC) | Task 122 | ✅ Rilis |
| 113 | **[1.86.0](#v1-86-0)** | 2026-12-31 | minor | Kokpit — Portal Klien Jadi Dashboard (padanan AdminLTE v4 + Gentelella) | Task 121 | **🟢 AKTIF — versi berjalan** |
| 112 | **[1.85.0](#v1-85-0)** | 2026-12-30 | minor | Nol Reaktif — Beranda Zero-JS 100% Server Component | Task 120 | ✅ Rilis |
| 111 | **[1.84.0](#v1-84-0)** | 2026-12-30 | minor | Sarang Kosong — 16 Section Jadi Server Component, Chunk Beranda −73% | Task 119 | ✅ Rilis |
| 110 | **[1.83.0](#v1-83-0)** | 2026-12-25 | minor | Semesta ISO — 8 Jenis ISO Baru + PT Perorangan Nasional + 2.000 Tagar | Task 118 | ✅ Rilis |
| 109 | **[1.82.2](#v1-82-2)** | 2026-12-25 | patch | Lancah — PERF-16 PSI TBT/LCP Dilunasi | Task 117 | ✅ Rilis |
| 108 | **[1.82.1](#v1-82-1)** | 2026-12-25 | patch | Cuplikan Bersih — Schema Review GSC Dilunasi | Task 116 | ✅ Rilis |
| 107 | **[1.82.0](#v1-82-0)** | 2026-12-25 | minor | Perpustakaan — Batch Konten UMKM Blog | Task 115 | ✅ Rilis |
| 106 | **[1.81.0](#v1-81-0)** | 2026-12-22 | minor | Zona Hijau — PSI Perfect Push & Kontras AA | Task 114 | ✅ Rilis |
| 105 | **[1.80.0](#v1-80-0)** | 2026-12-22 | minor | Radar — Prediksi Kewajiban & Izin Berikutnya (langkah 89) | Task 113 | ✅ Rilis |
| 104 | **[1.79.0](#v1-79-0)** | 2026-12-22 | minor | Gerbang — Server MCP Remote Resmi & Agent-Ready 100 | Task 112 | ✅ Rilis |
| 103 | **[1.78.0](#v1-78-0)** | 2026-12-22 | minor | Magnet — E-Book Lead Magnet Utama & Notifikasi Klien Otomatis | Task 111 | ✅ Rilis |
| 102 | **[1.77.0](#v1-77-0)** | 2026-12-20 | minor | Presisi — Bedah Metrik PSI 20/12: CLS, LCP, Agentic 1/3 → 3/3 | Task 110 | ✅ Rilis |
| 101 | **[1.76.0](#v1-76-0)** | 2026-12-20 | minor | Kilat — WebMCP, Server Card & Agent-Readiness Beranda | Task 109 | ✅ Rilis |
| 100 | **[1.75.1](#v1-75-1)** | 2026-12-20 | patch | Cermin — README Sinkron Website Terbaru | Task 108 | ✅ Rilis |
| 99 | **[1.75.0](#v1-75-0)** | 2026-12-20 | minor | Pintu Utara — Verifikasi Yandex Aktif Default + Runbook Kuota VPS | Task 107 | ✅ Rilis |
| 98 | **[1.74.0](#v1-74-0)** | 2026-12-20 | minor | Nafas Lega — AUTO Cap Anti-EDQUOT + Pemindai Build Lama Panel | Task 106 | ✅ Rilis |
| 97 | **[1.73.0](#v1-73-0)** | 2026-12-20 | minor | Panggung Ramping — Build Produksi Anti-EDQUOT | Task 105 | ✅ Rilis |
| 96 | **[1.72.0](#v1-72-0)** | 2026-12-20 | minor | Dominasi Pencarian — Playbook SEO 2026 & Mastery Search Console | Task 104 | ✅ Rilis |
| 95 | **[1.71.0](#v1-71-0)** | 2026-12-20 | minor | Jelajah Layanan — Menu Layanan Sinkron Katalog PP-XXXX | Task 103 | ✅ Rilis |
| 94 | **[1.70.0](#v1-70-0)** | 2026-12-20 | minor | Menyatu Sempurna — Sapu Bersih Bug Katalog v5, Animasi Menyatu & Penguat CI | Task 102 | ✅ Rilis |
| 93 | **[1.69.0](#v1-69-0)** | 2026-12-18 | minor | Payroll Internal — ERP Payroll & Keuangan Internal | Task 101 | ✅ Rilis |
| 92 | **[1.68.0](#v1-68-0)** | 2026-12-18 | minor | Sinyal Kepatuhan — Reminder Kewajiban Bulanan via WhatsApp | Task 100 | ✅ Rilis |
| 91 | **[1.67.0](#v1-67-0)** | 2026-12-18 | minor | Company OS — ERP & CRM Seluruh Karyawan | Task 98 | ✅ Rilis |
| 90 | **[1.66.0](#v1-66-0)** | 2026-12-18 | minor | Sambutan Otomatis — Onboarding Email 5 Langkah | Task 97 | ✅ Rilis |
| 89 | **[1.65.0](#v1-65-0)** | 2026-12-18 | minor | Asisten Perizinan RAG | Task 96 | ✅ Rilis |
| 88 | **[1.64.0](#v1-64-0)** | 2026-12-18 | minor | Ketentuan Refund Berjenjang & Dewan Pakar | Task 95 | ✅ Rilis |
| 87 | **[1.63.0](#v1-63-0)** | 2026-12-16 | minor | Portal Klien — Satu Akun Semua Layanan | Task 94 | ✅ Rilis |
| 86 | **[1.62.0](#v1-62-0)** | 2026-12-16 | minor | Bahasa Utuh — Seksi Pajak & PMI untuk 28 Bahasa | Task 93 | ✅ Rilis |
| 85 | **[1.61.0](#v1-61-0)** | 2026-12-15 | minor | QA 30 Bahasa & SOP Internal | Task 92 | ✅ Rilis |
| 84 | **[1.60.0](#v1-60-0)** | 2026-12-15 | minor | Halus & Nyaman — Mode Gelap, WCAG AA & Micro-interactions | Task 91 | ✅ Rilis |
| 83 | **[1.59.0](#v1-59-0)** | 2026-12-15 | minor | Program Afiliasi — Komisi 10–15% & Atribusi 90 Hari | Task 90 | ✅ Rilis |
| 82 | **[1.58.0](#v1-58-0)** | 2026-12-15 | minor | Perasaan Cepat — Skeleton, Empty States & CWV | Task 89 | ✅ Rilis |
| 81 | **[1.57.0](#v1-57-0)** | 2026-12-15 | minor | SLA Terukur & Lini Ekspansi — Payroll, HR, Legal Retainer | Task 88 | ✅ Rilis |
| 80 | **[1.56.0](#v1-56-0)** | 2026-12-15 | minor | Platform Tangguh — PWA Offline, DPA, Lighthouse CI & Voice Search | Task 87 | ✅ Rilis |
| 79 | **[1.55.0](#v1-55-0)** | 2026-12-15 | minor | Solusi Industri & Newsroom Regulasi | Task 86 | ✅ Rilis |
| 78 | **[1.54.0](#v1-54-0)** | 2026-12-15 | minor | Gratis untuk Mencoba — Trial 7 Hari & Enterprise Plan | Task 85 | ✅ Rilis |
| 77 | **[1.53.0](#v1-53-0)** | 2026-12-15 | minor | Checkout Sekali Jalan — Profil Tersimpan | Task 84 | ✅ Rilis |
| 76 | **[1.52.0](#v1-52-0)** | 2026-12-15 | minor | Perangkat Konversi — Kalkulator Kebutuhan, Template Dokumen & Media Kit | Task 83 | ✅ Rilis |
| 75 | **[1.51.0](#v1-51-0)** | 2026-12-15 | minor | Navigasi Mobile & Percobaan — Bottom Nav & A/B Testing | Task 82 | ✅ Rilis |
| 74 | **[1.50.0](#v1-50-0)** | 2026-12-15 | minor | Temukan & Pahami — Search Universal & Rekomendasi KBLI | Task 81 | ✅ Rilis |
| 73 | **[1.49.0](#v1-49-0)** | 2026-12-15 | minor | Transparansi Patuh PDP — Status Publik & Cookie Consent | Task 80 | ✅ Rilis |
| 72 | **[1.48.0](#v1-48-0)** | 2026-12-15 | minor | Perisai API Total — Rate Limit Semua /api/* | Task 79 | ✅ Rilis |
| 71 | **[1.47.0](#v1-47-0)** | 2026-12-15 | minor | Mesin Promo — Kupon Flash Sale & Upsell Cerdas | Task 78 | ✅ Rilis |
| 70 | **[1.46.0](#v1-46-0)** | 2026-12-14 | minor | Hemat & Ramping — Selective Prerender, ISR & Webhook Penuh | Task 77 | ✅ Rilis |
| 69 | **[1.45.0](#v1-45-0)** | 2026-12-13 | minor | Perisai Publik — Keamanan, Anti-Drift & Sinkronisasi | Task 76 | ✅ Rilis |
| 68 | **[1.44.0](#v1-44-0)** | 2026-12-13 | minor | Katalog Merger Super Lengkap + Dashboard Terpisah | Task 75 | ✅ Rilis |
| 67 | **[1.43.0](#v1-43-0)** | 2026-12-13 | minor | PP Content OS Fondasi Layanan CMS | Task 74 | ✅ Rilis |
| 66 | **[1.42.0](#v1-42-0)** | 2026-12-13 | minor | Benchmark Harga Pasar Perizinan | Task 72 | ✅ Rilis |
| 65 | **1.41.0** | 2026-12-11 | minor | KBLI 2025 Total 1.559 Kode | Task 67 | ✅ Rilis |
| 64 | **1.40.2** | 2026-12-11 | patch | Sinkron Versi & Audit Nol-Bug | Task 66 | ✅ Rilis |
| 63 | **1.40.1** | 2026-12-08 | patch | Perpanjangan Khusus Final Test | Task 65 | ✅ Rilis |
| 62 | **1.40.0** | 2026-12-07 | minor | Tim & Redaksi | Task 64 | ✅ Rilis |
| 61 | **[1.34.0](#v1-34-0)** | 2026-12-04 | minor | Refund Terpadu Otomatis | Task 63 | ✅ Rilis |
| 60 | **[1.33.0](#v1-33-0)** | 2026-12-04 | minor | Keranjang & Lacak | Task 62 | ✅ Rilis |
| 59 | **[1.32.0](#v1-32-0)** | 2026-11-27 | minor | VPS Hostinger | Task 61 | ✅ Rilis |
| 58 | **1.31.0** | 2026-11-27 | minor | KBLI 2025 di Sistem Refund | Task 60 | ✅ Rilis |
| 57 | **1.30.1** | 2026-11-27 | patch | Kantor Koresponden | Task 59 | ✅ Rilis |
| 56 | **1.30.0** | 2026-11-27 | minor | Duo Profil Digital | Task 58 | ✅ Rilis |
| 55 | **1.29.0** | 2026-11-27 | minor | Admin Media Sosial WFH | Task 57 | ✅ Rilis |
| 54 | **[1.28.0](#v1-28-0)** | 2026-11-24 | minor | Duo Promo 35% | Task 56 | ✅ Rilis |
| 53 | **[1.27.0](#v1-27-0)** | 2026-11-24 | minor | Duo Katalog 17025 & KPPA | Task 55 | ✅ Rilis |
| 52 | **[1.26.0](#v1-26-0)** | 2026-11-24 | minor | Sertifikasi PPIU Promo QRIS | Task 54 | ✅ Rilis |
| 51 | **[1.25.0](#v1-25-0)** | 2026-11-21 | minor | AI Everywhere | Task 53 | ✅ Rilis |
| 50 | **[1.24.0](#v1-24-0)** | 2026-11-21 | minor | IATA Premium Matrix | Task 52 | ✅ Rilis |
| 49 | **[1.23.1](#v1-23-1)** ⭐ | **2026-11-20** | patch | Master Pricing Haji-Umrah | Task 51 | ✅ Rilis |
| 48 | **[1.23.0](#v1-23-0)** | 2026-11-20 | minor | Trilogi Travel Ibadah | Task 50 | ✅ Rilis |
| 47 | **[1.22.1](#v1-22-1)** | 2026-11-20 | patch | God Mode Audit | Task 49 | ✅ Rilis |
| 46 | **[1.22.0](#v1-22-0)** | 2026-11-20 | minor | Premium IATA | Task 48 | ✅ Rilis |
| 45 | **[1.21.0](#v1-21-0)** | 2026-11-16 | minor | Benteng Digital | Task 47 | ✅ Rilis |
| 44 | **[1.20.0](#v1-20-0)** | 2026-10-29 | minor | Footer Mahkota | Task 46 | ✅ Rilis |
| 43 | **[1.19.0](#v1-19-0)** | 2026-10-29 | minor | Footer God Mode | Task 45 | ✅ Rilis |
| 42 | **[1.18.0](#v1-18-0)** | 2026-10-29 | minor | Live Commerce Wanita | Task 43 | ✅ Rilis |
| 41 | **[1.17.1](#v1-17-1)** | 2026-10-28 | patch | Dokumen Terkini | Task 42 | ✅ Rilis |
| 40 | **[1.17.0](#v1-17-0)** | 2026-10-28 | minor | Loker UMR Remote | Task 41 | ✅ Rilis |
| 39 | **[1.16.0](#v1-16-0)** | 2026-10-28 | minor | Rekrutmen Khusus Wanita | Task 40 | ✅ Rilis |
| 38 | **[1.15.0](#v1-15-0)** | 2026-10-28 | minor | Mesin Kepercayaan | Task 39 | ✅ Rilis |
| 37 | **[1.14.2](#v1-14-2)** | 2026-10-27 | patch | Fondasi Baru | Task 38 | ✅ Rilis |
| 36 | **[1.14.1](#v1-14-1)** | 2026-10-26 | patch | Detak Jantung | Task 37 | ✅ Rilis |
| 35 | **[1.14.0](#v1-14-0)** | 2026-10-26 | minor | Kejar Order | Task 36 | ✅ Rilis |
| 34 | **[1.13.5](#v1-13-5)** | 2026-10-26 | patch | Jaring Pengaman | Task 35 | ✅ Rilis |
| 33 | **[1.13.4](#v1-13-4)** | 2026-10-26 | patch | Dokumen Hidup II | Task 34 | ✅ Rilis |
| 32 | **[1.13.3](#v1-13-3)** | 2026-10-26 | patch | Analitik Penuh | Task 33 | ✅ Rilis |
| 31 | **[1.13.2](#v1-13-2)** | 2026-10-25 | patch | Peta Live | Task 32 | ✅ Rilis |
| 30 | **[1.13.1](#v1-13-1)** | 2026-10-25 | patch | Logo Resmi | Task 31 | ✅ Rilis |
| 29 | **[1.13.0](#v1-13-0)** | 2026-10-25 | minor | Peta Provinsi | Task 29 | ✅ Rilis |
| 28 | **[1.12.0](#v1-12-0)** | 2026-10-25 | minor | Identitas Resmi | Task 28 | ✅ Rilis |
| 27 | **[1.11.0](#v1-11-0)** | 2026-10-25 | minor | Sapa Langsung | Task 27 | ✅ Rilis |
| 26 | **[1.10.0](#v1-10-0)** | 2026-10-25 | minor | Mesin Redaksi | Task 26 | ✅ Rilis |
| 25 | **[1.9.0](#v1-9-0)** | 2026-10-25 | minor | Kamus Raja | Task 25 | ✅ Rilis |
| 24 | **[1.8.0](#v1-8-0)** | 2026-10-25 | minor | Arena Banding | Task 24 | ✅ Rilis |
| 23 | **[1.7.0](#v1-7-0)** | 2026-10-25 | minor | Konten Raja | Task 23 | ✅ Rilis |
| 22 | **[1.6.0](#v1-6-0)** | 2026-10-25 | minor | Peta Nusantara | Task 22 | ✅ Rilis |
| 21 | **[1.5.0](#v1-5-0)** | 2026-10-24 | minor | SEO Titan | Task 21 | ✅ Rilis |
| 20 | **[1.4.0](#v1-4-0)** ⭐ | **2026-10-22** | minor | Version Master | Task 20 | ✅ Rilis |
| 19 | **[1.3.0](#v1-3-0)** | 2026-10-21 | minor | Search Master | Task 19 | ✅ Rilis |
| 18 | **[1.2.0](#v1-2-0)** | 2026-10-21 | minor | Blueprint 99 | Task 18 | ✅ Rilis |
| 17 | **[1.1.0](#v1-1-0)** | 2026-10-21 | minor | Emerald Docs | Task 17 | ✅ Rilis |
| 16 | **[1.0.1](#v1-0-1)** | 2026-10-21 | patch | Restart | Task fix-preview | ✅ Rilis |
| 15 | **[1.0.0](#v1-0-0)** 🚀 | 2026-10-21 | **major** | Mesin Revenue | Task 16 | ✅ Rilis |
| 14 | **0.10.0** | 2026-10 | minor | Pro v3 | Task 4-a/b/c, 5 (Sesi 2) | ✅ Rilis |
| 13 | **0.9.1** | 2026-10 | patch | Phoenix | Task 1 reinstall (Sesi 2) | ✅ Rilis |
| 12 | **0.9.0** | 2026-10 | minor | Premium v2 | Task 14 | ✅ Rilis |
| 11 | **0.8.0** | 2026-10 | minor | Kemitraan | Task 13 | ✅ Rilis |
| 10 | **0.7.0** | 2026-10 | minor | Funnel Emas | Task 12 / 12-b | ✅ Rilis |
| 9 | **0.6.1** | 2026-10 | patch | Dokumen Hidup | Task 11 | ✅ Rilis |
| 8 | **0.6.0** | 2026-10 | minor | Mesin Deploy | Task 10 | ✅ Rilis |
| 7 | **0.5.0** | 2026-10 | minor | Kepercayaan Visual | Task 8–9 | ✅ Rilis |
| 6 | **0.4.1** | 2026-10 | patch | Patch Sitemap | Task 7 | ✅ Rilis |
| 5 | **0.4.0** | 2026-10 | minor | Gerak & Presisi | Task 6-a/b/c/final | ✅ Rilis |
| 4 | **0.3.0** | 2026-10 | minor | Nusantara 30 Bahasa | Task 4-a/b, 4, 5 | ✅ Rilis |
| 3 | **0.2.0** | 2026-10 | minor | Katalog 500 | Task 3 | ✅ Rilis |
| 2 | **0.1.1** | 2026-10 | patch | Verifikasi Pertama | Task 2 | ✅ Rilis |
| 1 | **0.1.0** | 2026-10 | minor | Fondasi | Task 1 | ✅ Rilis |

---

<a id="aturan"></a>

## 📏 Aturan Versioning Proyek Ini

1. **Satu task = satu versi.** Setiap permintaan user yang mengubah kode/dokumen wajib menghasilkan nomor versi baru — tidak ada perubahan tanpa versi.
2. **Kapan naik apa** (SemVer 2.0.0):
   - `MAJOR` (x.0.0) — perombakan arah produk, breaking change API/kontrak data, migrasi platform.
   - `MINOR` (1.x.0) — fitur baru, halaman baru, lever revenue baru, integrasi baru.
   - `PATCH` (1.4.x) — bug fix, hotfix, restore infra, perbaikan dokumen kecil.
3. **9 titik sinkronisasi wajib** setiap rilis (checklist agent — diperbarui Task 108; dulu tertulis "5 titik" padahal praktik nyata sejak lama sudah 8-9 titik, dan badge README terlewat karena tidak tercantum):
   - [ ] Entri baru di **`WORKLOG.md`** (format baku + baris `🏷️ Rilis`)
   - [ ] Section baru di **`CHANGELOG.md`** (kategori Keep a Changelog + badge Versi/Total/Worklog/Berikutnya + baris ladder + navigasi)
   - [ ] Update **`src/lib/version.ts`** (`APP_VERSION`, `RELEASE_NAME`, `RELEASE_DATE`, +1 entri `RELEASES`)
   - [ ] Update **`package.json`** (`version`)
   - [ ] Update **`package-lock.json`** (2 baris `version`)
   - [ ] Regenerasi **`scripts/ver.json`** via `npm run ver:gen`
   - [ ] Update **`STATE.md`** (baris versi + seksi Status)
   - [ ] Update **`README.md`** — rantai "Versi aplikasi" + **badge `Versi-aplikasi_X.Y.Z` (WAJIB — dulu drift 1.70.0 selama 5 rilis karena tidak tercantum di checklist ini)** + bagian deskriptif yang tersentuh rilis
   - [ ] Update footer **`ROADMAP-99.md`** (versi saat ini + kandidat antrean)
   - Footer, JSON-LD, dan `/api/version` **otomatis ikut** (membaca `version.ts` — tidak perlu edit)
4. **`[Unreleased]` adalah antrean resmi** — item dari ROADMAP-99 dipindah ke sini saat mulai dikerjakan, lalu diberi nomor versi saat rilis.
5. **Append-only untuk sejarah** — entri versi lama tidak pernah diubah/dihapus; koreksi = versi baru (patch) + catatan.
6. **Tanggal = WIB** (`Asia/Jakarta`), presisi hari untuk era 1.x, presisi bulan untuk era fondasi 0.x.

---

<div align="center">

<sub>📦 Di-maintain manual oleh tim <strong>PusatPerizinan.com</strong> · Format <a href="https://keepachangelog.com/id/1.1.0/">Keep a Changelog</a> · Semantik <a href="https://semver.org/lang/id/">SemVer 2.0.0</a></sub><br>
<sub>🔎 Versi juga tersedia secara programatik: <code>GET /api/version</code> · Rekam jejak 1:1: <a href="./WORKLOG.md">WORKLOG.md</a></sub>

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:059669,50:10b981,100:f59e0b&height=110&section=footer&text=v1.14.1%20%E2%80%94%20Detak%20Jantung&fontSize=26&fontColor=ffffff&fontAlignY=60&animation=fadeIn" width="100%" alt="Footer CHANGELOG"/>

</div>
