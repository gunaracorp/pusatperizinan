import { NextRequest, NextResponse } from "next/server";
import { getPackage } from "@/lib/pricing";
import { resolveAnyService } from "@/lib/service-order";
import { evaluateCoupon, type CouponEvaluation } from "@/lib/coupons";
import { enforceRateLimit } from "@/lib/api-rate-limit";

// ============================================================
// POST /api/coupon/validate — pratinjau kupon (ROADMAP-99 langkah 11)
// Body: { code, items: [paketId/kodeKatalog, ...] } (maks 12 item)
// Harga TIDAK dipercaya dari client — server me-resolve ulang tiap
// item via pricing.ts / service-order.ts (anti-tamper).
// Respons: per-item discount + total + endsAt (untuk countdown UI).
// ============================================================

const MAX_ITEMS = 12;

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/coupon/validate");
  if (guard) return guard;

  try {
    const body = (await req.json().catch(() => null)) as { code?: string; items?: string[] } | null;
    const code = String(body?.code || "");
    const items = (Array.isArray(body?.items) ? body!.items : []).map(String).slice(0, MAX_ITEMS);
    if (!code || items.length === 0) {
      return NextResponse.json({ ok: false, error: "Kode kupon dan minimal 1 layanan wajib dikirim" }, { status: 400 });
    }

    let totalDiscount = 0;
    const perItem: { id: string; discount: number; finalAmount: number }[] = [];
    let first: CouponEvaluation | null = null;

    for (const id of items) {
      let amount = 0;
      let category: import("@/lib/pricing").PaketCategory | undefined;
      let isCatalog = false;

      const pkg = getPackage(id);
      if (pkg) {
        amount = pkg.price;
        category = pkg.category;
      } else {
        const svc = resolveAnyService(id);
        if (!svc) {
          return NextResponse.json(
            { ok: false, error: `Layanan "${id}" tidak dikenal — hapus item itu lalu coba lagi` },
            { status: 400 }
          );
        }
        amount = svc.price;
        isCatalog = true;
      }

      const ev = await evaluateCoupon(code, {
        packageId: id,
        category,
        isCatalog,
        catalogCode: isCatalog ? id : undefined,
        amount,
      });
      if (!first) first = ev;
      if (!ev.ok) {
        return NextResponse.json({
          ok: false,
          reason: ev.reason,
          error: couponErrorText(ev.reason ?? "unknown"),
          remaining: ev.remaining,
          endsAt: ev.endsAt,
        });
      }
      totalDiscount += ev.discount ?? 0;
      perItem.push({ id, discount: ev.discount ?? 0, finalAmount: ev.finalAmount ?? amount });
    }

    return NextResponse.json({
      ok: true,
      code: first?.code,
      label: first?.label,
      perItem,
      totalDiscount,
      endsAt: first?.endsAt,
      remaining: first?.remaining,
    });
  } catch (e) {
    console.error("[coupon/validate] error:", e);
    return NextResponse.json({ ok: false, error: "Gagal memvalidasi kupon" }, { status: 500 });
  }
}

function couponErrorText(reason: string): string {
  switch (reason) {
    case "format":
      return "Format kode kupon tidak valid";
    case "unknown":
      return "Kode kupon tidak dikenal";
    case "inactive":
      return "Kode kupon sudah dinonaktifkan";
    case "not_started":
      return "Kupon belum mulai berlaku";
    case "expired":
      return "Masa berlaku kupon sudah habis";
    case "quota":
      return "Kuota kupon sudah penuh — habis dipakai pengguna lain lebih dulu";
    case "scope":
      return "Kupon tidak berlaku untuk layanan yang dipilih";
    case "min_amount":
      return "Nilai pesanan belum mencapai minimum kupon";
    default:
      return "Kupon tidak dapat diterapkan";
  }
}
