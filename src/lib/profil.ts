// ============================================================
// PUSATPERIZINAN.COM — PROFIL TERSIMPAN (client-only)
// (ROADMAP-99 langkah 9, v1.53.0 "Checkout Sekali Jalan")
// ------------------------------------------------------------
// Profil pemesan untuk repeat order: tersimpan DI PERANGKAT
// pengguna (localStorage "pp-profil-v1") — TIDAK dikirim ke
// server sebagai entitas (UU PDP friendly: pengguna bisa hapus
// kapan saja dari UI checkout). Diisi otomatis saat kembali
// checkout + autocomplete HTML standar di tiap input.
// ============================================================

"use client";

export interface ProfilPemesan {
  name: string;
  phone: string;
  email: string;
  notes: string;
  /** Nama badan usaha (opsional) — ikut tersimpan utk repeat order. */
  namaUsaha: string;
  /** ISO timestamp terakhir disimpan. */
  savedAt: string;
}

const KEY = "pp-profil-v1";

/** Muat profil dari localStorage — null bila tidak ada/korup. */
export function loadProfil(): ProfilPemesan | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<ProfilPemesan>;
    if (!p || typeof p !== "object" || !p.name || !p.phone) return null;
    return {
      name: String(p.name),
      phone: String(p.phone),
      email: String(p.email ?? ""),
      notes: String(p.notes ?? ""),
      namaUsaha: String(p.namaUsaha ?? ""),
      savedAt: String(p.savedAt ?? ""),
    };
  } catch {
    return null;
  }
}

/** Simpan profil (dipanggil saat pesanan berhasil bila opt-in). */
export function saveProfil(input: Omit<ProfilPemesan, "savedAt">): boolean {
  if (typeof window === "undefined") return false;
  try {
    const profil: ProfilPemesan = { ...input, savedAt: new Date().toISOString() };
    window.localStorage.setItem(KEY, JSON.stringify(profil));
    return true;
  } catch {
    return false;
  }
}

/** Hapus profil dari perangkat (tombol "Lupakan data saya"). */
export function clearProfil(): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.removeItem(KEY);
    return true;
  } catch {
    return false;
  }
}
