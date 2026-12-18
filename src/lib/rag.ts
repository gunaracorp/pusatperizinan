// ============================================================
// src/lib/rag.ts — ASISTEN PERIZINAN RAG (Retrieval-Augmented
// Generation) — ROADMAP-99 langkah 54, v1.64.0 "Asisten RAG"
// (Task 95)
// ------------------------------------------------------------
// Upgrade Chat AI RIZKI dari retrieval katalog sederhana (6
// layanan keyword-match, era RIZKI 2.0) menjadi mesin RAG penuh:
// setiap pesan pengguna di-retrieve terhadap korpus pengetahuan
// situs — ±1.500 layanan katalog orderable (PACKAGES + v2 + v3),
// 1.559 kode KBLI 2025 (halaman resmi lengkap: deskripsi, cakupan,
// risiko, keywords), dan 214 istilah glosarium (definisi mandiri
// + dasar hukum) — lalu sumber terpilih disuntikkan ke system
// prompt dengan penanda [S1]/[K1]/[G1] + ATURAN GROUNDING.
//
// Prinsip (selaras arsitektur repo):
// - DETERMINISTIK & NOL BIAYA: retrieval skor leksikal + kamus
//   sinonim kurasi + toleransi typo (Levenshtein kecil, hanya
//   d aktifkan saat hasil exact lemah). Tanpa embedding API.
// - NOL IO: indeks dibangun in-memory lazy singleton di proses
//   server (satu kali per proses, ±ms) — tidak menambah latensi
//   per-request setelah pemanasan.
// - ANTI-HALUSINASI BERLAPIS: (1) grounding rules di prompt,
//   (2) sanitize link /checkout?paket= (ada sejak v1.45.0),
//   (3) BARU: sanitize link /kbli/{slug} & /glosarium/{slug}
//   terhadap slug-set resmi — link rusak dipangkas jadi teks
//   biasa sehingga pengunjung tak pernah menerima rujukan 404.
// - SERVER-ONLY: dilarang diimpor dari komponen client.
// ============================================================

import { PACKAGES } from "@/lib/pricing";
import { KATALOG_V2 } from "@/lib/katalog-v2";
import { KATALOG_V3 } from "@/lib/katalog-v3";
import { KBLI_PAGES } from "@/lib/kbli-catalog";
import { GLOSSARY_TERMS } from "@/lib/glosarium";
import { resolveAnyService } from "@/lib/service-order";

// ------------------------------------------------------------
// TIPE KORPUS
// ------------------------------------------------------------

interface RagLayanan {
  kind: "layanan";
  id: string; // kode paket / kode katalog (dipakai di checkout)
  name: string;
  search: string; // gabungan nama+slug+kategori+tagline (lowercase)
  price: number;
  strike?: number;
  duration: string;
  checkoutUrl: string;
}

interface RagKbli {
  kind: "kbli";
  code: string;
  title: string;
  search: string; // judul+deskripsi+cakupan+keywords (lowercase)
  slug: string;
  riskLabel: string;
  desc: string;
}

interface RagGlosarium {
  kind: "glosarium";
  term: string;
  abbr?: string;
  en?: string;
  short: string;
  slug: string;
  search: string; // term+abbr+en+short (lowercase)
}

type RagDoc = RagLayanan | RagKbli | RagGlosarium;

// ------------------------------------------------------------
// STOPWORD & SINONIM (gabungan kamus chat v2 + kbli-recommend,
// diperluas untuk pola tanya perizinan)
// ------------------------------------------------------------

