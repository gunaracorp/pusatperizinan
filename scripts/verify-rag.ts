// ============================================================
// scripts/verify-rag.ts — QA RILIS v1.64.0 "Asisten Perizinan RAG"
// ============================================================
// Verifikasi ROADMAP-99 langkah 54 (Task 95):
//   1. Integritas korpus RAG (layanan orderable + KBLI 2025 + glosarium)
//   2. Kualitas retrieval deterministik (kueri populer perizinan)
//   3. Blok sumber RAG (grounding contract + sitasi + link order)
//   4. Sanitizer anti-halusinasi 3 jalur (/checkout, /kbli, /glosarium)
//   5. Determinisme & latensi (in-memory, tanpa IO)
// Jalankan: npx tsx scripts/verify-rag.ts
// ============================================================

import { PACKAGES } from "../src/lib/pricing";
import { KATALOG_V2 } from "../src/lib/katalog-v2";
import { KATALOG_V3 } from "../src/lib/katalog-v3";
import { KBLI_PAGES, KBLI_RICH_MATCHED } from "../src/lib/kbli-catalog";
import { GLOSSARY_TERMS } from "../src/lib/glosarium";
import {
  getRagStats,
  retrieveSources,
  buildRagBlock,
  sanitizeSourceLinks,
  sanitizeKbliCodes,
  getKbliCodes,
} from "../src/lib/rag";

const ok = (msg: string) => console.log("  ✓ " + msg);
const fail = (msg: string) => {
  console.error("  ✗ " + msg);
  process.exitCode = 1;
};
const assert = (cond: boolean, msg: string) => (cond ? ok(msg) : fail(msg));

console.log("\n1) Integritas korpus RAG (layanan + KBLI + glosarium)");
const stats = getRagStats();
const expectLayanan = PACKAGES.length + KATALOG_V2.length + KATALOG_V3.length;
assert(stats.layanan === expectLayanan, `layanan orderable terindeks: ${stats.layanan}/${expectLayanan} (PACKAGES ${PACKAGES.length} + v2 ${KATALOG_V2.length} + v3 ${KATALOG_V3.length})`);
assert(stats.kbli === KBLI_PAGES.length, `KBLI terindeks: ${stats.kbli}/${KBLI_PAGES.length}`);
assert(stats.glosarium === GLOSSARY_TERMS.length, `glosarium terindeks: ${stats.glosarium}/${GLOSSARY_TERMS.length}`);
assert(stats.total >= 2700, `total korpus ≥ 2.700 dokumen: ${stats.total}`);
const kbliCodes = new Set(KBLI_PAGES.map((k) => k.code));
assert(kbliCodes.size === KBLI_PAGES.length, `kode KBLI unik: ${kbliCodes.size}/${KBLI_PAGES.length} (nol duplikat)`);

console.log("\n2) Kualitas retrieval — kueri populer perizinan");
const q1 = retrieveSources("jualan skincare online dari rumah");
assert(q1.layanan.length > 0, "skincare → layanan relevan muncul");
assert(
  q1.layanan.some((e) => /bpom|kosmetik|kecantikan|edar/i.test(e.name + " " + e.id)),
  "skincare → layanan BPOM/kosmetik terjangkau"
);
assert(
  q1.kbli.some((e) => /kosmetik|kecantikan/i.test(e.title + " " + e.desc)),
  "skincare → KBLI kosmetik/kecantikan muncul"
);

const q2 = retrieveSources("buka kafe kedai kopi di bandung");
assert(q2.kbli.length > 0, "kafe → KBLI relevan muncul");
assert(
  q2.kbli.some((e) => /56304|kedai|minuman/i.test(e.code + " " + e.title)),
  "kafe → KBLI 56304 (Kedai Minuman) terjangkau"
);

const q3 = retrieveSources("pendirian PT untuk startup tech");
assert(
  q3.layanan.some((e) => /pt/i.test(e.id + " " + e.name)),
  "PT → layanan pendirian PT terjangkau"
);

const q4 = retrieveSources("apa itu NIB dan cara daftar di OSS");
assert(
  q4.glosarium.some((e) => /nib/i.test(e.term + " " + (e.abbr || ""))),
  "NIB → glosarium NIB muncul"
);
assert(
  q4.layanan.some((e) => /nib/i.test(e.name + " " + e.id)),
  "NIB → layanan NIB/OSS terjangkau"
);

const q5 = retrieveSources("izin edar BPOM untuk produk kosmetik");
assert(
  q5.layanan.some((e) => /bpom|edar/i.test(e.name + " " + e.id)),
  "BPOM → layanan izin edar terjangkau"
);

const q0 = retrieveSources("halo good morning weather how are you");
assert(q0.layanan.length <= 8, "kueri tak relevan → hasil tetap terbatas maksimum");

