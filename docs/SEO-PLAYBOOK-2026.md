# SEO PLAYBOOK 2026 — PusatPerizinan.com

> **Misi:** menjadikan pusatperizinan.com konsultan perizinan #1 di Google Indonesia —
> bukan lewat trik jangka pendek, tapi lewat sistem yang dieksekusi tiap minggu.
> Dokumen ini hidup: setiap rilis yang menyentuh SEO wajib menyinkronkan dokumen ini.
> Companion operator (verifikasi + submit sitemap): [SEARCH-CONSOLE-ANALYTICS.md](./SEARCH-CONSOLE-ANALYTICS.md).

---

## 0. Posisi Awal — Aset Nyata (angka dari repo, bukan hiasan)

| Aset | Nilai | Makna strategis |
|---|---|---|
| URL terindeks (GSC baseline) | 11.898 | Perpustakaan konten terbesar di niche perizinan |
| Sitemap | 1 indeks + 18 seksi | Crawl terstruktur per tipe konten |
| Halaman layanan orderable | 1.500+ (v1/v2/v3) + 2.306 (v5, kode PP-XXXX) | Long-tail "jasa pengurusan X" tercakup hampir menyeluruh |
| Hub wilayah | 38 provinsi + 516 kab/kota (`/wilayah`) | Keunggulan lokal yang tak dimiliki kompetitor |
| KBLI | 1.559 entri + kategori + benchmark harga (`/kbli/benchmark-harga`) | Menang query "KBLI xxxx" + "biaya usaha X" |
| Glosarium | 214 istilah (DefinedTerm schema) | Query "apa itu X" + kutipan AI (AEO) |
| Panduan | `/panduan` (permit guides) + blog | Top-funnel edukasi |
| Bandingkan | Perbandingan layanan 2 & 3 arah (`/bandingkan`) | Menang query "NIB vs SIUP" dsb. |
| Kalkulator | `/kalkulator`, `/kalkulator-pajak` | Engagement + link magnet |
| Trust | `/garansi`, `/ketentuan-refund`, `/dewan-pakar`, `/tim`, `/kanal-resmi`, `/kebijakan-privasi` | E-E-A-T |
| AI readiness | `llms.txt`, `llms-full.txt`, `feed.xml`, robots.txt terbuka utk GPTBot/ClaudeBot/PerplexityBot | Siap era AI Search |

**Diagnosis:** infrastruktur teknis sudah GEDUNG. Yang menentukan juara bukan lagi
jumlah halaman, tapi **(1) cerita entitas brand**, **(2) sinyal otoritas luar
(backlink/PR)**, **(3) CTR di SERP**, **(4) kecepatan eksekusi konten prioritas**.
Seluruh playbook menjawab empat itu.

---

## 1. Google Search Console Mastery (hari ke-1 sampai hari ke-7)

1. **Verifikasi properti Domain** `pusatperizinan.com` via DNS TXT (mencakup semua
   subdomain/protokol sekali jalan). Jalur file HTML & meta env-driven siap pakai —
   lihat panduan operator.
2. **Submit sitemap cukup satu URL:** `https://pusatperizinan.com/sitemap.xml`
   (indeks → 18 seksi otomatis). Jangan submit URL per halaman lewat menu Sitemaps.
3. **URL Inspection bukan untuk sitemap** — pakai untuk ROTASI 20 URL prioritas
   (halaman baru/harganya berubah/konten naik grade). Kuota harian terbatas: jangan buang di halaman tipis.
