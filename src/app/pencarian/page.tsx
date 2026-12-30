import type { Metadata } from "next";
import Link from "next/link";
import { HeaderServer } from "@/components/landing/header-server";
import { Footer } from "@/components/landing/footer";
import { IconSprite } from "@/components/icons/icons";
import { I } from "@/components/icons/icons";
import { SERVICES } from "@/lib/landing-data";
import { PERMIT_GUIDES } from "@/lib/seo-content";
import { BLOG_ARTICLES } from "@/lib/blog-content";
import { TAX_ALL } from "@/lib/tax-services";
import { PMI_B2B_SERVICES, PMI_B2C_SERVICES } from "@/lib/pmi-services";

// ============================================================
// PUSATPERIZINAN.COM — /pencarian (PERF-18, v1.85.0)
// ============================================================
// Pengganti GlobalSearch cmdk (dialog client ⌘K) di beranda: pencarian
// kini HALAMAN HASIL SERVER-RENDERED — crawlable (URL /pencarian?q=),
// nol JS, nol chunk cmdk/radix-dialog di beranda. Sumber: layanan
// (36+16), panduan (16), artikel blog, + tautan ke database KBLI
// (pencarian KBLI lengkap tetap di /kbli).
// Dinamis (searchParams), noindex — pola standar halaman pencarian.
// ============================================================

export const metadata: Metadata = {
  title: "Hasil Pencarian",
  description: "Cari layanan perizinan, panduan, artikel, dan kode KBLI di PusatPerizinan.com.",
  robots: { index: false, follow: true, nocache: true },
};

const ALL_SERVICES = [
  ...SERVICES,
  ...TAX_ALL,
  ...PMI_B2B_SERVICES,
  ...PMI_B2C_SERVICES,
];

function score(hay: string, q: string): number {
  const h = hay.toLowerCase();
  if (h === q) return 100;
  if (h.startsWith(q)) return 80;
  if (h.includes(q)) return 60;
  // fuzzy kata
  return q.split(/\s+/).every((w) => h.includes(w)) ? 40 : 0;
}

export default async function PencarianPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);

  const services = q
    ? ALL_SERVICES.map((s) => ({
        item: s,
        sc: Math.max(score(s.title, q), score(s.desc ?? "", q) * 0.8),
      }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc)
        .slice(0, 8)
    : [];
  const guides = q
    ? PERMIT_GUIDES.map((g) => ({ item: g, sc: Math.max(score(g.name, q), score(g.short ?? "", q) * 0.8) }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc)
        .slice(0, 6)
    : [];
  const articles = q
    ? BLOG_ARTICLES.map((a) => ({ item: a, sc: Math.max(score(a.title, q), score(a.excerpt ?? "", q) * 0.8) }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc)
        .slice(0, 6)
    : [];

  const total = services.length + guides.length + articles.length;

  return (
    <div className="min-h-screen flex flex-col">
      <IconSprite />
      <HeaderServer />
      <main className="flex-1 py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            {q ? (
              <>
                Hasil untuk <span className="text-gradient-brand">&ldquo;{q}&rdquo;</span>
              </>
            ) : (
              "Pencarian"
            )}
          </h1>
          <form action="/pencarian" method="get" role="search" className="mt-6">
            <div className="relative">
              <I n="Search" className="h-5 w-5 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="cth: NIB, pendirian PT, sertifikat halal, BPOM, izin umroh…"
                aria-label="Cari layanan, panduan, dan artikel"
                className="h-14 w-full rounded-2xl border border-border bg-card pl-11 pr-4 text-base shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <noscript>
              <button type="submit" className="mt-3 rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground">
                Cari
              </button>
            </noscript>
          </form>

          <p className="mt-4 text-sm text-muted-foreground">
            {q ? (
              total > 0 ? (
                <>
                  {total} hasil — layanan ({services.length}), panduan ({guides.length}), artikel ({articles.length})
                </>
              ) : (
                <>Tidak ada hasil yang cocok. Coba kata kunci lain, atau cari di database KBLI.</>
              )
            ) : (
              <>Ketik kata kunci — layanan, panduan, atau artikel. Untuk kode KBLI, gunakan database khusus.</>
            )}
          </p>

          {services.length > 0 && (
            <section className="mt-10" aria-label="Layanan cocok">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-muted-foreground">Layanan</h2>
              <ul className="mt-4 space-y-2.5">
                {services.map(({ item }) => (
                  <li key={item.id}>
                    <Link
                      href={`/layanan/${item.id}`}
                      className="block rounded-xl border border-border/70 bg-card p-4 hover:border-primary/40 hover:shadow-md transition-all"
                    >
                      <p className="font-bold text-[15px]">{item.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-1">{item.desc}</p>
                      <p className="mt-1.5 text-xs font-semibold text-primary">{item.price} • {item.duration}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {guides.length > 0 && (
            <section className="mt-10" aria-label="Panduan cocok">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-muted-foreground">Panduan</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {guides.map(({ item }) => (
                  <li key={item.id}>
                    <Link
                      href={`/panduan/${item.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-4 py-2 text-[13px] font-semibold text-primary hover:bg-primary/10 transition-colors"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {articles.length > 0 && (
            <section className="mt-10" aria-label="Artikel cocok">
              <h2 className="text-sm font-extrabold uppercase tracking-wide text-muted-foreground">Artikel Blog</h2>
              <ul className="mt-4 space-y-2.5">
                {articles.map(({ item }) => (
                  <li key={item.slug}>
                    <Link
                      href={`/blog/${item.slug}`}
                      className="block rounded-xl border border-border/70 bg-card p-4 hover:border-primary/40 hover:shadow-md transition-all"
                    >
                      <p className="font-bold text-[15px]">{item.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{item.excerpt}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="mt-10 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/5 to-gold/5 p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-sm text-foreground/85 font-medium">Mencari kode KBLI? Database 1.559+ kode tersedia khusus.</p>
            <Link
              href="/kbli"
              className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 hover:shadow-lg transition-shadow"
            >
              Buka Database KBLI
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