const STOPWORDS = new Set([
  // bahasa fungsi umum (chat v2 + kbli-recommend)
  "yang", "dan", "atau", "untuk", "dengan", "pada", "dari", "di", "ke",
  "saya", "kami", "kita", "aku", "anda", "mereka", "apa", "itu", "ini",
  "adalah", "bisa", "mau", "ingin", "ada", "sudah", "belum", "akan",
  "bagaimana", "kenapa", "dimana", "kapan", "kak", "min", "tolong",
  "dong", "pak", "bu", "the", "and", "for", "with", "want", "need",
  "how", "what", "harga", "berapa", "biaya", "bulan", "tahun", "orang",
  "tempat", "lokasi", "saat", "kalau", "juga", "sedang", "banyak",
  "sangat", "kecil", "besar", "baru", "punya", "bikin", "buat", "jadi",
  "menjadi", "usaha", "bisnis", "perusahaan", "rencana", "boleh",
  "caranya", "cara", "butuh", "perlu", "melakukan", "memiliki",
  // tanya-tanya generik yang tak menambah sinyal domain
  "aja", "saja", "dulu", "kalau", "misal", "contoh", "yaitu",
]);

/**
 * Kamus sinonim/ekspansi kurasi: kata percakapan → istilah korpus.
 * Pola ditambah dari pertanyaan populer perizinan; owner bisa
 * menambah entri tanpa menyentuh logika scoring.
 */
const SYNONYMS: Record<string, string[]> = {
  // perdagangan & retail
  jualan: ["perdagangan", "eceran", "ritel"],
  jual: ["perdagangan", "eceran", "ritel"],
  toko: ["perdagangan", "eceran"],
  online: ["elektronik", "daring", "internet"],
  shop: ["perdagangan", "eceran"],
  dropship: ["perdagangan", "eceran"],
  ekspor: ["ekspor", "perdagangan"],
  import: ["impor"],
  // makan minum
  kafe: ["kedai", "minuman", "restoran", "makanan"],
  kedai: ["minuman", "makanan"],
  kopi: ["kedai", "minuman", "kopi"],
  restoran: ["restoran", "makanan", "minuman"],
  warung: ["makanan", "minuman"],
  catering: ["makanan", "penyediaan"],
  frozen: ["makanan", "beku", "pengolahan"],
  kue: ["kue", "bakeri", "roti"],
  roti: ["roti", "bakeri"],
  // kecantikan & kesehatan
  skincare: ["kosmetik", "kecantikan", "perawatan", "bpom", "notif", "izin edar"],
  kosmetik: ["kosmetik", "kecantikan", "bpom", "perawatan"],
  salon: ["kecantikan", "salon"],
  spa: ["kecantikan", "spa"],
  klinik: ["klinik", "pelayanan"],
  apotek: ["apotek", "farmasi"],
  // jasa & digital
  aplikasi: ["perangkat", "komputer", "pemrograman"],
  software: ["perangkat", "komputer", "perangkat lunak"],
  freelancer: ["perseorangan", "jasa"],
  konsultan: ["konsultansi", "konsultasi"],
  agency: ["periklanan", "jasa"],
  // legalitas & pendirian
  badan: ["badan", "hukum"],
  pendirian: ["pendirian", "pembentukan", "akta"],
  legalitas: ["legalitas", "pendirian", "izin"],
  startup: ["perseroan", "terbatas", "pt"],
  cv: ["cv", "komanditer"],
  pt: ["perseroan", "terbatas"],
  pma: ["penanaman", "modal", "asing"],
  yayasann: ["yayasan"],
  yayasan: ["yayasan", "pendirian"],
  koperasi: ["koperasi"],
  oss: ["oss", "nib", "rba"],
  nib: ["nib", "oss"],
  // sektor populer
  makanan: ["makanan", "pengolahan"],
  pangan: ["pangan", "makanan"],
  pabrik: ["pengolahan", "industri", "manufaktur"],
  konstruksi: ["konstruksi", "bangunan"],
  bangunan: ["bangunan", "gedung", "pbg"],
  hotel: ["hotel", "penginapan", "pariwisata"],
  wisata: ["pariwisata", "wisata"],
  travel: ["travel", "biro", "pariwisata"],
  haji: ["haji", "umrah", "pihk", "ppiu"],
  umrah: ["umrah", "haji", "ppiu"],
  logistik: ["pengangkutan", "gudang", "logistik"],
  angkutan: ["angkutan", "pengangkutan"],
  gudang: ["gudang", "penyimpanan"],
  ekspedisi: ["pos", "kurir", "pengangkutan"],
  pendidikan: ["pendidikan", "lembaga", "kursus"],
  bimbel: ["kursus", "bimbingan", "belajar"],
  kursus: ["kursus", "lembaga"],
  pertanian: ["pertanian", "budidaya"],
  peternakan: ["peternakan", "ternak"],
  tambang: ["pertambangan", "mineral"],
  // izin & sertifikasi populer
  halal: ["halal", "sertifikasi"],
  bpom: ["bpom", "edar", "md"],
  sni: ["sni", "standar"],
  iso: ["iso", "sertifikasi", "mutu"],
  pbg: ["pbg", "bangunan", "gedung"],
  slf: ["slf", "layak", "fungsi"],
  amdal: ["amdal", "lingkungan"],
  sppl: ["sppl", "lingkungan"],
  npwp: ["npwp", "pajak"],
  pkp: ["pkp", "sppkp", "pengenaan"],
  ppn: ["ppn", "pajak"],
  lkpm: ["lkpm", "laporan", "penanaman"],
  payroll: ["payroll", "penggajian", "tenaga"],
  tdup: ["tdup", "angkutan"],
  siup: ["siup", "usaha", "perdagangan"],
  // virtual office & kantor
  "virtual": ["virtual", "kantor", "office"],
  office: ["kantor", "virtual"],
  sewa: ["sewa", "kantor"],
};