4. **Cek 4 laporan tiap Senin pagi** (15 menit): Performance (CTR per query) ·
   Pages (indexed/excluded + alasan) · Sitemaps (Success/Couldn't fetch) ·
   Core Web Vitals mobile.
5. **Ritual CTR:** cari halaman dgn impresi > 1.000/bulan tapi CTR < 3% → tulis
   ulang title/description (keyword di depan + angka/price anchor + CTA halus).
   Satu batch 10 halaman per minggu.
6. **Tidak perlu `google.com/ping?sitemap=`** — endpoint ping sudah dihentikan
   Google (2023). IndexNow via `npm run seo:ping` tetap berguna untuk Bing/Yandex
   dan mesin sekunder.

## 2. Arsitektur Sitemap & Crawl Budget

- 18 seksi = 18 tipe konten dgn lastmod **deterministik** (tidak boleh `new Date()`
  per request — Google mengabaikan lastmod yang berubah-ubah; ini sudah dijaga
  `stableLastmod` sejak M03).
- `Disallow: /api/` + `/admin` sudah benar — jangan pernah buka endpoint di robots.
- Halaman tier D/E (tipis/duplikatif) **sengaja tidak masuk sitemap** (P0-03) —
  pertahankan disiplin ini; crawl budget dibelanjakan untuk halaman bermutu.
- Jika suatu seksi membesar > 50.000 URL, pecah — batas protokol sitemap.

## 3. Peta Keyword — 4 Cluster (dengan halaman penangkapnya)

| Cluster | Intent | Contoh query | Halaman penangkap (sudah ada) |
|---|---|---|---|
| **Money** | Siap beli | "jasa pengurusan NIB", "biaya pendirian PT", "jasa sertifikasi halal" | 3.800+ halaman layanan + paket bundel |
| **Comparison** | Banding-bandingin | "NIB vs SIUP", "PT vs CV vs Perseorangan", "halal self declare vs reguler" | `/bandingkan` (2-way + trio) + tabel benchmark harga |
| **Informational** | Belajar | "syarat KBLI 10711", "apa itu OSS-RBA", "cara hitung PPh final UMKM" | `/panduan`, `/kbli` 1.559, glosarium 214, blog |
| **Lokal** | Kota/provinsi | "pendirian PT di Surabaya", "konsultan perizinan Medan" | 38 hub provinsi + 516 kab/kota `/wilayah` + hub v5 `/layanan/lokasi/*` |

**Aturan eksekusi:** satu query intent = SATU halaman terkuat. Jangan membuat
halaman baru bila sudah ada penangkap — tambah depth (FAQ, harga, proses, studi
kasus) ke halaman eksisting dan perkuat internal link ke sana.

## 4. Topical Authority — Model Pillar → Cluster

Google menghargai situs yang MENGUSAI topik, bukan sekadar punya banyak halaman.
Struktur yang sudah ada (nol rebuild — hanya penguatan link):

```
PILLAR: /layanan (semua perizinan) ── /kbli (semua KBLI)
   ├── Cluster Perizinan Usaha : NIB → OSS-RBA → KBLI → PBG → SLF → TDP
   ├── Cluster Produk & Konsumen : BPOM → Halal → SNI → PIRT → MD
   ├── Cluster Pajak : NPWP → SPT → PKP → PPh Final UMKM → e-Faktur
   ├── Cluster SDM & PMI : PPAKImi → RPTKA → IMTA → visa → KepatuhanPRO
   ├── Cluster Digital : PSE Kominfo → Hak Kekayaan Intelektual → Merek
   └── Cluster Lokasi : 38 provinsi × 516 kab/kota
LAPISAN INFORMASI: glosarium (definisi) · panduan (proses) · blog (isu) · bandingkan (keputusan)
```

Ritual bulanan: pilih SATU pillar, audit tautan silangnya (pillar ↔ cluster ↔
info), isi lubang konten, tambahkan FAQ dgn skema. Jangan menyebar ke topik di
luar niche (aturan fokus: perizinan, pajak, SDM/PMI, kepatuhan).

## 5. Local SEO — Benteng Sulit Dikalahkan Kompetitor Nasional

1. **Google Business Profile (GBP)** per kantor cabang — kategori utama
   "Business Development Service"/"Legal services", wilayah layanan provinsi
   terkait; tautkan ke hub `/wilayah/<provinsi>` yang sesuai (bukan homepage).
2. **NAP konsisten** (Name-Address-Phone) di: GBP · footer situs · halaman kontak ·
   kanal-resmi · semua directory (Google Maps, Bing Places, LinkedIn, Yellow Pages ID,
   Kadin/asosiasi bila tercantum). Satu format telepon & alamat — jangan ada variasi.
3. **Ulasan = ranking faktor lokal terkuat**: minta ulasan pasca-kerja (pola
   post-delivery), balas SEMUA ulasan (positif & negatif) dalam 24-48 jam;
   ulasan menyebut layanan ("pendirian PT", "BPOM") membantu relevansi.
4. **Halaman lokal harus benar-benar lokal**: nama kab/kota di H1, contoh kasus
   lokal, zona waktu/prosedur DPMPTSP setempat, bukan template ganti-nama-kota
   (doorway risk — lihat §12).
5. **Geo schema sudah dipasang** di hub v5 (GeoCoordinates ISO 3166-2:ID) —
   pertahankan saat menambah halaman lokasi baru.

## 6. E-E-A-T — Alasan Google Percaya (dan Mengutip) Anda

- **Experience:** studi kasus riil per layanan (tanpa angka fiktif — pakai kasus
  yang boleh dipublikasi), foto proses kerja, "yang sering gagal & cara kami
  menanganinya".
- **Expertise:** `/dewan-pakar` (46 kursi) + `/tim` — foto, kredensial, NIB/PT
  perusahaan, NPWP, ijin usaha tercantum; penulis artikel punya profil.
- **Authoritativeness:** `/kanal-resmi` (daftar kanal resmi anti-situs palsu),
  kutipan media, kemitraan asosiasi.
- **Trust:** `/garansi`, `/ketentuan-refund`, `/syarat-ketentuan`, kebijakan privasi
  (UU PDP), checkout aman. Semua harga konsisten: halaman ↔ sitemap ↔ WA quote.
- Konsistensi entitas: nama, tagline, alamat, telepon sama persis di JSON-LD
  Organization, footer, GBP, media sosial — inilah bahan Knowledge Graph.

## 7. Link Earning & Digital PR — 10 Ide Konkret (urut ROI)

1. **Studi data tahunan "Indeks Kemudahan Perizinan Provinsi 2026"** — olah data
   publik OSS/DPMPTSP per provinsi → infografis + artikel data → dikutip portal
   bisnis (data-driven link magnet; ulangi tiap tahun jadi aset brand).
2. **Kalkulator biaya perizinan embeddable** — widget yang bisa di-embed blog
   lain (atribusi link otomatis).
3. **Kemitraan konten asosiasi** (Kadin, HIPMI, APINDO, asosiasi UMKM) — webinar
   "berizin benar" + artikel tukar tautan.
4. **Guest post portal bisnis & news** (CNBC Indonesia, Kompasiana, detik,
   Bisnis.com — editorial, bukan paid spam): topik regulasi baru 2026.
5. **Newsroom aktif** (`/newsroom`) — rilis pers tiap fitur besar; distribusi ke
   jurnalis beat bisnis/UMKM.
6. **Sponsor/penyelenggara event UMKM lokal** per kota prioritas → liputan +
   backlink media lokal + GBP post.
7. **Kolaborasi freelancer/konsultan non-kompetitor** (pajak, HR, legal) — konten
   bersama + rujukan silang.
8. **Daftar directory bermutu** (bukan PBN): Kadin member dir, startup dir,
   B2B dir, wikidata/crunchbase (entitas).
9. **Podcast/video tour** — muncul sebagai tamu di podcast bisnis; transkrip
   diterbitkan di blog.
10. **Program mitra** (`/mitra`) yang aktif → tiap mitra mengutip portal —
    network effect link.

**Anti-target:** backlink murahan PBN, link farm, comment spam, guest post
network generik — risiko spam penalty jauh melebihi manfaat jangka pendek.

## 8. AEO/GEO — Menjadi Sumber yang Dikutip AI (ChatGPT, AI Overviews, Perplexity)

- **Jawaban langsung 40-60 kata** di awal halaman informasi: definisi + angka +
  dasar hukum, BARU narasi panjang. AI mengutip jawaban ringkas & jelas.
- FAQ schema (FAQPage JSON-LD) di halaman FAQ & layanan — sudah ada; pertahankan
  di semua halaman baru (aturan QA: satu JSON-LD @graph per halaman).
- `llms.txt` + `llms-full.txt` + robots terbuka untuk GPTBot/ClaudeBot/PerplexityBot
  — sudah hidup; perbarui `llms.txt` tiap kali ada layanan/paket baru penting.
- Konsistensi entitas lintas-luar (GBP, LinkedIn, media) → mesin AI percaya brand.
- Query AI ciri khas: "konsultan perizinan terpercaya di Indonesia yang juga
  melayani BPOM" → konten perbandingan + testimoni + harga transparan membuat
  situs layak dikutip.
- **Metrik baru:** pantau brand mentions di jawaban AI (tiap bulan tes 10 prompt
  model referensi, catat siapa dikutip).

## 9. CRO — Dari Ranking ke Revenue (SEO tanpa konversi = pamer)

- Funnel utama: SERP → halaman layanan (harga jelas + FAQ + garansi) → CTA
  WhatsApp ter-prefill (pola onboarding) / form `/konsultasi`.
- Stikker WA mengambang + badge garansi 100% di atas lipat — sudah ada, jangan
  hilangkan saat redesign.
- **Lead magnet baru (ide):** "Checklist 47 Izin" (PDF sudah ada di public/download)
  dijadikan gate email → nurturing → KepatuhanPRO MRR.
- KepatuhanPRO = mesin LTV; tiap halaman kepatuhan (kalender-kepatuhan,
  reminder) harus menyebut langganan dengan CTA jelas.
- Ukur: konversi lead ÷ klik organik target 3-5% (lihat KPI).

## 10. Analytics & KPI (ritual mingguan Senin, 30 menit)

| KPI | Baseline 2026 | Target 90 hari | Target 12 bulan |
|---|---|---|---|
| URL terindeks | 11.898 | 13.000 | 15.000+ |
| Klik organik/bulan | GSC (ukur minggu-1) | +50% | +200% |
| Posisi "konsultan perizinan" | ukur | top-10 | **top-3** |
| 20 money keyword top-3 | ukur | 5 | 15 |
| CTR rata-rata halaman money | ukur | ≥ 6% | ≥ 8% |
| Leads organik/minggu | ukur | +30% | +150% |
| Konversi lead/klik | ukur | 3-5% | 5-7% |
| Domain referring (Ahrefs/GSC) | ukur | +15 | +60 |

Ritual: Senin = dashboard KPI + 4 laporan GSC + 1 batch CTR; Kamis = eksekusi
konten minggu ini; Sabtu = QA (link mati, schema, harga konsisten).

## 11. Roadmap 90 Hari

**FASE 1 — Hari 1-14 · Fondasi & GSC (teknis, cepat)**
- Verifikasi Domain + submit `/sitemap.xml` + rotasi URL inspection 20 URL.
- Pasang GBP semua cabang + NAP audit + profil lengkap (foto, jam, layanan).
- GA4 live + 4 event konversi teruji (`whatsapp_click` dll).
- Brand query check: "pusatperizinan" & "pusat perizinan com" harus 100% milik
  Anda di SERP halaman 1; siapkan `/kanal-resmi` sebagai anchor.

**FASE 2 — Hari 15-45 · Konten & Lokal (volume)**
- Peta 50 halaman "impresi tinggi-CTR rendah" → rewrite title/desc (batch 10/minggu).
- Depth-kan 20 halaman money priority: harga terangkas + FAQ 8 + proses 6 langkah
  + studi kasus + internal link ke bandingkan/panduan.
- Lokal: 12 kab/kota prioritas (Jabodetabek, Surabaya, Bandung, Medan, Semarang,
  Makassar, Denpasar, Palembang, Yogyakarta, Malang, Batam, Balikpapan) — halaman
  lokal dibenahi benar-benar lokal (§5.4).
- Mulai studi data perizinan provinsi (kumpulkan data, desain infografis).

**FASE 3 — Hari 46-90 · Otoritas & Sistem (link + brand)**
- Rilis studi data → pitch 30 jurnalis/portal + 10 asosiasi.
- 8 guest post/PR editorial + directory bermutu selesai.
- Program ulasan berjalan (target 50+ ulasan GBP kumulatif, rating ≥ 4,7).
- AEO audit bulanan: 10 prompt AI → catat kutipan → perbaiki halaman yang
  tak dikutip (jawaban langsung/schema).
- Review KPI vs target; susun rencana kuartal berikutnya (repeat pemenang).

## 12. Daftar JANGAN — yang Merusak Peringkat

1. **Doorway pages**: ribuan halaman template ganti-kota tanpa nilai unik —
   risiko penghapusan indeks. Halaman programatik WAJIB punya data/insight unik
   per halaman (harga lokal, proses DPMPTSP setempat, kasus).
2. **Beli backlink / PBN / link farm** — penalty, bukan shortcut.
3. **Keyword stuffing & kata "terbaik/no.1/termurah" tanpa bukti** — melanggar
   aturan konten situs & menurunkan trust.
4. **Lastmod palsu** (`new Date()` per request) — Google mengabaikan sitemap
   yang menipu; sudah dijaga `stableLastmod`, jangan regresi.
5. **Menghapus/blokir URL lama yang terindeks** tanpa redirect 301 — nolakan
   biaya otoritas yang sudah dibangun; ganti konten, jangan matikan URL.
6. **Konsisten = kunci**: harga, nomor WA, alamat, nama PT harus sama di SEMUA
   permukaan (halaman, JSON-LD, GBP, WA auto-quote) — inkonsistensi menurunkan
   trust Google, AI, dan manusia.
7. **Jangan berhenti di 90 hari** — kompetitor menulis; sistem mingguan adalah
   benteng. Ranking bukan aset, *kebiasaan eksekusi* adalah asetnya.

---

## Changelog Dokumen

| Versi repo | Tanggal | Perubahan |
|---|---|---|
| 1.72.0 (Task 104) | 2026-12-20 | Dokumen pertama — playbook lengkap 14 seksi + jawaban resmi GSC "submit satu URL indeks" |
