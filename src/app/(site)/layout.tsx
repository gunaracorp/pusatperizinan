import { Analytics } from "@/components/landing/analytics";
import { FloatingWhatsApp } from "@/components/landing/floating-whatsapp";
import { ActivityFeed } from "@/components/landing/activity-feed";
import { CookieConsent } from "@/components/landing/cookie-consent";
import { BottomNav } from "@/components/landing/bottom-nav";
import { SwRegister } from "@/components/seo/sw-register";
import { RefCapture } from "@/components/seo/ref-capture";
import { ScrollProgress } from "@/components/seo/scroll-progress";
import VitalsReporter from "@/components/seo/vitals-reporter";
import { WebMcpTools } from "@/components/webmcp/webmcp-tools";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "@/lib/i18n/language-provider";

// ============================================================
// PUSATPERIZINAN.COM — Layout grup (site) [PERF-18, v1.85.0]
// ============================================================
// Seluruh halaman UI SELAIN beranda kini berada di route group (site)/
// (URL tidak berubah — route group tidak menambah segmen path). Layout
// ini memuat SATU-SATUNYA tempat komponen client sitewide hidup:
// LanguageProvider (i18n 30 bahasa), Analytics (GA4 di belakang
// persetujuan UU PDP), CookieConsent, BottomNav, FloatingWhatsApp,
// ActivityFeed, ScrollProgress, SwRegister, RefCapture, WebMcpTools,
// VitalsReporter, Toaster.
//
// Beranda (src/app/page.tsx) TIDAK lagi melewati layout ini → nol
// komponen client, nol hidrasi, nol chunk React di jalur kritis
// beranda (PERF-18 — target PSI 100). Fitur setara di beranda kini
// vanilla server-rendered + inline script mikro (lihat page.tsx).
// ============================================================

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <ScrollProgress />
      {children}
      <Analytics />
      <VitalsReporter />
      <Toaster />
      {/* ROADMAP-99 langkah 5: Floating WhatsApp CTA sitewide —
          komponen menyembunyikan dirinya di /, /admin, /webmaster,
          /checkout. */}
      <FloatingWhatsApp />
      {/* ROADMAP-99 langkah 46: Live activity feed (data nyata
          ter-anonimkan; sembunyi di /, /admin, /webmaster, /checkout). */}
      <ActivityFeed />
      {/* ROADMAP-99 langkah 72: banner persetujuan cookie UU PDP —
          keputusan pengunjung menentukan pemuatan analytics. */}
      <CookieConsent />
      {/* ROADMAP-99 langkah 60: bottom navigation mobile (sembunyi
          sendiri di /checkout, /admin, /webmaster). */}
      <BottomNav />
      {/* ROADMAP-99 langkah 57: PWA offline shell — SW hanya
          terdaftar di production build. */}
      <SwRegister />
      {/* ROADMAP-99 langkah 77: tangkap ?ref=KODE afiliator —
          atribusi 90 hari di perangkat, tak merender apa pun. */}
      <RefCapture />
      {/* Task 109 (v1.76.0 "Kilat"): WebMCP — daftarkan tool baca-saja
          HANYA bila browser mendukung navigator.modelContext; browser
          lain no-op total (progressive enhancement, tanpa console error). */}
      <WebMcpTools />
    </LanguageProvider>
  );
}