/** Token domain pendek penting yang diabaikan oleh filter panjang ≥3. */
const SHORT_TOKENS = ["pt", "cv", "nib", "oss", "pbg", "slf", "iso", "sni", "md", "ud"];

/** Ekspansi sinonim → kumpulan token tambahan (dedup). */
function expandSynonyms(tokens: string[]): Set<string> {
  const extra = new Set<string>();
  for (const t of tokens) {
    const syn = SYNONYMS[t];
    if (syn) for (const s of syn) extra.add(s);
  }
  return extra;
}

// ------------------------------------------------------------
// INDEKS KORPUS (lazy singleton — dibangun sekali per proses)
// ------------------------------------------------------------

let CORPUS: {
  layanan: RagLayanan[];
  kbli: RagKbli[];
  glosarium: RagGlosarium[];
  kbliSlugs: Set<string>;
  glosariumSlugs: Set<string>;
} | null = null;

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function tokenize(s: string): string[] {
  return normalize(s)
    .split(" ")
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t));
}

function buildCorpus() {
  if (CORPUS) return CORPUS;

  const layanan: RagLayanan[] = [
    ...PACKAGES.map((p) => ({
      kind: "layanan" as const,
      id: p.id,
      name: p.name,
      search: `${p.name} ${p.tagline} ${p.category}`.toLowerCase(),
      price: p.price,
      strike: p.strike,
      duration: p.duration,
      checkoutUrl: `/checkout?paket=${p.id}`,
    })),
    ...KATALOG_V2.map((s) => ({
      kind: "layanan" as const,
      id: s.code,
      name: s.name,
      search: `${s.name} ${s.slug} ${s.category} ${s.description}`.toLowerCase(),
      price: s.discountPrice,
      strike: s.normalPrice,
      duration: s.estimate,
      checkoutUrl: `/checkout?paket=${s.code}`,
    })),
    ...KATALOG_V3.map((s) => ({
      kind: "layanan" as const,
      id: s.code,
      name: s.name,
      search: `${s.name} ${s.slug} ${s.category} ${s.description}`.toLowerCase(),
      price: s.discountPrice,
      strike: s.normalPrice,
      duration: s.estimate,
      checkoutUrl: `/checkout?paket=${s.code}`,
    })),
  ].filter((e) => Number.isFinite(e.price) && e.price > 0);

  const kbli: RagKbli[] = KBLI_PAGES.map((k) => ({
    kind: "kbli" as const,
    code: k.code,
    title: k.h1 || k.title,
    search: `${k.h1} ${k.title} ${k.desc} ${k.includes.join(" ")} ${(k.keywords || []).join(" ")}`.toLowerCase(),
    slug: k.slug,
    riskLabel: k.riskLabel,
    desc: k.desc,
  }));

  const glosarium: RagGlosarium[] = GLOSSARY_TERMS.map((g) => ({
    kind: "glosarium" as const,
    term: g.term,
    abbr: g.abbr,
    en: g.en,
    short: g.short,
    slug: g.slug,
    search: `${g.term} ${g.abbr || ""} ${g.en || ""} ${g.short}`.toLowerCase(),
  }));

  // Validasi integritas korpus saat cold-start (jaga anti-halusinasi):
  // kode/slug duplikat tidak boleh masuk indeks rujukan.
  const kbliSlugs = new Set<string>();
  for (const k of kbli) {
    if (!kbliSlugs.has(k.slug)) kbliSlugs.add(k.slug);
  }
  const glosariumSlugs = new Set<string>();
  for (const g of glosarium) glosariumSlugs.add(g.slug);

  CORPUS = { layanan, kbli, glosarium, kbliSlugs, glosariumSlugs };
  return CORPUS;
}

