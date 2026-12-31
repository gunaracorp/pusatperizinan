import { NextRequest, NextResponse } from "next/server";
import { apiClientIp, enforceRateLimit } from "@/lib/api-rate-limit";
import { db } from "@/lib/db";
import { CLIENT_COOKIE, currentUser, hashPassword, verifyPassword } from "@/lib/client-auth";
import { parseProfilePatch } from "@/lib/portal/account-rules";

// ============================================================
// PATCH /api/portal/profile — ubah profil akun portal (Task 121, v1.86.0)
// Body : { name? , currentPassword? , newPassword? }
//  • name           : 2–80 karakter, karakter kontrol dibuang.
//  • newPassword    : wajib disertai currentPassword yang benar
//                     (diverifikasi scrypt); minimal 8 karakter;
//                     harus berbeda dari password lama.
// Respons SAMA format dengan /api/portal/* lain: { success, data | error }.
// Rate limit: tier write. Jejak ditulis ke AuditLog (tanpa PII di ringkasan).
// Catatan: token sesi bersifat stateless — ganti password tidak
// mengeluarkan sesi lain yang sudah terbuka (tertulis jujur di UI).
// ============================================================

export async function PATCH(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/portal/profile");
  if (guard) return guard;

  try {
    const user = await currentUser(req.cookies.get(CLIENT_COOKIE)?.value);
    if (!user) {
      return NextResponse.json({ success: false, error: "Belum masuk" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = parseProfilePatch(body);
    if (!parsed.ok) {
      return NextResponse.json({ success: false, error: parsed.error }, { status: parsed.status });
    }

    const { patch } = parsed;
    const data: { name?: string; passwordHash?: string } = {};

    if (patch.name !== undefined && patch.name !== String(user.name)) {
      data.name = patch.name;
    }

    if (patch.newPassword !== undefined && patch.currentPassword !== undefined) {
      if (!verifyPassword(patch.currentPassword, String(user.passwordHash))) {
        return NextResponse.json({ success: false, error: "Password lama salah" }, { status: 403 });
      }
      data.passwordHash = hashPassword(patch.newPassword);
    }

    if (data.name === undefined && data.passwordHash === undefined) {
      return NextResponse.json({ success: true, data: { name: String(user.name) }, unchanged: true });
    }

    await db.clientUser.update({ where: { id: String(user.id) }, data });

    // Jejak audit — best-effort (kegagalan audit tidak membatalkan perubahan).
    try {
      await db.auditLog.create({
        data: {
          actor: "klien",
          action: "UPDATE",
          entity: "ClientUser",
          entityId: String(user.id),
          summary: data.passwordHash ? "Klien mengganti password portal" : "Klien memperbarui nama profil portal",
          ip: apiClientIp(req),
          userAgent: req.headers.get("user-agent")?.slice(0, 200) ?? null,
        },
      });
    } catch {
      /* audit best-effort */
    }

    return NextResponse.json({ success: true, data: { name: data.name ?? String(user.name) } });
  } catch (err) {
    console.error("[portal/profile]", err);
    return NextResponse.json({ success: false, error: "Gagal menyimpan — coba lagi" }, { status: 500 });
  }
}
