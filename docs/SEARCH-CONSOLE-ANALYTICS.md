# Google Search Console & GA4 — Panduan Aktivasi (Task 104, v1.72.0)

> Sinkron dengan realitas kode per **v1.72.0**: meta verifikasi env-driven di
> `src/app/layout.tsx`, file verifikasi HTML terpasang di `public/`, sitemap
> indeks 18 seksi, dashboard `/webmaster`, automasi `seo:ping`/`seo:google`.

## 1. Search Console — verifikasi (pilih satu, idealnya jalur A)

| Jalur | Cara | Status |
|---|---|---|
| **A. Properti Domain (DNS)** — direkomendasikan | GSC → Add property → `pusatperizinan.com` (Domain) → salin TXT record → tambah di DNS registrar. Mencakup semua protokol + subdomain (`www`, `mail`, dst.) dengan satu properti. | Perlu akses DNS owner |
| **B. File HTML** | Token verifikasi GSC **sudah tersedia** di `public/` (`347efae25522404c9257357b949f5757.txt` & `fc3546a2cb9d002f2e886b3b3dbb159e.txt` — hasil generate GSC sebelumnya). Deploy → pastikan `https://pusatperizinan.com/<file>.txt` balas 200. | Siap pakai |
| **C. Meta tag env-driven** | `layout.tsx` merender `google-site-verification` dari env — cukup isi `NEXT_PUBLIC_GSC_VERIFICATION=<kode>` di `.env`, tanpa edit kode. (Instruksi placeholder lama `pusatperizinan-gwt-token` sudah TIDAK berlaku.) | Siap pakai |

## 2. Submit sitemap — cukup SATU URL

Setelah terverifikasi di [search.google.com/search-console](https://search.google.com/search-console)
→ menu **Sitemaps** → isi `sitemap.xml` → Submit:

```
https://pusatperizinan.com/sitemap.xml
```

Kenapa satu cukup: URL ini adalah **sitemap indeks** (`<sitemapindex>`) yang
mendaftar **18 seksi** programatik di `/sitemap/<id>.xml` — Google mengambil
semuanya otomatis:

`static` · `blog` · `panduan` · `testimoni` · `layanan` · `kbli` · `hubs` ·
`jobs` · `bandingkan` · `glosarium` · `katalog` · `layanan500` · `layanan-pp`
· `layanan-pp3` · `layanan-v5` (2.306 URL) · `layanan-v5-hubs` (65 URL) ·
`layanan-cms` · `seo-expansion`

`robots.txt` juga mendaftar indeks + 18 seksi (task 103/104) — jadi Googlebot
menemukan semuanya bahkan tanpa submit. Submit seksi besar satu per satu
(`layanan-v5`, `kbli`, `layanan500`) **opsional**, hanya untuk status
monitoring granular per seksi di laporan GSC.

## 3. Rotasi URL Inspection (mingguan, 20 URL prioritas)

`URL Inspection` → tempel URL → `Request indexing` (kuota harian terbatas —
gunakan hanya untuk halaman baru/diperbarui yang penting):

1. `/` · `/layanan` · `/layanan/katalog-pp` · `/kbli` · `/kalkulator` · `/konsultasi`
2. 10 layanan unggulan: `nib` · `perseroan-perorangan` · `pt` · `cv` ·
   `merek` · `halal` · `bpom` · `pbg` · `spt-tahunan` · `npwp`
3. 4 panduan top + 4 hub lokasi top (rotasi mingguan)

## 4. Monitoring — 4 laporan wajib (cadence mingguan)

1. **Performance** — clicks/impressions/CTR/posisi; optimalkan title &
   description halaman dgn impresi tinggi + CTR rendah (<3%).
2. **Pages (Coverage)** — Indexed vs Not-indexed + alasan; target: rasio
   indexed naik konsisten (baseline 11.898 URL).
3. **Sitemaps** — status "Success" per seksi; jika ada "Couldn't fetch",
   cek ulang route `/sitemap/<id>.xml`.
4. **Core Web Vitals** — LCP/INP/CLS mobile; regreASI langsung tindak lanjut.

Dashboard internal: `/webmaster` (checklist verifikasi + ping). Automasi repo:
`npm run seo:ping` (IndexNow + ping sekunder), `npm run seo:gsc` (rotasi),
`npm run seo:google` (Indexing API — butuh service account JSON),
`npm run seo:priority`.

## 5. GA4 (env-driven)

1. Buat properti GA4 → salin Measurement ID (`G-XXXXXXXXXX`)
2. Isi di `.env`: `NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX`
3. Komponen `Analytics` otomatis merender gtag. Tanpa ID, tidak ada script.

Event konversi yang disarankan (gunakan `trackEvent()` dari
`src/components/landing/analytics.tsx`):

| Event | Trigger | Catatan |
|---|---|---|
| `whatsapp_click` | klik tautan wa.me | sumber lead utama |
| `lead_submit` | form konsultasi sukses | konversi primer |
| `chat_message` | pesan AI chat terkirim | indikator engagement |
| `license_check` | cek izin AI | tool engagement |

## 6. Dashboard KPI mingguan

- Impressions, clicks, CTR, posisi rata-rata (GSC → Performance)
- Halaman terindeks vs dikecualikan (GSC → Pages)
- Query & landing page teratas
- Leads: `SELECT count(*) FROM "Lead" WHERE status='NEW'` (admin dashboard)
- Konversi = leads ÷ klik organik (target awal 3–5%)

> Strategi lengkap menuju no.1 Google (keyword cluster, local SEO, E-E-A-T,
> link earning, AEO/GEO, CRO, roadmap 90 hari) ada di
> [SEO-PLAYBOOK-2026.md](./SEO-PLAYBOOK-2026.md).
