// ============================================================
// PUSATPERIZINAN.COM — Jangkauan Nasional (SERVER, PERF-18 v1.85.0)
// ============================================================
// "use client" DIHAPUS. SEMUA 38 provinsi kini server-rendered (SEO:
// sebelumnya filter client menyembunyikan 30 provinsi dari HTML).
// Filter pulau tetap tersedia penuh di halaman /wilayah. Reveal
// dilepas; ikon via sprite <use>.
// ============================================================

import { I } from "@/components/icons/icons";
import { T, TR } from "@/lib/i18n/server-text";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  PROVINCES,
  TOTAL_PROVINCES,
  TOTAL_KABKOTA,
} from "@/lib/coverage-data";

const BIG_STATS = [
  { icon: "MapPinned", value: `${TOTAL_PROVINCES}`, label: "Provinsi Seluruh Indonesia" },
  { icon: "Building", value: `${TOTAL_KABKOTA}`, label: "Kabupaten & Kota Terjangkau" },
  { icon: "Clock", value: "3", label: "Zona Waktu (WIB-WIT)" },
  { icon: "Wifi", value: "100%", label: "Proses Online + Kurir Dokumen" },
];

export function CoverageSection() {
  return (
    <section id="jangkauan" className="cv-fold py-20 md:py-28 scroll-mt-20 bg-secondary/30" aria-label="Jangkauan nasional">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
            <I n="Globe" className="h-3.5 w-3.5 mr-1.5" />
            <T k="navCoverage" />
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <TR k="coverageT1" map={{ n: TOTAL_PROVINCES }} />{" "}
            <span className="text-gradient-brand"><TR k="coverageTHigh" map={{ n: TOTAL_KABKOTA }} /></span>{" "}
            <T k="coverageT2" />
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            <T k="coverageSub" />
          </p>
        </div>

        {/* Big stats */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {BIG_STATS.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-border/70 bg-card p-5 flex items-center gap-4"
            >
              <div className="h-11 w-11 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <I n={s.icon} className="h-5.5 w-5.5" />
              </div>
              <div>
                <p className="text-2xl font-extrabold tracking-tight tabular-nums leading-none">{s.value}</p>
                <p className="text-xs text-muted-foreground font-medium mt-1">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Province cards — SEMUA provinsi, tanpa filter JS */}
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROVINCES.map((province) => (
            <Card key={province.name} className="h-full border-border/70 hover:border-primary/30 hover:shadow-lg transition-all">
              <CardContent className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-[15px]">{province.name}</h3>
                  <Badge variant="outline" className="rounded-full text-[10px] font-semibold border-primary/25 text-primary shrink-0">
                    {province.island}
                  </Badge>
                </div>
                <p className="mt-2.5 text-[12.5px] text-muted-foreground leading-relaxed">{province.note}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {province.majors.map((city) => (
                    <span
                      key={city}
                      className="rounded-md bg-secondary/70 px-2 py-1 text-[11px] font-medium text-foreground/75"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/10 via-primary/5 to-gold/10 p-6">
          <p className="text-sm sm:text-base text-foreground/85 font-medium text-center sm:text-left">
            Kota Anda tidak tercantum? <strong className="text-foreground">{TOTAL_KABKOTA} kabupaten/kota</strong> kami
            layani semua — cukup sebutkan lokasi Anda saat konsultasi.
          </p>
          <a
            href="/konsultasi"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-md shadow-primary/25 hover:shadow-primary/40 transition-shadow"
          >
            Konsultasi Kota Saya
            <I n="ChevronRight" className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
