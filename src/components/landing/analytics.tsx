"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { hasAnalyticsConsent, CONSENT_EVENT } from "@/lib/consent";

// ============================================================
// PUSATPERIZINAN.COM — GA4 + MICROSOFT CLARITY (ROADMAP-99 langkah 4)
// Aktif HANYA bila: (1) env terisi, DAN (2) pengunjung memberi
// persetujuan cookie (langkah 72, UU PDP — fail-closed: tanpa
// keputusan → script pihak ketiga TIDAK dimuat).
//   NEXT_PUBLIC_GA_ID       = "G-XXXXXXXXXX"  → GA4 (gtag.js)
//   NEXT_PUBLIC_CLARITY_ID  = 10 karakter alfanumerik (project ID)
//                             → Microsoft Clarity (heatmap + session recording, gratis)
// Konfigurasi event konversi disarankan:
//   - whatsapp_click  (semua tautan wa.me — termasuk FloatingWhatsApp langkah 5)
//   - lead_submit     (form konsultasi)
//   - chat_message    (AI chat RIZKI)
// Lihat docs/SEARCH-CONSOLE-ANALYTICS.md + docs/CHECKLIST-KREDENSIAL-LANGKAH-1-2.md
// ============================================================

export function Analytics() {
  // Fallback hardcode menjamin GA tetap aktif (setelah consent) walau
  // .env tidak ikut saat deploy — dipindah dari layout (langkah 72).
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-KMZRQJQXCB";
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;
  const gaOk = !!gaId && /^G-[A-Z0-9]{8,}$/.test(gaId);
  // Project ID Clarity: 10 karakter alfanumerik (mis. "abcdefghij").
  const clarityOk = !!clarityId && /^[a-z0-9]{10,12}$/i.test(clarityId);
  const scriptsOk = gaOk || clarityOk;

  // Consent gating (langkah 72): mulai dari keputusan tersimpan,
  // lalu ikuti perubahan live (banner "Terima Semua" tanpa reload).
  // Hooks dipanggil TANPA syarat (aturan hooks) — early return setelahnya.
  const [consented, setConsented] = useState<boolean | null>(null);
  useEffect(() => {
    setConsented(hasAnalyticsConsent());
    const onUpdate = () => setConsented(hasAnalyticsConsent());
    window.addEventListener(CONSENT_EVENT, onUpdate);
    return () => window.removeEventListener(CONSENT_EVENT, onUpdate);
  }, []);

  // Env tidak terisi → tanpa script (PERF: nol beban pihak ketiga).
  if (!scriptsOk) return null;
  // null = masih membaca localStorage — jangan render script apa pun (fail-closed).
  if (!consented) return null;

  return (
    <>
      {gaOk && (
        <>
          {/* PERF-10 dipertahankan: lazyOnload agar TBT/LCP tetap bersih;
              data layer stub di <head> mengantre event lebih dulu. */}
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="lazyOnload"
          />
          <Script id="ga4-init" strategy="lazyOnload">
            {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}', { anonymize_ip: true });
        `}
          </Script>
        </>
      )}
      {clarityOk && (
        // Snippet resmi Microsoft Clarity — strategy lazyOnload agar
        // tidak menggeser LCP; heatmap & recording mengalir tanpa setup tambahan.
        <Script id="ms-clarity" strategy="lazyOnload">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityId}");`}
        </Script>
      )}
    </>
  );
}

/** Helper event tracking — aman dipanggil walau GA belum aktif (mengantre di dataLayer stub). */
export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as { gtag?: (...args: unknown[]) => void };
  w.gtag?.("event", name, params);
}
