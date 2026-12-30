import { NextRequest, NextResponse } from "next/server";
import { POST as leadsPost } from "../route";

// ============================================================
// POST /api/leads/form — ADAPTER FORM HTML NATIVE (PERF-18, v1.85.0)
// ============================================================
// Form beranda kini HTML murni (application/x-www-form-urlencoded,
// tanpa JS). Adapter ini: (1) parse FormData, (2) memanggil handler
// POST /api/leads yang sama (validasi, rate limit, DB, notifikasi WA
// — SATU sumber kebenaran), (3) mengubah hasilnya jadi redirect 303:
//   sukses   → /terima-kasih?sumber=<source>
//   gagal    → /terima-kasih?status=gagal&alasan=<pesan>&<echo field>
// Halaman /terima-kasih menampilkan pesan + fallback WhatsApp agar
// lead TIDAK PERNAH hangus (parity dengan fallback client lama).
// ============================================================

export async function POST(req: NextRequest) {
  let form: Record<string, string>;
  try {
    const fd = await req.formData();
    form = Object.fromEntries(fd.entries()) as Record<string, string>;
  } catch {
    return NextResponse.redirect(
      new URL("/terima-kasih?status=gagal&alasan=form-tidak-valid", req.url),
      303
    );
  }

  const { source, name, whatsapp, businessType, businessDesc, package: pkg, ...rest } = form;
  const payload = {
    name: name ?? "",
    whatsapp: whatsapp ?? "",
    businessType: businessType || "",
    businessDesc: businessDesc || "",
    package: pkg || "Belum tahu",
    source: source || "form-native",
    ...rest,
  };

  // Delegate ke handler JSON resmi (request body JSON dibangun ulang
  // — validasi, rate limit, dan notifikasi tetap satu pintu).
  const inner = new NextRequest(req.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      // Teruskan header rate-limit penting (IP asli dilihat dari req)
      "x-forwarded-for": req.headers.get("x-forwarded-for") ?? "",
    },
    body: JSON.stringify(payload),
  });
  const res = await leadsPost(inner);
  const ok = res.status < 400;
  const data = await res.json().catch(() => ({} as Record<string, unknown>));
  const errMsg =
    typeof data?.error === "string" ? data.error.slice(0, 120) : "server";

  const dest = new URL("/terima-kasih", req.url);
  if (ok) {
    dest.searchParams.set("sumber", String(source || "beranda"));
    dest.searchParams.set("nama", String(name || "").slice(0, 40));
  } else {
    dest.searchParams.set("status", "gagal");
    dest.searchParams.set("alasan", errMsg);
    // Echo agar pengguna tidak mengetik ulang semua
    if (name) dest.searchParams.set("nama", String(name).slice(0, 40));
    if (whatsapp) dest.searchParams.set("wa", String(whatsapp).slice(0, 20));
    if (businessDesc) dest.searchParams.set("ket", String(businessDesc).slice(0, 300));
  }
  return NextResponse.redirect(dest, 303);
}
