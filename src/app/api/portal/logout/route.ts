import { NextRequest, NextResponse } from "next/server";
import { CLIENT_COOKIE } from "@/lib/client-auth";

// ============================================================
// POST /api/portal/logout — keluar: hapus cookie sesi klien.
// ============================================================

export async function POST(_req: NextRequest) {
  const res = NextResponse.json({ success: true });
  res.cookies.set(CLIENT_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
