import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";

// ============================================================
// GET  /api/signature/[id] — detail permintaan tanda tangan (publik,
//      id = token akses unguessable, pola /payment/[orderNo])
// POST /api/signature/[id] — simpan tanda tangan (PNG dataURL base64)
// (langkah 14 ROADMAP-99 — e-signature dokumen kuasa di browser)
//
// POST menolak: status bukan PENDING (idempoten — tidak menimpa),
// payload bukan PNG base64, atau payload > ~1,5 MB.
// Jejak audit: IP (x-forwarded-for) + user-agent disimpan.
// ============================================================

const MAX_SIGNATURE_CHARS = 1_500_000; // ±1,1 MB PNG — lebih dari cukup utk canvas 600×200

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
    const guard = enforceRateLimit(req, "/api/signature/[id]");
    if (guard) return guard;
  try {
    const { id } = await params;
    const sig = await db.signatureRequest.findUnique({ where: { id } });
    if (!sig) {
      return NextResponse.json({ success: false, error: "Permintaan tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json(
      {
        success: true,
        data: {
          id: sig.id,
          orderNo: sig.orderNo,
          docTitle: sig.docTitle,
          signerName: sig.signerName,
          signerRole: sig.signerRole,
          note: sig.note,
          status: sig.status,
          signedAt: sig.signedAt,
          // dataURL tanda tangan — hanya dibuka oleh pemegang token (id)
          signatureData: sig.status === "SIGNED" ? sig.signatureData : null,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("[signature] GET error:", e);
    return NextResponse.json({ success: false, error: "Gagal memuat permintaan" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // Langkah 70 ROADMAP-99 — perisai rate limit semua /api/* (tier terpusat).
  const guard = enforceRateLimit(req, "/api/signature/[id]");
  if (guard) return guard;

  try {
    const { id } = await params;
    const sig = await db.signatureRequest.findUnique({ where: { id } });
    if (!sig) {
      return NextResponse.json({ success: false, error: "Permintaan tidak ditemukan" }, { status: 404 });
    }
    if (sig.status !== "PENDING") {
      return NextResponse.json(
        { success: false, error: sig.status === "SIGNED" ? "Dokumen sudah ditandatangani" : "Permintaan dibatalkan" },
        { status: 409 }
      );
    }

    const body = await req.json().catch(() => null);
    const dataUrl = String(body?.signatureData || "");
    const consent = Boolean(body?.consent);

    if (!consent) {
      return NextResponse.json({ success: false, error: "Persetujuan wajib dicentang" }, { status: 400 });
    }
    if (!dataUrl.startsWith("data:image/png;base64,") || dataUrl.length < 500 || dataUrl.length > MAX_SIGNATURE_CHARS) {
      return NextResponse.json({ success: false, error: "Data tanda tangan tidak valid" }, { status: 400 });
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      null;

    const updated = await db.signatureRequest.update({
      where: { id },
      data: {
        status: "SIGNED",
        signatureData: dataUrl,
        signedAt: new Date(),
        ip,
        userAgent: req.headers.get("user-agent")?.slice(0, 300) ?? null,
      },
    });

    return NextResponse.json({ success: true, data: { signedAt: updated.signedAt } });
  } catch (e) {
    console.error("[signature] POST error:", e);
    return NextResponse.json({ success: false, error: "Gagal menyimpan tanda tangan" }, { status: 500 });
  }
}
