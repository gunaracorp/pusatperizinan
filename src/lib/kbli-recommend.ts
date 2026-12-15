// ============================================================
// PUSATPERIZINAN.COM — REKOMENDASI KBLI CERDAS (server-only)
// (ROADMAP-99 langkah 55, v1.50.0 "Temukan & Pahami")
// ------------------------------------------------------------
// Pengguna menulis deskripsi usaha dengan bahasa bebas ("jualan
// skincare online dari rumah") → sistem menyarankan 3–5 kode KBLI
// relevan. DETERMINISTIK: tokenizer Bahasa Indonesia + kamus sinonim
// kurasi + skor overlap terhadap judul & deskripsi 1.559 kode KBLI.
// Tanpa API AI eksternal → nol biaya, nol kunci, respons instan
// (jalur AI lanjutan bisa lewat /api/chat RIZKI yang sudah ada).
// ============================================================

import { KBLI_PAGES } from "@/lib/kbli-catalog";

/** Stopword Bahasa Indonesia yang sering muncul di deskripsi usaha. */
const STOPWORDS = new Set([
  "dan", "atau", "tetapi", "yang", "di", "ke", "dari", "untuk", "dengan", "pada",
  "saya", "kami", "kita", "aku", "anda", "mereka", "ini", "itu", "adalah",
  "buka", "bukaan", "punya", "akan", "mau", "ingin", "rencana", "usaha", "usahaannya",
  "bisnis", "perusahaan", "usaha", "bikin", "buat", "menjadi", "sedang", "juga",
  "banyak", "sangat", "kalau", "saat", "tahun", "bulan", "orang", "tempat", "lokasi",
  "baru", "kecil", "besar", "bagus", "solusi", "layanan", "produk", "produknya",
]);

/**
 * Kamus sinonim/ekspansi kurasi (kata percakapan → istilah KBLI).
 * Dikurasi dari pola tanya pengguna terpopuler — owner bisa menambah
 * entri tanpa mengubah logika.
 */
const SYNONYMS: Record<string, string[]> = {
  jualan: ["perdagangan", "eceran", "ritel"],
  jual: ["perdagangan", "eceran", "ritel"],
  toko: ["perdagangan", "eceran"],
  online: ["elektronik", "internet", "daring"],
  shop: ["perdagangan", "eceran"],
  kafe: ["makan", "minum", "restoran", "kedai"],
  kedai: ["makan", "minum", "restoran"],
  restoran: ["makan", "minum", "restoran"],
  warung: ["makan", "minum"],
  catering: ["makan", "penyediaan", "makanan"],
  frozen: ["makanan", "beku", "pengolahan"],
  kue: ["kue", "bakeri", "roti"],
  roti: ["roti", "bakeri"],
  kopi: ["kopi", "kedai", "minum"],
  kosmetik: ["kosmetik", "kecantikan"],
  skincare: ["kosmetik", "kecantikan", "perawatan"],
  salon: ["kecantikan", "salon"],
  spa: ["kecantikan", "spa", "pijat"],
  laundry: ["cuci", "laundry", "pakaian"],
  aplikasi: ["pemrograman", "perangkat", "komputer"],
  software: ["pemrograman", "perangkat", "komputer"],
  it: ["pemrograman", "komputer", "konsultansi"],
  website: ["pemrograman", "web", "komputer"],
  game: ["permainan", "pemrograman"],
  kontraktor: ["konstruksi", "bangunan", "pembangunan"],
  bangunan: ["konstruksi", "bangunan"],
  renovasi: ["konstruksi", "bangunan", "perbaikan"],
  interior: ["desain", "interior", "konstruksi"],
  kirim: ["pengangkutan", "transportasi", "kargo"],
  ekspedisi: ["pengangkutan", "kargo", "kurant"],
  kurir: ["pengangkutan", "kurant", "kargo"],
  antar: ["pengangkutan", "kurant"],
  impor: ["perdagangan", "besar", "impor"],
  ekspor: ["perdagangan", "besar", "ekspor"],
  grosir: ["perdagangan", "besar"],
  sewa: ["penyewaan", "sewa"],
  rental: ["penyewaan", "sewa"],
  tanaman: ["pertanian", "budidaya", "tanaman"],
  tani: ["pertanian", "budidaya"],
  ternak: ["ternak", "peternakan", "budidaya"],
  ikan: ["perikanan", "ikan", "budidaya"],
  garmen: ["pakaian", "konfeksi", "garmen"],
  konveksi: ["pakaian", "konfeksi"],
  furnitur: ["perabot", "furnitur"],
  event: ["penyelenggaraan", "acara", "konvensi"],
  wedding: ["penyelenggaraan", "acara"],
  sekolah: ["pendidikan", "sekolah"],
  bimbel: ["pendidikan", "pelatihan", "bimbingan"],
  kursus: ["pendidikan", "pelatihan", "kursus"],
  klinik: ["kesehatan", "klinik"],
  dokter: ["kesehatan", "klinik", "dokter"],
  apotek: ["apotek", "farmasi", "obat"],
  tambang: ["pertambangan", "tambang"],
  migas: ["minyak", "gas", "pertambangan"],
  pabrik: ["industri", "pengolahan", "manufaktur"],
  wisata: ["wisata", "pariwisata", "akomodasi"],
  hotel: ["hotel", "akomodasi", "penginapan"],
  villa: ["akomodasi", "penginapan"],
  kost: ["akomodasi", "sewa", "tempat"],
  rem: ["perbaikan", "servis", "kendaraan"],
  servis: ["perbaikan", "servis", "pemeliharaan"],
  bengkel: ["perbaikan", "kendaraan", "bengkel"],
  properti: ["real", "estat", "properti"],
  agen: ["perantara", "agen", "broker"],
  asuransi: ["asuransi"],
  umrah: ["perjalanan", "wisata", "agama"],
  haji: ["perjalanan", "wisata", "agama"],
  logistik: ["kargo", "logistik", "penyimpanan"],
  gudang: ["penyimpanan", "gudang", "logistik"],
};

