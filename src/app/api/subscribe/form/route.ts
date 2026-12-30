import { NextRequest, NextResponse } from "next/server";
import { POST as subscribePost } from "../route";

// ============================================================
// POST /api/subscribe/form — ADAPTER FORM HTML NATIVE (PERF-18)
// ============================================================
// Kursus email 7 hari di beranda kini form HTML murni. Adapter memanggil
// handler POST /api/subscribe resmi (validasi, upsert, Kursus 7 Hari,
// rate limit — SATU sumber kebenaran) lalu redirect 303 ke
// /terima-kasih?kursus=1. Gagal → /terima-kasih?status=gagal&alasan=…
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

  const payload = {
    name: form.name ?? "",
    email: form.email ?? "",
    whatsapp: form.whatsapp ?? "",
  };

  const inner = new NextRequest(req.url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": req.headers.get("x-forwarded-for") ?? "",
    },
    body: JSON.stringify(payload),
  });
  const res = await subscribePost(inner);
  const ok = res.status < 400;
  const data = await res.json().catch(() => ({} as Record<string, unknown>));
  const errMsg =
    typeof data?.error === "string" ? data.error.slice(0, 120) : "server";

  const dest = new URL("/terima-kasih", req.url);
  if (ok) {
    dest.searchParams.set("kursus", "1");
    dest.searchParams.set("email", String(payload.email).slice(0, 60));
  } else {
    dest.searchParams.set("status", "gagal");
    dest.searchParams.set("alasan", errMsg);
  }
  return NextResponse.redirect(dest, 303);
}
