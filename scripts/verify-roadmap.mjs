#!/usr/bin/env node
/**
 * verify-roadmap.mjs — penjaga integritas ROADMAP-99.md
 * ============================================================
 * Diperkenalkan Task 98 (v1.67.0 "Company OS") setelah ditemukan
 * drift hitungan manual: footer mengklaim "58/99 penuh" padahal
 * kotak centang nyata 55 ✅ + 1 ⏳ — progress line di-update tangan
 * di 97+ task sehingga rawan salah hitung.
 *
 * Yang dijaga (exit 1 bila ada yang gagal):
 *   1. Kontinuitas nomor langkah: 1..TOTAL tanpa bolong & tanpa duplikat.
 *   2. Badge header (Total_Langkah / Fase) = hitungan nyata.
 *   3. Footer progress line = hitungan nyata (checked/total + parsial).
 *   4. Header tiap FASE ("— langkah A–B") memuat tepat langkah A..B,
 *      berurutan, dan tidak ada langkah yang jatuh di luar fase mana pun.
 *   5. Kotak [x] wajib beranotasi rilis (✅ **vX.Y.Z) atau koreksi
 *      retroaktif; kotak [~] wajib beranotasi PARSIAL (⏳).
 *
 * Jalankan: node scripts/verify-roadmap.mjs  (nol dependency)
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const file = join(root, "ROADMAP-99.md");
const md = readFileSync(file, "utf8");

let failures = 0;
const fail = (msg) => {
  failures++;
  console.error(`  ✗ ${msg}`);
};
const pass = (msg) => console.log(`  ✓ ${msg}`);

// ---------- 1. Parse langkah bernomor ----------
const stepRe = /^- \[( |x|~)\] \*\*(\d+)\.\*\*/gm;
const steps = [];
let m;
while ((m = stepRe.exec(md)) !== null) {
  steps.push({ num: Number(m[2]), state: m[1], index: m.index });
}
const nums = steps.map((s) => s.num);
const total = nums.length;
const dupes = nums.filter((n, i) => nums.indexOf(n) !== i);
const gaps = [];
for (let i = 1; i <= total; i++) if (!nums.includes(i)) gaps.push(i);
const outOfRange = nums.filter((n) => n < 1 || n > total);
if (dupes.length) fail(`nomor duplikat: ${[...new Set(dupes)].join(", ")}`);
else pass(`kontinuitas nomor: 1..${total} tanpa duplikat`);
if (gaps.length) fail(`nomor bolong: ${gaps.join(", ")}`);
else pass(`tanpa nomor bolong (1..${total})`);
if (outOfRange.length) fail(`nomor di luar rentang: ${outOfRange.join(", ")}`);

// ---------- 2. Hitungan status ----------
const checked = steps.filter((s) => s.state === "x");
const partial = steps.filter((s) => s.state === "~");
const unchecked = steps.filter((s) => s.state === " ");
console.log(
  `\n  Ringkasan: ${total} langkah — ${checked.length} ✅ penuh · ${partial.length} ⏳ parsial · ${unchecked.length} belum`,
);
if (checked.length + partial.length + unchecked.length !== total)
  fail("jumlah status tidak sama dengan total langkah");

// ---------- 3. Badge header ----------
const badgeTotal = /Total_Langkah-(\d+)-/.exec(md)?.[1];
if (!badgeTotal) fail("badge Total_Langkah tidak ditemukan");
else if (Number(badgeTotal) !== total)
  fail(`badge Total_Langkah=${badgeTotal} ≠ hitungan nyata ${total}`);
else pass(`badge Total_Langkah=${badgeTotal} = hitungan nyata`);

