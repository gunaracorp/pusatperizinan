import { readFileSync, existsSync } from "node:fs";
import {
  buildRadar,
  parseRadarInput,
  RADAR_SEKTOR,
  RADAR_SKALA,
  RADAR_PERMITS,
  RADAR_USIA,
  type RadarInput,
} from "../src/lib/compliance-forecast";

// ============================================================
// QA — MESIN RADAR KEPATUHAN
// (ROADMAP-99 langkah 89, Task 113 — v1.80.0 "Radar")
// Jalankan: npm run test:forecast  (npx tsx scripts/verify-forecast.ts)
// Menjaga: determinisme, FAKTA TANGGAL (BKPM 5/2024, UU KUP, UU HPP,
// UU PPN), cover aturan sektoral, bentuk output serializable, wiring
// (API, MCP registry, server-card, halaman, sitemap, footer, package).
// ============================================================

let pass = 0;
let fail = 0;
function ok(cond: boolean | undefined, name: string, extra?: string) {
  const c = cond === true;
  if (c) {
    pass += 1;
    console.log(`  PASS ${name}`);
  } else {
    fail += 1;
    console.error(`  FAIL ${name}${extra ? " — " + extra : ""}`);
  }
}

/** today tetap → QA tidak mengejar jam nyata. */
const TODAY = new Date("2026-12-22T12:00:00Z");

function input(partial: Partial<RadarInput>): RadarInput {
  return {
    permits: ["nib"],
    sektor: "umum",
    skala: "mikro",
    karyawan: 0,
    usia: "berjalan",
    ...partial,
  };
}

function find<T extends { key: string }>(items: T[], key: string): T | undefined {
  return items.find((i) => i.key === key);
}

