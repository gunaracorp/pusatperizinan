// ============================================================
// PUSATPERIZINAN.COM — Kerja Luar Negeri / PMI (SERVER, PERF-18 v1.85.0)
// ============================================================
// "use client" DIHAPUS. Tab individu/perusahaan → radio murni-CSS
// (kedua panel server-rendered); "Tampilkan semua 17 negara" → checkbox
// hack (semua negara hadir di HTML — SEO). Reveal dilepas. Ikon via
// sprite <use>.
// ============================================================

import { I } from "@/components/icons/icons";
import { T } from "@/lib/i18n/server-text";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PMI_B2B_SERVICES, PMI_B2C_SERVICES, PMI_COUNTRIES, PMI_STATS, PMI_PROCESS_STEPS, type PmiServiceItem } from "@/lib/pmi-services";

const REGION_LABELS: Record<string, string> = {
  "timur-tengah": "Timur Tengah",
  asia: "Asia",
  barat: "Barat",
};

const VISIBLE_COUNTRIES = 8;

function PmiServiceCard({ service }: { service: PmiServiceItem }) {
  return (
    <Card
      id={`pmi-${service.id}`}
      className={`group relative h-full hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1 transition-all duration-300 border-border/70 scroll-mt-24 ${
        service.popular ? "ring-1 ring-primary/40" : ""
      }`}
    >
      {service.popular && (
        <div className="absolute -top-2.5 left-5 z-10">
          <Badge className="rounded-full bg-gold text-gold-foreground font-bold text-[10px] px-3 py-0.5 shadow-md">
            TERLARIS
          </Badge>
        </div>
      )}
      <CardContent className="p-6 flex flex-col h-full">
        <div className="flex items-start justify-between">
          <div
            className={`h-12 w-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
              service.audience === "perusahaan"
                ? "bg-gold/15 text-gold-foreground"
                : "bg-primary/10 text-primary"
            } ${service.popular ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25" : ""}`}
          >
            <I n={service.iconName ?? "CircleDot"} className="h-6 w-6" />
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold text-foreground">{service.price}</p>
            <p className="text-[11px] text-muted-foreground">{service.duration}</p>
          </div>
        </div>

        <h3 className="mt-4 text-base font-bold tracking-tight">{service.title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed line-clamp-3">{service.desc}</p>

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
          <T k="pmiCardCta" />
          <I n="ArrowRight" className="h-4 w-4" />
        </a>
      </CardContent>
    </Card>
  );
}

export function WorkAbroad() {
  return (
    <section id="kerja-luar-negeri" className="cv-fold py-20 md:py-28 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-2xl mx-auto">
          <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
            <I n="PlaneTakeoff" className="h-3.5 w-3.5 mr-1.5" />
            <T k="pmiBadge" />
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <T k="pmiT1" /> <span className="text-gradient-brand"><T k="pmiTHigh" /></span> <T k="pmiT2" />
          </h2>
          <p className="mt-4 text-muted-foreground text-lg"><T k="pmiSub" /></p>
        </div>

        {/* Quick stats */}
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: "Globe2", value: `${PMI_STATS.countries} Negara`, label: <T k="pmiStatCountries" /> },
            { icon: "Users", value: "425.000+", label: <T k="pmiStatTarget" /> },
            { icon: "BriefcaseBusiness", value: "1,3 Juta+", label: <T k="pmiStatJobs" /> },
            { icon: "ShieldCheck", value: "UU 18/2017", label: <T k="pmiStatLegal" /> },
          ].map((s, i) => (
            <Card key={i} className="border-border/70 bg-card">
              <CardContent className="p-5 flex items-center gap-3.5">
                <div className="h-11 w-11 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <I n={s.icon} className="h-5.5 w-5.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-extrabold leading-tight">{s.value}</p>
                  <p className="text-xs text-muted-foreground truncate">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Country grid — SEMUA negara server-rendered, 8 pertama terlihat */}
        <div className="mt-16">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              <T k="pmiCountriesTitle" />
            </h3>
            <p className="mt-3 text-muted-foreground"><T k="pmiCountriesSub" /></p>
          </div>
          <input type="checkbox" id="pmi-all-countries" className="sr-only" />
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            {PMI_COUNTRIES.slice(0, VISIBLE_COUNTRIES).map((c) => (
              <CountryCard key={c.code} c={c} />
            ))}
          </div>
          <div className="pmi-countries-more grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            {PMI_COUNTRIES.slice(VISIBLE_COUNTRIES).map((c) => (
              <CountryCard key={c.code} c={c} />
            ))}
          </div>
          <div className="mt-6 pmi-countries-toggle">
            <label
              htmlFor="pmi-all-countries"
              className="pmi-toggle-more inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline cursor-pointer"
            >
              <T k="pmiShowAllCountries" />
              <I n="ChevronDown" className="h-4 w-4" />
            </label>
            <label
              htmlFor="pmi-all-countries"
              className="pmi-toggle-less inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline cursor-pointer"
            >
              <T k="pmiShowLess" />
              <I n="ChevronDown" className="h-4 w-4 rotate-180" />
            </label>
          </div>
        </div>

        {/* Process hulu ke hilir */}
        <div className="mt-16">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight"><T k="pmiProcessTitle" /></h3>
            <p className="mt-3 text-muted-foreground"><T k="pmiProcessSub" /></p>
          </div>
          <ol className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PMI_PROCESS_STEPS.map((s) => (
              <li
                key={s.step}
                className="rounded-2xl border border-border/70 bg-card p-6 hover:shadow-md transition-shadow"
              >
                <span className="h-9 w-9 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center">
                  {s.step}
                </span>
                <h4 className="mt-4 font-bold text-[15px]">{s.title}</h4>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Services B2C / B2B — radio tabs murni-CSS */}
        <div className="mt-16">
          <div className="text-center max-w-2xl mx-auto">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight"><T k="pmiServicesTitle" /></h3>
            <p className="mt-3 text-muted-foreground"><T k="pmiServicesSub" /></p>
          </div>
          <input type="radio" name="css-pmi" id="tab-individu" defaultChecked className="css-tab-radio" />
          <input type="radio" name="css-pmi" id="tab-perusahaan" className="css-tab-radio" />
          <div className="mt-8 flex justify-center css-pmi-tabs">
            <div className="inline-flex min-w-0 max-w-full items-center justify-center rounded-full h-12 p-1.5 bg-accent border shadow-sm">
              <label htmlFor="tab-individu" className="css-tab-pill">
                <I n="UserRound" className="h-4 w-4 mr-1.5 shrink-0" />
                <span className="min-w-0 truncate"><T k="pmiTabIndividu" /></span>
              </label>
              <label htmlFor="tab-perusahaan" className="css-tab-pill">
                <I n="Building2" className="h-4 w-4 mr-1.5 shrink-0" />
                <span className="min-w-0 truncate"><T k="pmiTabPerusahaan" /></span>
              </label>
            </div>
          </div>
          <div className="css-tab-panel-grid css-pmi-panel-individu mt-10 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PMI_B2C_SERVICES.map((service) => (
              <PmiServiceCard key={service.id} service={service} />
            ))}
          </div>
          <div className="css-tab-panel-grid css-pmi-panel-perusahaan mt-10 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PMI_B2B_SERVICES.map((service) => (
              <PmiServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>

        {/* Legal note */}
        <div className="mt-12 max-w-3xl mx-auto">
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-5 flex items-start gap-3.5">
              <I n="ShieldCheck" className="h-6 w-6 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-foreground/80 leading-relaxed"><T k="pmiLegalNote" /></p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}

function CountryCard({ c }: { c: (typeof PMI_COUNTRIES)[number] }) {
  return (
    <Card className="h-full hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 border-border/70">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-3xl" aria-hidden="true">{c.flag}</span>
          <Badge variant="outline" className="text-[10px] rounded-full border-border/70 text-muted-foreground font-semibold">
            {REGION_LABELS[c.region]}
          </Badge>
        </div>
        <h4 className="mt-3 font-bold text-[15px] leading-tight">{c.name}</h4>
        <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{c.sectors}</p>
        <div className="mt-3 pt-3 border-t border-border/60 space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] text-foreground/70">
            <I n="Banknote" className="h-3.5 w-3.5 text-primary shrink-0" />
            {c.salary}
          </p>
          <p className="flex items-center gap-1.5 text-[11px] text-foreground/70">
            <I n="FileSignature" className="h-3.5 w-3.5 text-primary shrink-0" />
            {c.scheme}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
