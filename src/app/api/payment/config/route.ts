import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { getPaymentConfig } from "@/lib/payment/config";
import { CONTACT } from "@/lib/site";

// ============================================================
// GET /api/payment/config — jalur pembayaran aktif untuk UI checkout
// TIDAK membocorkan kunci rahasia — hanya status & metode tampil.
// ============================================================

export async function GET(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
    const guard = enforceRateLimit(req, "/api/payment/config");
    if (guard) return guard;
  const cfg = getPaymentConfig();
  return NextResponse.json({
    ok: true,
    provider: cfg.provider,
    mode: cfg.mode,
    label: cfg.label,
    methods: cfg.methods,
    manualInfo: cfg.manualInfo || null,
    whatsapp: CONTACT.whatsapp,
  });
}
