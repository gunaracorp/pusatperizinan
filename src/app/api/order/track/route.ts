import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";

// ============================================================
// GET /api/order/track?no=INV-YYYYMMDD-XXXXXX — timeline publik
// (langkah 15 ROADMAP-99 — progress tracker, halaman /lacak)
//
// Model kepercayaan = halaman /payment/[orderNo]: nomor pesanan
// berfungsi sebagai token akses (cuid2 + tanggal + urutan — sulit
// ditebak); halaman noindex. Timeline = data server NYATA:
// createdAt (dibuat), paidAt (lunas) + deret OrderEvent admin.
// Tidak ada progres yang dibuat-buat di sisi client.
// ============================================================

export async function GET(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/order/track");
  if (guard) return guard;

  try {
    const no = req.nextUrl.searchParams.get("no")?.trim() || "";
    if (!no) {
      return NextResponse.json({ success: false, error: "Nomor pesanan wajib diisi" }, { status: 400 });
    }

    const order = await db.order.findUnique({ where: { orderNo: no } });
    if (!order) {
      return NextResponse.json({ success: false, error: "Pesanan tidak ditemukan — periksa nomor pesanan" }, { status: 404 });
    }

    const events = await db.orderEvent.findMany({
      where: { orderNo: no },
      orderBy: { createdAt: "asc" },
      take: 100,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          order: {
            orderNo: order.orderNo,
            serviceName: order.serviceName,
            amount: order.amount,
            customerName: order.customerName,
            status: order.status,
            createdAt: order.createdAt,
            paidAt: order.paidAt,
          },
          events: events.map((e) => ({
            stage: e.stage,
            message: e.message,
            actor: e.actor,
            createdAt: e.createdAt,
          })),
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("[order/track] GET error:", e);
    return NextResponse.json({ success: false, error: "Gagal memuat progres" }, { status: 500 });
  }
}
