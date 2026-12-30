// ============================================================
// PUSATPERIZINAN.COM — Blog Hub (SERVER, PERF-18 v1.85.0)
// ============================================================
// "use client" DIHAPUS. 9 artikel terbaru server-rendered sebagai
// <Link> nyata ke /blog/[slug]. Filter kategori pindah total ke
// halaman /blog (di sana fitur lengkap tetap ada) — di beranda tampil
// 9 terbaru tanpa JS. Reveal dilepas (paint penuh frame pertama).
// ============================================================

import Link from "next/link";
import { I } from "@/components/icons/icons";
import { T, TR } from "@/lib/i18n/server-text";
import { Badge } from "@/components/ui/badge";
import { BLOG_ARTICLES, type BlogArticle } from "@/lib/blog-content";
import { fmtDateID } from "@/lib/format";

export function BlogHub() {
  const latest = BLOG_ARTICLES.slice(0, 9);

  return (
    <section id="blog" aria-label="Blog dan artikel perizinan" className="cv-fold py-16 md:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header — desain asli dipertahankan */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="outline" className="rounded-full border-gold/40 bg-gold/5 text-gold-foreground font-semibold px-4 py-1">
            <I n="BookOpen" className="h-3.5 w-3.5 mr-1.5" />
            Blog &amp; Wawasan Perizinan
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <T k="blogT1" />{" "}
            <span className="text-gradient-brand"><T k="blogTHigh" /></span>
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            <TR k="blogSub" map={{ n: BLOG_ARTICLES.length }} />
          </p>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <I n="Languages" className="h-3.5 w-3.5 text-primary" /> <T k="contentNote" />
          </p>
          <Link
            href="/blog"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            Lihat semua artikel <I n="ArrowRight" className="h-4 w-4" />
          </Link>
        </div>

        {/* Grid kartu artikel — LINK NYATA ke /blog/[slug] */}
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {latest.map((a: BlogArticle) => (
            <Link
              key={a.slug}
              href={`/blog/${a.slug}`}
              className="group flex h-full flex-col rounded-3xl border border-border/70 bg-card p-6 transition-all hover:shadow-xl hover:border-primary/40"
              aria-label={`Baca artikel: ${a.title}`}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge className="rounded-full bg-primary/10 text-primary border border-primary/20 font-semibold text-[11px]">
                  {a.category}
                </Badge>
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <I n="Clock" className="h-3 w-3" />
                  {a.readMinutes} mnt
                </span>
              </div>
              <h3 className="mt-4 font-bold text-[15.5px] leading-snug group-hover:text-primary transition-colors">
                {a.title}
              </h3>
              <p className="mt-2.5 text-[13px] text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                {a.excerpt}
              </p>
              <div className="mt-4 pt-4 border-t border-border/60 text-[11px] text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <I n="User2" className="h-3 w-3" /> {a.author}
                </p>
                <p className="mt-1 flex items-center gap-1.5">
                  <I n="CalendarDays" className="h-3 w-3" /> Diperbarui {fmtDateID(a.updatedAt)}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 font-bold text-primary">
                  Baca Artikel <I n="ArrowRight" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
