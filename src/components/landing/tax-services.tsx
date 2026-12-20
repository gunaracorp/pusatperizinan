"use client";

import { useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Clock, ArrowRight, Flame, Calculator, User, Building } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
// PERF-14 (Task 110): Radix Tabs (segmented control) DIHAPUS — TabsTrigger
// me-render aria-controls ke id TabsContent yang TIDAK PERNAH ada (panel
// dirender manual di luar Tabs), menggantung & gagal audit a11y/agentic
// PSI (aria-valid-attr-value + integritas accessibility tree). Kini tombol
// toggle aria-pressed — tampilan identik, tanpa referensi dangling.
import { TAX_SERVICES_PERSONAL, TAX_SERVICES_CORPORATE, type TaxServiceItem } from "@/lib/tax-services";
import { useLanguage } from "@/lib/i18n/language-provider";

function TaxCard({ service, index }: { service: TaxServiceItem; index: number }) {
  return (
    <Reveal y={20} delay={(index % 3) * 0.08}>
      <Card
        id={`pajak-${service.id}`}
        className={`group relative h-full hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 transition-all duration-300 border-border/70 scroll-mt-24 ${
          service.popular ? "ring-1 ring-primary/40" : ""
        }`}
      >
        {service.popular && (
          <div className="absolute -top-2.5 left-5 z-10">
            <Badge className="rounded-full bg-gold text-gold-foreground font-bold text-[10px] px-3 py-0.5 shadow-md">
              <Flame className="h-3 w-3 mr-1" />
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
              <service.icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-foreground">{service.price}</p>
              <p className="flex items-center justify-end gap-1 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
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
            <ArrowRight className="h-4 w-4" />
          </a>
        </CardContent>
      </Card>
    </Reveal>
  );
}

export function TaxServices() {
  const { t } = useLanguage();
  const [tab, setTab] = useState<"pribadi" | "badan">("badan");
  const services = tab === "pribadi" ? TAX_SERVICES_PERSONAL : TAX_SERVICES_CORPORATE;

  return (
    <section id="pajak" className="py-20 md:py-28 scroll-mt-20 bg-accent/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
            <Calculator className="h-3.5 w-3.5 mr-1.5" />
            {t("taxBadge")}
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            {t("taxT1")} <span className="text-gradient-brand">{t("taxTHigh")}</span> {t("taxT2")}
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">{t("taxSub")}</p>
        </div>

        {/* Tabs — segmented control tombol aria-pressed (lihat catatan import) */}
        <div className="mt-10 flex justify-center">
          <div className="inline-flex w-fit items-center justify-center rounded-full h-12 p-1.5 bg-background border shadow-sm">
            <button
              type="button"
              aria-pressed={tab === "badan"}
              onClick={() => setTab("badan")}
              className={`inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-full border border-transparent px-5 md:px-7 py-2 text-sm font-semibold whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 ${tab === "badan" ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground dark:text-muted-foreground"}`}
            >
              <Building className="h-4 w-4 mr-2" aria-hidden="true" />
              {t("taxTabCorp")}
            </button>
            <button
              type="button"
              aria-pressed={tab === "pribadi"}
              onClick={() => setTab("pribadi")}
              className={`inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-full border border-transparent px-5 md:px-7 py-2 text-sm font-semibold whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 ${tab === "pribadi" ? "bg-primary text-primary-foreground shadow-sm" : "text-foreground dark:text-muted-foreground"}`}
            >
              <User className="h-4 w-4 mr-2" aria-hidden="true" />
              {t("taxTabPersonal")}
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service, i) => (
            <TaxCard key={service.id} service={service} index={i} />
          ))}
        </div>

        {/* Bottom note */}
        <div className="mt-10 text-center">
          <p className="text-sm text-muted-foreground">
            {t("taxNote")}{" "}
            <a href="/konsultasi" className="font-semibold text-primary hover:underline">
              {t("taxNoteCta")}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
