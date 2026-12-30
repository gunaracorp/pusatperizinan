// PERF-18 (v1.85.0): teaser kalkulator biaya untuk beranda — SERVER
// COMPONENT murni. Kalkulator interaktif tetap utuh di halaman
// /kalkulator (cost-calculator.tsx, client). Di beranda: ringkasan
// nilai + CTA langsung, nol JS nol chunk interaktif.
import Link from "next/link";
import { I } from "@/components/icons/icons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { T } from "@/lib/i18n/server-text";

export function CostCalculatorTeaser() {
  return (
    <section id="kalkulator" className="cv-fold py-20 md:py-28 scroll-mt-20" aria-label="Kalkulator biaya perizinan">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="outline" className="rounded-full border-gold/40 bg-gold/10 text-gold-foreground font-semibold px-4 py-1">
            <I n="Calculator" className="h-3.5 w-3.5 mr-1.5" />
            Gratis &amp; Tanpa Daftar
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <T k="calcT1" /> <span className="text-gradient-brand"><T k="calcTHigh" /></span>
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            <T k="calcSub" />
          </p>
        </div>

        <Card className="mt-10 border-primary/20 bg-gradient-to-br from-primary/5 via-card to-gold/5 shadow-xl">
          <CardContent className="p-6 md:p-8">
            <div className="grid sm:grid-cols-3 gap-5 text-center">
              {[
                { icon: "ListChecks", title: "Pilih layanan", desc: "36+ layanan perizinan, pajak & PMI" },
                { icon: "Scale", title: "Sesuaikan skala usaha", desc: "Mikro, kecil, menengah, besar" },
                { icon: "Wallet", title: "Dapat estimasi instan", desc: "Rincian biaya resmi + jasa" },
              ].map((s) => (
                <div key={s.title} className="flex flex-col items-center gap-2.5">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <I n={s.icon} className="h-6 w-6" />
                  </div>
                  <p className="font-bold text-[15px]">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/kalkulator"
                className="btn-shine inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
              >
                <I n="Calculator" className="h-5 w-5" />
                Buka Kalkulator Biaya — Gratis
              </Link>
              <Link
                href="/biaya"
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl border border-border bg-background font-semibold text-sm hover:bg-accent transition-colors"
              >
                Lihat rincian biaya per layanan
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