export interface KbliRecommendation {
  code: string;
  slug: string;
  title: string;
  section: string;
  risk: string;
  /** Ringkasan mengapa kode ini cocok (token yang cocok). */
  reason: string;
  score: number;
}

export interface KbliRecommendResult {
  ok: boolean;
  results: KbliRecommendation[];
  /** Token yang dikenali setelah stopword & sinonim (untuk transparansi UI). */
  keywords: string[];
  tip: string;
}

interface KbliPageLike {
  code: string;
  slug: string;
  h1: string;
  risk: string;
  desc: string;
  category: { id: string; name: string };
}

const KBLI_DOCS = (KBLI_PAGES as unknown as KbliPageLike[]).map((p) => ({
  ...p,
  title: p.h1.replace(/^KBLI \d+ — /i, ""),
  tokens: new Set(
    `${p.h1} ${p.category.name} ${p.desc.slice(0, 300)}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !STOPWORDS.has(t))
  ),
}));

/** Satu-satunya pintu masuk — deskripsi bebas → rekomendasi KBLI terurut. */
export function recommendKbli(rawDescription: string, limit = 5): KbliRecommendResult {
  const desc = String(rawDescription || "").toLowerCase().slice(0, 600);
  const raw = desc.split(/[^a-z0-9]+/).filter((t) => t.length >= 3 && !STOPWORDS.has(t));

  // Ekspansi sinonim — bobot token asli 2×, ekspansi 1×.
  const weights = new Map<string, number>();
  for (const t of raw) weights.set(t, (weights.get(t) ?? 0) + 2);
  for (const t of raw) {
    const syn = SYNONYMS[t];
    if (syn) for (const s of syn) weights.set(s, (weights.get(s) ?? 0) + 1);
  }

  const scored = KBLI_DOCS.map((doc) => {
    let score = 0;
    const matched: string[] = [];
    for (const [tok, w] of weights) {
      if (doc.tokens.has(tok)) {
        score += w;
        if (raw.includes(tok)) matched.push(tok);
      }
    }
    // Bonus kecil: kode KBLI ditulis langsung di deskripsi (mis. "kbli 56101").
    const codeMatch = desc.match(new RegExp(`\\b${doc.code}\\b`));
    if (codeMatch) score += 40;
    return { doc, score, matched };
  });

  scored.sort((a, b) => b.score - a.score);
  const results: KbliRecommendation[] = scored
    .filter((s) => s.score >= 4)
    .slice(0, limit)
    .map(({ doc, score, matched }) => ({
      code: doc.code,
      slug: doc.slug,
      title: doc.title,
      section: doc.category.name,
      risk: doc.risk,
      reason: matched.length ? `cocok karena: ${matched.slice(0, 4).join(", ")}` : "kode disebut langsung",
      score,
    }));

  return {
    ok: results.length > 0,
    results,
    keywords: Array.from(weights.keys()).slice(0, 10),
    tip: results.length
      ? "KBLI boleh lebih dari satu untuk satu usaha — konsultasikan kombinasi terbaik agar izin & pajak efisien."
      : "Tulis lebih spesifik (produk, cara jualan, lokasi) — atau pakai AI Roadmap untuk pendampingan penuh.",
  };
}
