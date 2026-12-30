import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper, BadgeCheck, Download, MapPin, Building2, FileText, ArrowRight } from "lucide-react";
import { TRUST_METRICS, CONTACT, SITE_URL, LEGAL_ENTITY } from "@/lib/site";
import { APP_VERSION, RELEASE_NAME } from "@/lib/version";
import { langAlternates } from "@/lib/seo";
import { ogImageUrl } from "@/lib/og-template";

// ============================================================
// PUSATPERIZINAN.COM — /media-kit (ROADMAP-99 langkah 49)
// Media kit & halaman pers: fakta kunci terukur (TRUST_METRICS),
// boilerplate siap salin, identitas visual, dan kontak pers.
// Angka hanya dari sumber publik situs (testimoni, katalog,
// ROADMAP) — tanpa klaim yang tidak bisa dipertanggungjawabkan.
// ============================================================

export const metadata: Metadata = {
  title: "Media Kit & Halaman Pers — Fakta, Logo & Statistik Resmi",
  description:
    "Media kit resmi PusatPerizinan.com untuk wartawan & mitra media: profil singkat siap salin, fakta kunci terukur, logo resmi, warna brand, dan kontak pers.",
  alternates: langAlternates("/media-kit"),
  openGraph: {
    images: [{ url: ogImageUrl({ title: "Media Kit PusatPerizinan.com" }), width: 1200, height: 630, alt: "Media Kit PusatPerizinan.com" }],
    title: "Media Kit PusatPerizinan.com",
    description: "Profil, fakta kunci, logo resmi, dan kontak pers dalam satu halaman.",
    url: "/media-kit",
  },
};

const FACTS: { label: string; value: string; note: string }[] = [
  { label: "Klien terlayani", value: TRUST_METRICS.clientsServed, note: "kumulatif, seluruh layanan" },
  { label: "Izin berhasil diproses", value: TRUST_METRICS.permitsIssued, note: "kumulatif sejak operasional" },
  { label: "Rating kepuasan", value: `${TRUST_METRICS.rating}/5`, note: `dari ${TRUST_METRICS.reviewCount} ulasan klien` },
  { label: "Jangkauan", value: `${TRUST_METRICS.provinces} provinsi`, note: `${TRUST_METRICS.cities} kota/kabupaten` },
  { label: "Katalog layanan", value: "1.500+", note: "kode item resmi v1/v2/v3 + 13 paket siap-bayar" },
  { label: "Database KBLI", value: "1.559 kode", note: "KBLI 2025 (Peraturan BPS No. 7/2025) lengkap dengan izin, risiko & pajak" },
];

const BOILERPLATE =
  "PusatPerizinan.com adalah platform konsultan perizinan, perpajakan, dan penempatan PMI berbasis teknologi yang melayani pelaku usaha di 38 provinsi Indonesia. Melalui katalog 1.500+ layanan berharga transparan, dashboard kepatuhan KepatuhanPRO, dan pendampingan konsultan bersertifikasi, PusatPerizinan.com mengubah proses pengurusan izin yang biasanya tidak transparan menjadi pengalaman yang bisa dipantau, dibandingkan, dan dibayar langsung secara online.";

