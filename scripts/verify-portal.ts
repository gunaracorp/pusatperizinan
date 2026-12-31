import { existsSync, readFileSync } from "node:fs";
import {
  deriveOrderProgress,
  ORDER_STEPS,
  STAGE_LABEL,
} from "../src/lib/portal/progress";
import { computePortalStats } from "../src/lib/portal/stats";
import {
  buildPortalNotifications,
  countUnseen,
  orderDetailPath,
  rupiahShort,
} from "../src/lib/portal/notifications";
import { csvFilename, latestStageLabel, ordersToCsv } from "../src/lib/portal/csv";
import { scorePassword } from "../src/lib/portal/password-strength";
import { monthlyActivity, monthKeyWib } from "../src/lib/portal/activity";
import { isValidPortalPassword, parseProfilePatch } from "../src/lib/portal/account-rules";
import { isAwaitingPayment, matchesOrderFilter, ORDER_FILTERS, statusLabel } from "../src/lib/portal/status";
import { formatPhoneId, initials } from "../src/lib/portal/format";
import type { PortalEvent, PortalOrder } from "../src/lib/portal/types";

// ============================================================
// QA — PORTAL KLIEN "KOKPIT" (Task 121 — v1.86.0)
// Jalankan: npm run test:portal  (npx tsx scripts/verify-portal.ts)
// Menjaga: progres pesanan turunan data server (tanpa buatan),
// statistik dashboard, notifikasi, ekspor CSV (anti formula-
// injection), kekuatan password, aturan profil, aktivitas bulanan
// (WIB), dan wiring (rute, rate-limit, CSS, widget situs, versi).
// ============================================================

let pass = 0;
let fail = 0;
function ok(cond: boolean | undefined, name: string, extra?: string) {
  if (cond === true) {
    pass += 1;
    console.log(`  PASS ${name}`);
  } else {
    fail += 1;
    console.error(`  FAIL ${name}${extra ? " — " + extra : ""}`);
  }
}

const T0 = "2026-10-02T03:00:00.000Z"; // 10:00 WIB
function ev(stage: string, createdAt: string, message = "update"): PortalEvent {
  return { stage, message, actor: "admin", createdAt };
}
function order(partial: Partial<PortalOrder> = {}): PortalOrder {
  return {
    orderNo: "INV-TEST",
    serviceId: "nib",
    serviceName: "Pendaftaran NIB",
    amount: 750_000,
    customerName: "Budi Santoso",
    customerPhone: "6281234567890",
    customerEmail: null,
    notes: null,
    provider: "manual",
    paymentMethod: "qris",
    status: "PAID",
    paidAt: "2026-10-03T02:00:00.000Z",
    expiresAt: null,
    createdAt: T0,
    events: [],
    ...partial,
  };
}

