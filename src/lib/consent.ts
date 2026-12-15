// ============================================================
// PUSATPERIZINAN.COM — KEPATUHAN COOKIE UU PDP (langkah 72, v1.49.0)
// ------------------------------------------------------------
// Helpers consent sisi-client untuk banner cookie. Keputusan disimpan
// di localStorage (bukan cookie — justru untuk menghindari cookie
// non-esensial sebelum ada persetujuan; konsisten dengan prinsip
// minimalis UU 27/2022 Pasal 20 tentang persetujuan pemrosesan PII).
//
// Kontrak:
//   • Tanpa keputusan → analytics JANGAN dimuat (fail-closed).
//   • "essential" (tolak) → hanya penyimpanan teknis yang mutlak
//     dibutuhkan fungsionalitas (keranjang, preferensi bahasa).
//   • "granted" (terima) → GA4 + Microsoft Clarity dimuat lazy.
//   • Perubahan keputusan → CustomEvent CONSENT_EVENT (Analytics
//     mendengarkan dan memuat script tanpa reload halaman).
// ============================================================

export type ConsentDecision = "granted" | "essential";

export const CONSENT_STORAGE_KEY = "pp-consent-v1";
export const CONSENT_EVENT = "pp-consent-change";

export function readConsent(): ConsentDecision | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return v === "granted" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  return readConsent() === "granted";
}

/** Simpan keputusan + umumkan ke seluruh tab/halaman (event). */
export function writeConsent(decision: ConsentDecision): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, decision);
  } catch {
    // localStorage penuh/diblokir — keputusan tetap hidup via event
    // untuk sesi ini; pengunjung diminta lagi di muat berikutnya.
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: decision }));
}
