# STATE.md — PusatPerizinan.com (Sandbox Z.ai)

> **Kontrak sesi:** satu sesi = satu website = satu repositori.
> Sesi berikutnya WAJIB membaca file ini dulu — jangan mengulang eksplorasi.

---

## 1. Identitas Proyek

| Atribut | Nilai |
|---|---|
| Website | PusatPerizinan.com — konsultan perizinan, pajak & penempatan PMI Indonesia |
| Repositori | https://github.com/gunaracorp/pusatperizinan (origin utuh, remote terpasang) |
| Lokasi sandbox | `/home/z/my-project/repo-pusatperizinan` (clone bersih origin via token akses — sesi Task 115, 2026-12-25; riwayat: `/home/z/my-project/pusatperizinan` era Task 107, `/home/z/my-project/repo` era Task 106) |
| Versi aplikasi | v1.86.1 "Baja Segar — Penyegaran Dependensi (Next 16.5.3, sharp 0.35; Prisma tetap RC)" · sebelumnya v1.86.0 "Kokpit — Portal Klien Jadi Dashboard" (`src/lib/version.ts`, `package.json`) |
| Stack | Next.js 16.4 (Turbopack dev) · React 19 · TypeScript 5 · Tailwind 4 · shadcn/ui · Prisma ORM 8 RC (`@prisma/orm-postgres 8.0.0-rc.20`) · PostgreSQL embedded |
| Database | Embedded PostgreSQL (`node_modules/@embedded-postgres/linux-x64`), cluster di `.pgdata/`, port 5432, user `postgres` (trust), DB `pusatperizinan` |
| Model data | **38 model** — 20 lama + 9 PP Content OS v1.43.0 + `MoEntry` v1.44.0 + `ClientUser` v1.63.0 + 4 ERP HRIS v1.68.0 (Employee, AttendanceRecord, LeaveRequest, EmployeeDocument) + 3 ERP Payroll v1.69.0 (PayrollPeriod, Payslip, InternalExpense) — semua additive |
| Dashboard terpisah | **pusatperizinan.web.id** — repo `gunaracorp/pusatperizinan.web.id` v1.0.0 (Task 75): admin UI/API dipindah ke sana; repo ini TIDAK lagi memuat `/api/admin/*` & komponen admin; `/admin` → redirect; webhook `/api/internal/revalidate` (Bearer `REVALIDATE_SECRET`) dipakai dashboard untuk memicu revalidatePath di sini |
| Kanonik skema | `src/prisma/contract.prisma` → artefak `generated/prisma8/` (jangan edit manual) |

## 2. Cara Menjalankan (teruji)

```bash
# Satu perintah — predev guard otomatis menyalakan PostgreSQL bila mati:
bun run dev          # atau: npm run dev (dev.sh sistem memakai npm)
# → predev: bash scripts/ensure-pg.sh (initdb + start + db init bila perlu)
# → next dev -p 3000
```

- Verifikasi cepat: `curl http://localhost:3000/api/version` → JSON produk + versi.
- Panel admin: TIDAK ADA di repo ini (Task 75) — dashboard terpisah di pusatperizinan.web.id; `/admin` hanya redirect ke `ADMIN_SITE_URL` (default `https://pusatperizinan.web.id`).
- Payment **demo mode** aktif (`PAYMENT_DEMO_MODE=true`); webhook Midtrans/Tripay butuh kredensial asli.

## 3. Jebakan Sandbox yang Sudah Ditenangkan (JANGAN Langkahi)

1. **`dev.sh` sistem (`.zscripts/dev.sh`) memakai npm dan memeriksa `DATABASE_URL` di environment shell.** Sudah di-patch: fallback otomatis `source .env`. Bila sistem menimpa dev.sh saat restart, patch ulang blok "Check Prisma ORM 8 PostgreSQL" agar membaca `.env`.
2. **Proses restart sandbox dapat:** menghapus `node_modules/`, `generated/`, `.pgdata/`, dan MENIMPA `.env` dengan template SQLite (`DATABASE_URL=file:...`). Semua sudah ada penangkalnya di `scripts/ensure-pg.sh` (dipanggil `predev`): memulihkan `.env`, initdb ulang, buat DB, `prisma db init + sign`.
3. **Dev server harus distart via pola background yang benar** — proses yang diluncurkan langsung dari panggilan tool dapat dimatikan antar-panggilan; pola `nohup bash .zscripts/dev.sh > .zscripts/devsh.log 2>&1 < /dev/null &` terbukti BERTAHAN.
4. **Bun memblokir postinstall** `@embedded-postgres/linux-x64` → `bun pm trust @embedded-postgres/linux-x64` (atau pastikan `trustedDependencies` ada di package.json).
5. **Prisma 8 menolak tanpa DATABASE_URL postgres** (`prisma.config.ts` validasi ketat, tidak ada fallback SQLite — by design, jangan dilonggarkan).
6. Folder `upload/` adalah mount point — jangan `rm -rf`, kosongkan isinya saja.
7. Token admin cookie = `pp_admin_token` — DI-SET oleh dashboard pusatperizinan.web.id (login di sana). Repo ini tidak lagi menyediakan `POST /api/admin/auth`; `src/lib/admin-auth.ts` dipertahankan hanya untuk `verifyToken` preview blog + endpoint cron internal.
8. **npm ≥11 memblokir postinstall paket DEPENDENSI secara default** (fitur `install-scripts`) meski `trustedDependencies` sudah ada di package.json — gejala: embedded-postgres tanpa `native/bin`, sharp/esbuild/swc bermasalah. Penangkal: `npm install-scripts approve <pkg>` untuk 7 paket (`@embedded-postgres/linux-x64`, `@parcel/watcher`, `@swc/core`, `es5-ext`, `esbuild`, `sharp`, `workerd`) lalu `npm rebuild` — atau jalankan ulang sesi Task 47 di log instalasi.
9. **Sandbox 9,9 GB tidak muat build produksi penuh** (±29 GB, guard `prebuild-clean` gagal-cepat dgn benar) — verifikasi build gunakan `PP_SMOKE_BUILD=1 PP_SKIP_DISK_GUARD=1 PP_PRERENDER_LIMIT=100 npm run build` (knob CI Task 102; build rilis penuh tetap seperti biasa di disk besar). Lihat juga: uji produksi SELALU dgn server baru setelah rebuild `.next` (server lama menyimpan manifest chunk basi → alarm palsu hydration).
10. **Purge artefak build jangan sembarangan**: `.next/server/app/<route>/` memuat MODUL TERKOMPILASI (page.js) — bukan hanya cache HTML ISR; menghapusnya → 500 `MODULE_NOT_FOUND`. Kalau perlu cache bersih, rebuild utuh `rm -rf .next && npm run build`.

## 4. Status Saat Ini (2027-01-02 — Task 122, Baja Segar · Penyegaran Dependensi)

- ✅ **v1.86.1 "Baja Segar" (Task 122)** — mandat owner: "install repo pusatperizinan & pusatperizinan.web.id, upgrade apa yang belum di-upgrade, test login web.id, push ke GitHub". Di repo ini: **hanya penyegaran dependensi** — nol perubahan fitur, nol perubahan skema, `contract.prisma` byte-identik (hash-gate tetap lolos).
- ✅ Yang dinaikkan: Next.js 16.5.2 → **16.5.3** (pinned) · sharp 0.34.5 → 0.35.6 · @types/node 26.6.12 · @types/react 19.3.4 · dalam rentang semver: radix-ui ×20, @sentry/nextjs 11.30, @tanstack/react-query 5.109, react-hook-form 7.95, next-intl 4.17.5, zustand 5.1.1, tsx 4.23.18, bun-types 1.5, tw-animate-css 1.5, eslint-config-next 16.5.3. `allowScripts` disinkronkan (@swc/core@1.16.32; npm 11 menolak menjalankan postinstall yang tidak terdaftar).
- ✅ QA pasca-upgrade: tsc 0 · eslint 0 (direktif `eslint-disable` usang di `next.config.ts` → `no-require-imports`) · db:verify (hash a99726f5… tak berubah) · db:smoke PASS · test:portal 92/0 · test:forecast 670/0 · test:reminders 94/0 · test:onboarding SEMUA PASS · test:v5menu PASS · test:followup PASS · verify-prisma-contract PASS · build lokal mode `compile` exit 0 (disk sandbox); build produksi penuh + server standalone diverifikasi CI GitHub (main 1dc986f, 4 check hijau).
- ⚠️ **Prisma TETAP di 8.0.0-rc.27 / orm-postgres 8.0.0-rc.20 (sengaja, bukan kelalaian).** Stabil sudah rilis (prisma 8.0.2, orm-postgres 8.0.1), tetapi rc.20 → 8.0 = **rantai 10 langkah** (rc.20→21→…→rc.30→8.0) menurut panduan resmi `skills/prisma-8/upgrading/app` (unduh via `npx prisma skills sync`, hapus foldernya setelah dibaca): skrip pada basis data (format kontrak `schemaVersion`→`formatVersion`, stored-files-format-version, contract-hash-inputs), `pg`/`@types/pg`/4 paket `@prisma/orm-*` menjadi peerDependency (tidak terpasang otomatis karena `.npmrc` legacy-peer-deps), dan aturan deploy serentak — DB dipakai bersama web.id. Rencana: task tersendiri — backup DB produksi → latihan di salinan → rantai di KEDUA repo → `db:verify:strict` → smoke penuh → deploy.
- 📌 Antrean upgrade MAYOR (butuh task + uji UI sendiri): recharts 2→3, eslint 9→10, typescript 5.9→7, lucide-react 0.525→1.x, @mdxeditor/editor 3→5, @hookform/resolvers 5→7, @tanstack/react-table 8→9, react-day-picker 9→10, react-resizable-panels 3→4, react-syntax-highlighter 15→16, dotenv 17→18, uuid 11→14, @embedded-postgres 18→19 beta.
- 📌 Dashboard saudara pusatperizinan.web.id v1.6.1 (Task 123): gerbang login diaudit menyeluruh — bug kritis "sesi beku" (peran pada sesi aktif tidak dicek ulang ≤ 12 jam), tombol Keluar tak terjangkau di laptop, anti login-CSRF, anti enumerasi timing — dikunci dengan `npm run test:login` (78 PASS) + CI.
- 📌 Token GitHub owner ditempel kembali di chat sesi ini — WAJIB di-revoke/diganti setelah push.

