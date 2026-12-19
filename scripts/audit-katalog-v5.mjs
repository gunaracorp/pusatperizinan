// AUDIT DATA KATALOG v5 — cari bug data di index.json & file konten
// Jalankan: node /home/z/my-project/scripts/audit-katalog-v5.mjs
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const CONTENT = join(ROOT, "src/content/katalog-v5");
const bugs = [];
const warn = [];
let n = 0;

const idx = JSON.parse(readFileSync(join(CONTENT, "index.json"), "utf8"));
console.log(`index.json entries: ${idx.length}`);

// 1. Slug duplikat di index
const seen = new Map();
for (const e of idx) {
  if (seen.has(e.slug)) bugs.push(`DUPLICATE-SLUG: ${e.slug} (${seen.get(e.slug).file} vs ${e.file})`);
  seen.set(e.slug, e.file);
}

// 2. File konten ada & valid + field wajib
const slugsInFiles = new Set();
const filesOnDisk = [];
for (const folder of readdirSync(CONTENT)) {
  const fp = join(CONTENT, folder);
  if (!statSync(fp).isDirectory()) continue;
  for (const f of readdirSync(fp)) {
    if (!f.endsWith(".json")) continue;
    filesOnDisk.push(`${folder}/${f}`);
    const raw = JSON.parse(readFileSync(join(fp, f), "utf8"));
    slugsInFiles.add(raw.slug);
    if (!raw.slug) bugs.push(`NO-SLUG: ${folder}/${f}`);
    if (!raw.h1) bugs.push(`NO-H1: ${folder}/${f}`);
    if (!raw.name) bugs.push(`NO-NAME: ${folder}/${f}`);
    if (typeof raw.price !== "number" || raw.price <= 0) bugs.push(`BAD-PRICE: ${folder}/${f} price=${raw.price}`);
    if (!Array.isArray(raw.sections) || raw.sections.length === 0) bugs.push(`NO-SECTIONS: ${folder}/${f}`);
    if (!Array.isArray(raw.faq) || raw.faq.length === 0) warn.push(`NO-FAQ: ${folder}/${f}`);
    if (!Array.isArray(raw.termasuk) || raw.termasuk.length === 0) bugs.push(`NO-TERMASUK: ${folder}/${f}`);
    // title terpotong (poli "di |" dari sumber lama)
    if (raw.title && /\|\s*pusatperizinan/.test(raw.title) && /\sdi\s\|/.test(raw.title)) bugs.push(`TITLE-TERPOTONG: ${folder}/${f} → "${raw.title}"`);
    // metaDesc terlalu pendek
    if (raw.metaDesc && raw.metaDesc.length < 100) warn.push(`DESC-PENDEK: ${folder}/${f} len=${raw.metaDesc.length} "${raw.metaDesc.slice(0,60)}"`);
    // section alur tanpa steps
    const alur = (raw.sections||[]).find(s=>s.id==="alur");
    if (alur && (!alur.steps || alur.steps.length===0)) bugs.push(`ALUR-KOSONG: ${folder}/${f}`);
    const harga = (raw.sections||[]).find(s=>s.id==="harga");
    if (!harga) bugs.push(`NO-HARGA-SECTION: ${folder}/${f}`);
    // hematPct tak konsisten dgn price/priceOld
    if (raw.priceOld && raw.price && raw.hematPct) {
      const pct = Math.round(((raw.priceOld - raw.price) / raw.priceOld) * 100);
      if (pct !== raw.hematPct) warn.push(`HEMAT-MISMATCH: ${folder}/${f} claim=${raw.hematPct}% real=${pct}%`);
    }
    if (raw.priceOld && raw.price >= raw.priceOld) bugs.push(`PRICE>=OLD: ${folder}/${f} ${raw.price} vs ${raw.priceOld}`);
    n++;
  }
}
console.log(`content files parsed: ${n}`);

// 3. Index ↔ file saling melengkapi
for (const e of idx) {
  if (!existsSync(join(CONTENT, e.file))) bugs.push(`INDEX→FILE-HILANG: ${e.file}`);
}
for (const f of filesOnDisk) {
  if (!idx.some((e) => e.file === f)) bugs.push(`FILE→TAK-DI-INDEX: ${f}`);
}

// 4. Title index vs title file mismatch
for (const e of idx) {
  if (!existsSync(join(CONTENT, e.file))) continue;
  const raw = JSON.parse(readFileSync(join(CONTENT, e.file), "utf8"));
  if (raw.title && e.title && raw.title !== e.title) warn.push(`TITLE-INDEX-MISMATCH: ${e.file} index="${e.title}" file="${raw.title}"`);
  if (raw.price !== e.price) warn.push(`PRICE-INDEX-MISMATCH: ${e.file} index=${e.price} file=${raw.price}`);
}

// 5. Words < 1600 (standar master prompt)
let lowWords = 0;
for (const e of idx) if (e.words && e.words < 1600) lowWords++;
console.log(`entries dengan words<1600: ${lowWords}/${idx.length}`);

// 6. hasil-produksi.csv vs index (parser quoted-field benar — kolom asumsi memuat koma)
const csv = readFileSync(join(ROOT, "halaman-layanan/hasil-produksi.csv"), "utf8").trim().split("\n");
function parseCsvLine(l) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < l.length; i++) {
    const c = l[i];
    if (q) { if (c === '"') { if (l[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur); return out;
}
console.log(`hasil-produksi.csv rows: ${csv.length - 1}`);
const csvSlugs = new Set(csv.slice(1).map((l) => parseCsvLine(l)[1].replace(/^\/layanan\//, "")));
for (const e of idx) if (!csvSlugs.has(e.slug)) warn.push(`CSV-TANPA-SLUG: ${e.slug}`);

console.log(`\n===== BUGS: ${bugs.length}`);
for (const b of bugs.slice(0, 60)) console.log("  " + b);
console.log(`\n===== WARNINGS: ${warn.length}`);
const warnGroups = {};
for (const w of warn) {
  const k = w.split(":")[0];
  warnGroups[k] = (warnGroups[k] || 0) + 1;
}
console.log(JSON.stringify(warnGroups, null, 1));
for (const w of warn.slice(0, 40)) console.log("  " + w);
