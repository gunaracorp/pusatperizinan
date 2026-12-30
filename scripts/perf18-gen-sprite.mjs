#!/usr/bin/env node
// ============================================================
// PERF-18 (v1.85.0) — GENERATOR SPRITE IKON LUCIDE
// ============================================================
// Memindai file server-component beranda untuk:
//   1. <I n="NamaIkon" …/>          (pemakaian langsung)
//   2. iconName: "NamaIkon"          (hasil codemod data)
// lalu menarik data node lucide asli (path/circle/rect/line/…) dari
// node_modules/lucide-react dan menulis src/components/icons/
// sprite-data.generated.ts.
//
// Sumber kebenaran path tetap lucide — ikon dijamin identik piksel
// dengan lucide-react yang dirender komponen. Jalankan: npm run gen:sprite
// ============================================================

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src/components/icons/sprite-data.generated.ts");

// File yang dipindai (beranda server + data lib yang dipakainya)
const SCAN_FILES = [
  "src/app/page.tsx",
  "src/components/landing/header-server.tsx",
  "src/components/landing/hero-server.tsx",
  "src/components/landing/hero-copy.tsx",
  "src/components/landing/stats-bar.tsx",
  "src/components/landing/government-channels.tsx",
  "src/components/landing/services.tsx",
  "src/components/landing/tax-services.tsx",
  "src/components/landing/work-abroad.tsx",
  "src/components/landing/virtual-office.tsx",
  "src/components/landing/certifications.tsx",
  "src/components/landing/catalog-teaser.tsx",
  "src/components/landing/license-checker-teaser.tsx",
  "src/components/landing/cost-calculator-teaser.tsx",
  "src/components/landing/knowledge-hub.tsx",
  "src/components/landing/blog-hub.tsx",
  "src/components/landing/email-course.tsx",
  "src/components/landing/coverage.tsx",
  "src/components/landing/why-us.tsx",
  "src/components/landing/office-gallery.tsx",
  "src/components/landing/process.tsx",
  "src/components/landing/pricing.tsx",
  "src/components/landing/testimonials.tsx",
  "src/components/landing/team.tsx",
  "src/components/landing/comparison.tsx",
  "src/components/landing/faq.tsx",
  "src/components/landing/final-cta.tsx",
  "src/components/landing/html-sitemap.tsx",
  "src/components/landing/footer.tsx",
  "src/components/landing/bottom-nav-static.tsx",
  "src/components/landing/chat-link.tsx",
  "src/components/landing/consent-vanilla.tsx",
  "src/lib/landing-data.ts",
  "src/lib/tax-services.ts",
  "src/lib/pmi-services.ts",
  "src/lib/seo-content.ts",
  "src/lib/coverage-data.ts",
  "src/lib/blog-content.ts",
  "src/lib/blog-content-plus.ts",
];

// ---------- Resolusi PascalCase → file ikon lucide ----------
const lucideIndex = readFileSync(
  join(ROOT, "node_modules/lucide-react/dist/esm/lucide-react.js"),
  "utf-8"
);
// Format riil lucide: export { default as CheckCircle2, default as CircleCheck, … } from './icons/circle-check.js'
const nameToFile = new Map();
for (const m of lucideIndex.matchAll(
  /export\s*{([^}]*)}\s*from\s*'(\.\/icons\/[\w-]+\.js)'/g
)) {
  for (const a of m[1].matchAll(/default\s+as\s+(\w+)/g)) {
    nameToFile.set(a[1], m[2]);
  }
}
// kebab fallback: shield-check → icons/shield-check.js
const kebab = (s) =>
  s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Z])([A-Z][a-z])/g, "$1-$2").toLowerCase();

function loadIconNode(pascalName) {
  let rel = nameToFile.get(pascalName);
  if (!rel) {
    const k = kebab(pascalName);
    rel = `./icons/${k}.js`;
    if (!existsSync(join(ROOT, "node_modules/lucide-react/dist/esm", rel))) {
      // alias -2 → tanpa -2 (CheckCircle2 → circle-check sudah termap index;
      // fallback lain: hapus digit)
      rel = `./icons/${k.replace(/-?\d+$/, "")}.js`;
    }
  }
  const abs = join(ROOT, "node_modules/lucide-react/dist/esm", rel);
  if (!existsSync(abs)) return null;
  const src = readFileSync(abs, "utf-8");
  const m = src.match(/const __iconNode = (\[[\s\S]*?\]);\s*\n/);
  if (!m) return null;
  try {
    // literal array JS aman dieval lokal (data statis lucide)
    // eslint-disable-next-line no-new-func
    return Function(`"use strict"; return (${m[1]});`)();
  } catch {
    return null;
  }
}

// ---------- Pindai pemakaian ----------
const names = new Set();
for (const f of SCAN_FILES) {
  const p = join(ROOT, f);
  if (!existsSync(p)) continue;
  const src = readFileSync(p, "utf-8");
  for (const m of src.matchAll(/<I\s+[^>]*?\bn="([A-Za-z0-9]+)"/g)) names.add(m[1]);
  for (const m of src.matchAll(/iconName:\s*"([A-Za-z0-9]+)"/g)) names.add(m[1]);
}

// ---------- Susun data sprite ----------
const sprite = {};
const missing = [];
for (const n of [...names].sort()) {
  const node = loadIconNode(n);
  if (!node) {
    missing.push(n);
    continue;
  }
  sprite[n] = node.map(([tag, attrs]) => [tag, attrs]);
}

const ts = `// ============================================================
// AUTO-GENERATED oleh scripts/perf18-gen-sprite.mjs — JANGAN EDIT.
// Sumber: node_modules/lucide-react (v terpasang). Regenerasi:
//   npm run gen:sprite
// Berisi ${Object.keys(sprite).length} ikon terpakai beranda (server sprite).
// ============================================================

export const SPRITE: Record<string, [string, Record<string, string>][]> = ${JSON.stringify(sprite, null, 0)} as const;
`;
writeFileSync(OUT, ts);
console.log(
  `[perf18-sprite] ${Object.keys(sprite).length} ikon → ${OUT} (${
    (ts.length / 1024).toFixed(1)
  } KB)`
);
if (missing.length) {
  console.warn(`[perf18-sprite] TIDAK KETEMU: ${missing.join(", ")}`);
  process.exitCode = 2;
}