async function main() {
  const read = (p: string) => readFileSync(p, "utf8");

  // ---------- 1. PROGRES PESANAN ----------
  console.log("\n[1] Progres pesanan — turunan data server");
  const unpaid = deriveOrderProgress(order({ status: "PENDING", paidAt: null, events: [ev("VERIFIKASI", T0)] }));
  ok(unpaid.current === 0 && unpaid.steps[0].state === "current", "belum bayar → langkah pembayaran berjalan");
  ok(unpaid.percent === 0 && unpaid.completed === false && !unpaid.stopped, "belum bayar → 0%, tidak selesai, tidak berhenti");
  ok(unpaid.steps.slice(1).every((s) => s.state === "pending"), "belum bayar → event kerja TIDAK memajukan langkah (server-truth)");

  const paidNoEvent = deriveOrderProgress(order({}));
  ok(paidNoEvent.steps[0].state === "done" && paidNoEvent.steps[0].at === "2026-10-03T02:00:00.000Z", "lunas → langkah pembayaran selesai pada paidAt");
  ok(paidNoEvent.current === 1 && paidNoEvent.steps[1].state === "current", "lunas tanpa event → verifikasi menjadi langkah berjalan");
  ok(paidNoEvent.percent === 20, `lunas tanpa event → 20% (1/5), dapat ${paidNoEvent.percent}`);

  const mid = deriveOrderProgress(order({ events: [ev("VERIFIKASI", T0), ev("CATATAN", "2026-10-05T00:00:00Z", "menunggu KTP"), ev("DIPROSES", "2026-10-06T00:00:00Z")] }));
  ok(mid.steps.map((s) => s.state).join(",") === "done,done,done,current,pending", "VERIFIKASI + DIPROSES → 3 selesai, Dokumen berjalan");
  ok(mid.steps[2].at === "2026-10-06T00:00:00.000Z", "waktu langkah = event tahap itu");
  ok(mid.current === 3 && !mid.completed, "tahap CATATAN tidak memajukan progres");

  // Event tidak urut di array → tetap diambil yang paling awal per tahap.
  const unsorted = deriveOrderProgress(order({ events: [ev("SELESAI", "2026-10-20T00:00:00Z"), ev("DOKUMEN", "2026-10-15T00:00:00Z"), ev("VERIFIKASI", "2026-10-04T00:00:00Z")] }));
  ok(unsorted.completed && unsorted.percent === 100 && unsorted.current === -1, "SELESAI tercatat → 100% selesai, tanpa langkah berjalan");
  ok(unsorted.steps[1].at === "2026-10-04T00:00:00.000Z", "event tak urut → waktu tahap tetap yang paling awal");

  const failed = deriveOrderProgress(order({ status: "FAILED", paidAt: null }));
  ok(failed.stopped && failed.current === -1 && failed.steps.every((s) => s.state === "pending"), "gagal → berhenti, tidak ada langkah berjalan");
  ok(ORDER_STEPS.length === 5 && Object.keys(STAGE_LABEL).length === 5, "5 langkah + 5 label tahap");

  // ---------- 2. STATISTIK ----------
  console.log("\n[2] Statistik dashboard");
  const stats = computePortalStats([
    order({ orderNo: "INV-1" }),
    order({ orderNo: "INV-2", events: [ev("SELESAI", T0)] }),
    order({ orderNo: "INV-3", status: "PENDING", paidAt: null, amount: 500_000 }),
    order({ orderNo: "INV-4", status: "EXPIRED", paidAt: null }),
  ]);
  ok(stats.total === 4 && stats.paid === 2 && stats.pending === 1 && stats.closed === 1, "jumlah per status");
  ok(stats.completed === 1 && stats.inProgress === 1, "lunas dibagi selesai vs dikerjakan");
  ok(stats.totalPaid === 1_500_000 && stats.totalPending === 500_000, "total lunas & tertunda (Rupiah)");
  ok(stats.lastOrderAt === T0, "waktu pesanan terakhir");
  ok(computePortalStats([]).total === 0 && computePortalStats([]).lastOrderAt === null, "tanpa pesanan → nol tanpa lempar");

  // ---------- 3. NOTIFIKASI ----------
  console.log("\n[3] Notifikasi (dari event + tagihan)");
  const nOrders = [
    order({ orderNo: "INV-A", events: [ev("VERIFIKASI", "2026-10-04T00:00:00Z", "Dokumen diperiksa"), ev("SELESAI", "2026-10-09T00:00:00Z", "Izin terbit")] }),
    order({ orderNo: "INV-B", status: "PENDING", paidAt: null, createdAt: "2026-10-08T00:00:00Z" }),
  ];
  const notes = buildPortalNotifications(nOrders);
  ok(notes.length === 3, `3 butir (2 progres + 1 tagihan), dapat ${notes.length}`);
  ok(notes[0].kind === "success" && notes[0].title.startsWith("Selesai"), "terbaru dulu — SELESAI 9 Okt di puncak");
  ok(notes.some((n) => n.kind === "warning" && n.id === "INV-B:awaiting"), "tagihan tertunda hadir sebagai peringatan");
  ok(notes.every((n) => n.href === orderDetailPath(n.href.includes("INV-A") ? "INV-A" : "INV-B")), "setiap notifikasi menunjuk halaman detail pesanan");
  ok(buildPortalNotifications(nOrders, 2).length === 2, "batas jumlah dihormati");
  ok(countUnseen(notes, null) === 3 && countUnseen(notes, "2026-10-09T00:00:00.000Z") === 0, "hitung belum dilihat dari penanda waktu");
  ok(rupiahShort(1_500_000) === "Rp 1,5 jt" && rupiahShort(2_000_000_000) === "Rp 2,0 M" && rupiahShort(900) === "Rp 900", "rupiah ringkas");

  // ---------- 4. EKSPOR CSV ----------
  console.log("\n[4] Ekspor CSV");
  const csv = ordersToCsv(nOrders);
  ok(csv.charCodeAt(0) === 0xfeff, "BOM UTF-8 untuk Excel");
  const lines = csv.split("\r\n");
  ok(lines[0].slice(1).split(";").length === 9 && lines.length === 4, "9 kolom + baris header + 2 data + baris kosong");
  ok(lines[1].includes("INV-A") && lines[1].includes("Lunas") && lines[1].includes(";750000;"), "nilai rupiah sebagai angka murni");
  ok(/\d{2}\/\d{2}\/\d{4} \d{2}\.\d{2}/.test(lines[1]), "tanggal dd/mm/yyyy hh.mm (WIB)");
  ok(lines[1].split(";")[7] === "Selesai", "tahap terakhir: Selesai");
  ok(lines[2].split(";")[7] === "—", "belum bayar tanpa event → tahap '—'");
  const injected = ordersToCsv([order({ orderNo: "=1+1", serviceName: 'Jasa "x";=cmd' })]);
  ok(injected.includes("'=1+1"), "sel diawali '=' diprefix tanda kutip (anti formula-injection)");
  ok(injected.includes('"Jasa ""x"";=cmd"'), "kutip ganda digandakan; teks setelah pemisah tetap satu sel");
  ok(/^pp-pesanan-\d{8}\.csv$/.test(csvFilename(new Date("2026-12-31T17:30:00Z"))), "nama file ber-tanggal WIB (20270101)");
  ok(csvFilename(new Date("2026-12-31T17:30:00Z")) === "pp-pesanan-20270101.csv", "31 Des 17:30Z = 1 Jan 2027 WIB");
  ok(latestStageLabel(order({ events: [ev("VERIFIKASI", T0), ev("CATATAN", T0)] })) === "Verifikasi dokumen", "label tahap mengabaikan CATATAN");

  // ---------- 5. KEKUATAN PASSWORD ----------
  console.log("\n[5] Kekuatan password");
  ok(scorePassword("").score === 0 && scorePassword("").percent === 0, "kosong → 0");
  ok(scorePassword("abc").score === 0, "pendek → 0");
  ok(scorePassword("password").score <= 1 && scorePassword("password").hints.some((h) => h.includes("umum")), "password umum → maks 1 + saran");
  ok(scorePassword("123456789012").score <= 1, "angka saja → maks 1");
  ok(scorePassword("aaaaaaaaAAAA1111").score <= 2, "berulang → maks 2");
  ok(scorePassword("abcdEFGH1234!@").score <= 2, "berurutan → maks 2");
  ok(scorePassword("T4hU!p@K3m#9rQz").score === 4, "acak campuran 15 karakter → 4");
  const strong = scorePassword("Kucing#Merah#2026#Xy");
  ok(strong.label === "Sangat kuat" && strong.percent === 100, "label + persen skor 4");
  ok(scorePassword("T4hU!p@K3").label === "Kuat" || scorePassword("T4hU!p@K3").label === "Cukup", "10 karakter campuran → Kuat/Cukup (bukan 4)");
  ok(isValidPortalPassword("abcdefgh") && !isValidPortalPassword("abcdefg") && !isValidPortalPassword("x".repeat(129)), "aturan panjang password 8–128");

  // ---------- 6. ATURAN PROFIL ----------
  console.log("\n[6] Aturan PATCH profil");
  ok(!parseProfilePatch(null).ok && !parseProfilePatch("x").ok, "body bukan objek → ditolak");
  ok(!parseProfilePatch({}).ok, "tanpa perubahan → ditolak");
  const nameOk = parseProfilePatch({ name: "  Budi   Santoso \n " });
  ok(nameOk.ok && nameOk.patch.name === "Budi Santoso", "nama dirapikan (spasi ganda + baris baru)");
  ok(!parseProfilePatch({ name: "B" }).ok && !parseProfilePatch({ name: "x".repeat(81) }).ok, "nama di luar 2–80 → ditolak");
  ok(!parseProfilePatch({ newPassword: "T4hU!p@K3m#" }).ok, "password baru tanpa password lama → ditolak");
  ok(!parseProfilePatch({ newPassword: "short", currentPassword: "lama" }).ok, "password baru < 8 → ditolak");
  const same = parseProfilePatch({ newPassword: "samasama123", currentPassword: "samasama123" });
  ok(!same.ok && same.ok === false && same.error.includes("berbeda"), "password baru = lama → ditolak");
  const pwOk = parseProfilePatch({ currentPassword: "Lama1234!", newPassword: "T4hU!p@K3m#" });
  ok(pwOk.ok && pwOk.patch.currentPassword === "Lama1234!" && pwOk.patch.name === undefined, "ganti password valid → patch lengkap");
  const ignored = parseProfilePatch({ name: "Budi Santoso", phone: "6280000000000", passwordHash: "x", role: "ADMIN" });
  ok(ignored.ok && ignored.patch.name === "Budi Santoso" && Object.keys(ignored.patch).length === 1, "field asing (phone/hash/role) diabaikan");

  // ---------- 7. FILTER & STATUS ----------
  console.log("\n[7] Filter tabel & label status");
  ok(ORDER_FILTERS.length === 5 && ORDER_FILTERS.map((f) => f.key).join(",") === "ALL,PENDING,ACTIVE,PAID,CLOSED", "5 tab filter");
  ok(matchesOrderFilter(order({ orderNo: "X" }), "ALL") && matchesOrderFilter(order({ orderNo: "X" }), "ACTIVE"), "lunas belum selesai → Sedang dikerjakan");
  ok(!matchesOrderFilter(order({ orderNo: "X", events: [ev("SELESAI", T0)] }), "ACTIVE"), "sudah SELESAI bukan 'Sedang dikerjakan'");
  ok(matchesOrderFilter(order({ orderNo: "X", status: "CHALLENGE", paidAt: null }), "PENDING") && isAwaitingPayment({ status: "CHALLENGE" }), "CHALLENGE dihitung menunggu bayar");
  ok(matchesOrderFilter(order({ orderNo: "X", status: "CANCELLED", paidAt: null }), "CLOSED"), "dibatalkan → Ditutup");
  ok(statusLabel("PAID") === "Lunas" && statusLabel("REFUNDED") === "Dikembalikan" && statusLabel("ANEH") === "ANEH", "label Indonesia; status tak dikenal apa adanya");

  // ---------- 8. AKTIVITAS BULANAN (WIB) ----------
  console.log("\n[8] Aktivitas bulanan — batas WIB");
  const now = new Date("2026-12-31T17:30:00Z"); // 1 Jan 2027 00:30 WIB
  const act = monthlyActivity(
    [
      order({ orderNo: "A", createdAt: "2026-12-31T17:00:00.000Z", amount: 100 }), // 1 Jan 2027 WIB
      order({ orderNo: "B", createdAt: "2026-12-31T16:00:00.000Z", amount: 200 }), // 31 Des 2026 WIB
      order({ orderNo: "C", createdAt: "2025-12-01T00:00:00.000Z", amount: 300 }), // di luar 12 bulan
      order({ orderNo: "D", createdAt: "2026-10-10T00:00:00.000Z", status: "PENDING", paidAt: null, amount: 400 }),
    ],
    12,
    now,
  );
  ok(act.length === 12 && act[11].key === "2027-01" && act[0].key === "2026-02", "12 ember, terakhir = bulan berjalan menurut WIB");
  ok(act[11].count === 1 && act[11].paid === 1 && act[11].paidAmount === 100, "pesanan 1 Jan WIB masuk ember Jan 2027");
  ok(act[10].count === 1 && act[10].paidAmount === 200, "pesanan 31 Des WIB masuk ember Des 2026");
  ok(act.reduce((s, b) => s + b.count, 0) === 3, "pesanan di luar rentang tidak dihitung");
  ok(act[8].count === 1 && act[8].paid === 0, "pesanan belum bayar dihitung jumlah, bukan nilai lunas");
  ok(monthKeyWib(new Date("2026-12-31T17:30:00Z")) === "2027-01", "monthKeyWib memakai Asia/Jakarta");
  ok(monthlyActivity([], 12, now).every((b) => b.count === 0), "tanpa pesanan → 12 ember nol");
  ok(["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"].includes(act[0].label), "label bulan Indonesia");

  // ---------- 9. FORMAT ----------
  console.log("\n[9] Format tampilan");
  ok(formatPhoneId("6281234567890") === "0812-3456-7890" && formatPhoneId("6281269999910") === "0812-6999-9910", "nomor 62xxx → 08xx-xxxx-xxxx");
  ok(initials("Budi Santoso") === "BS" && initials("Budi") === "BU" && initials("  ") === "?", "inisial nama");

  // ---------- 10. WIRING ----------
  console.log("\n[10] Wiring repo");
  const P = "src/app/(site)/portal/dashboard";
  const pages = [
    `${P}/layout.tsx`, `${P}/page.tsx`, `${P}/orders/page.tsx`, `${P}/orders/[orderNo]/page.tsx`,
    `${P}/invoice/[orderNo]/page.tsx`, `${P}/profil/page.tsx`, `${P}/pengaturan/page.tsx`,
    "src/app/api/portal/profile/route.ts", "src/app/error.tsx", "src/app/global-error.tsx",
    "src/lib/portal/load-portal.ts",
  ];
  ok(pages.every((p) => existsSync(p)), `${pages.length} file portal ada`);
  const ui = ["small-box", "info-box", "timeline", "callout", "stepper", "password-strength", "dashboard-card"].map((n) => `src/components/ui/${n}.tsx`);
  ok(ui.every((p) => existsSync(p)), `${ui.length} komponen UI baru ada`);
  const infoBox = read("src/components/ui/info-box.tsx");
  ok(infoBox.includes("fill-border") && infoBox.includes("BOX_FILL[tone]") && !/<rect[\s\S]{0,400}bg-/.test(infoBox.slice(infoBox.indexOf("<svg"))), "sparkline SVG memakai fill-* (bg-* tidak mewarnai <rect>)");

  const rate = read("src/lib/api-rate-limit.ts");
  ok(rate.includes('"/api/portal/profile": "write"'), "rate-limit: /api/portal/profile tier write");
  const route = read("src/app/api/portal/profile/route.ts");
  ok(route.includes("enforceRateLimit(req") && route.includes("verifyPassword(") && route.includes("currentUser("), "PATCH profil: guard rate-limit + verifikasi password lama + sesi");
  ok(!route.includes("passwordHash:") || route.includes("hashPassword("), "PATCH profil: password baru di-hash, tidak disimpan mentah");

  const css = read("src/app/globals.css");
  const reenabled = ["table", "sheet", "dropdown-menu", "switch"];
  ok(reenabled.every((n) => !css.includes(`@source not "../components/ui/${n}.tsx"`)), "CSS: table/sheet/dropdown-menu/switch diaktifkan kembali (dipakai portal)");
  ok(["alert", "sidebar", "chart", "calendar"].every((n) => css.includes(`@source not "../components/ui/${n}.tsx"`)), "CSS: komponen mati lainnya tetap dikecualikan");
  ok(css.includes('[data-pp-mini="1"]') && css.includes(".pp-card-body") && css.includes("@media print"), "CSS: aturan cangkang portal + cetak invoice");

  for (const f of ["bottom-nav", "floating-whatsapp"]) {
    ok(read(`src/components/landing/${f}.tsx`).includes('"/portal/dashboard"'), `${f} disembunyikan di /portal/dashboard`);
  }
  ok(read("src/components/landing/activity-feed.tsx").includes('p.startsWith("/portal/dashboard")'), "activity-feed disembunyikan di /portal/dashboard");

  const dashboard = read(`${P}/page.tsx`);
  const quick = [...dashboard.matchAll(/href: "(\/[a-z-]+)", label:/g)].map((m) => m[1]);
  ok(quick.length === 6 && quick.every((h) => existsSync(`src/app/(site)/${h.slice(1)}/page.tsx`)), `6 tautan aksi cepat menunjuk halaman yang ada (${quick.join(", ")})`);
  ok(dashboard.includes("computePortalStats") && dashboard.includes("loadPortalOrders"), "dashboard memakai loader + statistik (bukan angka hardcode)");

  for (const pg of [`${P}/page.tsx`, `${P}/layout.tsx`, `${P}/orders/page.tsx`, `${P}/profil/page.tsx`, `${P}/pengaturan/page.tsx`]) {
    ok(read(pg).includes("index: false"), `${pg.split("/").slice(-2).join("/")} noindex`);
  }
  const invoice = read(`${P}/invoice/[orderNo]/page.tsx`);
  ok(invoice.includes("loadPortalOrder(user.phone") && invoice.includes("bukan faktur pajak"), "invoice: kepemililik via nomor telepon + bukan faktur pajak");

  const pkg = JSON.parse(read("package.json")) as { scripts?: Record<string, string> };
  ok(pkg.scripts?.["test:portal"] === "tsx scripts/verify-portal.ts", "package.json: npm run test:portal");

  // ---------- HASIL ----------
  console.log(`\n${fail === 0 ? "✅" : "❌"} PORTAL KOKPIT: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