export default function MediaKitPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Media Kit PusatPerizinan.com",
    url: `${SITE_URL}/media-kit`,
    description: "Media kit resmi: profil, fakta kunci, logo, dan kontak pers.",
    isPartOf: { "@type": "WebSite", name: "PusatPerizinan.com", url: SITE_URL },
  };

  return (
    <main className="min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 md:py-16">
          <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Beranda</Link>
            <span className="mx-1.5">/</span>
            <span className="font-medium text-foreground">Media Kit</span>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
            <Newspaper className="h-3.5 w-3.5" aria-hidden /> Untuk Media & Mitra
          </span>
          <h1 className="mt-4 text-3xl md:text-5xl font-extrabold tracking-tight text-balance leading-tight">
            Media Kit <span className="text-gradient-brand">PusatPerizinan.com</span>
          </h1>
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Semua yang dibutuhkan wartawan, peneliti, dan mitra media: fakta kunci terukur, profil siap salin, logo resmi, dan kontak pers — dalam satu halaman.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-10 px-4 sm:px-6 py-10">
        {/* Fakta kunci */}
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <BadgeCheck className="h-5 w-5 text-primary" aria-hidden /> Fakta Kunci
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {FACTS.map((f) => (
              <div key={f.label} className="rounded-xl border bg-card p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{f.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-primary">{f.value}</p>
                <p className="text-[11px] text-muted-foreground">{f.note}</p>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Sumber angka: halaman publik situs (testimoni klien, katalog layanan, database KBLI) per {new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" })}.
          </p>
        </div>

        {/* Profil siap salin */}
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <FileText className="h-5 w-5 text-primary" aria-hidden /> Profil Singkat (Boilerplate)
          </h2>
          <blockquote className="mt-4 rounded-xl border border-primary/25 bg-card p-5 text-sm leading-relaxed">
            {BOILERPLATE}
          </blockquote>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Boleh dikutip sebagian atau seluruhnya dengan kredit “PusatPerizinan.com”.
          </p>
        </div>

        {/* Identitas visual */}
        <div>
          <h2 className="text-xl font-bold">Identitas Visual</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
              <img src="/logo-icon.png" alt="Logo ikon PusatPerizinan.com" width={48} height={48} className="h-12 w-12" />
              <div className="min-w-0">
                <p className="text-sm font-bold">Logo ikon (PNG)</p>
                <a href="/logo-icon.png" download className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  <Download className="h-3 w-3" aria-hidden /> Unduh
                </a>
              </div>
            </div>
            <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-900">
                <img src="/logo-icon-white.png" alt="Logo ikon versi putih" width={32} height={32} className="h-8 w-8" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold">Logo ikon putih (PNG)</p>
                <a href="/logo-icon-white.png" download className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                  <Download className="h-3 w-3" aria-hidden /> Unduh
                </a>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Warna brand: emerald <code className="font-mono">#059669</code> (primer), amber <code className="font-mono">#f59e0b</code> (aksen). Nama resmi: <strong>PusatPerizinan.com</strong> (bukan “Pusat Perizinan”).
          </p>
        </div>

        {/* Badan hukum & kantor */}
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Building2 className="h-5 w-5 text-primary" aria-hidden /> Badan Usaha & Kantor
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border bg-card p-4 text-sm">
              <p className="font-bold">{LEGAL_ENTITY}</p>
              <p className="mt-1 text-muted-foreground">Badan usaha penyedia layanan PusatPerizinan.com — berkedudukan di SCBD, Jakarta Selatan.</p>
            </div>
            <div className="rounded-xl border bg-card p-4 text-sm">
              <p className="flex items-center gap-1.5 font-bold">
                <MapPin className="h-4 w-4 text-primary" aria-hidden /> Kantor Pusat
              </p>
              <p className="mt-1 text-muted-foreground">
                {CONTACT.address.street}, {CONTACT.address.city}, {CONTACT.address.region} {CONTACT.address.postalCode}
              </p>
            </div>
          </div>
        </div>

        {/* Kontak pers */}
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 md:p-6">
          <h2 className="text-xl font-bold">Kontak Pers</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Kebutuhan wawancara, klarifikasi data, atau materi tambahan — balasan tercepat via WhatsApp/email pada jam kerja.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
            <a
              href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Halo, saya dari media — butuh informasi untuk liputan")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-primary-foreground shadow-sm hover:shadow-md"
            >
              WhatsApp ({CONTACT.phoneDisplay})
            </a>
            <a href={`mailto:${CONTACT.email}?subject=Permintaan%20Media%20Kit`} className="inline-flex items-center gap-1.5 rounded-xl border border-primary/40 bg-card px-4 py-2.5 text-primary hover:bg-primary/10">
              {CONTACT.email}
            </a>
          </div>
        </div>

        <p className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Versi situs saat ini: v{APP_VERSION} — “{RELEASE_NAME}” (teknologi di balik layanan).</span>
          <Link href="/tentang" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
            Tentang kami <ArrowRight className="h-3 w-3" aria-hidden />
          </Link>
        </p>
      </section>
    </main>
  );
}
