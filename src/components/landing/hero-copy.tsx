// ============================================================
// PUSATPERIZINAN.COM — Hero Copy (kolom kiri hero, SERVER COMPONENT)
// PERF-17 (v1.84.0): teks above-the-fold dipindah dari Hero (client)
// ke server component — nol JS hydrasi untuk H1/subjudul LCP/bullet/
// bukti sosial. Diteruskan ke <Hero copy={...}/> sebagai prop ReactNode
// (pola RSC: server component sebagai children/prop dari parent server).
//
// Aturan LCP (pelajaran PERF-14/16 yang tetap dijaga):
//   • Subjudul <p> (elemen LCP) 100% STATIS tanpa animasi.
//   • H1 memakai .animate-rise (transform-only, opacity tetap 1).
//   • Bullet & bukti sosial tetap fade-up delay berantai (CSS murni).
// Teks pakai T() dual-render id+en via CSS [data-lang-if].
// ============================================================

import {
  ShieldCheck,
  Clock,
  BadgeCheck,
  Star,
} from "lucide-react";
import { T } from "@/lib/i18n/server-text";

export function HeroCopy() {
  return (
    <div className="max-w-xl">
      <div
        className="animate-rise inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-semibold text-primary mb-6"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
        </span>
        <T k="heroBadge" />
      </div>

      <h1
        className="animate-rise text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight leading-[1.1] text-foreground"
      >
        <T k="heroTitle1" /> <span className="text-gradient-brand"><T k="heroHigh1" /></span>,
        <br />
        <T k="heroTitle2" /> <span className="relative inline-block"><T k="heroHigh2" />
          <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 120 10" fill="none" aria-hidden="true">
            <path d="M2 8C30 2 90 2 118 8" stroke="oklch(0.769 0.16 70.08)" strokeWidth="3.5" strokeLinecap="round"/>
          </svg>
        </span>
      </h1>

      {/* Elemen LCP — SEPENUHNYA STATIS tanpa animasi (PERF-16) */}
      <p className="mt-6 text-lg text-muted-foreground leading-relaxed">
        <T k="heroSubtitle" />
      </p>

      <ul className="mt-8 space-y-3.5">
        {[
          { icon: Clock, text: <T k="heroBullet1" /> },
          { icon: ShieldCheck, text: <T k="heroBullet2" /> },
          { icon: BadgeCheck, text: <T k="heroBullet3" /> },
        ].map((item, i) => (
          <li
            key={i}
            className="animate-rise flex items-start gap-3"
            style={{ ["--rise" as string]: "20px", animationDelay: `${0.3 + i * 0.08}s` }}
          >
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <item.icon className="h-3.5 w-3.5" />
            </span>
            <span className="text-[15px] text-foreground/85">{item.text}</span>
          </li>
        ))}
      </ul>

      {/* Mini social proof — baris penutup koreografi */}
      <div
        className="animate-rise mt-8 flex items-center gap-4"
        style={{ animationDelay: "0.55s" }}
      >
        <div className="flex -space-x-2.5">
          {["RK", "BS", "AW", "HG"].map((initials, i) => (
            <div
              key={i}
              className="h-9 w-9 rounded-full border-2 border-white dark:border-card bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-[10px] font-bold text-white"
            >
              {initials}
            </div>
          ))}
          <div className="h-9 w-9 rounded-full border-2 border-white dark:border-card bg-gold flex items-center justify-center text-[9px] font-bold text-gold-foreground">
            +1.2k
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1" role="img" aria-label="Rating 4.9 dari 5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            ))}
            <span className="text-sm font-bold ml-1">4.9</span>
          </div>
          <p className="text-xs text-muted-foreground"><T k="heroReviews" /></p>
        </div>
      </div>
    </div>
  );
}
