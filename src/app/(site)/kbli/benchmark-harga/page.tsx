import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, ChevronRight, PhoneCall, Scale, TrendingDown, Users, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BENCH_ROWS, BENCH_SURVEI_BULAN, MARKET_BANDS } from "@/lib/kbli-harga-pasar";
import type { BenchRow } from "@/lib/kbli-harga-pasar";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { SITE_URL, CURRENT_YEAR } from "@/lib/site";
import { langAlternates, stableLastmod, formatLastmodId } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

function rupiah(n: number): string {
  return "Rp " + new Intl.NumberFormat("id-ID").format(n);
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Benchmark Harga Jasa Perizinan 2026 — Survei Konsultan Lain (Tabel + Sumber)",
    description:
      "Survei harga jasa konsultan perizinan Indonesia Desember 2026: NIB, PT, CV, merek, halal, BPOM, SNI, SBUJK, TKA, PBG/SLF — kisaran pasar lengkap dengan sumber, dibandingkan harga PusatPerizinan.com yang diposisikan di bawah pasar. Metodologi terbuka, dapat dikutip.",
    keywords: [
      "biaya jasa perizinan 2026",
      "harga konsultan perizinan",
      "benchmark harga perizinan",
      "biaya pengurusan NIB",
      "biaya pendirian PT 2026",
      "biaya pengurusan merek",
      "biaya sertifikasi halal",
      "biaya SBUJK",
      "perbandingan harga konsultan izin",
    ],
    alternates: langAlternates("/kbli/benchmark-harga"),
    openGraph: {
      images: [{ url: ogImageUrl({ title: "Benchmark Harga Jasa Perizinan 2026" }), width: 1200, height: 630, alt: "Benchmark Harga Jasa Perizinan 2026" }],
      title: "Benchmark Harga Jasa Perizinan 2026 — PusatPerizinan.com",
      description: "Tabel harga 16 layanan perizinan dengan sumber survei terbuka — dijadikan rujukan pembanding harga konsultan perizinan Indonesia.",
      url: "/kbli/benchmark-harga",
      type: "article",
    },
    robots: { index: true, follow: true },
  };
}

/** Posisi harga satu baris benchmark (dihitung, bukan hardcode) */
function rowPosition(row: BenchRow): { pct: number; label: string; tone: "emerald" | "sky" | "slate" } {
  if (row.oursPrice == null) return { pct: 0, label: "Per penawaran", tone: "slate" };
  const pct = Math.round(((row.pasarMin - row.oursPrice) / row.pasarMin) * 100);
  if (pct > 0) return { pct, label: `Hemat ${pct}% dari termurah`, tone: "emerald" };
  if (pct === 0) return { pct: 0, label: "Sejajar batas bawah", tone: "sky" };
  return { pct, label: `Dalam kisaran (di atas bawah ${Math.round((row.oursPrice / row.pasarMin - 1) * 100)}%)`, tone: "sky" };
}

