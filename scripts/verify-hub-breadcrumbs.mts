// ============================================================
// PUSATPERIZINAN.COM — verify-hub-breadcrumbs (Task 102 QA)
// ------------------------------------------------------------
// Verifikasi integritas tautan breadcrumb & related katalog v1:
//  1. Setiap breadcrumb /layanan/kategori|wilayah/{slug} pada
//     ALL_SERVICE_PAGES harus cocok dengan getHubSlugs() (559 hub).
//  2. Setiap related string-nya harus resolvable (dataset lama).
// Jalankan: npx tsx scripts/verify-hub-breadcrumbs.mts (dari root repo)
// ============================================================
import { join } from "node:path";
process.chdir("/home/z/my-project/pusatperizinan");
const cat = await import(join("/home/z/my-project/pusatperizinan", "src/lib/catalog/index.ts"));
const hubs = new Set(cat.getHubSlugs());
// 1. Semua breadcrumb /layanan/kategori/{slug} & /layanan/wilayah/{slug} harus ada di hub
const gens = await import(join("/home/z/my-project/pusatperizinan", "src/lib/catalog/generators.ts"));
const pages = cat.ALL_SERVICE_PAGES ?? [];
const brokenBread = new Set();
for (const p of pages) {
  for (const b of p.breadcrumbs ?? []) {
    const m = b.href?.match(/^\/layanan\/(kategori|wilayah)\/(.+)$/);
    if (m && !hubs.has(`${m[1]}/${m[2]}`)) brokenBread.add(b.href);
  }
}
console.log(`breadcrumb hub rusak: ${brokenBread.size}`);
console.log([...brokenBread].slice(0, 10));
// 2. Semua href internal di page content (related, links) resolvable?
const slugs = new Set();
for (const p of pages) slugs.add(p.slug);
for (const s of cat.getCoreSlugs()) slugs.add(s.split("/").pop());
const v5 = await import(join("/home/z/my-project/pusatperizinan", "src/lib/katalog-v5.ts"));
for (const s of v5.KATALOG_V5_SLUGS) slugs.add(s.split("/").pop());
const v2 = await import(join("/home/z/my-project/pusatperizinan", "src/lib/katalog-v2.ts"));
for (const s of v2.KATALOG_V2_SLUGS) slugs.add(s.split("/").pop());
const v3 = await import(join("/home/z/my-project/pusatperizinan", "src/lib/katalog-v3.ts"));
for (const s of v3.KATALOG_V3_SLUGS) slugs.add(s.split("/").pop());
console.log(`total resolvable slugs: ${slugs.size}`);
let dead = 0; const deadList = [];
for (const p of pages) {
  for (const r of p.related ?? []) {
    const s = r.replace?.(/^\/layanan\//, "") ?? r;
    if (typeof r === "string" && !slugs.has(s)) { dead++; if (deadList.length < 10) deadList.push(`${p.slug} → ${r}`); }
  }
}
console.log(`related old-catalog mati: ${dead}`);
console.log(deadList);
// 3. glosarium slugs sample
const gl = await import(join("/home/z/my-project/pusatperizinan", "src/lib/glosarium/index.ts"));
const terms = gl.GLOSSARY_TERMS ?? [];
console.log(`glosarium: ${terms.length} istilah; sample: ${terms.slice(0,5).map(t=>t.slug)}`);
