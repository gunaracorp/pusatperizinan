// ============================================================
// FIXER DATA KATALOG v5 — perbaikan 3 kelas bug sekaligus
// ------------------------------------------------------------
// BUG-1 TITLE  : 412 judul terpotong ("X di | pusatperizinan.com" —
//                nama wilayah hilang di <title> SEO).
// BUG-2 DESC   : deskripsi meta dipotong keras di 160 char oleh
//                generator lama ("...dan seluruh." / "...Konsultasi" /
//                "...Harga mulai." / "...kabupaten di.").
// BUG-3 RELATED: 4.039 tautan "Se-kategori" menunjuk 26 slug hantu
//                yang tidak punya halaman di seluruh situs (404).
// ------------------------------------------------------------
// Strategi:
//  - TITLE: bangun ulang utuh dari `name` (nama layanan resmi) →
//    "{name} | pusatperizinan.com" hanya utk 412 yang rusak.
//  - DESC: regenerasi deterministik dari name/provinsi/price dgn
//    tangga template panjang (selalu kalimat utuh, ≤160 char,
//    kata kunci di depan, tahun 2026, harga, brand). Deskripsi
//    yang SEHAT dipertahankan apa adanya.
//  - RELATED: target hantu diganti slug v5 se-folder nyata,
//    deterministik via hash FNV-1a (reproducible), tanpa self/duplikat.
//  - CSV manifest hasil-produksi.csv di-regenerate (judul+words).
// Semua perubahan tercatat ke report JSON utk WORKLOG.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const CONTENT = join(ROOT, "src/content/katalog-v5");
const index = JSON.parse(readFileSync(join(CONTENT, "index.json"), "utf8"));
const fmtRupiah = (n) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n);

// ---------- util ----------
function fnv1a32(seed) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// slug resolvable (dari dump-slugs2.mts — 12.333 slug nyata situs)
const RESOLVABLE = new Set(
  JSON.parse(readFileSync(join(process.cwd(), "scripts", "resolvable-slugs.json"), "utf8")),
);

// ---------- BUG-1: title ----------
const TITLE_BROKEN = / di \| pusatperizinan\.com$/;
let nTitleFixed = 0;

function fixTitle(entry) {
  if (entry.title && TITLE_BROKEN.test(entry.title.trim())) {
    const t = `${entry.name} | pusatperizinan.com`;
    entry.title = t;
    nTitleFixed++;
    return true;
  }
  return false;
}

// ---------- BUG-2: desc ----------
// Deteksi kalimat akhir menggantung (potongan keras generator lama).
const DANGLING_END = new Set([
  "seluruh", "Harga", "Konsultasi", "mulai", "mencakup", "dan", "di",
  "yang", "dengan", "untuk", "pada", "oleh", "dari", "adalah", "kami",
  "Kami", "termasuk", "hingga", "serta", "kota/kabupaten", "kota",
  "Kota", "Kabupaten", "Gratis", "biaya", "Biaya", "syarat", "Syarat",
]);

function lastSentence(desc) {
  const t = desc.trim().replace(/\.$/, "");
  const parts = t.split(/\. (?=[A-Z0-9])/);
  return parts[parts.length - 1].trim();
}

function isDescBroken(entry, desc) {
  if (!desc) return true;
  const d = desc.trim();
  // 1. kalimat akhir berakhir dgn kata fungsional → potongan
  const last = lastSentence(d);
  const lastWord = last.split(/\s+/).pop().replace(/[.,]$/, "");
  if (DANGLING_END.has(lastWord)) return true;
  // 2. desc terpotong tanpa titik akhir padahal > 150 char
  if (!/[.!]$/.test(d) && d.length >= 150) return true;
  // 3. halaman provinsi tapi desc tak menyebut provinsi sama sekali
  if (entry.provinsi && !d.includes(entry.provinsi)) return true;
  return false;
}

function buildDesc(entry) {
  const name = entry.name.replace(/\s+/g, " ").trim();
  const price = `Rp${fmtRupiah(entry.price)}.`;
  const brand = "pusatperizinan.com";
  // Tangga template: pilih yang terpanjang dan tetap ≤160 char.
  const T = [
    `Jasa pengurusan ${name} 2026 oleh ${brand} — syarat lengkap, biaya transparan, dan pendampingan hingga dokumen resmi terbit. Harga mulai ${price}`,
    `${name} 2026 — syarat lengkap, biaya transparan, pendampingan hingga terbit oleh ${brand}. Harga mulai ${price}`,
    `${name} 2026 — syarat, biaya, dan pendampingan hingga terbit oleh ${brand}. Harga mulai ${price}`,
    `${name} — syarat, biaya, pendampingan hingga terbit oleh ${brand}. Harga mulai ${price}`,
    `${name} — pendampingan hingga terbit oleh ${brand}. Harga mulai ${price}`,
    `${name} — syarat & biaya lengkap di ${brand}.`,
  ];
  for (const t of T) if (t.length <= 160) return t;
  return T[T.length - 1];
}

