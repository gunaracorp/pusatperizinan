// ============================================================
// PUSATPERIZINAN.COM — Stats Bar (BERANDA)
// PERF-17 (v1.84.0): "use client" DIHAPUS — kini SERVER COMPONENT.
//   • Nol JS: tidak ada fetch /api/stats pasca-hidrasi, tidak ada
//     useState/useEffect (kontributor TBT dihapus dari jalur kritis).
//   • Angka memakai nilai FALLBACK yang persis sama dengan nilai
//     jangkar yang selama ini dipakai sebelum respons API tiba —
//     tampilan pertama tidak pernah berubah (CLS 0 terjaga).
//   • Label pakai T() dual-render id+en via CSS [data-lang-if].
// ============================================================

import { Users, FileCheck2, MapPin, Building, ThumbsUp, Zap } from "lucide-react";
import { T, type TKey } from "@/lib/i18n/server-text";

const CLIENTS = 1247;
const PERMITS_PROCESSED = 3890;
const PROVINCES = 38;
const REGENCIES_CITIES = 514;
const SATISFACTION = 98;
const AVG_PROCESSING_HOURS = 24;

function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(".0", "")}rb+`;
  return `${n}`;
}

interface StatItem {
  icon: typeof Users;
  label: TKey;
  value: string;
}

export function StatsBar() {
  const items: StatItem[] = [
    { icon: Users, label: "statClients", value: formatNumber(CLIENTS) },
    { icon: FileCheck2, label: "statPermits", value: formatNumber(PERMITS_PROCESSED) },
    { icon: MapPin, label: "statProvinces", value: `${PROVINCES}` },
    { icon: Building, label: "statCities", value: `${REGENCIES_CITIES}` },
    { icon: ThumbsUp, label: "statSatisfaction", value: `${SATISFACTION}%` },
    { icon: Zap, label: "statAvgTime", value: `${AVG_PROCESSING_HOURS}j` },
  ];

  return (
    <section aria-label="Statistik kepercayaan" className="border-y bg-card/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 divide-x divide-border/60">
          {items.map((item, i) => (
            <div
              key={i}
              /* Entrance CSS murni (fade-up + delay berantai) — tanpa JS,
                 hormat prefers-reduced-motion via media query global */
              className={`animate-fade-up reveal-${i + 1} flex flex-col items-center gap-1.5 py-6 px-3`}
            >
              <item.icon className="h-5 w-5 text-primary mb-0.5" aria-hidden="true" />
              <span className="text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
                {item.value}
              </span>
              <span className="text-xs text-muted-foreground font-medium text-center">
                <T k={item.label} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
