import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";
import { CLIENT_COOKIE, createSession, normalizePhone, verifyPassword } from "@/lib/client-auth";

// ============================================================
// POST /api/portal/login — masuk akun portal klien (langkah 51)
// { phone, password } → verifikasi scrypt + cookie sesi 30 hari.
// Pesan error sengaja SAMA untuk phone salah & password salah
// (anti user-enumeration). Tier rate-limit: write (ketat).
// ============================================================

export async function POST(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/portal/login");
  if (guard) return guard;

  try {
    const body = await req.json().catch(() => null);
    const phoneRaw = String(body?.phone ?? "").trim();
    const password = String(body?.password ?? "");

    const phone = normalizePhone(phoneRaw);
    const GENERIC = { success: false, error: "Nomor atau password salah" };
    if (!phone || !password) return NextResponse.json(GENERIC, { status: 401 });

    const user = await db.clientUser.findUnique({ where: { phone } });
    if (!user || !verifyPassword(password, String(user.passwordHash))) {
      return NextResponse.json(GENERIC, { status: 401 });
    }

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
    console.error("[portal/login]", err);
    return NextResponse.json({ success: false, error: "Gagal masuk — coba lagi" }, { status: 500 });
  }
}
