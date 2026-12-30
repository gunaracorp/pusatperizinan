// ============================================================
// PUSATPERIZINAN.COM — HERO SERVER (PERF-18, v1.85.0)
// ============================================================
// Replika Hero client (hero.tsx) dalam bentuk SERVER COMPONENT murni.
// Form lead kini FORM HTML NATIVE: POST /api/leads/form (urlencoded)
// → server memvalidasi & mencatat lead yang sama → redirect 303 ke
// /terima-kasih. Nol JS: tidak ada useState, toast, atau Radix Select
// (sumber forced reflow 110 ms pada PSI 30/12). <select> native
// bergaya sama (appearance-none + chevron). Fallback anti-hangus tetap
// ada: action memakai /api/leads/form; jika API gagal, halaman error
// form menyediakan tautan WhatsApp (lihat route-nya).
// Teks via T() dual-render id+en; kolom kiri tetap <HeroCopy/> (RSC).
// ============================================================

import { I } from "@/components/icons/icons";
import { T, L } from "@/lib/i18n/server-text";
import { SECTORS } from "@/lib/landing-data";
import type { ReactNode } from "react";

const PACKAGES = ["UMKM", "Bisnis", "Enterprise", "Belum tahu"];

export function HeroServer({ copy }: { copy: ReactNode }) {
  return (
    <section id="beranda" className="hero-gradient pattern-grid relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
      {/* Ambient aurora — zamarud & emas, drift super-halus (transform-only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-emerald-400/25 opacity-25 blur-3xl"
        style={{ animation: "aurora-drift 22s ease-in-out infinite alternate" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -right-40 h-[520px] w-[520px] rounded-full bg-amber-300/20 opacity-20 blur-3xl"
        style={{ animation: "aurora-drift 28s ease-in-out -11s infinite alternate" }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
          {/* Left: Copy — SERVER COMPONENT (hero-copy.tsx) */}
          {copy}

          {/* Right: Lead Form — NATIVE HTML FORM (nol JS) */}
          <div className="animate-rise relative" style={{ animationDelay: "0.3s" }}>
            {/* Floating decorative cards */}
            <div className="card-lift absolute -top-6 -left-4 md:-left-10 glass-card rounded-xl shadow-lg px-4 py-3 animate-float hidden sm:flex items-center gap-2.5 z-10">
              <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <I n="FileCheck" className="h-4.5 w-4.5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-bold leading-none">NIB Terbit</p>
                <p className="text-[10px] text-muted-foreground mt-1">Hari ini • 12:40 WIB</p>
              </div>
              <I n="CircleCheck" className="h-4 w-4 text-primary" />
            </div>

            <div className="card-lift absolute -bottom-5 -right-2 md:-right-6 glass-card rounded-xl shadow-lg px-4 py-3 animate-float-delayed hidden sm:flex items-center gap-2.5 z-10">
              <div className="h-9 w-9 rounded-lg bg-gold/15 flex items-center justify-center">
                <I n="Leaf" className="h-4.5 w-4.5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs font-bold leading-none">Sertifikat Halal</p>
                <p className="text-[10px] text-muted-foreground mt-1">Kuliner • Surabaya</p>
              </div>
              <I n="CircleCheck" className="h-4 w-4 text-amber-600" />
            </div>

            <div className="card-lift relative glass-card rounded-2xl shadow-xl shadow-primary/5 p-6 md:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold"><T k="formTitle" /></h2>
                  <p className="text-sm text-muted-foreground mt-1"><T k="formSubtitle" /></p>
                </div>
                <div className="hidden sm:block text-right shrink-0">
                  <p className="text-2xl font-extrabold text-primary"><T k="labelFree" /></p>
                  <p className="text-[10px] text-muted-foreground line-through">Rp 650rb</p>
                </div>
              </div>

              {/* Task 109: anotasi WebMCP utk agent pengisi form — deskripsi
                  jujur sesuai fungsi form (bukan tool palsu). Form native:
                  agent pengisi form HTML pun bisa mengirim tanpa JS. */}
              <form
                action="/api/leads/form"
                method="post"
                className="mt-6 space-y-4"
                toolname="request_perizinan_consultation"
                tooldescription="Form konsultasi gratis: kirim nama, nomor WhatsApp, jenis usaha & deskripsi kebutuhan izin — tim konsultan menghubungi balik maksimal 24 jam."
              >
                <input type="hidden" name="source" value="hero" />
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="hero-name" className="text-sm font-medium leading-none">
                      <T k="labelName" />
                    </label>
                    <input
                      id="hero-name"
                      name="name"
                      placeholder="cth: Budi Santoso"
                      required
                      minLength={2}
                      className="flex h-11 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="hero-wa" className="text-sm font-medium leading-none">
                      <T k="labelWa" />
                    </label>
                    <input
                      id="hero-wa"
                      name="whatsapp"
                      type="tel"
                      inputMode="tel"
                      placeholder="cth: 0812 3456 7890"
                      required
                      className="flex h-11 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="hero-sector" className="text-sm font-medium leading-none">
                      <T k="labelSector" />
                    </label>
                    <div className="relative">
                      <select
                        id="hero-sector"
                        name="businessType"
                        className="flex h-11 w-full appearance-none rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        <option value=""><T k="phSector" /></option>
                        {SECTORS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <I n="ChevronDown" className="h-4 w-4 opacity-50 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="hero-package" className="text-sm font-medium leading-none">
                      <T k="labelNeed" />
                    </label>
                    <div className="relative">
                      <select
                        id="hero-package"
                        name="package"
                        defaultValue="Belum tahu"
                        className="flex h-11 w-full appearance-none rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                      >
                        {PACKAGES.map((p) => (
                          <option key={p} value={p}>
                            {p === "Belum tahu" ? <T k="pkgNotSure" /> : `${p}`}
                          </option>
                        ))}
                      </select>
                      <I n="ChevronDown" className="h-4 w-4 opacity-50 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="hero-desc" className="text-sm font-medium leading-none">
                    <T k="labelDesc" />
                  </label>
                  <textarea
                    id="hero-desc"
                    name="businessDesc"
                    rows={2}
                    placeholder="cth: Saya mau buka kafe di Bandung, sudah punya tempat, belum punya badan usaha..."
                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="btn-shine w-full h-12 rounded-xl font-bold text-base text-primary-foreground bg-primary shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow inline-flex items-center justify-center gap-2"
                >
                  <L id="Konsultasi Gratis — Kirim Sekarang" en="Free Consultation — Send Now" />
                  <I n="ChevronDown" className="h-5 w-5 rotate-[-90deg]" />
                </button>

                <p className="text-[11px] text-center text-muted-foreground flex items-center justify-center gap-1.5">
                  <I n="ShieldCheck" className="h-3.5 w-3.5 text-primary" />
                  <T k="privacyNote" />
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