const faseHeaders = [...md.matchAll(/^## 📅 FASE (\d+) —/gm)].map((x) => Number(x[1]));
const badgeFase = /badge\/Fase-(\d+)-|Fase-(\d+)-10b981/.exec(md)?.[1] ?? /Fase-(\d+)-10b981/.exec(md)?.[1];
const maxFase = Math.max(...faseHeaders);
if (badgeFase && Number(badgeFase) !== maxFase)
  fail(`badge Fase=${badgeFase} ≠ fase tertinggi di dokumen (${maxFase})`);
else pass(`badge Fase=${badgeFase} konsisten dengan ${faseHeaders.length} seksi FASE (tertinggi ${maxFase})`);
if (faseHeaders.length !== [...new Set(faseHeaders)].length)
  fail("ada header FASE bernomor sama");

// ---------- 4. Rentang tiap FASE ----------
const faseRe = /^## 📅 (FASE \d+ —[^—]*)— langkah (\d+)[–-](\d+)/gm;
let faseCount = 0;
const claimed = new Set();
while ((m = faseRe.exec(md)) !== null) {
  faseCount++;
  const [, label, a, b] = m;
  const start = Number(a);
  const end = Number(b);
  // Langkah milik fase ini = semua langkah sebelum header fase berikutnya
  const nextHeader = [...md.slice(m.index + 1).matchAll(/^## 📅 FASE \d+/gm)][0];
  const sliceEnd = nextHeader ? m.index + 1 + nextHeader.index : md.length;
  const slice = md.slice(m.index, sliceEnd);
  const inFase = [...slice.matchAll(/^- \[( |x|~)\] \*\*(\d+)\.\*\*/gm)].map((x) => Number(x[2]));
  const expected = [];
  for (let i = start; i <= end; i++) expected.push(i);
  const same =
    inFase.length === expected.length && expected.every((n, i) => inFase[i] === n);
  if (!same)
    fail(`${label.trim()} langkah ${start}–${end}: header menjanjikan ${expected.length} langkah, isi nyata [${inFase.join(", ")}]`);
  else pass(`${label.trim()} langkah ${start}–${end}: isi cocok (${expected.length} langkah)`);
  for (const n of inFase) claimed.add(n);
}
if (faseCount === 0) fail("tidak ada header FASE ter-parse");
else pass(`total ${faseCount} fase ter-parse`);
const orphan = nums.filter((n) => !claimed.has(n));
if (orphan.length) fail(`langkah di luar rentang fase mana pun: ${orphan.join(", ")}`);
else pass("tidak ada langkah yatim (semua masuk rentang fase)");

// ---------- 5. Footer progress line ----------
const footer = /progres: \*\*(\d+)\/(\d+) langkah penuh \+ (\d+) parsial/.exec(md);
if (!footer) fail("footer progress line tidak ditemukan");
else {
  const [, done, tot, par] = footer;
  if (Number(done) !== checked.length)
    fail(`footer klaim ${done} penuh ≠ kotak nyata ${checked.length}`);
  if (Number(tot) !== total) fail(`footer klaim total ${tot} ≠ nyata ${total}`);
  if (Number(par) !== partial.length)
    fail(`footer klaim ${par} parsial ≠ nyata ${partial.length}`);
  if (!failures || (Number(done) === checked.length && Number(tot) === total && Number(par) === partial.length))
    pass(`footer progress line ${done}/${tot} + ${par} parsial = kotak nyata`);
}

// ---------- 6. Anotasi wajib ----------
const badChecked = checked.filter((s) => {
  const line = md.slice(s.index, md.indexOf("\n", s.index));
  return !/✅ \*\*v\d+\.\d+\.\d+/.test(line) && !/dicentang retroaktif/.test(line);
});
if (badChecked.length)
  fail(`kotak [x] tanpa anotasi rilis ✅ vX.Y.Z: ${badChecked.map((s) => `#${s.num}`).join(", ")}`);
else pass(`seluruh ${checked.length} kotak ✅ beranotasi rilis`);
const badPartial = partial.filter((s) => {
  const line = md.slice(s.index, md.indexOf("\n", s.index));
  return !/⏳/.test(line) || !/PARSIAL/i.test(line);
});
if (badPartial.length)
  fail(`kotak [~] tanpa anotasi ⏳ PARSIAL: ${badPartial.map((s) => `#${s.num}`).join(", ")}`);
else if (partial.length) pass(`seluruh ${partial.length} kotak ⏳ beranotasi PARSIAL`);

// ---------- Verdict ----------
console.log("");
if (failures) {
  console.error(`❌ verify-roadmap GAGAL — ${failures} masalah`);
  process.exit(1);
}
console.log(`✅ verify-roadmap PASS — ROADMAP-99.md konsisten (${total} langkah, ${faseCount} fase)`);
