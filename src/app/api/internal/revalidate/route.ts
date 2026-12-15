import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { revalidatePath } from "next/cache";

// ============================================================
// PUSATPERIZINAN.COM — Internal Revalidate Webhook (v1.44.0, Task 75)
// Dipakai dashboard admin terpisah (pusatperizinan.web.id) untuk
// memicu revalidatePath di situs publik ini saat konten diterbitkan —
// inilah jalur "saling terhubung" antar dua aplikasi yang berbagi
// satu database. Guard: header Authorization: Bearer REVALIDATE_SECRET.
//
// HARDENING (Task 77, v1.46.0 — temuan P-03 audit):
//   1. WHITELIST SEKSI — hanya path pada seksi konten resmi yang boleh
//      direvalidate (root, layanan/CMS, blog, kbli, glosarium, katalog,
//      landing, panduan, feed, sitemap). Bearer yang bocor pun tidak bisa
//      dipakai merusak cache path arbitrer (mis. /api/*).
//   2. LOGGING — setiap panggilan sukses/gagal dicatat (siapa path,
//      berapa banyak) untuk audit trail cache invalidation.
// ============================================================

/** Seksi pertama path yang diizinkan direvalidate via webhook.
 * "/" (beranda) diizinkan eksplisit di handler. */
const ALLOWED_TOP_SEGMENTS = new Set([
  "layanan",        // hub + halaman layanan statis + CMS services
  "blog",           // artikel blog
  "kbli",           // halaman kode KBLI + index
  "glosarium",      // istilah glosarium
  "katalog",        // kategori katalog
  "katalog-merger", // katalog union
  "paket",          // bundle & paket usaha
  "industri",       // landing per industri
  "biaya",          // landing biaya
  "syarat",         // landing syarat
  "bandingkan",     // halaman perbandingan
  "panduan",        // panduan
  "lowongan-kerja", // karier
  "roadmap",        // AI roadmap
  "testimoni",      // testimoni
  "feed.xml",       // RSS feed
  "sitemap",        // seksi sitemap
]);

function isAllowedPath(p: string): boolean {
  if (!p.startsWith("/") || p.includes("..")) return false;
  if (p === "/") return true;
  const top = p.slice(1).split("/")[0];
  return ALLOWED_TOP_SEGMENTS.has(top);
}

export async function POST(req: NextRequest) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/internal/revalidate");
  if (guard) return guard;

  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { success: false, error: "REVALIDATE_SECRET belum diset di environment situs publik." },
      { status: 501 }
    );
  }
  const auth = req.headers.get("authorization") ?? "";
  if (auth !== `Bearer ${secret}`) {
    console.warn("[revalidate] 401 — Bearer tidak cocok");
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
  const rejected: string[] = [];
  for (const p of paths) {
    if (typeof p !== "string" || !isAllowedPath(p)) {
      rejected.push(String(p));
      continue;
    }
    try {
      revalidatePath(p);
      revalidated.push(p);
    } catch {
      // satu path gagal — lanjutkan sisanya
    }
  }
  console.log(
    `[revalidate] ok=${revalidated.length} ditolak=${rejected.length}` +
      (rejected.length ? ` → ${rejected.slice(0, 5).join(", ")}` : "") +
      ` | paths: ${revalidated.slice(0, 10).join(", ")}${revalidated.length > 10 ? " …" : ""}`
  );
  return NextResponse.json({ success: true, revalidated, rejected: rejected.length });
}
