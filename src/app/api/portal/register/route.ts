import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";
import { CLIENT_COOKIE, createSession, hashPassword, normalizePhone } from "@/lib/client-auth";

// ============================================================
// POST /api/portal/register — daftar akun portal klien (langkah 51)
// { name, phone, password } → buat ClientUser + cookie sesi 30 hari.
// Phone dinormalisasi ke 62xxx (sama dgn Order.customerPhone) sehingga
// semua pesanan dengan nomor itu otomatis muncul di portal.
// Password minimal 8 karakter, di-hash scrypt (tanpa dependency).
// Tier rate-limit: write (ketat).
// ============================================================

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/portal/register");
  if (guard) return guard;

  try {
    const body = await req.json().catch(() => null);
    const name = String(body?.name ?? "").trim();
    const phoneRaw = String(body?.phone ?? "").trim();
    const password = String(body?.password ?? "");

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json({ success: false, error: "Nama wajib diisi (2-80 karakter)" }, { status: 400 });
    }
    const phone = normalizePhone(phoneRaw);
    if (!phone) {
      return NextResponse.json({ success: false, error: "Nomor WhatsApp tidak valid — contoh: 0812-3456-7890" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ success: false, error: "Password minimal 8 karakter" }, { status: 400 });
    }

    const existing = await db.clientUser.findUnique({ where: { phone } });
    if (existing) {
      return NextResponse.json({ success: false, error: "Nomor ini sudah terdaftar — silakan masuk" }, { status: 409 });
    }

    const user = await db.clientUser.create({
      data: { phone, name, passwordHash: hashPassword(password) },
    });

    const { token, maxAge } = createSession(user.id as string);
    const res = NextResponse.json({
      success: true,
      data: { id: user.id, phone: user.phone, name: user.name },
    });
    res.cookies.set(CLIENT_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });
    return res;
  } catch (err) {
    console.error("[portal/register]", err);
    return NextResponse.json({ success: false, error: "Gagal mendaftar — coba lagi" }, { status: 500 });
  }
}
