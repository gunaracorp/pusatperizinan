// ============================================================
// PUSATPERIZINAN.COM — Final CTA (SERVER, PERF-18 v1.85.0)
// ============================================================
// "use client" DIHAPUS: form lead akhir halaman kini FORM HTML NATIVE
// POST /api/leads/form → redirect 303 /terima-kasih (konversi sama,
// nol JS). Radix Select → <select> native bergaya sama (forced reflow
// 110 ms pada PSI 30/12 hilang dari jalur kritis). Teks via T().
// ============================================================

import { I } from "@/components/icons/icons";
import { T, L } from "@/lib/i18n/server-text";
import { SECTORS, WHATSAPP_NUMBER, WHATSAPP_DISPLAY } from "@/lib/landing-data";

export function FinalCta() {
  return (
    <section id="konsultasi" className="cv-fold py-20 md:py-28 scroll-mt-20 hero-gradient">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left copy */}
          <div>
            <span className="inline-block rounded-full bg-primary text-primary-foreground text-xs font-bold px-4 py-1.5 shadow-md shadow-primary/25">
              <T k="ctaBadge" />
            </span>
            <h2 className="mt-5 text-3xl md:text-[2.75rem] font-extrabold tracking-tight leading-[1.12]">
              <T k="ctaT1" />
              <br />
              <span className="text-gradient-brand"><T k="ctaTHigh" /></span>
            </h2>
            <p className="mt-5 text-lg text-muted-foreground leading-relaxed">
              <T k="ctaSub" />
            </p>

            <div className="mt-8 space-y-4">
              {[
                { icon: "Clock", title: "Respons < 15 Menit", desc: "Di jam kerja, konsultan senior langsung membalas WA Anda." },
                { icon: "CalendarClock", title: "Jadwal Fleksibel", desc: "Konsultasi via WA, Zoom, atau datang ke kantor — Anda pilih." },
                { icon: "Zap", title: "Langsung Roadmap", desc: "Selesai konsultasi, Anda dapat roadmap izin + estimasi biaya tertulis." },
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3.5">
                  <div className="h-10 w-10 shrink-0 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <I n={item.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-bold text-[15px]">{item.title}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct contact buttons */}
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  "Halo PusatPerizinan! Saya ingin konsultasi gratis untuk usaha saya."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-shine inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full font-bold text-primary-foreground bg-primary shadow-lg shadow-primary/25 hover:shadow-xl transition-shadow"
              >
                <I n="MessageCircle" className="h-5 w-5" />
                <T k="ctaWaBtn" />
              </a>
              <a
                href={`tel:+${WHATSAPP_NUMBER}`}
                className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full font-bold border border-border bg-background hover:bg-accent transition-colors"
              >
                <I n="PhoneCall" className="h-5 w-5" />
                {WHATSAPP_DISPLAY}
              </a>
            </div>
          </div>

          {/* Right form card — NATIVE HTML FORM */}
          <div className="rounded-2xl border border-primary/20 bg-card text-card-foreground shadow-2xl shadow-primary/10">
            <div className="p-6 md:p-8">
              <h3 className="text-xl font-bold"><T k="ctaFormTitle" /></h3>
              <p className="text-sm text-muted-foreground mt-1.5">
                <T k="ctaFormSub" />
              </p>

              {/* Task 109: anotasi WebMCP utk agent pengisi form. */}
              <form
                action="/api/leads/form"
                method="post"
                className="mt-6 space-y-4"
                toolname="request_perizinan_consultation"
                tooldescription="Form konsultasi/lead akhir halaman: kirim nama, WhatsApp & kebutuhan izin — dijadwalkan maksimal 24 jam."
              >
                <input type="hidden" name="source" value="final-cta" />
                <div className="space-y-1.5">
                  <label htmlFor="cta-name" className="text-sm font-medium leading-none">
                    <T k="labelName" />
                  </label>
                  <input
                    id="cta-name"
                    name="name"
                    placeholder="cth: Budi Santoso"
                    required
                    minLength={2}
                    className="flex h-11 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cta-wa" className="text-sm font-medium leading-none">
                    <T k="labelWa" />
                  </label>
                  <input
                    id="cta-wa"
                    name="whatsapp"
                    type="tel"
                    inputMode="tel"
                    placeholder="cth: 0812 3456 7890"
                    required
                    className="flex h-11 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="cta-sector" className="text-sm font-medium leading-none">
                    <T k="labelSector" />
                  </label>
                  <div className="relative">
                    <select
                      id="cta-sector"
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
                  <label htmlFor="cta-desc" className="text-sm font-medium leading-none">
                    <T k="labelDesc" />
                  </label>
                  <textarea
                    id="cta-desc"
                    name="businessDesc"
                    rows={3}
                    placeholder="cth: Usaha saya 2 tahun berjalan tanpa badan hukum, mau ikut tender pemerintah..."
                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full h-12 rounded-xl font-bold text-base text-primary-foreground bg-primary shadow-lg shadow-primary/25 hover:shadow-xl transition-shadow inline-flex items-center justify-center gap-2"
                >
                  <T k="ctaSubmit" />
                </button>
                <p className="text-[11px] text-center text-muted-foreground flex items-center justify-center gap-1.5">
                  <I n="ShieldCheck" className="h-3.5 w-3.5 text-primary" />
                  <T k="ctaPrivacy" />
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
