// ============================================================
// PUSATPERIZINAN.COM — Knowledge Hub (SERVER, PERF-18 v1.85.0)
// ============================================================
// "use client" DIHAPUS — 4 tab kini RADIO murni-CSS dengan SEMUA panel
// server-rendered (16 panduan + 10 sektor + 9 wilayah + tabel 20 KBLI
// hadir penuh di HTML: lonjakan konten SEO yang sebelumnya TERSEMBUNYI
// dari crawler karena Radix Tabs meng-unmount panel non-aktif).
// Accordion panduan → <details> native (nol JS, konten crawlable).
// Link panduan kini NAVIGASI NYATA ke /panduan/[id] (sebelumnya
// membuka accordion via CustomEvent — pola open-guide dilepas).
// Ikon via sprite <use>; teks via T() dual-render.
// ============================================================

import Link from "next/link";
import { I } from "@/components/icons/icons";
import { T } from "@/lib/i18n/server-text";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  PERMIT_GUIDES,
  SECTOR_GUIDES,
  REGION_GUIDES,
} from "@/lib/seo-content";
import { BLOG_ARTICLES } from "@/lib/blog-content";

/** Artikel blog yang terkait dengan panduan izin tertentu (internal-link architecture) */
function relatedBlogForGuide(guideId: string) {
  return BLOG_ARTICLES.filter((a) => a.relatedGuides.includes(guideId));
}

