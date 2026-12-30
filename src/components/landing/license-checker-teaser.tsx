// PERF-18 (v1.85.0): teaser Cek Izin AI untuk beranda — SERVER
// COMPONENT murni. Checker interaktif tetap utuh di /cek-izin
// (license-checker.tsx, client). Di beranda: nilai + cara kerja +
// CTA, nol JS nol chunk.
import Link from "next/link";
import { I } from "@/components/icons/icons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { T } from "@/lib/i18n/server-text";

export function LicenseCheckerTeaser() {
  return (
    <section id="cek-izin" className="cv-fold py-20 md:py-28 bg-secondary/40 pattern-grid scroll-mt-20 border-y" aria-label="Cek izin AI gratis">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-5 gap-10 lg:gap-14 items-center">
          {/* Left: pitch */}
          <div className="lg:col-span-2">
            <Badge variant="outline" className="rounded-full border-gold/50 bg-gold/10 text-gold-foreground font-semibold px-4 py-1">
              <I n="Sparkles" className="h-3.5 w-3.5 mr-1.5" />
              AI-Powered • Gratis
            </Badge>
            <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              <T k="checkerT1" /> <span className="text-gradient-brand"><T k="checkerTHigh" /></span> <T k="checkerT2" />
            </h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              <T k="checkerSub" />
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center gap-3">
              <Link
                href="/cek-izin"
                className="btn-shine inline-flex items-center justify-center gap-2 h-12 px-8 rounded-full bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
              >
                <I n="Bot" className="h-5 w-5" />
                Cek Izin Saya — 60 Detik
              </Link>
              <Link
                href="/cek-dokumen"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-border bg-background font-semibold text-sm hover:bg-accent transition-colors"
              >
                <I n="FileSearch" className="h-4 w-4" />
                Cek Kelengkapan Dokumen
              </Link>
            </div>
          </div>

          {/* Right: cara kerja */}
          <div className="lg:col-span-3">
            <Card className="shadow-lg border-primary/20 bg-card">
              <CardContent className="p-6 md:p-8">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-4">
                  Cara kerja — 3 langkah
                </p>
                <ol className="space-y-4">
                  {[
                    { icon: "MessageSquareText", title: "Ceritakan usaha Anda", desc: "Satu paragraf bahasa sehari-hari: bisnis apa, di mana, rencananya seperti apa." },
                    { icon: "BrainCircuit", title: "AI memetakan kewajiban", desc: "Mesin kami mencocokkan KBLI, level risiko, dan izin wajib + opsional per sektor." },
                    { icon: "ClipboardList", title: "Roadmap + estimasi biaya", desc: "Anda terima daftar izin berurutan dengan estimasi waktu & biaya — siap dikonsultasikan." },
                  ].map((s, i) => (
                    <li key={s.title} className="flex items-start gap-3.5">
                      <span className="h-10 w-10 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center relative">
                        <I n={s.icon} className="h-5 w-5" />
                        <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-gold text-gold-foreground text-[10px] font-extrabold flex items-center justify-center border-2 border-card">
                          {i + 1}
                        </span>
                      </span>
                      <div>
                        <p className="font-bold text-[15px]">{s.title}</p>
                        <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{s.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
