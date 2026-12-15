// ============================================================
// PUSATPERIZINAN.COM — UPSELL CERDAS CHECKOUT
// (ROADMAP-99 langkah 13, v1.47.0 "Mesin Promo")
// ------------------------------------------------------------
// "Klien seperti Anda juga mengambil…" — rekomendasi layanan
// pelengkap dari data bundle & kategori pricing.ts, deterministik
// FNV-1a (pola repo: social-proof.ts / detail bundle) sehingga
// urutan stabil per konteks dan bebas randomness saat SSR/hidrasi.
//
// Sumber data: PACKAGES (pricing.ts) — harga selalu server-truth;
// keranjang hanya menyimpan salinan tampilan yang di-resolve ulang
// server saat order dibuat.
// ============================================================

import { PACKAGES, type PaketCategory, type PaketLayanan } from "@/lib/pricing";

/** FNV-1a 32-bit — pola deterministik yang sama dengan social-proof.ts. */
function fnv1a(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Peta pelengkap antar-kategori (dari pola bundle "Sering Diambil
 * Bersama": NIB → legalitas naik kelas; badan usaha → kepatuhan;
 * sertifikasi → izin dasar; dst.). Urutan = prioritas rekomendasi.
 */
const COMPLEMENT: Record<PaketCategory, PaketCategory[]> = {
  izin: ["legalitas", "kepatuhan"],
  legalitas: ["izin", "kepatuhan"],
  kepatuhan: ["izin", "konsultasi"],
  sertifikasi: ["izin", "kepatuhan"],
  konsultasi: ["izin", "kepatuhan"],
  ekspansi: ["kepatuhan", "konsultasi"],
};

export interface UpsellItem {
  id: string;
  name: string;
  tagline: string;
  price: number;
  strike?: number;
  duration: string;
  category: PaketCategory;
  categoryLabel: string;
  popular?: boolean;
}

/**
 * Rekomendasi pelengkap untuk konteks checkout.
 * @param seed konteks (id layanan terpilih) — mengatur rotasi
 * @param excludeIds id yang TIDAK boleh direkomendasikan lagi
 *                   (layanan terpilih + isi keranjang)
 * @param count jumlah rekomendasi (default 2)
 */
export function upsellFor(seed: string, excludeIds: string[], count = 2): UpsellItem[] {
  const selected = PACKAGES.find((p) => p.id === seed);
  const preferred = selected ? COMPLEMENT[selected.category] : (["izin", "legalitas", "kepatuhan"] as PaketCategory[]);
  const ex = new Set(excludeIds);

  const pool: PaketLayanan[] = PACKAGES.filter((p) => !ex.has(p.id));
  const pickFrom = (list: PaketLayanan[], n: number) => {
    if (list.length <= n) return list;
    const base = fnv1a(seed || "checkout");
    // Rotasi deterministik: mulai dari offset FNV-1a, ambil berurutan.
    const start = base % list.length;
    return Array.from({ length: n }, (_, i) => list[(start + i) % list.length]);
  };

  const out: PaketLayanan[] = [];
  for (const cat of preferred) {
    if (out.length >= count) break;
    out.push(...pickFrom(pool.filter((p) => p.category === cat && !out.includes(p)), count - out.length));
  }
  if (out.length < count) {
    out.push(...pickFrom(pool.filter((p) => !out.includes(p)), count - out.length));
  }

  return out.map((p) => ({
    id: p.id,
    name: p.name,
    tagline: p.tagline,
    price: p.price,
    strike: p.strike,
    duration: p.duration,
    category: p.category,
    categoryLabel: p.category,
    popular: p.popular,
  }));
}