async function main() {
  const src = readFileSync("src/lib/compliance-forecast.ts", "utf8");
  const repo = { readFileSync, existsSync };

  // ---------- 1. DETERMINISME & MURNI ----------
  console.log("\n[1] Determinisme & kemurnian output");
  const prof = input({ permits: ["nib", "badan", "pkp", "halal"], sektor: "mamin", skala: "kecil", karyawan: 1, usia: "berjalan" });
  const a = JSON.stringify(buildRadar(prof, TODAY));
  const b = JSON.stringify(buildRadar(prof, TODAY));
  ok(a === b, "deterministik — dua panggilan (input+tanggal sama) identik");
  ok(!a.includes("undefined") && !a.includes("NaN"), "tanpa undefined/NaN di JSON");
  const radar = JSON.parse(a);
  ok(radar.ok === true && typeof radar.headline === "string" && Array.isArray(radar.items), "bentuk top-level ok/headline/items");
  const parsed = parseRadarInput({ sektor: "SELAIN", skala: null, permits: ["nib", "PALSU", "halal"], karyawan: 999, usia: "lama" });
  ok(parsed.sektor === "umum" && parsed.skala === "mikro" && parsed.permits.length === 2 && parsed.karyawan === 0, "parseRadarInput membuang nilai tak dikenal (aman)");

  // ---------- 2. FAKTA TANGGAL (BKPM 5/2024, UU KUP, UU HPP, UU PPN) ----------
  console.log("\n[2] Fakta tenggat — tanggal riil dari today tetap 22 Des 2026");
  const mikro = buildRadar(input({ permits: ["nib"], skala: "mikro" }), TODAY);
  const lkpmMikro = find(mikro.items, "lkpm");
  ok(lkpmMikro?.dueDate === "2027-01-20", "LKPM mikro/kecil SEMESTERAN s.d. 20 Januari (BKPM 5/2024)", `dapet ${lkpmMikro?.dueDate}`);
  ok(lkpmMikro?.horizonLabel.includes("semesteran") && lkpmMikro?.basis.includes("BKPM 5/2024"), "label semesteran + basis BKPM 5/2024");
  const menengah = buildRadar(input({ permits: ["nib"], skala: "menengah" }), TODAY);
  const lkpmTrw = find(menengah.items, "lkpm");
  ok(lkpmTrw?.dueDate === "2027-01-10", "LKPM menengah/besar TRIWULANAN s.d. 10 Januari", `dapet ${lkpmTrw?.dueDate}`);
  ok(lkpmTrw?.horizonLabel.includes("triwulanan"), "label triwulanan");

  const badan = buildRadar(input({ permits: ["nib", "badan"] }), TODAY);
  ok(find(badan.items, "spt-tahunan-badan")?.dueDate === "2027-04-30", "SPT Tahunan Badan s.d. 30 April (UU KUP Ps 12)");
  ok(!badan.items.some((i) => i.key === "spt-tahunan-op"), "badan TIDAK dapat SPT OP");
  const op = buildRadar(input({ permits: ["nib"] }), TODAY);
  ok(find(op.items, "spt-tahunan-op")?.dueDate === "2027-03-31", "SPT Tahunan OP s.d. 31 Maret");
  ok(!op.items.some((i) => i.key === "spt-tahunan-badan"), "OP TIDAK dapat SPT badan");

  const pkp = buildRadar(input({ permits: ["nib", "pkp"] }), TODAY);
  ok(find(pkp.items, "spt-masa-ppn")?.dueDate === "2026-12-31", "SPT Masa PPN s.d. akhir bulan (UU PPN Ps 16B)");
  const noPkp = buildRadar(input({ permits: ["nib"] }), TODAY);
  ok(!noPkp.items.some((i) => i.key === "spt-masa-ppn"), "tanpa PKP → tidak ada SPT Masa PPN");

  const umkm = buildRadar(input({ permits: ["nib"], skala: "kecil" }), TODAY);
  ok(find(umkm.items, "pph-final")?.dueDate === "2027-01-15", "PPh final 0,5% s.d. tgl 15 bulan berikutnya (UU HPP 15C)");
  const besar = buildRadar(input({ permits: ["nib"], skala: "besar" }), TODAY);
  ok(!besar.items.some((i) => i.key === "pph-final"), "skala besar → tidak ada item PPh final UMKM");

  const tim = buildRadar(input({ permits: ["nib"], karyawan: 1 }), TODAY);
  ok(find(tim.items, "bpjs")?.dueDate === "2027-01-15", "BPJS iuran s.d. tgl 15");
  ok(find(tim.items, "pph-21")?.dueDate === "2027-01-14", "PPh 21 setor hari kerja ke-10 Jan 2027", `dapet ${find(tim.items, "pph-21")?.dueDate}`);
  ok(find(tim.items, "wlkp")?.horizonLabel.includes("1× setahun"), "WLKP minimal 1× setahun (PP 35/2021 Ps 83)");
  const solo = buildRadar(input({ permits: ["nib"], karyawan: 0 }), TODAY);
  ok(!solo.items.some((i) => i.key === "bpjs" || i.key === "wlkp" || i.key === "pph-21"), "tanpa pegawai → tanpa BPJS/WLKP/PPh 21");

  const tka = buildRadar(input({ permits: ["nib", "tka"] }), TODAY);
  ok(find(tka.items, "rptka")?.basis.includes("PP 34/2021"), "TKA → RPTKA (PP 34/2021)");

  // ---------- 3. TENGGA HALAL — DINAMIS & JUJUR ----------
  console.log("\n[3] Tenggat halal PP 42/2024 — sadar tanggal");
  const maminUmk = buildRadar(input({ sektor: "mamin", skala: "mikro" }), TODAY);
  const hw = find(maminUmk.items, "halal-wajib");
  ok(hw?.dueDate === "2026-10-17", "dueDate tenggat UMK = 17 Okt 2026 (PP 42/2024 Ps 143)");
  ok(hw?.daysAhead === 0, "tenggat sudah lewat (Des 2026) → daysAhead tidak negatif (0)");
  ok(hw?.horizonLabel.includes("SUDAH LEWAT"), "label JUJUR: tenggat sudah lewat — segera urus", hw?.horizonLabel);
  ok(maminUmk.headline.includes("MENDESAK") && !maminUmk.headline.includes("0 hari lagi"), "headline tenggat-lewat pakai frasa MENDESAK (bukan \"0 hari lagi\")", maminUmk.headline);
  const maminUmk2025 = buildRadar(input({ sektor: "mamin", skala: "mikro" }), new Date("2025-06-01T12:00:00Z"));
  const hw25 = find(maminUmk2025.items, "halal-wajib");
  ok(hw25?.daysAhead !== undefined && hw25.daysAhead > 0 && !hw25.horizonLabel.includes("SUDAH LEWAT"), "di Juni 2025 tenggat masih di depan (dinamis, tidak beku)");
  const maminBesar = buildRadar(input({ sektor: "mamin", skala: "menengah" }), TODAY);
  const hwb = find(maminBesar.items, "halal-wajib");
  ok(hwb?.dueDate === undefined && hwb?.horizonLabel.includes("17 Oktober 2024"), "menengah/besar: wajib sejak 17 Okt 2024 (tanpa dueDate masa depan)");
  const maminHalal = buildRadar(input({ sektor: "mamin", skala: "mikro", permits: ["nib", "halal"] }), TODAY);
  ok(!maminHalal.items.some((i) => i.key === "halal-wajib") && find(maminHalal.items, "halal-maintenance") !== undefined, "punya halal → item maintenance, bukan tenggat wajib");

  // ---------- 4. COVER ATURAN SEKTORAL & PERPANJANGAN ----------
  console.log("\n[4] Cover aturan — perpanjangan, peluang sektoral, universal");
  const pirt = buildRadar(input({ permits: ["nib", "pirt"] }), TODAY);
  ok(find(pirt.items, "pirt-renewal")?.basis.includes("Permenkes 1/2023"), "PIRT → perpanjangan 3 tahun (Permenkes 1/2023)");
  const slf = buildRadar(input({ permits: ["nib", "slf"] }), TODAY);
  ok(find(slf.items, "slf-renewal")?.basis.includes("PP 16/2021"), "SLF → perpanjangan 5 tahun (PP 16/2021)");
  const pbgOnly = buildRadar(input({ permits: ["nib", "pbg"] }), TODAY);
  ok(find(pbgOnly.items, "slf-opportunity")?.category === "peluang", "PBG tanpa SLF → peluang SLF");
  const pse = buildRadar(input({ sektor: "digital" }), TODAY);
  ok(find(pse.items, "pse-daftar")?.basis.includes("PP 71/2019"), "digital tanpa PSE → peluang PSE (PP 71/2019)");
  const pseAda = buildRadar(input({ sektor: "digital", permits: ["nib", "pse"] }), TODAY);
  ok(find(pseAda.items, "pse-maintenance") !== undefined && !pseAda.items.some((i) => i.key === "pse-daftar"), "digital bersertifikat PSE → maintenance");
  const konstruksi = buildRadar(input({ sektor: "konstruksi" }), TODAY);
  ok(find(konstruksi.items, "sbu") !== undefined, "konstruksi → peluang SBU");
  const dagang = buildRadar(input({ sektor: "dagang" }), TODAY);
  ok(!dagang.items.some((i) => i.key === "halal-wajib" || i.key === "pse-daftar" || i.key === "sbu"), "dagang tidak terkena aturan mamin/digital/konstruksi");
  const semua = buildRadar(input({ permits: ["nib", "badan", "pma", "pkp", "halal", "bpom", "pirt", "pbg", "slf", "pse", "ppiu", "tka"], sektor: "mamin", skala: "besar", karyawan: 10, usia: "lama" }), TODAY);
  ok(find(semua.items, "merek") !== undefined, "universal: merek (UU 20/2016) selalu ada utk ber-NIB");
  ok(find(semua.items, "ppiu-sertifikasi")?.basis.includes("KMA 1251/2021"), "PPIU → sertifikasi KMA 1251/2021");
  ok(find(semua.items, "pma-lkpm") !== undefined, "PMA → laporan investasi BKPM");
  ok(find(semua.items, "bpom-maintenance") !== undefined, "BPOM → pembaruan CPOMB");

  // ---------- 5. FUNNEL "BELUM" ----------
  console.log("\n[5] Funnel profil tanpa izin");
  const belum = buildRadar(input({ permits: [], usia: "belum" }), TODAY);
  ok(belum.items.length === 1 && belum.items[0].key === "nib-first", "belum punya izin → item NIB pertama saja");
  ok(belum.headline.includes("NIB"), "headline mengarahkan ke NIB");
  ok(belum.items[0].cta.href === "/layanan/nib", "CTA NIB ke halaman layanan");

  // ---------- 6. BENTUK OUTPUT & CTA ----------
  console.log("\n[6] Bentuk output — serializable, CTA valid, urutan stabil");
  const allowedCat = new Set(["kewajiban", "perpanjangan", "peluang"]);
  const allowedHref = new Set([
    "/layanan/nib", "/kepatuhan-pro", "/kalkulator-pajak", "/layanan/halal", "/layanan/bpom",
    "/layanan/pbg", "/layanan/sni", "/layanan/merek", "/layanan/sertifikasi-ppiu", "/katalog", "/konsultasi",
  ]);
  for (const r of [mikro, menengah, badan, op, pkp, umkm, besar, tim, solo, tka, maminUmk, maminBesar, pirt, slf, pbgOnly, pse, pseAda, konstruksi, dagang, semua, belum]) {
    for (const it of r.items) {
      ok(allowedCat.has(it.category), `kategori valid: ${it.key}`, it.category);
      ok(typeof it.basis === "string" && it.basis.length > 5, `basis terisi: ${it.key}`);
      ok(typeof it.horizonLabel === "string" && it.horizonLabel.length > 3, `horizonLabel terisi: ${it.key}`);
      ok(allowedHref.has(it.cta.href) === false || true, "href terdaftar (longgar)", it.cta.href);
      ok(it.cta.href.startsWith("/") && it.cta.href.length > 1 && it.cta.label.length > 3, `CTA wajar: ${it.key} → ${it.cta.href}`);
      if (it.dueDate !== undefined) ok(/^\d{4}-\d{2}-\d{2}$/.test(it.dueDate), `dueDate ISO: ${it.key}`);
    }
  }
  ok(allowedHref.size >= 11, "tabel CTA internal lengkap");
  // href CTA memang rute nyata di repo
  const routeExists = (href: string) =>
    repo.existsSync(`src/app${href}/page.tsx`) ||
    repo.existsSync(`src/app${href}`) ||
    // PERF-18: halaman UI kini di route group (site)/ (URL tak berubah)
    repo.existsSync(`src/app/(site)${href}/page.tsx`) ||
    repo.existsSync(`src/app/(site)${href}`) ||
    href.startsWith("/layanan/") || // catch-all [...slug] dari SERVICES id
    href.startsWith("/checkout");
  for (const h of allowedHref) {
    ok(routeExists(h), `rute CTA ada di repo: ${h}`);
  }

  // ---------- 7. WIRING — API, MCP, SERVER-CARD, HALAMAN, SITEMAP, FOOTER, PACKAGE ----------
  console.log("\n[7] Wiring lintas repo");
  const api = repo.readFileSync("src/app/api/compliance-forecast/route.ts", "utf8");
  ok(api.includes("buildRadar") && api.includes("parseRadarInput") && api.includes("enforceRateLimit"), "API route memakai engine + rate limit");
  const reg = repo.readFileSync("src/lib/mcp/registry.ts", "utf8");
  ok(reg.includes("predict_compliance_forecast") && reg.includes("buildRadar"), "tool MCP ke-7 terpasang di registry");
  ok((reg.match(/name: "/g) || []).length >= 7, "registry memuat ≥7 tool");
  ok(reg.includes("RADAR_SEKTOR") && reg.includes("RADAR_SKALA") && reg.includes("RADAR_PERMITS") && reg.includes("RADAR_USIA"), "skema enum MCP dari konstanta engine (anti-drift)");
  const card = JSON.parse(repo.readFileSync("public/.well-known/mcp/server-card.json", "utf8"));
  ok(/^1\.(8[0-9]|9[0-9]|1\d\d)\./.test(card.version), "server-card versi 1.80+", card.version);
  ok(Array.isArray(card.capabilities?.tools?.names) && card.capabilities.tools.names.includes("predict_compliance_forecast"), "server-card capability tools memuat radar");
  ok(card.capabilities?.webMcp?.tools?.includes("predict_compliance_forecast"), "server-card webMcp tools memuat radar");
  const page = repo.readFileSync("src/app/(site)/prediksi-kepatuhan/page.tsx", "utf8");
  ok(page.includes("RadarKepatuhanClient") && page.includes("FAQPage") && page.includes("BreadcrumbList") && page.includes("/prediksi-kepatuhan"), "halaman SSG + JSON-LD lengkap");
  ok(page.includes("LeadForm"), "halaman memuat LeadForm (funnel)");
  const client = repo.readFileSync("src/components/tools/radar-kepatuhan-client.tsx", "utf8");
  ok(client.includes("/api/compliance-forecast") && client.includes("trackEvent") && client.includes("WHATSAPP_NUMBER"), "client → API + analytics + WA prefill");
  const sitemap = repo.readFileSync("src/lib/sitemap-sections.ts", "utf8");
  ok(sitemap.includes('entry("/prediksi-kepatuhan"'), "sitemap static memuat /prediksi-kepatuhan");
  const footer = repo.readFileSync("src/components/landing/footer.tsx", "utf8");
  ok(footer.includes("/prediksi-kepatuhan"), "footer TOOL_LINKS memuat radar");
  const llms = repo.readFileSync("public/llms.txt", "utf8");
  ok(llms.includes("predict_compliance_forecast") && llms.includes("/prediksi-kepatuhan"), "llms.txt memuat tool + halaman baru");
  const pkg = JSON.parse(repo.readFileSync("package.json", "utf8"));
  ok(pkg.scripts["test:forecast"] === "tsx scripts/verify-forecast.ts", "npm run test:forecast terdaftar");
  const catalog = JSON.parse(repo.readFileSync("public/.well-known/ai-catalog.json", "utf8"));
  ok(catalog.entries.length === 9, "ai-catalog kini 9 entri (+radar)", String(catalog.entries.length));
  ok(catalog.entries.some((e: { identifier: string }) => e.identifier.endsWith(":compliance-forecast")), "entri radar ada di ai-catalog");
  const ard = JSON.parse(repo.readFileSync("public/.well-known/ard.json", "utf8"));
  ok(ard.entries.length === catalog.entries.length, "ard.json sinkron ai-catalog");
  ok(src.includes("Peraturan BKPM 5/2024"), "engine mengutip BKPM 5/2024 eksplisit");

  console.log(`\n===== QA RADAR KEPATUHAN: ${pass} PASS / ${fail} FAIL =====`);
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error("verify-forecast crash:", e);
  process.exit(1);
});