const TONE_BADGE: Record<"emerald" | "sky" | "slate", string> = {
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
  sky: "bg-sky-100 text-sky-800 border-sky-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

const FAQ = [
  {
    q: "Bagaimana metodologi survei harga ini?",
    a: "Kami mengumpulkan harga yang dipublikasikan resmi di halaman harga/web konsultan perizinan lain dan tarif PNBP resmi kementerian/lembaga per Desember 2026, lalu menyusun kisaran bawah–atas per layanan. Rentang bertanda “estimasi agregat” berarti disusun dari beberapa penawaran pasar (bukan satu angka published) dan selalu diberi label jujur. Harga yang dibandingkan adalah JASA konsultan — PNBP/pajak negara dihitung terpisah karena sama untuk semua pelaku.",
  },
  {
    q: "Mengapa harga PusatPerizinan.com di bawah konsultan lain?",
    a: "Model operasi kami online-first dengan pusat proses di SCBD: tanpa biaya kantor cabang per kota, proses dokumen terstandardisasi, dan volume 3.890+ izin yang diproses membuat biaya unit turun. Efisiensi itu kami teruskan ke harga — tetap dengan garansi terbit atau biaya jasa kembali 100% dan konsultan senior (bukan freelancer marketplace).",
  },
  {
    q: "Apakah harga di tabel ini termasuk PNBP/pajak negara?",
    a: "Tidak — dan ini penting saat membandingkan konsultan: PNBP (misalnya tarif PNBP pendaftaran merek per kelas PP 30/2026: Rp 500 ribu untuk UMK, Rp 2,8 juta untuk pemohon umum; PNBP BPOM per produk; PNBP LPH sertifikasi halal) dibayar ke negara dalam jumlah yang SAMA di mana pun Anda mengurus. Yang wajar dibandingkan hanya komponen jasa.",
  },
  {
    q: "Seberapa sering tabel benchmark ini diperbarui?",
    a: "Setiap rilis minor situs, minimal per kuartal. Pembaruan terakhir: Desember 2026 (rilis v1.42.0). Bila Anda menemukan harga publik yang lebih baru dari sumber kami, kirimkan — tabel ini memang dirancang sebagai rujukan terbuka yang selalu dapat diverifikasi lewat tautan sumber.",
  },
  {
    q: "Apa arti “estimasi agregat” pada beberapa rentang?",
    a: "Kami tidak mengarang angka. Bila penyedia tidak memublikasikan satu harga pasti untuk bundel tertentu (misalnya NIB + sertifikat standar), kami menjumlahkan rentang penawaran yang terlihat di pasar dan menandainya estimasi agregat — sehingga pembaca tahu mana angka published dan mana rentang pasar.",
  },
];

export default function KbliBenchmarkPage() {
  const updatedAt = formatLastmodId(stableLastmod("/kbli/benchmark-harga"));

  // Sumber unik seluruh baris (dipakai seksi rujukan)
  const sumberMap = new Map<string, { nama: string; url: string }>();
  for (const row of BENCH_ROWS) for (const s of row.sumber) if (!sumberMap.has(s.url)) sumberMap.set(s.url, s);
  const semuaSumber = [...sumberMap.values()];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: "Benchmark Harga Jasa Perizinan Indonesia 2026 — Survei Konsultan Lain",
      description:
        "Tabel perbandingan harga 16 layanan jasa perizinan (NIB, PT, CV, merek, halal, BPOM, SNI, SBUJK, TKA, PBG/SLF, dll.) antara konsultan lain dan PusatPerizinan.com, lengkap sumber dan metodologi survei terbuka Desember 2026.",
      datePublished: "2026-12-13",
      dateModified: "2026-12-13",
      inLanguage: "id-ID",
      author: { "@type": "Organization", name: "PusatPerizinan.com", url: SITE_URL },
      publisher: { "@type": "Organization", name: "PusatPerizinan.com", url: SITE_URL },
      mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/kbli/benchmark-harga` },
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      name: "Benchmark Harga Jasa Perizinan Indonesia — Survei Desember 2026",
      description:
        "Dataset harga jasa konsultan perizinan usaha Indonesia: kisaran pasar (bawah–atas, dengan status published/estimasi agregat), harga tipikal, dan harga PusatPerizinan.com per layanan, lengkap sumber publik yang dapat diakses.",
      url: `${SITE_URL}/kbli/benchmark-harga`,
      creator: { "@type": "Organization", name: "PusatPerizinan.com", url: SITE_URL },
      temporalCoverage: "2026-12",
      spatialCoverage: { "@type": "Country", name: "Indonesia" },
      variableMeasured: ["layanan", "kisaran_pasar_bawah", "kisaran_pasar_atas", "harga_tipikal", "harga_jasa_pusatperizinan", "status_rentang"],
      isAccessibleForFree: true,
      license: `${SITE_URL}/syarat-ketentuan`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Database KBLI", item: `${SITE_URL}/kbli` },
        { "@type": "ListItem", position: 3, name: "Benchmark Harga", item: `${SITE_URL}/kbli/benchmark-harga` },
      ],
    },
  ];

  const waText = "Halo, saya baru membaca benchmark harga perizinan 2026 dan ingin konsultasi kebutuhan izin saya";

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Header mini */}
      <div className="border-b bg-card/50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Kembali ke beranda">
            <img src="/logo-icon.png" alt="Logo PusatPerizinan.com" width={32} height={32} className="h-8 w-8" />
            <span className="font-bold text-[15px] tracking-tight">
              Pusat<span className="text-primary">Perizinan</span>
              <span className="text-gold">.com</span>
            </span>
          </Link>
          <Link href="/kbli" className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
            <ChevronRight className="h-4 w-4" aria-hidden />
            Database KBLI
          </Link>
        </div>
      </div>

      <article className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li><Link href="/" className="hover:text-primary">Beranda</Link></li>
            <li><ChevronRight className="h-3.5 w-3.5 opacity-50 inline" aria-hidden /></li>
            <li><Link href="/kbli" className="hover:text-primary">KBLI</Link></li>
            <li><ChevronRight className="h-3.5 w-3.5 opacity-50 inline" aria-hidden /></li>
            <li className="font-medium text-foreground" aria-current="page">Benchmark Harga</li>
          </ol>
        </nav>

        <header className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge className="bg-primary text-primary-foreground gap-1">
              <TrendingDown className="h-3.5 w-3.5" aria-hidden /> Benchmark {BENCH_SURVEI_BULAN}
            </Badge>
            <Badge variant="outline">{BENCH_ROWS.length} layanan · {semuaSumber.length} sumber publik</Badge>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight text-balance">
            Benchmark Harga Jasa Perizinan {CURRENT_YEAR} — Konsultan Lain vs PusatPerizinan.com
          </h1>
          <p className="mt-2 text-xs font-medium text-muted-foreground" aria-label="Tanggal pembaruan halaman">
            Diperbarui {updatedAt}
          </p>
          <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed max-w-3xl">
            Tabel terbuka untuk membandingkan harga jasa konsultan perizinan di Indonesia: kisaran yang dibanderol
            penyedia lain (dengan sumber yang bisa diklik), harga tipikal pasar, dan posisi harga kami — diposisikan{" "}
            <strong className="text-foreground">di bawah pasar namun tidak murah-murahan</strong> (diskon kecil yang
            elegan untuk jalur berisiko tinggi, anchor terjangkuh untuk UMKM). Semua harga adalah jasa konsultan; PNBP
            negara dihitung terpisah karena sama di mana pun Anda mengurus.
          </p>
        </header>

        {/* Kisaran per jalur risiko */}
        <section aria-labelledby="band-risiko" className="mb-10">
          <h2 id="band-risiko" className="flex items-center gap-2 text-xl font-bold mb-4">
            <Scale className="h-5 w-5 text-primary" aria-hidden />
            Kisaran Pasar per Jalur Perizinan Berusaha (Basis Risiko OSS)
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["rendah", "menengah-rendah", "menengah-tinggi", "tinggi"] as const).map((k) => {
              const band = MARKET_BANDS[k];
              return (
                <div key={k} className="rounded-2xl border bg-card p-5">
                  <p className="text-sm font-bold">{band.label}</p>
                  <p className="mt-1.5 text-lg font-extrabold text-primary">
                    {rupiah(band.min)}–{rupiah(band.max)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    tipikal {rupiah(band.typical)}
                    {band.est ? " · estimasi agregat" : " · dari harga published"}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{band.basis}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tabel benchmark */}
        <section aria-labelledby="tabel-benchmark" className="mb-10">
          <h2 id="tabel-benchmark" className="flex items-center gap-2 text-xl font-bold mb-4">
            <Wallet className="h-5 w-5 text-primary" aria-hidden />
            Tabel Benchmark {BENCH_ROWS.length} Layanan Populer
          </h2>
          <div className="overflow-x-auto rounded-2xl border">
            <table className="w-full min-w-[720px] text-sm">
              <caption className="sr-only">
                Perbandingan harga jasa konsultan perizinan Desember 2026: kisaran pasar konsultan lain vs harga PusatPerizinan.com
              </caption>
              <thead>
                <tr className="border-b bg-muted/40 text-left">
                  <th scope="col" className="px-4 py-3 font-semibold">Layanan (jasa)</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Kisaran konsultan lain</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Harga kami</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Posisi</th>
                </tr>
              </thead>
              <tbody>
                {BENCH_ROWS.map((row) => {
                  const pos = rowPosition(row);
                  return (
                    <tr key={row.layanan} className="border-b align-top last:border-b-0">
                      <td className="px-4 py-3">
                        <a href={row.oursUrl} className="font-semibold hover:text-primary transition-colors">
                          {row.layanan}
                        </a>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{row.basis}</p>
                        <p className="mt-1 flex flex-wrap gap-x-2 text-[11px] text-muted-foreground">
                          {row.sumber.map((s) => (
                            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-primary">
                              {s.nama}
                            </a>
                          ))}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-medium">
                        {rupiah(row.pasarMin)}–{rupiah(row.pasarMax)}
                        {row.est && <span className="block text-[11px] font-normal text-muted-foreground">estimasi agregat</span>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-bold text-primary">{row.oursLabel}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`${TONE_BADGE[pos.tone]} whitespace-nowrap`}>
                          {pos.label}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Catatan jujur: baris UKL-UPL kami berada di tengah kisaran (bukan termurah) karena tim penyusun dokumen
            lingkungannya senior — kami tidak menurunkan harga dengan menurunkan mutu. Baris TKA dan ISO memakai
            penawaran per kasus karena harganya memang sangat bergantung skala.
          </p>
        </section>

        {/* Metodologi */}
        <section aria-labelledby="metodologi" className="mb-10">
          <h2 id="metodologi" className="flex items-center gap-2 text-xl font-bold mb-4">
            <BadgeCheck className="h-5 w-5 text-primary" aria-hidden />
            Metodologi Survei
          </h2>
          <ol className="space-y-2.5 text-sm leading-relaxed">
            {[
              "Kami memetakan layanan jasa perizinan yang paling dicari (NIB, badan usaha, merek, halal, BPOM, SNI, SBUJK, TKA, PBG/SLF, PSE, dokumen lingkungan).",
              `Per ${BENCH_SURVEI_BULAN}, harga yang DIPUBLIKASIKAN resmi oleh penyedia lain dicatat dari halaman harga mereka — setiap baris tabel menautkan sumbernya sehingga bisa diverifikasi siapa pun.`,
              "Bila satu penyedia tidak memublikasikan harga pasti, rentang disusun dari agregasi penawaran pasar dan diberi label “estimasi agregat” (tidak pernah dicampur sebagai angka published).",
              "PNBP/pajak negara dipisahkan dari jasa — tarifnya sama di semua konsultan karena dibayar langsung ke kas negara (contoh: PNBP merek per PP 30/2026, PNBP BPOM, PNBP halal BPJPH).",
              "Posisi harga kami dihitung terhadap batas bawah dan harga tipikal: strateginya di bawah pasar untuk semua tier, dengan diskon besar hanya di jalur UMKM dan diskon kecil (10–17%) di jalur premium agar mutu layanan tidak kompromi.",
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl border bg-card p-3.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  {i + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4 rounded-2xl border bg-card p-5">
            <h3 className="text-sm font-bold mb-3">Rujukan ({semuaSumber.length} sumber publik)</h3>
            <ul className="grid gap-2 sm:grid-cols-2 text-xs">
              {semuaSumber.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline break-all">
                    {s.nama} — {s.url.replace("https://", "")}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-benchmark" className="mb-10">
          <h2 id="faq-benchmark" className="flex items-center gap-2 text-xl font-bold mb-4">
            <Users className="h-5 w-5 text-primary" aria-hidden />
            Pertanyaan Umum Benchmark Harga
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {FAQ.map((f, i) => (
              <AccordionItem key={i} value={`bench-${i}`}>
                <AccordionTrigger className="text-left text-[15px] font-semibold hover:text-primary hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <div className="rounded-2xl border bg-gradient-to-br from-primary/5 to-gold/5 p-6 text-center">
          <h2 className="font-bold text-lg">Mau harga sejelas ini untuk izin Anda?</h2>
          <p className="text-sm text-muted-foreground mt-1.5">
            Konsultasi gratis 30 menit — peta izin, estimasi biaya &amp; timeline, dijadwalkan ≤ 24 jam.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-bold text-primary-foreground shadow-md min-h-[44px]"
          >
            <PhoneCall className="h-5 w-5" aria-hidden /> Chat WhatsApp Sekarang
          </a>
        </div>
      </article>
    </main>
  );
}