export function KnowledgeHub() {
  return (
    <section id="panduan" className="cv-fold py-20 md:py-28 scroll-mt-20" aria-label="Panduan lengkap perizinan">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
            <I n="BookOpen" className="h-3.5 w-3.5 mr-1.5" />
            Knowledge Base Terlengkap
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <T k="hubT1" />{" "}
            <span className="text-gradient-brand"><T k="hubTHigh" /></span>
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            <T k="hubSub" />
          </p>
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
            <I n="Languages" className="h-3.5 w-3.5 text-primary" /> <T k="contentNote" />
          </p>
        </div>

        {/* Radio tabs — 4 panel penuh server-rendered */}
        <input type="radio" name="css-hub" id="hub-tab-izin" defaultChecked className="css-tab-radio" />
        <input type="radio" name="css-hub" id="hub-tab-sektor" className="css-tab-radio" />
        <input type="radio" name="css-hub" id="hub-tab-wilayah" className="css-tab-radio" />
        <input type="radio" name="css-hub" id="hub-tab-kbli" className="css-tab-radio" />

        <div className="css-hub-tabs mt-12">
          <div className="mx-auto grid w-full max-w-2xl grid-cols-4 h-auto p-1 rounded-2xl bg-secondary/70">
            <label htmlFor="hub-tab-izin" className="css-tab-pill flex-col sm:flex-row gap-1 rounded-xl py-2.5 text-xs sm:text-sm">
              <I n="FileText" className="h-4 w-4" /> <T k="tabPerIzin" />
            </label>
            <label htmlFor="hub-tab-sektor" className="css-tab-pill flex-col sm:flex-row gap-1 rounded-xl py-2.5 text-xs sm:text-sm">
              <I n="Layers" className="h-4 w-4" /> <T k="tabPerSektor" />
            </label>
            <label htmlFor="hub-tab-wilayah" className="css-tab-pill flex-col sm:flex-row gap-1 rounded-xl py-2.5 text-xs sm:text-sm">
              <I n="MapPinned" className="h-4 w-4" /> <T k="tabPerWilayah" />
            </label>
            <label htmlFor="hub-tab-kbli" className="css-tab-pill flex-col sm:flex-row gap-1 rounded-xl py-2.5 text-xs sm:text-sm">
              <I n="Hash" className="h-4 w-4" /> <T k="tabKbli" />
            </label>
          </div>
        </div>

        {/* ===== PANEL 1: PER IZIN — <details> native ===== */}
        <div className="css-tab-panel css-hub-panel-izin mt-8">
          <p className="text-center text-sm text-muted-foreground mb-6">
            {PERMIT_GUIDES.length} panduan mendalam — klik untuk membuka detail lengkap setiap izin
          </p>
          <div className="space-y-3">
            {PERMIT_GUIDES.map((guide) => (
              <details
                key={guide.id}
                id={`panduan-${guide.id}`}
                className="group/details border border-border/70 rounded-2xl bg-card px-5 scroll-mt-24 open:border-primary/30 open:shadow-lg"
              >
                <summary className="py-4 cursor-pointer list-none hover:text-primary flex items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
                  <div className="flex items-center gap-3.5 text-left">
                    <div className="h-10 w-10 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                      <I n="Landmark" className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-[15px] sm:text-base leading-tight">{guide.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1 font-normal normal-case">
                        {guide.authority} • {guide.timeline}
                      </p>
                    </div>
                  </div>
                  <I n="ChevronDown" className="h-4 w-4 shrink-0 text-muted-foreground group-open/details:rotate-180 transition-transform" />
                </summary>
                <div className="pb-6">
                  <div className="grid lg:grid-cols-2 gap-6 pt-1">
                    {/* Kiri: penjelasan */}
                    <div className="space-y-4">
                      <div className="flex flex-wrap gap-2">
                        <Badge className="rounded-full bg-primary/10 text-primary border border-primary/20 font-semibold">
                          <I n="Wallet" className="h-3 w-3 mr-1" />
                          {guide.cost}
                        </Badge>
                        <Badge className="rounded-full bg-gold/10 text-gold-foreground border border-gold/25 font-semibold">
                          <I n="Clock" className="h-3 w-3 mr-1" />
                          {guide.timeline}
                        </Badge>
                      </div>
                      <p className="text-sm text-foreground/85 leading-relaxed">{guide.short}</p>
                      {/* PERF-18: teks lengkap (long) hanya di /panduan/[id]
                          — di beranda cukup short + tautan (anti duplikat). */}
                      <Link
                        href={`/panduan/${guide.id}`}
                        className="text-sm font-semibold text-primary hover:underline"
                      >
                        Baca penjelasan lengkap di halaman panduan →
                      </Link>
                      <div className="rounded-xl bg-secondary/60 p-4">
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-1.5">
                          Dasar Hukum
                        </p>
                        <p className="text-[13px] text-foreground/80">{guide.legalBasis}</p>
                      </div>
                    </div>

                    {/* Kanan: persyaratan, langkah, tips */}
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">
                          Persyaratan
                        </p>
                        <ul className="space-y-1.5">
                          {guide.requirements.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-[13px] text-foreground/85">
                              <I n="BadgeCheck" className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">
                          Alur Proses di Kami
                        </p>
                        <ol className="space-y-1.5">
                          {guide.steps.map((s, i) => (
                            <li key={i} className="flex items-start gap-2 text-[13px] text-foreground/85">
                              <span className="mt-0.5 h-4.5 w-4.5 shrink-0 rounded-full bg-primary text-primary-foreground text-[9px] font-bold flex items-center justify-center">
                                {i + 1}
                              </span>
                              {s}
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className="rounded-xl border border-gold/30 bg-gold/5 p-4">
                        <p className="flex items-center gap-1.5 text-xs font-bold text-gold-foreground mb-1.5">
                          <I n="Lightbulb" className="h-3.5 w-3.5" /> Tips Ahli
                        </p>
                        <ul className="space-y-1">
                          {guide.tips.map((tip, i) => (
                            <li key={i} className="text-[12px] text-foreground/80">• {tip}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <a
                          href="/konsultasi"
                          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-md shadow-primary/25 hover:shadow-primary/40 transition-shadow"
                        >
                          Urus {guide.name.split(" ")[0]} sekarang
                          <I n="ChevronRight" className="h-3.5 w-3.5" />
                        </a>
                        <Link
                          href={`/panduan/${guide.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 text-xs font-bold text-primary hover:bg-primary/10 transition-colors"
                        >
                          Buka halaman panduan
                          <I n="ArrowRight" className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Cross-link: artikel blog terkait (internal link architecture) */}
                  {relatedBlogForGuide(guide.id).length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2">
                        Baca Juga di Blog Kami
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {relatedBlogForGuide(guide.id).map((a) => (
                          <Link
                            key={a.slug}
                            href={`/blog/${a.slug}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-1.5 text-[12px] font-semibold text-primary hover:bg-primary/10 transition-colors"
                          >
                            <I n="BookOpen" className="h-3.5 w-3.5" />
                            {a.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* ===== PANEL 2: PER SEKTOR ===== */}
        <div className="css-tab-panel css-hub-panel-sektor mt-8">
          <p className="text-center text-sm text-muted-foreground mb-6">
            Izin apa saja yang dibutuhkan bidang usaha Anda? Pilih sektornya:
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SECTOR_GUIDES.map((sector) => (
              <Card key={sector.id} className="h-full border-border/70 hover:border-primary/30 hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <h3 className="font-bold text-[15px]">{sector.name}</h3>
                  <p className="mt-2 text-[12.5px] text-muted-foreground leading-relaxed">{sector.desc}</p>
                  <div className="mt-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-primary mb-1.5">
                      Izin yang dibutuhkan
                    </p>
                    <ul className="space-y-1">
                      {sector.permits.map((p, j) => (
                        <li key={j} className="flex items-start gap-1.5 text-[12px] text-foreground/85">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-primary" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-3 rounded-lg bg-secondary/60 px-3 py-2">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
                      Petunjuk KBLI
                    </p>
                    <p className="text-[11.5px] text-foreground/80 mt-0.5">{sector.kbliHint}</p>
                  </div>
                  <p className="mt-2.5 text-[11px] italic text-muted-foreground">{sector.caseNote}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* ===== PANEL 3: PER WILAYAH ===== */}
        <div className="css-tab-panel css-hub-panel-wilayah mt-8">
          <p className="text-center text-sm text-muted-foreground mb-6">
            Kami menangani perizinan di seluruh 38 provinsi &amp; 514 kabupaten/kota — ini profil per wilayah utama:
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {REGION_GUIDES.map((region) => (
              <Card key={region.name} className="h-full border-border/70 hover:border-primary/30 hover:shadow-lg transition-all">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <I n="MapPinned" className="h-4.5 w-4.5" />
                    </div>
                    <h3 className="font-bold text-[15px]">{region.name}</h3>
                  </div>
                  <p className="mt-3 text-[13px] text-muted-foreground leading-relaxed">{region.note}</p>
                  <div className="mt-3 rounded-lg bg-primary/5 border border-primary/15 px-3 py-2">
                    <p className="text-[12px] text-foreground/85 font-medium">{region.fastFacts}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* ===== PANEL 4: KBLI — teaser ringkas (database penuh di /kbli,
      PERF-18: tabel 20 baris dihapus dari HTML beranda, −160 node) ===== */}
        <div className="css-tab-panel css-hub-panel-kbli mt-8">
          <div className="rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/5 to-gold/5 p-8 text-center">
            <I n="Database" className="h-10 w-10 text-primary mx-auto" />
            <h3 className="mt-4 text-xl font-extrabold tracking-tight">
              5.700+ kode KBLI — lengkap dengan level risiko &amp; strategi pajak
            </h3>
            <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">
              Database KBLI terlengkap Indonesia: cari kode lapangan usaha Anda, lihat level risiko OSS-RBA,
              dan dapatkan rekomendasi kombinasi KBLI paling menguntungkan.
            </p>
            <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href="/kbli"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-md shadow-primary/25 hover:shadow-lg transition-shadow"
              >
                <I n="Database" className="h-4 w-4" />
                Buka Database KBLI
              </a>
              <a
                href="/konsultasi"
                className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-background px-6 py-3 text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
              >
                Konsultasi KBLI Gratis
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
