// ============================================================
// PUSATPERIZINAN.COM — WIZARD KEBUTUHAN USAHA (server-only)
// (ROADMAP-99 langkah 37, v1.52.0 "Perangkat Konversi")
// ------------------------------------------------------------
// Jawaban 4 pertanyaan (bentuk usaha, sektor, skala, alamat) →
// 3 rekomendasi layanan katalog + estimasi total biaya.
// DETERMINISTIK: profil kata kunci per jawaban menandai 1.518 item
// KATALOG_V2/V3 (nama ×3, deskripsi ×1) → skor → tiebreak termurah.
// Harga SELALU server-truth dari katalog (kontrak pricing.ts) —
// keranjang menyalin tampilan, server me-resolve ulang saat order.
// ============================================================

import { KATALOG_V2 } from "@/lib/katalog-v2";
import { KATALOG_V3 } from "@/lib/katalog-v3";

export interface WizardCatalogItem {
  code: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  normalPrice: number;
  estimate: string;
  description: string;
}

export interface WizardAnswer {
  bentuk: "perseorangan" | "badan" | "ragu";
  sektor: "dagang" | "mamin" | "digital" | "konstruksi" | "kesehatan" | "transportasi" | "umum";
  skala: "baru" | "berkembang" | "bertim";
  alamat: "punya" | "butuh";
}

/** Profil kata kunci per pilihan jawaban (kata kunci × bobot). */
const PROFILES: Record<keyof WizardAnswer, Record<string, [string, number][]>> = {
  bentuk: {
    perseorangan: [
      ["nib", 3], ["oss", 2], ["perorangan", 3], ["npwp", 2], ["pemula", 1], ["usaha mikro", 2],
    ],
    badan: [
      ["akta", 3], ["pendirian", 3], ["perseroan terbatas", 3], ["cv", 2], ["notaris", 2],
      ["sk kemenkumham", 3], ["npwp badan", 2], ["pembukuan", 1],
    ],
    ragu: [
      ["konsultasi", 3], ["konsultan", 2], ["pemilihan", 1], ["kepatuhan", 1],
    ],
  },
  sektor: {
    dagang: [
      ["perdagangan", 3], ["distributor", 2], ["perantara dagang", 2], ["ritel", 1], ["ekspor", 1], ["impor", 1],
    ],
    mamin: [
      ["halal", 3], ["makanan", 3], ["minuman", 3], ["bpom", 2], ["sppirt", 2], ["pirt", 2], ["higiene", 2], ["sni makanan", 1],
    ],
    digital: [
      ["pse", 3], ["kominfo", 2], ["elektronik", 2], ["aplikasi", 2], ["perdagangan", 1], ["sistem elektronik", 2],
    ],
    konstruksi: [
      ["sbu", 3], ["konstruksi", 3], ["lpjk", 3], ["skka", 2], ["bangunan", 2], ["pengelolaan lingkungan", 1],
    ],
    kesehatan: [
      ["klinik", 3], ["farmasi", 3], ["alkes", 3], ["apotek", 2], ["izin edar", 2], ["sertifikat kalibrasi", 1],
    ],
    transportasi: [
      ["angkutan", 3], ["armada", 2], ["logistik", 2], ["kargo", 2], ["pengangkutan", 2], ["penyimpanan", 1],
    ],
    umum: [
      ["nib", 2], ["sertifikat standar", 2], ["izin", 1],
    ],
  },
  skala: {
    baru: [
      ["nib", 3], ["sertifikat standar", 2], ["pmdn", 1], ["mikro", 1], ["kecil", 1],
    ],
    berkembang: [
      ["izin operasional", 2], ["izin", 1], ["standar", 1], ["lisensi", 2], ["pengembangan", 1],
    ],
    bertim: [
      ["wajib lapor", 3], ["bpjs", 2], ["ketenagakerjaan", 2], ["klasifikasi", 2], ["tenaga kerja", 2], ["struktur organisasi", 1],
    ],
  },
  alamat: {
    punya: [],
    butuh: [
      ["virtual office", 3], ["domisili", 3], ["alamat", 2], ["sekretariat", 1],
    ],
  },
};

const INDEX: WizardCatalogItem[] = [
  ...KATALOG_V2.map((s) => ({
    code: s.code, slug: s.slug, name: s.name, category: s.category,
    price: s.discountPrice, normalPrice: s.normalPrice,
    estimate: s.estimate, description: s.description,
  })),
  ...KATALOG_V3.map((s) => ({
    code: s.code, slug: s.slug, name: s.name, category: s.category,
    price: s.discountPrice, normalPrice: s.normalPrice,
    estimate: s.estimate, description: s.description,
  })),
];

export interface WizardResult {
  items: (WizardCatalogItem & { reason: string })[];
  total: number;
  note: string;
}

/** Hitung rekomendasi — satu-satunya pintu masuk (server-truth). */
export function wizardKebutuhan(answer: WizardAnswer, limit = 3): WizardResult {
  const keys = (Object.keys(PROFILES) as (keyof WizardAnswer)[]).flatMap((k) => PROFILES[k][answer[k]] ?? []);

  const scored = INDEX.map((item) => {
    const name = item.name.toLowerCase();
    const desc = item.description.toLowerCase();
    let score = 0;
    const reasons: string[] = [];
    for (const [kw, w] of keys) {
      if (name.includes(kw)) {
        score += w * 3;
        reasons.push(kw);
      } else if (desc.includes(kw)) {
        score += w;
      }
    }
    return { item, score, reasons };
  });

  const hits = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.item.price - b.item.price);
  // Ambil 3 teratas — kalau ada kategori sama persis, diversifikasi ringan.
  const picked: typeof hits = [];
  const seenCategory = new Map<string, number>();
  for (const h of hits) {
    const c = seenCategory.get(h.item.category) ?? 0;
    if (c >= 2) continue;
    seenCategory.set(h.item.category, c + 1);
    picked.push(h);
    if (picked.length >= limit) break;
  }
  if (picked.length === 0) {
    // Fallback aman: NIB + konsultasi (selalu relevan untuk pemula).
    for (const code of ["BU-PT-001", "PP-BU-003"]) {
      const found = INDEX.find((i) => i.code === code);
      if (found) picked.push({ item: found, score: 1, reasons: ["dasar"] });
    }
  }

  const items = picked.map(({ item, reasons }) => ({
    ...item,
    reason: reasons.length ? Array.from(new Set(reasons)).slice(0, 3).join(", ") : item.category,
  }));
  const total = items.reduce((acc, i) => acc + i.price, 0);

  return {
    items,
    total,
    note:
      "Estimasi biaya JASA konsultan saja (fee kami) — biaya resmi negara/notaris ditagihkan terpisah sesuai tarif instansi & zona wilayah. Kombinasi final dikonfirmasi konsultan saat konsultasi gratis.",
  };
}