console.log("\n3) Blok sumber RAG — grounding contract");
const block = buildRagBlock("jualan skincare online dari rumah");
assert(block.includes("SUMBER PENGETAHUAN SERVER (RAG)"), "header blok RAG ada");
assert(block.includes("ATURAN GROUNDING"), "aturan grounding ada");
assert(/\[S\d+\]/.test(block), "penanda sitasi layanan [Sx] ada");
assert(/\[K\d+\] \d{5} — /.test(block), "penanda sitasi KBLI [Kx] + kode 5 digit ada");
assert(block.includes("/checkout?paket="), "link order format persis ada");
assert(block.includes("Jika menyebut KODE KBLI spesifik: HANYA kode yang muncul di blok"), "larangan mengarang kode KBLI ada");
const blockNoHit = buildRagBlock("zzz qwerty asdf");
assert(blockNoHit.includes("PAKET UNGGULAN"), "kueri tanpa hit → blok tetap berisi paket unggulan");
assert(!blockNoHit.includes("--- KBLI 2025 PALING RELEVAN"), "kueri tanpa hit → tanpa seksi KBLI terintrusi");

console.log("\n4) Sanitizer anti-halusinasi — 4 jalur rujukan");
const realKbliSlug = KBLI_PAGES[0].slug;
const realGloSlug = GLOSSARY_TERMS[0].slug;
const fake = [
  "[Lihat KBLI Palsu](/kbli/tidak-ada-slug-ini-99999)",
  "[Checkout Palsu](/checkout?paket=FAKE-TIDAK-ADA)",
  "[Glosarium Palsu](/glosarium/tidak-ada-slug-ini)",
].join(" ");
const sanitizedFake = sanitizeSourceLinks(fake);
assert(!sanitizedFake.includes("/kbli/tidak-ada"), "link /kbli palsu dipangkas");
assert(!sanitizedFake.includes("/checkout?paket=FAKE"), "link /checkout palsu dipangkas");
assert(!sanitizedFake.includes("/glosarium/tidak-ada"), "link /glosarium palsu dipangkas");
assert(sanitizedFake.includes("KBLI Palsu") && sanitizedFake.includes("Checkout Palsu"), "label tetap tersimpan sebagai teks biasa (tanpa 404)");
const real = `[/kbli/${realKbliSlug}](/kbli/${realKbliSlug}) [Checkout NIB](/checkout?paket=nib) [/glosarium/${realGloSlug}](/glosarium/${realGloSlug})`;
const sanitizedReal = sanitizeSourceLinks(real);
assert(sanitizedReal === real, "semua link RIL (kbli + checkout + glosarium) lolos utuh");

console.log("\n4b) Sanitizer layer 3 — kode KBLI telanjang berkonteks");
const codes = getKbliCodes();
assert(codes.size === KBLI_PAGES.length, `kode set resmi: ${codes.size} kode`);
const fakeCode = sanitizeKbliCodes("Rekomendasi: KBLI 99999 untuk usaha Anda.", codes);
assert(!fakeCode.includes("99999"), "kode KBLI fiktif 99999 dilucuti");
assert(fakeCode.includes("dari tim kami"), "kode fiktif diganti teks aman");
const realCode = sanitizeKbliCodes("Kode yang cocok: KBLI 56304 — Kedai Minuman.", codes);
assert(realCode.includes("56304"), "kode KBLI nyata 56304 utuh");
const priced = sanitizeKbliCodes("Biaya jasa Rp 15000 dan pajak 25000 tidak disentuh.", codes);
assert(priced === "Biaya jasa Rp 15000 dan pajak 25000 tidak disentuh.", "angka tanpa konteks KBLI/kode tak tersentuh");

console.log("\n5) Determinisme & latensi");
const a = JSON.stringify(retrieveSources("usaha catering dan frozen food"));
const b = JSON.stringify(retrieveSources("usaha catering dan frozen food"));
assert(a === b, "query sama → hasil identik (deterministik)");
retrieveSources("warmup warmup perizinan"); // pemanasan indeks
const probes = [
  "pendirian PT", "nib oss rba", "sertifikasi halal makanan",
  "virtual office jakarta", "izin edar bpom", "kbl untuk usaha kopi",
  "payroll gaji karyawan", "pbg slf gedung", "iso 9001 sertifikasi",
  "pma penanaman modal asing", "lkpm laporan bulanan", "amdal lingkungan",
  "ppiu ppiu haji umrah", "iata travel agent", "konsultan pajak coretax",
  "npwp perusahaan", "sni produk keamanan", "izin sekolah swasta",
  "konstruksi bangunan gedung", "ekspedisi kargo logistik",
];
const t0 = performance.now();
let maxMs = 0;
for (const p of probes) {
  const s = performance.now();
  retrieveSources(p);
  const d = performance.now() - s;
  if (d > maxMs) maxMs = d;
}
const avgMs = (performance.now() - t0) / probes.length;
assert(avgMs < 25, `latensi rata-rata retrieval: ${avgMs.toFixed(1)} ms (< 25 ms)`);
assert(maxMs < 100, `latensi terburuk retrieval: ${maxMs.toFixed(1)} ms (< 100 ms)`);

console.log(`\nRAG stats: ${stats.layanan} layanan + ${stats.kbli} KBLI (rich-matched ${KBLI_RICH_MATCHED}) + ${stats.glosarium} glosarium = ${stats.total} dokumen`);
console.log(
  process.exitCode === 1
    ? "\n✗ GAGAL — perbaiki temuan di atas sebelum rilis.\n"
    : "\n✓ verify-rag PASS — langkah 54 (Asisten Perizinan RAG) terverifikasi: korpus utuh, retrieval relevan & deterministik, blok grounding lengkap, sanitizer 4 jalur, latensi nol-IO.\n"
);