## 4r. Status Arsip (2026-12-31 — Task 121, Kokpit · Portal Klien Jadi Dashboard) — diarsipkan Task 122

- ✅ **v1.86.0 "Kokpit" (Task 121)** — permintaan owner: "maksimalkan websiteku dengan menambahkan fitur2 dari repository diatas" (AdminLTE v4 + Gentelella) "… updates ke github". Dikirim sebagai cabang `feat/task-121-portal-kokpit-v1.86.0` + Pull Request ke `main` (bukan push langsung).
- ✅ **PORTAL KLIEN = DASHBOARD** di `/portal/dashboard/*` (guard sesi + noindex di `layout.tsx`): cangkang bilah samping (mode ringkas), bilah atas (mode gelap, notifikasi, akun), panel tampilan, chat langsung. Halaman: Beranda · `orders` (tabel: tab, cari, tanggal, urut, **ekspor CSV**) · `orders/[orderNo]` · `invoice/[orderNo]` (cetak/PDF, bukan faktur pajak) · `profil` · `pengaturan` (ganti password, tampilan, data & privasi).
- ✅ **Kode**: logika murni `src/lib/portal/*` (progres/statistik/notifikasi/csv/password/activity/format/account-rules + `load-portal.ts` server) · 7 komponen UI `src/components/ui/{small-box,info-box,timeline,callout,stepper,password-strength,dashboard-card}.tsx` · API `PATCH /api/portal/profile` (tier `write`) · `src/app/error.tsx` + `global-error.tsx` (sebelumnya TIDAK ada batas error) · `npm run test:portal`.
- ✅ **Prinsip dipegang**: semua angka/progres turunan `Order` + `OrderEvent`; pesanan nomor lain → 404; nol dependency baru; nol perubahan skema; beranda nol JS baru (CSS sebaris +11 KB mentah / +1,1% gzip — dari 4 komponen shadcn yang diaktifkan kembali: table/sheet/dropdown-menu/switch).
- ✅ **QA**: tsc 0 · eslint 0 · test:portal 92/0 · forecast 670/0 · reminders 94/0 · onboarding PASS · v5menu PASS · roadmap PASS · build smoke exit 0 · server produksi (cookie Secure/HttpOnly, `no-store`, `noindex`) · browser nyata termasuk cetak invoice & halaman 500.
- 📌 **Cara menguji portal di sandbox**: isi data uji (akun `ClientUser` + `Order` + `OrderEvent` dengan `customerPhone` sama), `npm run dev`, masuk di `/portal`, lalu `npm run test:portal`.
- 📌 **Lanjutan yang masuk akal** (belum dikerjakan): daftar sesi per perangkat + "keluar dari semua perangkat" (butuh kolom versi token di `ClientUser` → perubahan skema), unduh PDF invoice tanpa dialog cetak, dan pembawaan widget serupa ke halaman admin di repo web.id.
- 📌 Token GitHub owner (ghp_…BRI) **masih dipakai** di sesi ini atas permintaan owner — berscope admin pada repo; WAJIB di-revoke setelah Pull Request digabung.

## 4q. Status Arsip (2026-12-22 — Task 113, Radar · Prediksi Kewajiban & Izin Berikutnya — Langkah 89) — diarsipkan Task 121

- ✅ **v1.80.0 "Radar" (Task 113)** — permintaan owner: "lanjutkan langkah selanjutnya yang belum selesai dan push lagi ke github … updates readme dan worklog". Seleksi: sisa P0/P1 semuanya owner-gated (kredensial/konten/dashboard web.id) → terpilih **langkah 89 (🔥🔥🔥 · P2)**, satu-satunya P2 berapi tiga yang self-contained + melanjutkan momen agent-ready Task 112.
- ✅ **MESIN RADAR KEPATUHAN src/lib/compliance-forecast.ts** — pure & deterministik (tanpa DB/fs/env/PII): profil usaha (12 izin · 7 sektor · skala PP 7/2021 · pegawai · usia izin) → timeline kewajiban dgn TANGGAL RIIL + perpanjangan + peluang sektoral, semua ber-basis hukum eksplisit (BKPM 5/2024 LKPM semesteran 20 Jan/Jul vs triwulanan 10 Jan/Apr/Jul/Okt · UU KUP SPT Badan 30 Apr/OP 31 Mar · UU PPN 16B · UU HPP 15C PPh final 0,5% · BPJS 1/2014 · WLKP PP 35/2021 Ps 83 · RPTKA PP 34/2021 · tenggat halal PP 42/2024 Ps 143 dinamis "SUDAH LEWAT" bila tanggal lewat · SLF 5 thn PP 16/2021 · PIRT 3 thn Permenkes 1/2023 · PSE PP 71/2019 · SBU PUPR 10/2021 · merek UU 20/2016 · PPIU KMA 1251/2021).
- ✅ **TIGA KANAL SATU MESIN**: halaman SSG **/prediksi-kepatuhan** (JSON-LD FAQ+Breadcrumb, LeadForm, wizard client 5 langkah radar-kepatuhan-client.tsx dgn WA prefill membawa headline hasil + trackEvent) · API POST **/api/compliance-forecast** (tier "read") · **TOOL MCP KE-7 predict_compliance_forecast** (registry bersama — browser WebMCP & HTTP /mcp; enum skema turunan konstanta engine anti-drift) + server-card v1.80.0 (7 tool) + llms.txt + ai-catalog/ard 9 entri + sitemap static +1 + footer TOOL_LINKS +1.
- ✅ **BUG FAKTA REGULASI ×2 DILUNASI** — jadwal LKPM situs sebelumnya SALING BERTENTANGAN (obligations.ts reminder WA & e-book PDF masih SE BKPM 6/2021; FAQ kalender sudah BKPM 5/2024): kini SATU HUKUM — obligations.ts kunci lkpm-triwulanan + lkpm-semesteran, e-book Bab 3/8/FAQ + PDF diregenerasi (35 KB/12 halaman), verify-reminders diperluas 91→94 asersi.
- ✅ **QA**: npm run test:forecast **670 PASS/0 FAIL** (determinisme · fakta tanggal riil · dinamika tenggat halal dua-dunia · cover 21 profil · bentuk output · CTA rute nyata · wiring 13 titik) · npm run test:reminders **94 PASS/0 FAIL** · tsc 0 · eslint 0 · ver:gen 105 rilis.
- ✅ Versioning 9 titik: version.ts (1.80.0 "Radar" RELEASES #105) · package.json + lockfile (+ test:forecast) · ver.json (105) · CHANGELOG badge/seksi/ladder 105 · WORKLOG Task 113 · STATE (baris versi + seksi 4, arsip 111/112 ke 4p) · README (badge + rantai + peta + API + QA) · ROADMAP-99 (langkah 89 ✅ + footer v1.80.0) · sw.js pp-v1.80.0.
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner — Midtrans/Tripay, GSC, GA4), 22/61/64/66/67 (dashboard web.id: cohort/kanban/OCR/tiket/metrik), 28-45/50 (konten & bukti sosial owner), 58 (micro-animasi non-landing), 75 penuh (PSI produksi pasca-deploy v1.77-v1.80), 79/80/82-84, 85-87/90-92 (AI ops sisanya), 93-99 (publikasi/ops — kandidat berikutnya 95 developer portal & 96 DRP), 102-105 (ERP operasi/SOP/CRM korporat/Company OS).
- 📌 Token GitHub owner (ghp_…BRI di chat) WAJIB di-revoke — terekspos plaintext dua sesi.

## 4p. Status Arsip (2026-12-20 — Task 108, Cermin · README Sinkron Website Terbaru) — diarsipkan Task 111 (Task 109/110 hanya versioning+fix metrik PSI; seksi 4 lama tertinggal di Task 108 saat itu, kini diarsipkan)

- ✅ **v1.79.0 "Gerbang" (Task 112) — DIARSIPKAN Task 113**: server MCP remote resmi POST /mcp (Streamable HTTP JSON-RPC 2.0 stateless, tier "mcp" 120/menit/IP) + registry bersama 6 tool read-only dua kanal (WebMCP & HTTP) + MCP Server Card SEP-1649/2127 dgn endpoint nyata + sameAs JSON-LD pertama kali (Instagram & GitHub resmi) + sitemap index lastmod per seksi + PERF-15 inlineCss dibalik (HTML beranda −32%, −481 KB) + suite npm run test:mcp 34 PASS/0 FAIL.
- ✅ **v1.78.0 "Magnet" (Task 111) — DIARSIPKAN Task 113**: perburuan bug full-scope NOL temuan runtime (11.960+ URL) · langkah 40 PENUH e-book "Panduan Lengkap Izin Usaha 2026" + halaman /panduan-izin-usaha · langkah 52 PENUH notifikasi klien otomatis email/WA (client-notify.ts + cron, idempotensi 3 arah) + suite test:client-notify 30 PASS.


