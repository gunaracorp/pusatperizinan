// AUDIT v3 — pindai SEMUA field teks JSON utk pola kalimat terpotong keras
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const CONTENT = join(ROOT, "src/content/katalog-v5");
const index = JSON.parse(readFileSync(join(CONTENT, "index.json"), "utf8"));

// Kata fungsional akhir = kalimat dipotong sebelum selesai
const DANGLING = [
  " dan seluruh", " seluruh", " dan", " di", " yang", " dengan", " untuk",
  " pada", " oleh", " dari", " adalah", " Kami", " kami", " Harga",
  " Konsultasi", " mulai", " termasuk", " mencakup", " hingga", " serta",
];

function classifyText(s) {
  if (typeof s !== "string" || s.length < 8) return null;
  const t = s.trim();
  for (const d of DANGLING) {
    if (t.endsWith(d)) return d;
  }
  // berakhir tanpa tanda akhir kalimat padahal tampak kalimat panjang
  if (!/[.!?:)$]/.test(t.slice(-2)) && t.length > 40) return "NO-PUNCT";
  return null;
}

const stats = {};
const samples = {};
function bump(field, tag, sample) {
  const k = `${field}:${tag}`;
  stats[k] = (stats[k] || 0) + 1;
  if (!samples[k]) samples[k] = sample;
}

let files = 0;
for (const e of index) {
  const raw = JSON.parse(readFileSync(join(CONTENT, e.file), "utf8"));
  files++;
  // index fields
  let tag = classifyText(e.desc);
  if (tag) bump("index.desc", tag, e.slug);
  tag = classifyText(e.title);
  if (tag) bump("index.title", tag, e.slug);
  // file fields
  tag = classifyText(raw.h1); if (tag) bump("h1", tag, e.slug);
  tag = classifyText(raw.val); if (tag) bump("val", tag, e.slug);
  tag = classifyText(raw.metaDesc); if (tag) bump("metaDesc", tag, e.slug);
  tag = classifyText(raw.regionNote); if (tag) bump("regionNote", tag, e.slug);
  tag = classifyText(raw.title); if (tag) bump("title", tag, e.slug);
  for (const st of raw.stats || []) { tag = classifyText(st.d); if (tag) bump("stats.d", tag, e.slug); }
  for (const d of raw.disclaimers || []) { tag = classifyText(d); if (tag) bump("disclaimers", tag, e.slug); }
  for (const s of raw.sections || []) {
    tag = classifyText(s.h2); if (tag) bump("section.h2", tag, e.slug);
    tag = classifyText(s.lead); if (tag) bump("section.lead", tag, e.slug);
    for (const p of s.paras || []) { tag = classifyText(p); if (tag) bump("section.paras", tag, e.slug); }
    for (const c of s.cards || []) { tag = classifyText(c.d); if (tag) bump("section.cards.d", tag, e.slug); }
    for (const st of s.steps || []) { tag = classifyText(st.d); if (tag) bump("section.steps.d", tag, e.slug); }
    for (const l of s.list || []) { tag = classifyText(l); if (tag) bump("section.list", tag, e.slug); }
    if (s.table) for (const row of s.table.rows) for (const cell of row) { tag = classifyText(cell); if (tag) bump("table.cell", tag, e.slug); }
  }
  for (const f of raw.faq || []) {
    tag = classifyText(f.a); if (tag) bump("faq.a", tag, e.slug);
    tag = classifyText(f.q); if (tag) bump("faq.q", tag, e.slug);
  }
  for (const t of raw.termasuk || []) { tag = classifyText(t); if (tag) bump("termasuk", tag, e.slug); }
  for (const t of raw.terpisah || []) { tag = classifyText(t); if (tag) bump("terpisah", tag, e.slug); }
}

console.log(`files scanned: ${files}`);
const keys = Object.keys(stats).sort((a, b) => stats[b] - stats[a]);
for (const k of keys) {
  console.log(`${stats[k]}\t${k}\tcontoh=${samples[k]}`);
}
