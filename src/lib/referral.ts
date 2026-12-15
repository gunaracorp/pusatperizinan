// ============================================================
// PUSATPERIZINAN.COM — REFERRAL / AFILIASI (client-only)
// (ROADMAP-99 langkah 77, v1.59.0 "Program Afiliasi")
// ------------------------------------------------------------
// Kode afiliator di-tag pada URL (?ref=KODE). Ketika pengunjung
// mendarat, kode disimpan DI PERANGKAT (localStorage pp-ref-v1,
// masa geser 90 hari) dan dikirim otomatis ke /api/payment/create
// saat order — server mencatat atribusi di catatan pesanan.
// ============================================================

"use client";

const KEY = "pp-ref-v1";
/** Masa geser atribusi — standar industri afiliasi. */
export const REF_WINDOW_MS = 90 * 24 * 60 * 60 * 1000;
const REF_RE = /^[A-Za-z0-9_-]{3,24}$/;

export interface RefState {
  code: string;
  ts: number;
}

/** Simpan kode referral (menimpa hanya bila kode BERBEDA — klik terakhir menang antar kode). */
export function setReferral(code: string): boolean {
  if (typeof window === "undefined" || !REF_RE.test(code)) return false;
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ code, ts: Date.now() }));
    return true;
  } catch {
    return false;
  }
}

/** Ambil kode aktif — null bila tidak ada / kedaluwarsa (>90 hari). */
export function getReferral(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as RefState;
    if (!s?.code || !REF_RE.test(s.code)) return null;
    if (Date.now() - s.ts > REF_WINDOW_MS) {
      window.localStorage.removeItem(KEY);
      return null;
    }
    return s.code;
  } catch {
    return null;
  }
}

/** URL afiliator siap-bagikan (dipakai generator di /afiliasi). */
export function affUrl(code: string, path = "/"): string {
  const base = typeof window !== "undefined" ? window.location.origin : "https://pusatperizinan.com";
  const sep = path.includes("?") ? "&" : "?";
  return `${base}${path}${sep}ref=${encodeURIComponent(code)}`;
}
