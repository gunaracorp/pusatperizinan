// ============================================================
// PUSATPERIZINAN.COM — Jasa Pajak (SERVER, PERF-18 v1.85.0)
// ============================================================
// "use client" DIHAPUS. Tab segmented control (badan/pribadi) kini
// RADIO INPUT murni-CSS (lihat blok PERF-18 di globals.css) — kedua
// panel server-rendered (SEO: semua kartu pajak hadir di HTML),
// tampilan identik. Reveal dilepas (paint penuh di frame pertama).
// Ikon kartu via sprite <use> dari data iconName.
// ============================================================

import { I } from "@/components/icons/icons";
import { T } from "@/lib/i18n/server-text";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TAX_SERVICES_PERSONAL, TAX_SERVICES_CORPORATE, type TaxServiceItem } from "@/lib/tax-services";

function TaxCard({ service }: { service: TaxServiceItem }) {
  return (
    <Card
      id={`pajak-${service.id}`}
      className={`group relative h-full hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 transition-all duration-300 border-border/70 scroll-mt-24 ${
        service.popular ? "ring-1 ring-primary/40" : ""
      }`}
    >
      {service.popular && (
        <div className="absolute -top-2.5 left-5 z-10">
          <Badge className="rounded-full bg-gold text-gold-foreground font-bold text-[10px] px-3 py-0.5 shadow-md">
            <I n="Flame" className="h-3 w-3 mr-1" />
            TERLARIS
          </Badge>
        </div>
      )}
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex items-start justify-between">
          <div
            className={`h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
              service.popular
                ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                : "bg-primary/10 text-primary"
            }`}
          >
            <I n={service.iconName ?? "CircleDot"} className="h-6 w-6" />
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold text-foreground">{service.price}</p>
            <p className="flex items-center justify-end gap-1 text-[11px] text-muted-foreground">
              <I n="Clock" className="h-3 w-3" />
              {service.duration}
            </p>
          </div>
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-tight">{service.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{service.desc}</p>

        <ul className="mt-4 space-y-1.5 flex-1">
          {service.features.slice(0, 3).map((f, j) => (
            <li key={j} className="flex items-start gap-2 text-[13px] text-foreground/75">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
              {f}
            </li>
          ))}
        </ul>

        <a
          href={`/layanan/${service.id}`}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:gap-2.5 transition-all"
        >
          Urus sekarang
          <I n="ArrowRight" className="h-4 w-4" />
        </a>
      </CardContent>
    </Card>
  );
}

export function TaxServices() {
  return (
    <section id="pajak" className="cv-fold py-20 md:py-28 scroll-mt-20 bg-accent/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
            <I n="Calculator" className="h-3.5 w-3.5 mr-1.5" />
            <T k="taxBadge" />
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <T k="taxT1" /> <span className="text-gradient-brand"><T k="taxTHigh" /></span> <T k="taxT2" />
          </h2>
          <p className="mt-4 text-muted-foreground text-lg"><T k="taxSub" /></p>
        </div>

        {/* Tabs radio murni-CSS — kedua panel server-rendered */}
        <input type="radio" name="css-tax" id="tab-badan" defaultChecked className="css-tab-radio" />
        <input type="radio" name="css-tax" id="tab-pribadi" className="css-tab-radio" />

        <div className="mt-10 flex justify-center css-tax-tabs">
          <div className="inline-flex w-fit items-center justify-center rounded-full h-12 p-1.5 bg-background border shadow-sm">
            <label htmlFor="tab-badan" className="css-tab-pill">
              <I n="Building" className="h-4 w-4 mr-1.5" />
              <T k="taxTabCorp" />
            </label>
            <label htmlFor="tab-pribadi" className="css-tab-pill">
              <I n="User" className="h-4 w-4 mr-1.5" />
              <T k="taxTabPersonal" />
            </label>
          </div>
        </div>

        {/* Panel: Badan (default) */}
        <div className="css-tab-panel-grid css-tax-panel-badan mt-12 sm:grid-cols-2 lg:grid-cols-3 gap-5 grid-cols-1">
          {TAX_SERVICES_CORPORATE.map((service) => (
            <TaxCard key={service.id} service={service} />
          ))}
        </div>
        {/* Panel: Pribadi */}
        <div className="css-tab-panel-grid css-tax-panel-pribadi mt-12 sm:grid-cols-2 lg:grid-cols-3 gap-5 grid-cols-1">
          {TAX_SERVICES_PERSONAL.map((service) => (
            <TaxCard key={service.id} service={service} />
          ))}
        </div>

        {/* Bottom note */}
        <div className="mt-10 text-center">
          <p className="text-sm text-muted-foreground">
            <T k="taxNote" />{" "}
            <a href="/konsultasi" className="font-semibold text-primary hover:underline">
              <T k="taxNoteCta" />
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
