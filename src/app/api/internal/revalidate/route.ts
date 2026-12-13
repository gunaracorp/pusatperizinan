import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

// ============================================================
// PUSATPERIZINAN.COM — Internal Revalidate Webhook (v1.44.0, Task 75)
// Dipakai dashboard admin terpisah (pusatperizinan.web.id) untuk
// memicu revalidatePath di situs publik ini saat konten diterbitkan —
// inilah jalur "saling terhubung" antar dua aplikasi yang berbagi
// satu database. Guard: header Authorization: Bearer REVALIDATE_SECRET.
// ============================================================

export async function POST(req: NextRequest) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { success: false, error: "REVALIDATE_SECRET belum diset di environment situs publik." },
      { status: 501 }
    );
  }
  const auth = req.headers.get("authorization") ?? "";
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ success: false, error: "Tidak terautentikasi" }, { status: 401 });
  }
  let paths: unknown;
  try {
    ({ paths } = await req.json());
  } catch {
    return NextResponse.json({ success: false, error: "Body JSON tidak valid" }, { status: 400 });
  }
  if (!Array.isArray(paths) || paths.length === 0 || paths.length > 50) {
    return NextResponse.json({ success: false, error: "paths wajib array 1–50 path" }, { status: 400 });
  }
  const revalidated: string[] = [];
  for (const p of paths) {
    if (typeof p !== "string" || !p.startsWith("/") || p.includes("..")) continue;
    try {
      revalidatePath(p);
      revalidated.push(p);
    } catch {
      // satu path gagal — lanjutkan sisanya
    }
  }
  return NextResponse.json({ success: true, revalidated });
}
