import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { unsubscribeOnboarding } from "@/lib/onboarding";

// ============================================================
// GET /api/unsubscribe?e=<email> — berhenti kursus 1 klik
// (langkah 18 ROADMAP-99, Task 97 — janji UI EmailCourse:
// "berhenti kapan saja dengan 1 klik")
//
// Prinsip:
//   • Link ini tertanam di footer SETIAP email kursus — GET sederhana
//     yang bisa diklik dari email mana pun.
//   • ANTI USER-ENUMERATION: respons selalu redirect sukses ke
//     /berhenti-kursus?ok=1, APA PUN emailnya — halaman tak membocorkan
//     apakah email terdaftar atau tidak.
//   • Antrean dihormati seketika: sweep berikutnya melewati subscriber
//     yang sudah berhenti (planSweep menyaring entry.unsub).
//   • Tier rate-limit "read" (terdaftar di api-rate-limit.ts).
// ============================================================

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function GET(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/unsubscribe");
  if (guard) return guard;

  const e = (req.nextUrl.searchParams.get("e") ?? "").trim();
  if (EMAIL_RE.test(e)) {
    // Hasil diabaikan: email tak dikenal → tetap tampil halaman sukses
    // (anti user-enumeration).
    await unsubscribeOnboarding(e).catch(() => false);
  }
  return NextResponse.redirect(new URL("/berhenti-kursus?ok=1", req.nextUrl), 307);
}
