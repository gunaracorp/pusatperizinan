// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · ATURAN PROFIL (Task 121)
// ------------------------------------------------------------
// Validasi murni untuk PATCH /api/portal/profile (ubah nama /
// ganti password). Dipisah dari handler agar bisa diuji tanpa
// database. Password LAMA wajib dikirim saat mengganti password.
// ============================================================

export interface ProfilePatch {
  name?: string;
  currentPassword?: string;
  newPassword?: string;
}

export type ProfileParse =
  | { ok: true; patch: ProfilePatch }
  | { ok: false; status: 400; error: string };

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const NAME_MIN = 2;
export const NAME_MAX = 80;

export function isValidPortalPassword(pw: unknown): pw is string {
  return typeof pw === "string" && pw.length >= PASSWORD_MIN && pw.length <= PASSWORD_MAX;
}

export function parseProfilePatch(body: unknown): ProfileParse {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, status: 400, error: "Data tidak valid" };
  }
  const input = body as Record<string, unknown>;
  const patch: ProfilePatch = {};

  if (input.name !== undefined && input.name !== null) {
    const name = String(input.name).trim();
    if (name.length < NAME_MIN || name.length > NAME_MAX) {
      return { ok: false, status: 400, error: `Nama harus ${NAME_MIN}-${NAME_MAX} karakter` };
    }
    // Buang karakter kontrol (termasuk baris baru) — nama ditampilkan di banyak tempat.
    patch.name = name.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
    if (patch.name.length < NAME_MIN) {
      return { ok: false, status: 400, error: `Nama harus ${NAME_MIN}-${NAME_MAX} karakter` };
    }
  }

  if (input.newPassword !== undefined && input.newPassword !== null && input.newPassword !== "") {
    if (!isValidPortalPassword(input.newPassword)) {
      return { ok: false, status: 400, error: `Password baru minimal ${PASSWORD_MIN} karakter` };
    }
    const current = typeof input.currentPassword === "string" ? input.currentPassword : "";
    if (!current) {
      return { ok: false, status: 400, error: "Password lama wajib diisi untuk mengganti password" };
    }
    if (current === input.newPassword) {
      return { ok: false, status: 400, error: "Password baru harus berbeda dari password lama" };
    }
    patch.currentPassword = current;
    patch.newPassword = input.newPassword;
  }

  if (patch.name === undefined && patch.newPassword === undefined) {
    return { ok: false, status: 400, error: "Tidak ada perubahan yang dikirim" };
  }

  return { ok: true, patch };
}
