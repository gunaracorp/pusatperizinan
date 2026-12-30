// ============================================================
// PUSATPERIZINAN.COM — FAQ Section (BERANDA)
// PERF-17 (v1.84.0): "use client" DIHAPUS + Radix Accordion DIGANTI
// <details>/<summary> NATIVE:
//   • Nol JS: accordion bekerja tanpa hydrasi (dan tanpa JS apa pun).
//   • Radix @radix-ui/react-accordion + runtime-nya keluar dari chunk
//     beranda (kontributor Script Evaluation PSI 2.068 ms).
//   • SEO iden — konten Q&A tetap di HTML sejak render pertama.
//   • UI identik: kartu border, chevron berputar via group-open:,
//     open:border-primary + open:shadow-md.
// Judul pakai T() dual-render id+en via CSS (server-text.tsx).
// ============================================================

import Link from "next/link";
import { I } from "@/components/icons/icons";
import { Badge } from "@/components/ui/badge";
import { FAQS } from "@/lib/landing-data";
import { T } from "@/lib/i18n/server-text";
import { faqUiT } from "@/lib/faq-data";

export function Faq() {
  // Tombol "Lihat semua FAQ" memakai string i18n halaman /faq —
  // dual-render id+en tanpa JS (fallback bahasa lain → teks id).
  const viewAllHref = "/faq";
  const viewAllId = faqUiT("id", "allFaqCta");
  const viewAllEn = faqUiT("en", "allFaqCta") || viewAllId;

  return (
    <section id="faq" className="cv-fold py-20 md:py-28 scroll-mt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <Badge variant="outline" className="rounded-full border-primary/30 bg-primary/5 text-primary font-semibold px-4 py-1">
            FAQ
          </Badge>
          <h2 className="mt-5 text-3xl md:text-4xl font-extrabold tracking-tight">
            <T k="faqT1"/> <span className="text-gradient-brand"><T k="faqTHigh"/></span>
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            <T k="faqSub"/>
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {FAQS.map((faq, i) => (
            <details
              key={i}
              className="group border border-border/70 rounded-xl px-5 bg-card open:border-primary/30 open:shadow-md transition-all"
            >
              <summary className="flex w-full items-center justify-between gap-4 cursor-pointer list-none text-left font-semibold text-[15px] py-4 hover:text-primary [&::-webkit-details-marker]:hidden">
                {faq.q}
                <I n="ChevronDown"
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="text-sm text-muted-foreground leading-relaxed pb-5">
                {faq.a}
              </p>
            </details>
          ))}
        </div>

        {/* CTA ke halaman FAQ pusat (51 Q&A, pencarian, 10 kategori) */}
        <div className="mt-10 text-center">
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/5 px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
          >
            <span data-lang-if="id">{viewAllId}</span>
            <span data-lang-if="en">{viewAllEn}</span>
            <I n="ArrowRight" className="h-4 w-4 rtl:rotate-180" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