- ✅ **v1.75.1 "Cermin" (Task 108)** — masukan owner: "kenapa readme ini belum di-updates sesuai dengan website terbaru kita" (lampiran = README repo, identik byte-per-byte → diagnosis: ISI deskriptif yang tertinggal, bukan versi file): sinkronisasi menyeluruh berbasis inventarisasi kode (101 page.tsx + 31 folder api) — Peta Halaman +26 rute (portal klien, 65 hub katalog-pp, afiliasi, dewan-pakar, garansi, sla, refund, dpa, lacak, status, tanda-tangan, template-dokumen, tim, newsroom, media-kit, masa-depan, dll); seksi 10 API ditulis ulang pasca-Task 75 (13 endpoint /api/admin/* hantu dihapus, diganti 3 tabel inventarisasi nyata ±19 endpoint); Area privat & diagram arsitektur diluruskan pasca-Task 75; badge README 1.70.0 → 1.75.1; **akar drift ditutup**: checklist Aturan Versioning CHANGELOG "5 titik" → 9 titik eksplisit (badge README ditandat WAJIB); seksi 13 QA +3 skrip, seksi 16 docs +3 dokumen, seksi 01 +2 baris kemampuan. QA: tsc 0 · verify-roadmap PASS · ver:gen 100 rilis · verifikasi file tiap endpoint yang didokumentasikan (2 koreksi sendiri sebelum commit). Nol perubahan kode runtime & URL.
- ✅ **v1.75.0 "Pintu Utara" (Task 107)** — permintaan owner gabungan ("delete build tidak terpakai & cache yang memenuhi VPS" + "readme worklog terbaik sangat detail" + "tambahkan meta yandex-verification fb505a25f403f701 agar terindex oleh yandex"): **meta Yandex AKTIF DEFAULT** di layout.tsx (fallback tertanam, env tetap bisa menimpa utk rotasi — tag muncul tanpa konfigurasi panel; langkah owner pasca-deploy: klik Verify di Yandex Webmaster → submit satu URL /sitemap.xml); **Clean-param YandexBot** baru di robots.txt (dedup URL utm/ref/gclid/fbclid/mc_* — crawl budget efisien; ?lang sengaja dikecualikan); **runbook pemeliharaan kuota VPS** di README seksi 12 (dry-run → clean:deep → deploy ulang; audit konfirmasi pemakan terbesar = build lama panel hbuilds DI LUAR repo — nol artefak ter-commit); **bug laten dilunasi**: tsbuildinfo dobel di hosting-clean.sh (dry-run 2→1) + README "15 bagian" sitemap → 18; QA: tsc 0 · eslint 0 · bash -n OK · node --check OK · smoke clean:deep --dry-run OK · ver:gen 99 rilis — nol URL berubah, +1 meta tag ±100 byte/halaman.
- ✅ **v1.72.0 "Dominasi Pencarian" (Task 104)** — permintaan owner ("sitemap yang di updates untuk mendeteksi seluruh halaman apa saja yang harus aku submit ke google search console? tolong maksimalkan seo nya … keluarkan semua super idea brilliantmu"): playbook SEO 2026 lengkap hidup di `docs/SEO-PLAYBOOK-2026.md` (keyword cluster → halaman eksisting, local SEO 38 provinsi/516 kab-kota, E-E-A-T, link earning, AEO/GEO, CRO WhatsApp, KPI, roadmap 90 hari); jawaban resmi GSC: **cukup submit https://pusatperizinan.com/sitemap.xml** (indeks 18 seksi otomatis) — nol perubahan runtime.
- ✅ **Dokumen GSC disinkronkan realitas kode**: verifikasi env-driven `NEXT_PUBLIC_GSC_VERIFICATION` (layout.tsx) + file HTML di public/ + Domain DNS; instruksi placeholder lama `pusatperizinan-gwt-token` dihapus; rotasi URL Inspection 20 prioritas + cadence mingguan.
- ✅ **Drift metadata dilunasi**: STATE 'Versi aplikasi' tertinggal di v1.70.0 (sejak Task 103) → sinkron versi berjalan; komentar robots.txt '16 seksi' → 18 + petunjuk GSC eksplisit.
- ✅ **Deliverable owner (di luar repo)**: PDF "SEO Playbook 2026" ±20 halaman (ringkasan eksekutif + langkah GSC hari-1 + strategi + roadmap 90 hari) dihasilkan dari playbook repo.
- ✅ Versioning 8 titik: version.ts (#96 Task 104) · package.json + lockfile 1.72.0 · ver.json regen (96 rilis) · CHANGELOG [1.72.0] + ladder 96 · WORKLOG Task 104 · STATE (baris versi + seksi 4) · README (docs tree + seksi analitik) · ROADMAP-99 footer v1.72.0.
- ✅ **v1.71.0 "Jelajah Layanan" (Task 103)** — permintaan owner ("updates menu layanan harusnya kan kita bisa pilih dimana mencari layanan yang baru kamu buat itu, tolong syncronkan menu"): 2.306 halaman katalog v5 (PP-XXXX) kini TERJANGKAU dari menu — browser interaktif di /layanan#katalog-pp (pilih kategori 25 & provinsi 38+Nasional, pencarian debounced, sort, muat-lagi batch 24), 65 hub statis SEO baru (/layanan/katalog-pp indeks master · /layanan/kategori-pp/<folder> ×25 · /layanan/lokasi/<slug> ×39), header mega-menu desktop+mobile +2 entri, footer & label 12.300+.
- ✅ **Single source of truth `src/lib/katalog-v5-hubs.ts`** — seluruh angka (count/harga/slug) DERIVED dari index.json saat import; menu tak pernah drift dari Excel; verify suite `npm run test:v5menu` menjaga partisi 25+39=2.306 (nol bocor) + geo + slim + anti-tabrakan route.
- ✅ **Endpoint slim /api/katalog-v5** (force-static, immutable 1 hari, pola katalog-merger-data): ±407 KB raw / ±90 KB gzip ON-DEMAND saat interaksi — muatan awal /layanan hanya 24 unggulan RSC (LCP/TBT aman, nol hydration mismatch).
- ✅ **BUG LATEN SEO dilunasi**: robots.txt TIDAK PERNAH mendaftar seksi layanan-v5 (2.306 URL tak terindikasi sejak v1.69.0 — 16 seksi terdaftar vs 17 nyata); kini 1 index + 18 seksi (tambah layanan-v5.xml + layanan-v5-hubs.xml); PLATFORM_STATS.sitemapSections 16→18.
- ✅ **Angka stale dilunasi**: header "Semua Layanan 1.500+" & footer "Semua 1.000+" → 12.300+; stat /layanan grand-total 12.335+ (v1 9.029 + v2 500 + v3 500 + v5 2.306).
- ✅ **Sitemap seksi baru "layanan-v5-hubs"** — 65 URL (master 0.9 + 64 hub 0.8); SITEMAP_SECTION_IDS 18.
- ✅ QA bukti: tsc 0 · eslint 0 · verify-v5-menu PASS · verify-roadmap PASS · build smoke SUKSES 1.543 halaman · runtime 200 ×8 + 404 benar ×2 + regresi v1/v5 200 · browser E2E (filter 469, muat-lagi 24→48, cari "halal" 154, state kosong, mega-menu & mobile berisi entri baru, navigasi menu → halaman master) nol error konsol.
- ✅ Versioning 8 titik: version.ts (#95 Task 103, sitemapSections 18) · package.json 1.71.0 · ver.json regen (95 rilis, sitemap 18 seksi) · CHANGELOG [1.71.0] + ladder 95 · WORKLOG Task 103 · STATE (seksi 4 baru + arsip 4o) · README (arsitektur hub jelajah) · ROADMAP-99 footer v1.71.0.
- ⏳ Prerender penuh 65 hub + 66 URL baru menunggu build produksi (on-demand ISR 300 s sudah hidup — URL aman); kirim sitemap v5-hubs ke GSC setelah deploy.
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner), 22/61/64/66/67 (dashboard cohort/tiket/dokumen), 28-45/50 (konten & bukti sosial owner), 52 (notifikasi otomatis), 75 penuh (PSI produksi), 79/80/82-84, 86-92 (AI ops), 93-99 (publikasi/ops), 102-105 (ERP operasi/SOP/CRM korporat/Company OS).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (terexpose plaintext di chat).

## 4o. Status Arsip (2026-12-20 — Task 102, Menyatu Sempurna · Sapu Bersih Bug Katalog v5 + Animasi Menyatu + Penguat CI) — diarsipkan Task 103

- ✅ **v1.70.0 "Menyatu Sempurna" (Task 102)** — perburuan bug full-scope atas permintaan owner ("fix semua bug … poles dengan animasi … readme dan worklog super sempurna"): **4.541 cacat data katalog v5 dilunasi** — 412 judul SEO terpotong ("X di | pusatperizinan.com", nama wilayah hilang) · 1.986 meta description terpotong keras di 160 char ("…dan seluruh." / "…Konsultasi" / "…Harga mulai.") · 4.039 tautan "Se-kategori" ke 26 slug hantu tanpa halaman (404) — diperbaiki deterministik via scripts/fix-katalog-v5-data.mjs, audit ulang 0/0/0.
- ✅ Meta description v5 kini tangga template ≤160 char (kalimat utuh, keyword di depan, tahun 2026, harga mulai RpX, brand, provinsi 1.824/1.824 halaman wilayah); 320 desc sehat dipertahankan; manifest halaman-layanan/hasil-produksi.csv diregenerasi.
- ✅ 4 tautan mati lintas-situs terlunasi: POPULAR global-search "Sertifikasi Halal" → /layanan/halal · /privasi → /kebijakan-privasi (dpa ×2, newsroom ×1) — audit crawler 858 tautan internal unik: NOL mati.
- ✅ Bahasa gerak menyatu ke seluruh halaman layanan: Reveal (IO + CSS compositor-only ~1 KB, hormati prefers-reduced-motion) kini di katalog v1 (hero/fitur/syarat/timeline/sidebar, as="li" valid utk ul/ol) & HubPage (hero stagger, kartu anggota hover-lift, FAQ) menyatu dgn katalog v5 & landing; smooth-scroll motion-safe + active:scale CTA dgn netral reduced-motion (WCAG 2.3.3).
- ✅ Penguat CI disk-kecil: `PP_PRERENDER_LIMIT=<N>` (potong daftar prerender per-route utk smoke build — slug sisanya tetap on-demand ISR 300 s; build rilis penuh byte-identik) + `PP_SMOKE_BUILD=1` (skip standalone ±2-3 GB + validasi postbuild) — verifikasi build sukses di sandbox 9,9 GB: 1.553 halaman, .next 3,1 GB.
- ✅ QA bukti lengkap: tsc 0 · eslint 0 · build SUKSES · crawler 144 URL nol 500/undefined/title-kosong · audit tautan 858 nol mati · verify-roadmap PASS · reminders 82 · onboarding 115 · followup/glossary/contract/db-verify PASS · sitemap v5 2.306 entri · /api/og 1200×630 · agent-browser 5 tipe halaman nol error konsol, reveal menyala saat scroll.
- ✅ LESSON QA tercatat: uji produksi SELALU server baru + .next baru (server lama + .next baru = chunk basi campur → alarm palsu hydration; purge .next/server/app/<route> menghapus modul terkompilasi, bukan hanya cache HTML).
- ✅ Versioning 8 titik: version.ts (#94 Task 102), package.json 1.70.0, ver.json regen (94 rilis), CHANGELOG [1.70.0] + ladder 94, WORKLOG Task 102, STATE (seksi 4 baru + arsip 4n), README super sempurna, ROADMAP-99 footer v1.70.0.
- ⏳ Arsip HTML halaman-layanan/ (2.306 file) tetap LEGACY tidak dilayani (data kanonik = src/content/katalog-v5/) — judul/desc di arsip tidak diperbaiki; sumber tunggal muka web adalah JSON + katalog-v5-detail.tsx.
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner), 22/61/64/66/67 (dashboard cohort/tiket/dokumen), 28-45/50 (konten & bukti sosial owner), 52 (notifikasi otomatis), 75 penuh (PSI produksi), 79/80/82-84, 86-92 (AI ops), 93-99 (publikasi/ops), 102-105 (ERP operasi/SOP/CRM korporat/Company OS).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (terexpose plaintext di chat).

## 4a. Status Arsip (2026-12-18 — Task 98, Company OS · ERP & CRM Masuk Peta)

- ✅ **v1.67.0 "Company OS" (Task 98)** — ROADMAP-99 diperluas **99 → 105 langkah**: FASE 13 baru "ERP & CRM Seluruh Karyawan" (langkah 100–105: ERP HRIS & Organisasi 100 · ERP Payroll & Keuangan Internal 101 · ERP Operasi & Dispatch 102 · ERP Pengetahuan & SOP 103 · CRM Akun Korporat 104 · Company OS satu atap 105) — menjawab arahan owner: sistem manajemen seluruh karyawan = **ERP** (belum pernah ada di peta); **CRM** sudah lama di FASE 8 (61/65/66/87) kini diperluas ke akun korporat; modul hidup di dashboard pusatperizinan.web.id (arsitektur Task 75), repo ini tetap pemilik kontrak skema ber-hash-gate.
- ✅ FIX QA: drift hitungan progres dilunasi — footer roadmap mengklaim "57/99" lalu "58/99" padahal kotak nyata **55 ✅ + 1 ⏳**; 5 langkah ✅ tanpa anotasi rilis (#23/24/26/27 = v1.5.0 Task 21 · #62 = v1.15.0) kini beranotasi; footer stale "v1.65.0" → v1.67.0; 9 heading arsip STATE duplikat "4a" kini berurutan 4a–4j.
- ✅ Suite penjaga baru `scripts/verify-roadmap.mjs` (nol dependency) **PASS**: kontinuitas nomor 1..105 tanpa bolong/duplikat · badge Total Langkah 105 / Fase 13 = hitungan nyata · 13 rentang FASE cocok isinya · nol langkah yatim · footer = kotak nyata · 55 ✅ + 1 ⏳ beranotasi.
- ✅ QA: `tsc --noEmit` 0 error · `eslint .` 0 temuan · `npm run ver:gen` OK (v1.67.0, 91 rilis) · perubahan murni docs+versioning (nol runtime path).
- ✅ Versioning 8 titik: version.ts (1.67.0 + RELEASES #91 Task 98), package.json, ver.json regen, CHANGELOG (seksi [1.67.0] + badge 91/98 + ladder 91), WORKLOG Task 98, STATE, README, ROADMAP-99 (FASE 13 + badge + footer).
- ✅ ROADMAP-99 kini **55/105 penuh + 1 parsial (75)** — hitungan terverifikasi mesin (koreksi dari klaim manual lama 58/99; TIDAK ada kotak yang berubah status dalam koreksi ini).
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner), 19 (reminder WA bulanan), 22/61/64/66/67 (dashboard web.id/tiket/dokumen), 30/38-45/50 (konten & bukti sosial owner), 52 (notifikasi otomatis — butuh gateway), 75 penuh (PSI produksi), 79/80/82-84, 86-92 (AI ops), 93-99 (publikasi/ops), 100-105 (ERP & Company OS — modul dashboard web.id).
- 📌 Kanal email kursus: aktif otomatis begitu owner mengisi `RESEND_API_KEY` di env (dokumen .env.example) — tanpa kunci, mesin fail-closed dan menunggu.
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi.

## 4b. Status Arsip (2026-12-18 — Task 97, Sambutan Otomatis · Onboarding Email)

- ✅ **v1.66.0 "Sambutan Otomatis" (Task 97)** — langkah 18 PENUH: mesin onboarding email `src/lib/onboarding.ts` melunasi janji UI EmailCourse yang belum pernah dikirim — kurikulum 5 email mengirim seluruh Hari 1-7 + bonus (delay 0/1/3/5/7, CTA audit kepatuhan gratis wa.me per email); Resend env-gated fail-closed + state `.data/onboarding-state.json` atomik (TANPA model Prisma baru) + audit NotificationLog; anti-spam 3 lapis (MIN_GAP 20 jam / backoff gagal 6 jam / kap 25 per denyut); berhenti 1 klik `GET /api/unsubscribe` → `/berhenti-kursus` (anti user-enumeration) + re-pendaftaran = konsen baru; cron `/api/cron/onboarding` fail-closed (P-01/P-02) + sweep menyatu detak jantung; **bonus PDF nyata** `public/checklist-47-izin.pdf` (47 izin per sektor dari katalog nyata, generator `scripts/gen-checklist-47.py`).
- ✅ QA: verify-onboarding.ts **118 PASS/0 FAIL** (kurikulum paritas UI, render, planSweep deterministik 9 skenario, state IO, wiring, PDF, integrasi DB ringan + cleanup) · tsc 0 · eslint 0 · build compile-mode SUCCESS · E2E penuh (subscribe→state→attempt→unsub 307→cron 401/200→PDF→backoff→cleanup) · regresi 12 suite hijau.
- ✅ ROADMAP-99 kini **58/99 penuh + 1 parsial (75)** (dari 57+1): +18 (onboarding email). *(koreksi Task 98: hitungan manual era ini over-count — kotak centang nyata 55 ✅ + 1 ⏳; kini dihitung mesin)*
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner), **19** (reminder WA bulanan — langkah P1 berikutnya yang bisa dieksekusi), 22/61/64/66/67 (dashboard web.id/tiket/dokumen), 30/38-45/50 (konten & bukti sosial owner), 52 (notifikasi otomatis — butuh gateway), 75 penuh (PSI produksi), 79/80/82-84, 86-92 (AI ops — perlu kredensial/keputusan produk), 93-99 (publikasi/ops).
- 📌 Kanal email kursus: aktif otomatis begitu owner mengisi `RESEND_API_KEY` di env (dokumen .env.example) — tanpa kunci, mesin fail-closed dan menunggu.
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi.

## 4c. Status Arsip (2026-12-18 — Task 95-96, Refund & Dewan Pakar · Asisten RAG)

- ✅ **v1.64.0 "Ketentuan Refund Berjenjang & Dewan Pakar" (Task 95)** — stamping rilis fitur instruksi owner yang tertahan di [Unreleased]: /ketentuan-refund (5 tier 45 hari kerja→24 bulan, 14 pasal, dasar hukum JDIH/BPK) + /dewan-pakar (46 domain, protokol 6 langkah) + revisi /garansi & /syarat-ketentuan (nol janji refund cepat); QA runtime terverifikasi ulang, nol regresi.
- ✅ **v1.65.0 "Asisten Perizinan RAG" (Task 96)** — langkah 54 PENUH: engine RAG `src/lib/rag.ts` (korpus 2.791 dokumen = 1.018 layanan orderable PACKAGES+V2+V3 + 1.559 KBLI 2025 + 214 glosarium, retrieval deterministik leksikal+sinonim+typo ±10 ms, nol IO); chat RIZKI 3.0 menyuntikkan blok "SUMBER PENGETAHUAN SERVER" dgn sitasi [Sx]/[Kx]/[Gx] + 6 aturan grounding; anti-halusinasi 4 lapis (grounding rules, link /checkout, link /kbli & /glosarium tervalidasi slug-set, kode KBLI berkonteks wajib ada di KBLI 2025); verify-rag.ts PASS 34 asersi; E2E: jawaban chat memuat sitasi sumber & harga server-truth.
- ✅ FIX QA suite stale: verify-order-cta.ts kini menuntut lazyOnload + consent gating (sinkron Task 80) — tidak false-fail lagi.
- ✅ QA nol-bug: tsc 0 · eslint 0 · build compile-mode SUCCESS · smoke & regresi hijau · /api/version mengikuti version.ts.
- ✅ ROADMAP-99 kini **57/99 penuh + 1 parsial (75)** (dari 56+1): +54 (RAG).
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner), 18/19 (email/WA gateway), 22/61/64/66/67 (dashboard web.id/tiket/dokumen), 30/38-45/50 (konten & bukti sosial owner), 52 (notifikasi otomatis — butuh gateway), 75 penuh (PSI produksi), 79/80/82-84, 86-92 (AI ops — perlu kredensial/keputusan produk), 93-99 (publikasi/ops).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi.

## 4d. Status Arsip (2026-12-16 — Task 93-94, Bahasa Utuh · Portal Klien)

- ✅ **v1.62.0 "Bahasa Utuh" (Task 93)** — langkah 90 PENUH: debt 896 kunci dilunasi (32 kunci seksi Pajak & PMI × 28 bahasa ditulis di translations-missing.ts, typed + merge non-destruktif di ensureTranslations); 30 bahasa × 178 kunci utuh; QA akhir HARD-FAIL 0/KOSONG 0/KUNCI-HILANG 0/ANCHOR 0/PLACEHOLDER 0, sisa 59 REVIEW-SERUMPUN (jv/ms kognat) + 5 whitelist kognat — dilaporkan transparan; E2E ?lang=zh seksi Pajak+PMI bahasa China ✓.
- ✅ **v1.63.0 "Portal Klien" (Task 94)** — langkah 51: ClientUser (scrypt, phone 62xxx unique) + client-auth HMAC 30 hari + 4 API ber-tier rate limit + /portal (noindex) + /portal/dashboard (server-truth riwayat + timeline OrderEvent); pesanan dicocokkan dari Order.customerPhone → semua layanan otomatis tersambung; TANPA gateway; E2E penuh (register/login/dashboard/order-matching/negatif) ✓, data uji dihapus.
- ✅ QA nol-bug: tsc 0 · eslint 0 · build SUCCESS · smoke 24/24 + regresi 25/25 & 28/28 · /api/version v1.63.0 · CI hijau.
- ✅ ROADMAP-99 kini **56/99 penuh + 1 parsial (75)** (dari 55+1): +51 (portal klien), 90 dilunasi debt-nya.
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner), 18/19 (email/WA gateway), 22/61/64/66/67 (dashboard web.id/tiket/dokumen), 30/38-45/50 (konten & bukti sosial owner), 52 (notifikasi otomatis — butuh gateway), 54 (RAG), 75 penuh (PSI produksi), 79/80/82-84, 86-92 (AI ops — perlu kredensial/keputusan produk), 93-99 (publikasi/ops).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi.

## 4e. Status Arsip (2026-12-15 — Task 88-90, SLA Terukur · Ekspansi · Skeleton/CWV · Afiliasi)

- ✅ **v1.57.0 "SLA Terukur & Lini Ekspansi" (Task 88)** — langkah 63+81: halaman /sla (tabel SLA 7 lini dengan angka konsisten lintas halaman, tahapan T0-T5, checklist QA 10 titik serah terima, eskalasi L1-L3 + penalti) + kategori `ekspansi` (PayrollPRO Bulanan Rp 1,25jt / HR Retainer Rp 2,15jt / Legal Retainer Rp 4,75jt) + strip "Baru — Ekspansi" di /paket; mengalir otomatis ke checkout/search/JSON-LD.
- ✅ **v1.58.0 "Perasaan Cepat" (Task 89)** — langkah 59+75(parsial): skeleton layout-matched di KBLI recommender (+ empty state 0 hasil), halaman status pesanan (mengganti spinner), checkout metode pembayaran; width/height di 28 img logo (CLS nol); preconnect terverifikasi; PSI penuh butuh URL produksi (jujur di tick).
- ✅ **v1.59.0 "Program Afiliasi" (Task 90)** — langkah 77: referral.ts (localStorage 90 hari, klik terakhir menang) + RefCapture sitewide + atribusi server `Ref: KODE` di catatan pesanan /api/payment/create (DB terverifikasi: "Kupon: TUTUPTAHUN (−Rp 45.500) · Ref: BUDIUMKM"; invalid diabaikan) + halaman /afiliasi (generator tautan + pendaftaran via leads source afiliasi + FAQ 5); dashboard afiliator menyusul langkah 51.
- ✅ QA nol-bug: tsc 0 · eslint 0 · build SUCCESS · smoke 28/28 (atribusi diverifikasi ke DB via postgres single-user mode) · E2E browser: ?ref→localStorage→order, daftar afiliasi, generator, regresi v1.53-1.56 hijau.
- ✅ ROADMAP-99 kini **53/99 langkah penuh + 1 parsial (75)** (dari 49): +63, 81, 59, 77 penuh; 75 parsial-jujur (menunggu PSI produksi).
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner: Midtrans/Tripay, GSC, GA4), 18/19 (email/WA gateway), 22/61/64/66/67 (dashboard web.id), 30/38/39/43/44/45/50 (video/testimoni/press owner), 51-52 (portal akun klien), 54 (RAG), 56 (WCAG AA + dark mode), 75 penuh (PSI produksi), 79/80/82 (komunitas/marketplace/korporasi), 84 (franchise), 89-92 (prediktif/QA terjemahan/playbook).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (dipakai transient via URL sekali-pakai).

## 4f. Status Arsip (2026-12-15 — Task 84-87, Checkout Sekali Jalan · Trial & Enterprise · Industri · Platform)

- ✅ **v1.53.0 "Checkout Sekali Jalan" (Task 84)** — langkah 9 (P1): profil tersimpan repeat order — `src/lib/profil.ts` (localStorage `pp-profil-v1`, UU PDP friendly: tak pernah entitas server) + checkout-client autofill + banner "Lupakan data saya" + field badan usaha (ikut catatan pesanan, API tak berubah) + opt-in simpan SEBELUM redirect gateway; E2E browser terverifikasi (order demo → profil tersimpan → kembali → banner + autofill).
- ✅ **v1.54.0 "Gratis untuk Mencoba" (Task 85)** — langkah 17+21: trial 7 hari KepatuhanPRO tanpa kartu (`TrialKepatuhan` → jalur leads resmi source `trial-kepatuhanpro`; status "hari X/7" localStorage; hari ke-7 tim kirim tautan bayar — tanpa konfirmasi berhenti otomatis; auto-charge menyusul gateway owner) + paket `kepatuhan-enterprise` Rp 12,5jt/bln (SLA kontrak, invoicing termin, account manager, multi-entitas ≤5) + section Enterprise di /kepatuhan-pro.
- ✅ **v1.55.0 "Solusi Industri & Newsroom" (Task 86)** — langkah 20+36: hub /solusi + 5 landing SSG per industri (pain khas + layanan DI-RESOLVE dari katalog via 24 kode terverifikasi — harga server-truth + FAQ JSON-LD) + /newsroom 8 regulasi terverifikasi sumber (dampak bahasa awam + pencarian JDIH/BPK resmi) + langganan alert via /api/subscribe.
- ✅ **v1.56.0 "Platform Tangguh" (Task 87)** — langkah 57+74+76+88: PWA offline shell (public/sw.js — navigasi network-first fallback /offline.html, aset SWR, API network-only; SwRegister hanya production) + /dpa (7 pasal pengendali-prosesor UU PDP + tabel 5 sub-prosesor) + Lighthouse CI (workflow_dispatch + mingguan, assertion ERROR <90 di 4 halaman kunci) + voice search id-ID (Web Speech API di dialog pencarian, progressive enhancement).
- ✅ ROADMAP-99 kini **49/99** (dari 40): 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 20, 21, 23, 24, 25, 26, 27, 33, 34, 35, 36, 37, 41, 42, 46, 47, 48, 49, 53, 55, 57, 60, 62, 68, 69, 70, 71, 72, 73, 74, 76, 88.
- ✅ QA: tsc 0 · eslint 0 · build compile-mode SUCCESS (dev dimatikan saat build — 2× OOM jika bersamaan) · smoke 28/28 · browser: profil checkout E2E + paket Enterprise di picker + 12 halaman baru 200.
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner: Midtrans/Tripay, GSC, GA4 ID), 18/19 (email/WA gateway), 22/61/64/66/67 (sisi dashboard web.id), 30/38/39/43/44/45/50 (materi video/testimoni/press owner), 51-52 (portal akun klien), 54 (RAG), 56 (WCAG AA + dark mode), 59 (skeleton menyeluruh), 63 (SOP/SLA publik), 75 (CWV tuning), 77 (afiliasi), 79/80/81/82 (marketplace/API publik/komunitas), 84 (franchise), 89-92 (prediktif/QA terjemahan/playbook).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (dipakai transient via URL sekali-pakai).

## 4g. Status Arsip (2026-12-15 — Task 81-83, Temukan & Pahami · Navigasi Mobile · Perangkat Konversi)

- ✅ **v1.50.0 "Temukan & Pahami" (Task 81)** — langkah 53+55: search universal di header (cmdk ⌘K, dua trigger, debounced ke `GET /api/search`; index memori `src/lib/search-index.ts` = 13 paket + 1.518 katalog + 1.559 KBLI tanpa IO; typo tolerance prefix/substring/Levenshtein ≤1-3) + dialog manual `shouldFilter={false}` (filter cmdk lokal menyembunyikan hasil server — pelajaran smoke); rekomendasi KBLI cerdas (`POST /api/kbli-recommend` — tokenizer + sinonim 60+ entri + overlap 1.559 kode, deterministik nol biaya AI; widget `KbliRecommender` di /kbli).
- ✅ **v1.51.0 "Navigasi Mobile & Percobaan" (Task 82)** — langkah 60+16: bottom nav mobile (`src/components/landing/bottom-nav.tsx` — 5 slot Beranda/Katalog/Paket/Konsultasi/WA, safe-area iOS, spacer, sembunyi /checkout & /admin & /webmaster; FloatingWhatsApp bottom-[4.75rem] mobile) + framework A/B ringan `src/lib/ab.ts` (varian FNV-1a atas UID localStorage stabil; useAbVariant SSR-safe; ab_view/ab_convert) dengan eksperimen pertama `hero-cta-label` di hero form.
- ✅ **v1.52.0 "Perangkat Konversi" (Task 83)** — langkah 37+42+49: kalkulator kebutuhan `/kalkulator-kebutuhan` (wizard 4 jawaban → 3 rekomendasi katalog + estimasi total, engine `src/lib/wizard-kebutuhan.ts` server-truth) + template dokumen `/template-dokumen` (checklist 24 layanan dari requirements katalog + surat pernyataan + kuitansi dengan terbilang; 100% proses di perangkat, cetak via iframe) + media kit `/media-kit` (fakta TRUST_METRICS, boilerplate, logo & warna, kontak pers); footer +3 link.
- ✅ ROADMAP-99 kini **40/99** (dari 33): 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 33, 34, 35, 37, 41, 42, 46, 47, 48, 49, 53, 55, 60, 62, 68, 69, 70, 71, 72, 73.
- ✅ QA: tsc 0 error · eslint 0 temuan · build compile-mode SUCCESS · smoke 20/20 (search "nib"/typo "ptperorangn"/kode "56101", kbli-recommend, wizard 2 kombinasi, 3 halaman baru + marker, footer/trigger/nav SSR) · browser: Ctrl+K → hasil dirender penuh + klik → /checkout?paket=pt; bottom nav 375px fixed 5 tautan; wizard → total terhitung; checklist toggle; tanpa horizontal overflow.
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner: Midtrans/Tripay, GSC, GA4/Clarity ID), 9 (checkout 1 halaman), 17-19 (KepatuhanPRO trial/onboarding/reminder), 36/38/39/40/43/44/45/50 (konten butuh materi owner), 51-52 (akun klien), 54 (RAG), 56-57 (WCAG/PWA), 61/64/66/67 (sisi dashboard web.id), 74-77 (DPA/CWV/Lighthouse/afiliasi).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (dipakai transient via URL sekali-pakai).

## 4h. Status Arsip (2026-12-15 — Task 78-80, Mesin Promo · Perisai API · Patuh PDP)

- ✅ **v1.47.0 "Mesin Promo" (Task 78)** — ROADMAP-99 langkah 11+13: kupon & flash sale engine server-only (`src/lib/coupons.ts` — jendela waktu + kuota `.data/coupon-usage.json` atomik + scope kategori/paket/katalog; kupon invalid = 400 di /api/payment/create; pratinjau via POST /api/coupon/validate; UI checkout input kode + countdown + revalidasi senyap; 3 kupon starter: TUTUPTAHUN/UMKM150/BADANUSAHA15) + upsell deterministik FNV-1a (`src/lib/upsell.ts`, 2 kartu di checkout). Skema DB TIDAK tersentuh.
- ✅ **v1.48.0 "Perisai API Total" (Task 79)** — langkah 70: rate limiting SEMUA /api/* — tabel tier terpusat `API_TIER_LIMITS` di api-rate-limit.ts (ai/restricted/indexnow 10 · write 12 · read 60 · cron/internal/webhook 120 · beacon 300 per mnt/IP) + guard `enforceRateLimit()` di 25 handler dinamis; 5 endpoint guard-lama (Task 76) kini baca limit dari tabel; force-static tidak diguard (dieksekusi saat build); rekrutmen/final-test mempertahankan limiter lokal.
- ✅ **v1.49.0 "Transparansi Patuh PDP" (Task 80)** — langkah 71+72 (+73 retroaktif): status page publik `/status` (5 komponen LIVE, noindex) + `GET /api/health` (200/503 untuk monitor eksternal) + `GET /api/cron/uptime` (fail-closed + alert Telegram dedup 30 mnt); banner cookie consent UU PDP (localStorage `pp-consent-v1` + event) — **GA4/Clarity kini fail-closed di belakang persetujuan** (loader gtag hardcode di layout dihapus — dobel loader era PERF-10 beres; fallback G-KMZRQJQXCB pindah ke Analytics); Kebijakan Privasi v2.1 (seksi cookie id+en direvisi, tanggal 15 Desember 2026).
- ✅ ROADMAP-99 kini **33/99** (dari 27): 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 23, 24, 25, 26, 27, 33, 34, 35, 41, 46, 47, 48, 62, 68, 69, 70, 71, 72, 73 (+ Item 1/4 kode siap, menunggu kredensial).
- ✅ QA: tsc 0 error · eslint 0 temuan · `next build --experimental-build-mode compile` SUCCESS · smoke dev-server: /status 200, /api/health 200, kupon terima/tolak-scope/tolak-palsu, order demo terdiskon + kuota naik, banner consent → analytics hanya setelah granted.
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner: Midtrans/Tripay, GSC, GA4/Clarity ID), 9 (checkout 1 halaman), 51-52 (akun klien), 53 (search universal), 61/64/66/67 (sisi dashboard pusatperizinan.web.id).
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (dipakai transient via URL sekali-pakai).

## 4i. Status Arsip (2026-12-14 — Task 77, Eksekusi Rencana Arsitektur P0-P2)

- ✅ RENCANA ARSITEKTUR hasil audit read-only DISETUJUI owner ("SETUJUI RENCANA ARSITEKTUR") dan dieksekusi di branch `fix/public-build-optimization` (repo internal: `fix/internal-vercel-hardening`).
- ✅ **P2 selective prerender**: `generateStaticParams` /layanan kini `getCoreSlugs()` + hub + katalog v2/v3 (±1.300 path; dulu ±9.900) + `revalidate = 300` (ISR) — matriks wilayah/kota/VO/negara (±6.900 path, ±20 GB) on-demand; TERUKUR CI 2026-12-14: 4.633 halaman diprerender (dulu ±13.700, −66%) & .next 14,7 GB (dulu 25-29 GB) — build-report otomatis; URL & sitemap TIDAK berubah.
- ✅ **P1 payload**: /kbli 1.559 kartu & /katalog-merger JSON 1,3 MB kini via endpoint statis `/api/kbli-index` & `/api/katalog-merger-data` (cache 1 hari, skeleton client) — crawl path tetap (seksi server-rendered di /kbli).
- ✅ **P0**: lockfile di-commit (P-08); `scripts/build-report.mjs` menempel di build (baseline terukur otomatis); .env.example +CSP_REPORT_ONLY/NEXT_CPU_COUNT.
- ✅ **P3 receiver + P-01/P-02**: /api/internal/revalidate ber-whitelist 17 seksi + logging; 3 endpoint cron fail-closed + preferensi Bearer.
- ✅ **P6**: contract.prisma byte-identik kedua repo (299751c7...) + CI hash-gate dua arah + fix YAML pull_request.branches.
- ⏳ Tersisa (butuh owner/produksi): P4 retensi hbuilds via hPanel (2 salinan), rotasi 6 password lama dashboard (P5 lanjutan), deploy branch → main lalu pantau build-report Hostinger + GSC 2 minggu.
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (dipakai transient via URL sekali-pakai).

## 4j. Status Arsip (2026-12-13 — Task 74, PP Content OS Tahap 1)

- ✅ Mandat "PP Content Operating System" dieksekusi sesuai FIRST EXECUTION: audit terstruktur 9 output di `docs/PP-CONTENT-OS-AUDIT.md` (inventaris modul, 20→29 model, matriks CMS, peta statis-vs-DB, prerender, disk/build, security, backlog 9 tahap, proposal file-by-file), lalu Tahap 1 implementasi penuh.
- ✅ **Layanan CMS end-to-end tanpa rebuild**: 9 model additive (total 29) + facade + `content-cms.ts` + API admin (services/[id]/categories dengan snapshot revision + audit log + riwayat harga + revalidatePath + ping IndexNow) + tab admin "Layanan (CMS)" + resolver DB di `/layanan/[...slug]` (statis SELALU menang, CMS resolver terakhir) + hub seksi CMS + ISR `revalidate=300` + sitemap seksi `layanan-cms` (16 seksi).
- ✅ URL terindeks dilindungi: `src/lib/layanan-static-slugs.ts` menolak 409 slug CMS yang menabrak slug statis v1/v2/v3; terbukti E2E (slug "nib" ditolak, /layanan/nib tetap 200 utuh).
- ✅ QA: `verify-content-os` 9/9 PASS · `db:verify` PASS · smoke prisma8 PASS · tsc 0 error · eslint 0 · E2E dev-server 11/11 PASS (login→publish→tampil tanpa rebuild→sitemap→draft 404→audit/revision tercatat→cleanup).
- ⏳ Backlog lanjutan (urut): T2 RBAC AdminUser switchover + rate-limit login · T3 revision UI + rollback + scheduled publishing · T4 Pricing Manager DB (checkout server-side tetap) · T5 SEO Manager + Redirect DB handler · T6 Media Library external storage · T7 Page Builder + FAQ global · T8 KBLI override · T9 migrasi konten sisa.
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi (dipakai transient via URL sekali-pakai).

## 4l. Status Arsip (2026-12-18 — Task 101, Payroll Internal)

- ✅ **v1.69.0 "Payroll Internal" (Task 101)** — ROADMAP-99 langkah 101 PENUH + langkah 100 dicentang penuh: kontrak skema +3 model Payroll (PayrollPeriod @@unique year+month forward-only DRAFT→APPROVED→PAID · Payslip @@unique period+employee, slipNo unique PS-YYYY-MM-NNN, totalAmount dihitung server · InternalExpense 8 kategori + tautan bukti) 35→38 model byte-identik kedua repo (hash-gate Task 77, db init/sign/verify PASS 38 tabel); modul hidup bersama dashboard pusatperizinan.web.id v1.5.0 (tab ERP · Payroll, API /api/admin/payroll RBAC hasRole + AuditLog, smoke-payroll 47 PASS/0 FAIL, E2E browser bersih); TERPISAH TEGAS dari metrik revenue klien (langkah 67).
- ✅ Audit bug atas permintaan owner ("fix semua bug yang ada"): NOL bug pada basis berjalan — tsc/eslint 0 kedua repo, verify-roadmap PASS, reminders 82 PASS, onboarding 118 PASS, followup PASS, smoke prisma8 PASS, smoke HRIS 28 PASS, kontrak sha256 identik; kegagalan tunggal terdiagnosa = stale dev server sandbox (restart pulih, bukan bug kode).
- ✅ ROADMAP-99 kini 58/105 penuh + 1 parsial (75): langkah 100 anotasi bukti v1.69.0 (modul dashboard v1.4.0 + smoke 28) · langkah 101 anotasi v1.69.0 + web.id v1.5.0 — footer dihitung mesin verify-roadmap.mjs PASS.
- ✅ Versioning 8 titik: version.ts (#93, prismaModels 38) · package.json · ver.json 93 rilis · CHANGELOG [1.69.0] + ladder · WORKLOG Task 101 · STATE 4l · README 38 model · ROADMAP-99.
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi.

## 4m. Status Arsip (2026-12-18 — Task 100, Sinyal Kepatuhan · Reminder Bulanan + Kontrak ERP HRIS) — KOREKSI Task 102: seksi 4 lama tertinggal Task 100 saat Task 101 hanya menulis arsip 4l; kini diarsipkan

- ✅ **v1.68.0 "Sinyal Kepatuhan" (Task 100)** — langkah 19 PENUH: mesin reminder kewajiban bulanan via WA `src/lib/obligations.ts` — KALENDER KEPATUHAN bulan berjalan (LKPM tgl 10 PP 5/2021 · LKPM kuartalan mikro/kecil 10 Jan/Apr/Jul/Okt · setor PPh 21/23/4(2) ±10 hari kerja Mon-Fri nyata · SPT Masa PPh ±20 HK · SPT Masa PPN akhir bulan UU PPN 16B · PPh Final UMKM 0,5% tgl 15 UU HPP 15C · BPJS Kesehatan tgl 15 Peraturan 1/2014 · SPT Tahunan OP 31 Mar/badan 30 Apr) → pool retensi MRR (Lead trial-kepatuhanpro ≠ CLOSED_LOST + Subscriber ber-WA, dedupe per nomor, MRR diprioritaskan).
- ✅ Anti-spam 3 lapis: jendela kirim tgl 1-10 · satu pesan/bulan/nomor (state `.data/reminder-bulanan-state.json` atomik, TANPA model Prisma baru) · kap 25 per denyut; stoplist "BERHENTI"; aproksimasi hari-kerja dinyatakan jujur di pesan (tanpa kalender libur nasional).
- ✅ Fail-closed total: gateway WA (Fonnte/Wablas via Mission Control → Notifikasi) belum terpasang → rencana dihitung, skippedNoChannel dilaporkan, NOL attempt; audit NotificationLog source "reminder-bulanan"; denyut menyatu detak jantung + cron `/api/cron/reminders` (Bearer CRON_SECRET, pola P-01/P-02) + tier cron ROUTE_TIERS + .env.example (jadwal harian 07:00 WIB disarankan).
- ✅ Kontrak skema langkah 100 (sisi repo ini): +4 model ERP HRIS — Employee · AttendanceRecord · LeaveRequest · EmployeeDocument (patuh UU 13/2003 + UU PDP; NIK/NPWP ditandai sensitif; contractEnd & expiresOn jadi pengingat panel) → **35 model**; contract emit + db init + db sign + db verify PASS (35 tabel nyata).
- ✅ Suite QA baru `scripts/verify-reminders.ts` (npm run test:reminders) **82 PASS / 0 FAIL**: kalender & fakta tenggat, render, plan 11 skenario, state IO/korup/versi, stoplist, wiring, integrasi DB fail-closed.
- ✅ QA standar: kontrak emit OK · `tsc --noEmit` 0 error · `eslint .` 0 temuan · `npm run ver:gen` OK (v1.68.0, 92 rilis, models 35) · `node scripts/verify-roadmap.mjs` PASS (footer 56/105 diperbarui mesin).
- ✅ FIX drift: PLATFORM_STATS.prismaModels 30 → 35 (dua drift dilunasi: ClientUser v1.63.0 tidak pernah dihitung — klaim 30 nyatanya 31; +4 HRIS → 35); daftar model README dilengkapi.
- ✅ Versioning 8 titik: version.ts (#92 Task 100), package.json 1.68.0 (+ test:reminders), ver.json regen, CHANGELOG [1.68.0] + ladder 92, WORKLOG Task 100, STATE, README, ROADMAP-99 (langkah 19 ✅, footer 56/105).
- ⏳ Modul ERP HRIS hidup di dashboard **pusatperizinan.web.id v1.4.0** (commit terpisah repo saudara — kontrak tersinkron hash-gate pola Task 77).
- ⏳ Sisa langkah besar: 1/2/4 (kredensial owner), 22/61/64/66/67 (dashboard cohort/tiket/dokumen), 28-45/50 (konten & bukti sosial owner), 52 (notifikasi otomatis), 75 penuh (PSI produksi), 79/80/82-84, 86-92 (AI ops), 93-99 (publikasi/ops), 101-105 (ERP payroll/operasi/SOP/CRM korporat/Company OS).
- 📌 Reminder WA bulanan aktif otomatis begitu owner mengisi token gateway WA di Mission Control → Notifikasi (dokumen .env.example) — tanpa kunci, mesin fail-closed dan menunggu.
- 📌 Token GitHub owner WAJIB di-revoke setelah sesi.

## 4k. Status Arsip (2026-11-20 — Task 51, master pricing haji-umrah)

- ✅ Clone ulang bersih dari GitHub (origin di `a6881f7` = v1.23.0 "Trilogi Travel Ibadah") + instalasi penuh: `npm install` + `prisma contract emit` (`.env` sandbox dibuat manual — tidak ikut repo).
- ✅ **Repricing bundle (Task 51, rilis v1.23.1)** atas komplain pasar harga terlalu murah: Paket PT+PPIU normal **Rp200jt → promo 50% Rp100jt**; Upgrade PIHK normal **Rp230jt → promo 50% Rp115jt**; GO HAJI PLUS Rp215jt promo (gabungan; normal Rp430jt); GO UMRAH Rp100jt; disinkron 4 file: CertEntry katalog (halaman + provinsi + JSON-LD otomatis), BUNDLES /paket, kartu /paket-usaha, knowledge base AI chat (jasa flagship PPIU mulai Rp20jt & PIHK mulai Rp25jt).
- ✅ **Guardrail audit**: 9 file produk lain dengan angka sama (MISA Saudi, virtual office, katalog BPOM/PBG/PKPA/KSP/SNI, PT PMA, ISO Travel Excellence) tidak disentuh; IATA PusatPerizinan.com sudah sesuai master pricing (GoLite 55,5jt/27,8jt · GoStandard 106,9jt/53,4jt · GoGlobal mulai 213,8jt/106,9jt) tanpa perubahan; trilogi v1.23.0 (PPIU 20jt/PIHK 25jt/BPW 15jt) tidak berubah.
- ✅ QA: tsc `--noEmit` & eslint **FULL project = NOL temuan**; sweep sisa harga lama di file target = nol.
- ✅ ROADMAP-99: **22/99 langkah**; CHANGELOG 49 rilis; WORKLOG Task 51.
- ⏳ Belum aktif (butuh kredensial owner): GA4 real, Telegram/Fonnte, Midtrans/Tripay produksi, Sentry DSN.
- 📌 Push tiap rilis via URL token sekali-pakai (pola keamanan Task 43/47); token dari percakapan WAJIB di-rotate owner setelah deploy.

## 5. Peta Dokumen Resmi Repo

`README.md` (dokumentasi 16 seksi) · `CHANGELOG.md` (47 rilis) · `ROADMAP-99.md` (99 langkah, 12 fase) · `WORKLOG.md` (riwayat tugas; `worklog.md` lama sudah menumpang di WORKLOG.md sejak v1.4.0) · `docs/HOSTINGER-NODEJS-DEPLOY.md` (deploy produksi) · `docs/PRISMA8-MIGRATION-STATUS.md` (aturan migrasi DB).

## 6. Langkah Selanjutnya yang Disarankan

1. Maksimalkan fitur sesuai ROADMAP-99 (progress terakhir ~22/99).
2. Isi kredensial kanal owner di `.env` (WA/Telegram/GA4/payment) untuk mengaktifkan mesin notifikasi & follow-up.
3. Push ke GitHub: `git push origin main` (PAT owner dipakai sekali pakai, jangan disimpan).
4. Jangan lupa commit checkpoint setelah tiap sesi kerja agar sinkronisasi cloud sandbox tidak menimpa progres.

## 7. Audit GSC 2026-10-29 (coverage report)

Temuan & tindakan terhadap laporan Coverage Google Search Console:
- **404 (8)** = 12 slug lowongan lama dari riwayat git → DIPERBAIKI: 308 permanen ke `/lowongan-kerja` di `next.config.ts redirects`.
- **Duplikat tanpa kanonis (1)** = penguatan: 4 jalur generateMetadata slug-tak-dikenal kini `noindex` (tidak mewarisi canonical homepage) — [slug], bandingkan/[slug], katalog/[kategori], lowongan-kerja/[slug].
- **Discovered 661** ≈ seksi baru (seo-expansion 381 + glosarium 200+) menunggu crawl — normal; pantau 60 hari (aturan repo sendiri di seo-policy.ts).
- **Redirect (7)** = varian trailing-slash 308 (Next default) + URL historis; seluruh 727 URL sitemap ter-crawl = 200.
- **Alternate 70 / Crawled 28** = normal; kebijakan tier D/E noindex sudah aktif.
- Skrip audit: `scripts/seo-audit-gsc.sh`, hasil di `download/seo-audit-gsc/`.

## 8. Mesin Internal Linking (2026-10-29, commit ec694a5)

Untuk mempercepat 661 "Discovered — not indexed" (~12 ribu URL programatik; layanan 8.873 + 500×3 + hubs 559 + glosarium 214 + seo-expansion 389):
- **`src/lib/internal-links.ts`** — satu sumber kebenaran link internal: silo wilayah (induk↔provinsi↔kota↔hub), rotasi deterministik FNV-1a (tiap halaman urutan saudara beda → crawl graph melebar), kurasi glosarium per kategori (slug difilter runtime — anti link mati).
- **`src/components/seo/internal-link-sections.tsx`** — renderer chips; dipakai 5 template: `/layanan/[...slug]` (SEMUA kind), SeoLandingView (biaya/syarat/industri), `/glosarium/[slug]`, `/bandingkan/[slug]`, `/[slug]` landing 500.
- **Jebakan tercatat**: halaman kind "city" TIDAK punya field `province` di generator → derivasi via `PROVINCES.majors` (fungsi `resolveProvinceName`); jangan terima slug hub wilayah dari tebakan nama kota (dulu menghasilkan `/layanan/wilayah/makassar` 404).
- **Verifikasi**: 297/297 href unik dari 14 halaman tipikal = HTTP 200; halaman wilayah 8→55 link, base 15→76, biaya/syarat 10→29. Bukti: `download/bukti-internal-linking-*.png`.
- **Pantauan lanjutan GSC**: 60 hari (aturan seo-policy.ts); harapan — Discovered berkurang, Crawled/Indexed naik.
- **IndexNow aktif (2026-10-29)**: `INDEXNOW_KEY` ter-set di sandbox `.env` = isi `public/fc3546a2cb9d002f2e886b3b3dbb159e.txt` (file kunci sudah ada sejak awal di public/, tersaji 200). `GET /api/indexnow` → keyConfigured true, kuota 10.000 URL/request. UI ping: `/webmaster` (tab IndexNow) atau `POST /api/indexnow {"urls":[...]}`. **Egress sandbox diblokir** ke api.indexnow.org — ping nyata baru jalan dari deploy produksi. Daftar 103 URL prioritas: `download/ping-priority-indexnow.txt`, generator `scripts/gen-ping-priority.sh`. Ingat: IndexNow dibaca Bing/Yandex/Seznam/dll — **Google TIDAK konsumsi IndexNow**; jalur Google = GSC URL Inspection (±12/hari) + sitemap + internal linking. Google Indexing API (JobPosting utk /lowongan-kerja) butuh service account GCP owner — belum diwire.

## 9. Mesin Auto-Ping SEO Harian (2026-10-29, commit feat(seo))

Cron otomatis: konten baru → IndexNow + daftar rotasi harian 12 URL untuk request-indexing manual GSC + fondasi Google Indexing API lowongan.
- **`src/lib/seo-ping-core.mjs`** (+`.d.mts`) — mesin inti: tarik 15 seksi sitemap SEKUENSIAL (OOM-safe, 5–8 dtk), diff snapshot `.seo/state.json`, submit IndexNow per batch 100, rotasi deterministik 12 URL/hari (pool 1.101 URL semantik: jobs→blog→static→panduan→bandingkan→kbli→glosarium→hubs; long-tail layanan 10.262 URL diserahkan IndexNow + internal linking), idempoten per hari & per URL (entri pinged kedaluwarsa 14 hari → URL gagal-verify di-ping ulang).
- **`GET /api/cron/seo-ping?secret=CRON_SECRET`** — endpoint cron eksternal (pola followup; Bearer juga didukung; 401 tanpa secret). `dry=1` untuk dry-run.
- **Hook on-publish** — post CMS terbit (create/update di `/api/admin/posts*`) → ping instan IndexNow via `after()` + `markPinged` (cron harian tidak dobel kirim).
- **CLI** `scripts/seo/auto-ping.mjs` — `--daily` (default) / `--rotation-only` / `--ping-url U` / `--ping-file f` / `--dry-run` / `--base`. NPM: `seo:ping`, `seo:gsc`, `seo:google`, `seo:priority`. Output: `download/seo/gsc-request-<tanggal>.txt` (12 URL siap tempel GSC) + `ping-report-<tanggal>.json`.
- **Scheduler harian 08:00 WIB** — job cron sandbox #483703 (agentTurn): verifikasi server → jalankan siklus → lapor URL ter-ping + 12 URL GSC.
- **Bukti jaringan**: 200 URL perdana → **HTTP 202** dari api.indexnow.org (koreksi catatan §8: egress sandbox KINI TERBUKA untuk IndexNow). Setelahnya ping tunggal → 403 = IndexNow menolak karena verifikasi file kunci di PRODUKSI (file `public/<key>.txt` ada di repo; pastikan paket deploy terbaru menyajikannya di https://pusatperizinan.com/<key>.txt) — kode menangani 403 dengan anggun, cron berikutnya mencoba ulang.
- **Google Indexing API (lowongan)** — `scripts/seo/google-indexing.mjs` (`--jobs` auto-seksi jobs sitemap / `--url` / `--urls` / `--check`; JWT RS256 via node:crypto, tanpa dep). Aktifasi: service account GCP (aktifkan "Web Search Indexing API") + jadikan email SA OWNER di Search Console + set `GOOGLE_SERVICE_ACCOUNT_JSON`. NPM: `seo:google`.
- **Bug laten dimitigasi** — `POST /api/admin/posts` 500 sejak era adapter Prisma 7/8: `publishedAt` kembali objek eksotis `{}` (bukan Date) → `toIsoSafe()` di `blog-cms.ts` (fallback createdAt); E2E login→create(201)→publish(200)→hook terpicu PASS, post uji dihapus bersih.

## 10. IATA Premium Matrix & Bundle Pricing (2026-11-21, Task 52)

- `src/lib/iata.ts`: `IATA_BUNDLES` — 2 bundle gabungan legalitas → IATA yang dihitung **runtime** dari harga komponen (`IATA_PRODUCTS` × `SERTIFIKASI_PRODUCTS` via `certProductByKode`, tanpa hardcode): TRAVEL-GLOBAL-STARTER Rp 47.287.500 promo / Rp 75.075.000 normal (GoLite + PPIU), TRAVEL-GLOBAL-PRO Rp 97.937.500 promo / Rp 151.375.000 normal (GoStandard + PPIU + PIHK) — FIX Task 76: angka lama salah Rp 500.000 (verifikasi aritmetika komponen: GOLITE promo 27.787.500 + PPIU 19.500.000; GOSTANDARD promo 53.437.500 + PPIU + PIHK 25.000.000). Ubah harga komponen → harga bundle ikut otomatis.
- `src/components/iata/premium-matrix.tsx` (server component, tanpa "use client"): tabel Premium Matrix 3 model (field baru `cocokUntuk` per produk) + 2 kartu bundle — terpasang di pillar antara "Tiga Model" dan "Mengapa Konsultasi".
- Knowledge base chat `/api/chat` seksi 9 = bundle IATA; harga PPIU `/katalog` (R.1 + FAQ divisi) diselaraskan 19,5jt → 20jt menyusul master brief Task 50 — sisa angka 19,5jt (EPS Korea/Taiwan/HK/SG, ISO/IEC 17024, Transfer Pricing, kuota haji R.3, perpanjangan R.8) adalah **produk lain, jangan disentuh**.
- QA terbukti: tsc/eslint NOL; nominal via eksekusi kode; `next build --experimental-build-mode compile` OK. **Catatan lingkungan: prerender penuh 12.053 halaman butuh >9 GB — selalu ENOSPC di sandbox ini; QA lokal = compile-mode + verifikasi runtime dev-server; prerender penuh diserahkan CI/deploy.**
- Build lokal butuh `.env` DATABASE_URL (tidak ikut repo) untuk postinstall prisma emit — pelajaran Task 51 tetap berlaku.

## 11. AEO/GEO "AI Everywhere" (2026-11-21, Task 53)

- `public/robots.txt` di-rewrite RFC 9309 (multi-UA per grup): 43 grup UA; 20+ AI crawler dunia eksplisit dibuka (Claude-SearchBot, Perplexity-User, Meta-ExternalAgent, Amazonbot, Bytespider, CCBot, Webzio-Extended, dsb.); `/api/` & `/admin` dijaga di SEMUA grup termasuk AI. Menambah UA AI baru? Ikuti pola grup multi-UA yang ada — jangan buat grup terpisah satu per satu.
- `public/llms.txt`: baris freshness (tanggal rilis + "harga berjalan") + seksi ekosistem IATA. `src/app/llms-full.txt/route.ts`: seksi IATA TERGENERATE dari `src/lib/iata.ts` — ubah harga di lib → katalog AI ikut otomatis; jangan hardcode harga di route.
- `src/app/layout.tsx`: robots meta `max-snippet:-1` + `max-image-preview:large` + `max-video-preview:-1` kini di level ROOT (selain googleBot) — non-Google (Bing/Perplexity/Yandex) ikut membaca.
- Sandbox recycle berulang: node_modules & `.env` HILANG antar sesi — selalu `npm install` + buat `.env` DATABASE_URL sebelum QA (pelajaran Task 51, berulang di Task 53).
