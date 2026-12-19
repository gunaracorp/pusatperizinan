// CEK RELATED FINAL vs 12.333 slug resolvable
import { readFileSync } from "node:fs";
import { join } from "node:path";
const ROOT = process.cwd();
const CONTENT = join(ROOT, "src/content/katalog-v5");
const index = JSON.parse(readFileSync(join(CONTENT, "index.json"), "utf8"));
const slugs = new Set(JSON.parse(readFileSync(join(process.cwd(), "scripts", "resolvable-slugs.json"), "utf8")));
let bad = 0;
const badMap = {};
for (const e of index) {
  const raw = JSON.parse(readFileSync(join(CONTENT, e.file), "utf8"));
  for (const r of raw.related || []) {
    if (r.u === "/katalog") continue;
    const s = r.u.replace(/^\/layanan\//, "");
    if (!slugs.has(s)) { bad++; badMap[r.u] = (badMap[r.u] || 0) + 1; }
  }
}
console.log(`related invalid FINAL: ${bad}`);
const entries = Object.entries(badMap).sort((a,b)=>b[1]-a[1]);
for (const [u, n] of entries.slice(0, 20)) console.log(`  ${n}x ${u}`);
console.log(`total unique broken targets: ${entries.length}`);