/** Statistik korpus untuk smoke test & /api/version (transparansi). */
export function getRagStats() {
  const c = buildCorpus();
  return {
    layanan: c.layanan.length,
    kbli: c.kbli.length,
    glosarium: c.glosarium.length,
    total: c.layanan.length + c.kbli.length + c.glosarium.length,
  };
}

/** Set seluruh kode KBLI resmi — untuk sanitizer layer 3 di route chat. */
export function getKbliCodes(): Set<string> {
  const c = buildCorpus();
  return new Set(c.kbli.map((k) => k.code));
}

// ------------------------------------------------------------
// TOLERANSI TYPO — Levenshtein kecil (d ≤ 1 utk token ≥5 huruf)
// hanya diterapkan pada judul/term korpus (bukan seluruh search)
// agar tetap cepat.
// ------------------------------------------------------------

function lev1(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let diff = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++diff > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  diff += a.length - i + b.length - j;
  return diff <= 1;
}

// ------------------------------------------------------------
// RETRIEVAL — skor leksikal per jenis dokumen
// ------------------------------------------------------------

const TOP_LAYANAN = 8;
const TOP_KBLI = 6;
const TOP_GLOSARIUM = 4;

function scoreDoc(
  search: string,
  nameLike: string,
  tokens: string[],
  synTokens: Set<string>,
  phrase: string
): number {
  let score = 0;
  for (const t of tokens) {
    if (nameLike.includes(t)) score += 3;
    else if (search.includes(t)) score += 1;
    else if (t.length >= 5 && lev1(nameLike.slice(0, 64), t)) score += 2;
  }
  for (const t of synTokens) {
    // sinonim: bobot tengah — kuat di nama, lemah di isi
    if (nameLike.includes(t)) score += 2;
    else if (search.includes(t)) score += 0.5;
  }
  if (phrase.length >= 8 && (nameLike.includes(phrase) || search.includes(phrase))) score += 4;
  return score;
}

export interface RagResult {
  layanan: RagLayanan[];
  kbli: RagKbli[];
  glosarium: RagGlosarium[];
}

/**
 * Retrieve sumber terpilih untuk satu pesan pengguna.
 * Deterministik: query sama → hasil sama (urut skor, tie-break
 * urutan korpus stabil).
 */