// ---------- BUG-3: related ----------
const FOLDER_INDEX = new Map();
for (const e of index) {
  if (!FOLDER_INDEX.has(e.folder)) FOLDER_INDEX.set(e.folder, []);
  FOLDER_INDEX.get(e.folder).push(e);
}
const ALL_BY_SLUG = new Map(index.map((e) => [e.slug, e]));

function fixRelated(entry, raw) {
  if (!raw || !Array.isArray(raw.related)) return 0;
  const present = new Set(
    (raw.related || []).map((r) => r.u.replace(/^\/layanan\//, "")),
  );
  let fixes = 0;
  for (let i = 0; i < (raw.related || []).length; i++) {
    const r = raw.related[i];
    if (!r.u || r.u === "/katalog") continue;
    const target = r.u.replace(/^\/layanan\//, "");
    if (RESOLVABLE.has(target)) continue;
    // cari pengganti se-folder nyata: deterministik, tanpa self/duplikat
    const pool = (FOLDER_INDEX.get(entry.folder) || []).filter(
      (c) => c.slug !== entry.slug && !present.has(c.slug),
    );
    const pick = pool.length
      ? pool[fnv1a32(`${entry.slug}::${target}`) % pool.length]
      : null;
    const cross = index.filter(
      (c) =>
        c.folder !== entry.folder &&
        c.slug !== entry.slug &&
        !present.has(c.slug),
    );
    const final = pick ?? cross[fnv1a32(`${entry.slug}::${target}`) % cross.length];
    if (!final) continue;
    present.delete(target);
    present.add(final.slug);
    raw.related[i] = { t: final.name, u: `/layanan/${final.slug}`, tag: "Se-kategori" };
    fixes++;
  }
  // sinkronkan juga entri index (index tak menyimpan related — aman)
  return fixes;
}

// ---------- EKSEKUSI ----------
const report = { titleFixed: 0, descFixed: 0, relatedFixed: 0, descKept: 0, files: 0 };
const samples = { title: [], desc: [] };

const updatedIndex = [];
for (const entry of index) {
  const fp = join(CONTENT, entry.file);
  const raw = JSON.parse(readFileSync(fp, "utf8"));

  // TITLE
  if (fixTitle(entry)) raw.title = entry.title;

  // DESC
  if (isDescBroken(entry, entry.desc)) {
    const nd = buildDesc(entry);
    entry.desc = nd;
    raw.metaDesc = nd;
    report.descFixed++;
    if (samples.desc.length < 5) samples.desc.push({ slug: entry.slug, baru: nd, len: nd.length });
  } else report.descKept++;

  // RELATED
  report.relatedFixed += fixRelated(entry, raw);

  // tulis file
  writeFileSync(fp, JSON.stringify(raw));
  updatedIndex.push(entry);
  report.files++;
}

writeFileSync(join(CONTENT, "index.json"), JSON.stringify(updatedIndex));
report.titleFixed = nTitleFixed;

// ---------- CSV manifest ----------
const csvPath = join(ROOT, "halaman-layanan/hasil-produksi.csv");
const csvRaw = readFileSync(csvPath, "utf8");
const lines = csvRaw.trim().split("\n");
const header = lines[0];
function parseCsvLine(l) {
  const out = [];
  let cur = "", q = false;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (q) {
      if (c === '"') {
        if (l[i + 1] === '"') { cur += '"'; i++; } else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function escCsv(v) {
  return /[",]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}
const idxBySlug = new Map(updatedIndex.map((e) => [e.slug, e]));
const outLines = [header];
for (const l of lines.slice(1)) {
  const cols = parseCsvLine(l);
  const e = idxBySlug.get(cols[1].replace(/^\/layanan\//, ""));
  if (e) {
    cols[2] = e.title || cols[2];
    if (e.words) cols[3] = String(e.words);
  }
  outLines.push(cols.map(escCsv).join(","));
}
writeFileSync(csvPath, outLines.join("\n") + "\n");

writeFileSync("/home/z/my-project/scripts/fix-report.json", JSON.stringify({ ...report, samples }, null, 1));
console.log(JSON.stringify(report, null, 1));
