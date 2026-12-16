import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/client-auth";

// ============================================================
// GET /api/portal/me — profil + riwayat pesanan klien (langkah 51)
// Sesi = cookie httpOnly; pesanan dicocokkan dari Order.customerPhone
// (terindeks) — satu akun menampung SEMUA layanan yang pernah dipesan
// dengan nomor itu. Tier rate-limit: read.
// ============================================================

export async function GET(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/portal/me");
  if (guard) return guard;

  try {
    const user = await currentUser(req.cookies.get("pp_client_token")?.value);
    if (!user) {
      return NextResponse.json({ success: false, error: "Belum masuk" }, { status: 401 });
    }

    const orders = await db.order.findMany({
      where: { customerPhone: String(user.phone) },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const events = orders.length
      ? await db.orderEvent.findMany({
          where: { orderNo: { in: orders.map((o) => String(o.orderNo)) } },
          orderBy: { createdAt: "asc" },
          take: 500,
        })
      : [];

    return NextResponse.json({
      success: true,
      data: {
        user: { id: user.id, phone: user.phone, name: user.name },
        orders: orders.map((o) => ({
          ...o,
          events: events.filter((e) => String(e.orderNo) === String(o.orderNo)),
        })),
      },
    });
  } catch (err) {
    console.error("[portal/me]", err);
    return NextResponse.json({ success: false, error: "Gagal memuat data" }, { status: 500 });
  }
}