export function retrieveSources(message: string): RagResult {
  const c = buildCorpus();
  const lower = message.toLowerCase();
  const tokens = tokenize(message);
  for (const s of SHORT_TOKENS) {
    if (new RegExp(`\\b${s}\\b`).test(lower)) tokens.push(s);
  }
  const synTokens = expandSynonyms(tokens);
  const phrase = normalize(message);

  const layanan = c.layanan
    .map((e, idx) => ({ e, idx, s: scoreDoc(e.search, e.name.toLowerCase(), tokens, synTokens, phrase) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.idx - b.idx)
    .slice(0, TOP_LAYANAN)
    .map((x) => x.e);

  const kbli = c.kbli
    .map((e, idx) => ({ e, idx, s: scoreDoc(e.search, `${e.title} ${e.code}`.toLowerCase(), tokens, synTokens, phrase) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.idx - b.idx)
    .slice(0, TOP_KBLI)
    .map((x) => x.e);

  const glosarium = c.glosarium
    .map((e, idx) => ({ e, idx, s: scoreDoc(e.search, `${e.term} ${e.abbr || ""} ${e.en || ""}`.toLowerCase(), tokens, synTokens, phrase) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.idx - b.idx)
    .slice(0, TOP_GLOSARIUM)
    .map((x) => x.e);

  return { layanan, kbli, glosarium };
}

// ------------------------------------------------------------
// BLOK PROMPT — sumber terpilih + ATURAN GROUNDING
// ------------------------------------------------------------

function formatRupiah(n: number): string {
  return `Rp ${n.toLocaleString("id-ID")}`;
}

/**
 * Baris paket unggulan (dipertahankan perilaku era RIZKI 2.0 —
 * selalu boleh ditawarkan); harga diambil runtime dari PACKAGES
 * (anti-drift, pola Task 76).
 */
function paketUnggulanLines(): string[] {
  return PACKAGES.slice(0, 8).map(
    (p) =>
      `- [S${p.id}] ${p.id} | ${p.name} — ${formatRupiah(p.price)} (${p.duration}) | Order: [${p.name} — ${formatRupiah(p.price)}](${`/checkout?paket=${p.id}`})`
  );
}

/**
 * Susun blok sumber RAG untuk system prompt chat.
 * Dengan grounding contract: sitasi [Sx]/[Kx]/[Gx] + larangan
 * mengarang kode/harga/link di luar blok.
 */
export function buildRagBlock(message: string): string {
  const { layanan, kbli, glosarium } = retrieveSources(message);
  const lines: string[] = [
    "",
    "",
    "=== SUMBER PENGETAHUAN SERVER (RAG) — data langsung dari sistem, WAJIB jadi dasar jawaban ===",
    "--- PAKET UNGGULAN (selalu boleh ditawarkan) ---",
    ...paketUnggulanLines(),
  ];
  if (layanan.length > 0) {
    lines.push("--- LAYANAN KATALOG PALING RELEVAN (kode, harga, dan link WAJIB dipakai persis) ---");
    layanan.forEach((e, i) => {
      lines.push(
        `- [S${i + 1}] ${e.id} | ${e.name} — ${formatRupiah(e.price)}${e.strike ? ` (normal ${formatRupiah(e.strike)})` : ""} (${e.duration}) | Order: [${e.name} — ${formatRupiah(e.price)}](${e.checkoutUrl})`
      );
    });
  }
  if (kbli.length > 0) {
    lines.push("--- KBLI 2025 PALING RELEVAN (HANYA kode ini yang boleh disebut sebagai rekomendasi spesifik) ---");
    kbli.forEach((e, i) => {
      lines.push(
        `- [K${i + 1}] ${e.code} — ${e.title} (${e.riskLabel}) | ${e.desc.slice(0, 180)} | Rujukan: [/kbli/${e.slug}](/kbli/${e.slug})`
      );
    });
  }
  if (glosarium.length > 0) {
    lines.push("--- GLOSARIUM PALING RELEVAN (definisi resmi situs) ---");
    glosarium.forEach((e, i) => {
      lines.push(
        `- [G${i + 1}] ${e.term}${e.en ? ` (${e.en})` : ""} — ${e.short.slice(0, 180)} | Rujukan: [/glosarium/${e.slug}](/glosarium/${e.slug})`
      );
    });
  }
  lines.push(
    [
      "ATURAN GROUNDING (ANTI-HALUSINASI):",
      "1. Jawab PERTAMA-TAMA dari sumber di atas; pengetahuan umum prosedur boleh menambah, TIDAK boleh bertentangan.",
      "2. Kutip sumber dengan penanda [S1]/[K1]/[G1] pada kalimat yang datanya berasal dari blok ini.",
      "3. Jika menyebut KODE KBLI spesifik: HANYA kode yang muncul di blok. Kode di luar blok = dilarang (jangan mengarang).",
      "4. Link order hanya untuk item di blok, format persis [Nama — Rp harga](/checkout?paket=KODE); SATU link per item.",
      "5. Rujukan /kbli/ & /glosarium/ hanya untuk slug yang muncul di blok — dilarang membuat slug sendiri.",
      "6. Jika kebutuhan user tidak ada di blok: jawab umum, arahkan ke /katalog dan tawarkan konsultasi gratis.",
    ].join("\n")
  );
  return lines.join("\n");
}

// ------------------------------------------------------------
// SANITIZER ANTI-HALUSINASI LAYER 2 — link rujukan
// ------------------------------------------------------------

/**
 * Validasi SEMUA link rujukan di balasan AI:
 * - /checkout?paket=KODE → KODE harus ada di PACKAGES/katalog
 *   (perilaku lama sanitizeCheckoutLinks, kini dipangkas duplikatnya).
 * - /kbli/{slug} → slug harus ada di KBLI_PAGES.
 * - /glosarium/{slug} → slug harus ada di GLOSSARY_TERMS.
 * Link tidak valid → dipangkas menjadi label teks biasa (tak pernah
 * 404 bagi pengunjung).
 */
export function sanitizeSourceLinks(reply: string): string {
  const c = buildCorpus();
  return reply
    .replace(
      /\[([^\]]+)\]\(\/checkout\?paket=([A-Za-z0-9-]+)\)/g,
      (full: string, label: string, code: string) => {
        const valid = PACKAGES.some((p) => p.id === code) || !!resolveAnyService(code);
        return valid ? full : label;
      }
    )
    .replace(
      /\[([^\]]+)\]\(\/kbli\/([a-z0-9-]+)\)/g,
      (full: string, label: string, slug: string) => (c.kbliSlugs.has(slug) ? full : label)
    )
    .replace(
      /\[([^\]]+)\]\(\/glosarium\/([a-z0-9-]+)\)/g,
      (full: string, label: string, slug: string) => (c.glosariumSlugs.has(slug) ? full : label)
    );
}

// ------------------------------------------------------------
// SANITIZER ANTI-HALUSINASI LAYER 3 — kode KBLI telanjang
// ------------------------------------------------------------

/**
 * Validasi sebutan kode KBLI berkonteks di balasan AI ("KBLI 47192",
 * "kode KBLI: 47192", "kode 47192"). Pola angka 5 digit TIDAK diikuti
 * konteks tak disentuh (angka harga/pajak di luar konteks aman).
 * Kode yang TIDAK ADA di KBLI 2025 (bukan cuma di luar blok — kode
 * nyata di luar blok masih pengetahuan valid) dipangkas menjadi
 * "kode dari tim kami" agar pengunjung tak menerima kode fiktif.
 */
export function sanitizeKbliCodes(reply: string, kbliCodes: Set<string>): string {
  return reply.replace(
    /\b((?:KBLI|kode)\s*(?:no\.?|nomor)?[:\s-]*)(\d{5})\b/gi,
    (full: string, prefix: string, code: string) =>
      kbliCodes.has(code) ? full : `${prefix}dari tim kami`
  );
}
