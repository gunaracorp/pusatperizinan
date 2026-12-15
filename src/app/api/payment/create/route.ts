import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getPackage, generateOrderNo, normalizeWa, type PaketLayanan } from "@/lib/pricing";
import { resolveAnyService } from "@/lib/service-order";
import { evaluateCoupon, recordCouponUse } from "@/lib/coupons";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { getPaymentConfig } from "@/lib/payment/config";
import { createMidtransTransaction } from "@/lib/payment/midtrans";
import { createTripayTransaction } from "@/lib/payment/tripay";
import { appUrlFromHeaders } from "@/lib/payment/orders";
import { notifyOrder } from "@/lib/notify";

// ============================================================
// POST /api/payment/create — buat order + sesi pembayaran
// Body: { paketId, name, phone, email?, notes?, method?, couponCode? }
// paketId = id paket pricing.ts ATAU kode item katalog
// (BU-XX-NNN / PP-XX-NNN / PP3-XX-NNN — 1.500 layanan).
// Harga SELALU dari server (pricing.ts / service-order.ts) —
// input client tidak dipercaya. Kupon divalidasi server-side
// (langkah 11 ROADMAP-99, anti-tamper — engine di lib/coupons.ts).
// ============================================================

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/payment/create");
  if (guard) return guard;

  try {
    const body = (await req.json().catch(() => null)) as {
      paketId?: string;
      name?: string;
      phone?: string;
      email?: string;
      notes?: string;
      method?: string;
      couponCode?: string;
      referral?: string;
    } | null;

    const rawId = String(body?.paketId || "");
    const pkg = getPackage(rawId);
    let paket: Pick<PaketLayanan, "id" | "name" | "price">;
    let paketCategory: PaketLayanan["category"] | undefined;
    let isCatalog = false;
    if (pkg) {
      paket = pkg;
      paketCategory = pkg.category;
    } else {
      // Kode katalog (1.500 layanan) — resolve harga server-side
      const svc = resolveAnyService(rawId);
      if (!svc) {
        return NextResponse.json({ ok: false, error: "Paket atau kode layanan tidak ditemukan" }, { status: 400 });
      }
      paket = { id: svc.id, name: svc.name, price: svc.price };
      isCatalog = true;
    }

    const name = String(body?.name || "").trim();
    if (name.length < 3 || name.length > 100) {
      return NextResponse.json({ ok: false, error: "Nama wajib diisi (3-100 karakter)" }, { status: 400 });
    }

    const phone = normalizeWa(String(body?.phone || ""));
    if (!phone) {
      return NextResponse.json(
        { ok: false, error: "Nomor WhatsApp tidak valid (contoh: 081234567890)" },
        { status: 400 }
      );
    }

    const email = body?.email ? String(body.email).trim().slice(0, 120) : null;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ ok: false, error: "Format email tidak valid" }, { status: 400 });
    }
    const userNotes = body?.notes ? String(body.notes).trim().slice(0, 500) : null;

    // ---------- REFERRAL (langkah 77 ROADMAP-99, v1.59.0) ----------
    // Kode afiliator yang menangkap klik (?ref=KODE → localStorage pp-ref-v1).
    // Atribusi disimpan di catatan pesanan (TANPA ubah skema — gate hash
    // kontrak lintas-repo); terlihat di panel admin = dasar komisi afiliasi.
    const referral = /^[A-Za-z0-9_-]{3,24}$/.test(String(body?.referral || "")) ? String(body?.referral || "") : null;

    // ---------- KUPON (langkah 11 ROADMAP-99) ----------
    // Ditolak keras bila kode dikirim tapi tidak valid — klien sadar
    // diskonnya tidak masuk, tidak ada "kupon diam-diam diabaikan".
    let couponEval = null as Awaited<ReturnType<typeof evaluateCoupon>> | null;
    const rawCoupon = String(body?.couponCode || "").trim();
    if (rawCoupon) {
      couponEval = await evaluateCoupon(rawCoupon, {
        packageId: paket.id,
        category: paketCategory,
        isCatalog,
        catalogCode: isCatalog ? paket.id : undefined,
        amount: paket.price,
      });
      if (!couponEval.ok) {
        const text: Record<string, string> = {
          format: "Format kode kupon tidak valid",
          unknown: "Kode kupon tidak dikenal",
          inactive: "Kode kupon sudah dinonaktifkan",
          not_started: "Kupon belum mulai berlaku",
          expired: "Masa berlaku kupon sudah habis",
          quota: "Kuota kupon sudah penuh — coba kode lain",
          scope: "Kupon tidak berlaku untuk layanan ini",
          min_amount: "Nilai pesanan belum mencapai minimum kupon",
          no_effect: "Kupon tidak memberi potongan untuk layanan ini",
        };
        return NextResponse.json(
          { ok: false, error: text[couponEval.reason ?? "unknown"] ?? "Kupon tidak dapat diterapkan", reason: couponEval.reason },
          { status: 400 }
        );
      }
    }

    // Harga final = harga server − diskon kupon (server truth).
    const amount = couponEval?.ok ? (couponEval.finalAmount ?? paket.price) : paket.price;
    const notes = [
      userNotes,
      couponEval?.ok ? `Kupon: ${couponEval.code} (−Rp ${(couponEval.discount ?? 0).toLocaleString("id-ID")})` : null,
      referral ? `Ref: ${referral}` : null,
    ]
      .filter(Boolean)
      .join(" · ") || null;

    const cfg = getPaymentConfig();
    const appUrl = appUrlFromHeaders(req.headers);
    const orderNo = generateOrderNo();

    const provider = cfg.provider;
    let paymentMethod: string | null = null;
    let paymentRef: string | null = null;
    let checkoutUrl: string | null = null;
    const expiresAt = new Date(Date.now() + 24 * 3600 * 1000);
    let rawPayload: string | null = null;

    // ---------- MIDTRANS ----------
    if (provider === "midtrans") {
      const snap = await createMidtransTransaction({
        orderNo,
        amount, // harga server − diskon kupon (server truth)
        itemName: paket.name,
        customerName: name,
        customerPhone: phone,
        customerEmail: email || undefined,
        appUrl,
      });
      if (!snap.ok) {
        return NextResponse.json(
          { ok: false, error: `Gagal membuat pembayaran Midtrans: ${snap.error}` },
          { status: 502 }
        );
      }
      paymentRef = snap.token ?? null;
      checkoutUrl = snap.redirectUrl ?? null;
      rawPayload = JSON.stringify({ token: snap.token });
    }

    // ---------- TRIPAY ----------
    else if (provider === "tripay") {
      const method = String(body?.method || "").toUpperCase();
      const allowed = cfg.methods.map((m) => m.code);
      if (!allowed.includes(method)) {
        return NextResponse.json(
          { ok: false, error: "Pilih salah satu metode pembayaran yang tersedia" },
          { status: 400 }
        );
      }
      paymentMethod = method;
      const tp = await createTripayTransaction({
        orderNo,
        amount, // harga server − diskon kupon (server truth)
        itemName: paket.name,
        customerName: name,
        customerPhone: phone,
        customerEmail: email || undefined,
        method,
        appUrl,
      });
      if (!tp.ok) {
        return NextResponse.json(
          { ok: false, error: `Gagal membuat pembayaran Tripay: ${tp.error}` },
          { status: 502 }
        );
      }
      paymentRef = tp.reference ?? null;
      checkoutUrl = tp.checkoutUrl ?? null;
      rawPayload = JSON.stringify({ reference: tp.reference });
    }

    // ---------- DEMO / MANUAL ----------
    // Tidak memanggil gateway — order menunggu konfirmasi (demo-pay / transfer WA).
    if (provider === "demo") {
      paymentMethod = "DEMO";
    }

    const order = await db.order.create({
      data: {
        orderNo,
        serviceId: paket.id,
        serviceName: paket.name,
        amount, // server-side source of truth (sudah dikurangi diskon kupon bila ada)
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        notes,
        provider,
        paymentMethod,
        paymentRef,
        checkoutUrl,
        status: "PENDING",
        rawPayload,
        expiresAt,
      },
    });

    // Kunci kuota kupon hanya setelah order benar-benar tercatat
    // (gagal di sini tidak membatalkan order — kuota tetap berlaku
    // via cache memori sampai tulis ulang berhasil).
    if (couponEval?.ok && couponEval.code) {
      try {
        await recordCouponUse(couponEval.code, order.orderNo);
      } catch (e) {
        console.error("[payment/create] recordCouponUse gagal:", e);
      }
    }

    // Notifikasi "pesanan baru dibuat" (fire-and-forget, tak menahan respons)
    void notifyOrder(
      {
        orderNo: order.orderNo,
        serviceName: order.serviceName,
        amount: order.amount,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        provider: order.provider,
        paymentMethod: order.paymentMethod,
      },
      "PENDING"
    );

    return NextResponse.json({
      ok: true,
      orderNo: order.orderNo,
      provider,
      statusUrl: `/payment/${order.orderNo}`,
      redirectUrl: checkoutUrl, // midtrans: Snap page; tripay: checkout_url
      manualMode: provider === "manual",
      demoMode: provider === "demo",
    });
  } catch (e) {
    console.error("[payment/create] error:", e);
    return NextResponse.json({ ok: false, error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
