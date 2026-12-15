// ============================================================
// PUSATPERIZINAN.COM — A/B TESTING FRAMEWORK RINGAN
// (ROADMAP-99 langkah 16, v1.51.0 "Navigasi Mobile & Percobaan")
// ------------------------------------------------------------
// Tanpa service eksternal (GrowthBook/Edge Config menyusul bila
// traffic membesar): penetapan varian DETERMINISTIK FNV-1a atas
// UID anonim di localStorage ("pp-uid") + id eksperimen — varian
// stabil lintas muat & lintas halaman, nol flicker acak.
//
// Kontrak pengukuran (melalui trackEvent → GA4):
//   • "ab_view"    { experiment, variant } — sekali per sesi
//   • "ab_convert" { experiment, variant, label } — saat konversi
// Analisis: bandingkan konversi per varian di GA4 Explorations.
// SSR-safe: sebelum mount → kontrol (0) agar tidak ada hydration
// mismatch; varian ditetapkan setelah mount.
// ============================================================

"use client";

import { useEffect, useState } from "react";
import { trackEvent } from "@/components/landing/analytics";

const UID_KEY = "pp-uid";

function fnv1a(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function getUid(): string {
  if (typeof window === "undefined") return "";
  try {
    let uid = window.localStorage.getItem(UID_KEY);
    if (!uid) {
      uid = `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      window.localStorage.setItem(UID_KEY, uid);
    }
    return uid;
  } catch {
    // localStorage diblokir → UID sesi (varian tak stabil lintas muat, tetap terukur).
    return "anon";
  }
}

/** Varian stabil untuk UID sekarang + id eksperimen. `count` = jumlah varian. */
export function abAssign(experiment: string, count = 2): number {
  const uid = getUid();
  return count > 0 ? fnv1a(`${experiment}|${uid}`) % count : 0;
}

/**
 * Hook varian eksperimen. Nilai awal 0 (kontrol) di server & muat
 * pertama (anti hydration mismatch), lalu ditetapkan setelah mount.
 * Event "ab_view" dikirim maksimal sekali per sesi per eksperimen.
 */
export function useAbVariant(experiment: string, count = 2): { variant: number; ready: boolean } {
  const [variant, setVariant] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const assigned = abAssign(experiment, count);
    setVariant(assigned);
    setReady(true);
    const sessionKey = `pp-ab-${experiment}`;
    try {
      if (!window.sessionStorage.getItem(sessionKey)) {
        window.sessionStorage.setItem(sessionKey, String(assigned));
        trackEvent("ab_view", { experiment, variant: assigned });
      }
    } catch {
      trackEvent("ab_view", { experiment, variant: assigned });
    }
  }, [experiment, count]);

  return { variant, ready };
}

/** Panggil saat konversi eksperimen terjadi (mis. lead terkirim). */
export function abConvert(experiment: string, variant: number, label?: string): void {
  trackEvent("ab_convert", { experiment, variant, label: label ?? "" });
}
