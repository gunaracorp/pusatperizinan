import { readFileSync, existsSync, rmSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildMonthlyCalendar,
  nthBusinessDayOfMonth,
  lastDayOfMonth,
  dueDateId,
  renderReminderWa,
  auditWaHref,
  planReminders,
  loadStateFile,
  persistStateFile,
  stopReminder,
  reminderCounts,
  EMPTY_STATE,
  SEND_WINDOW_FROM,
  SEND_WINDOW_UNTIL,
  MAX_PER_SWEEP,
  MONTH_NAMES_ID,
  type RecipientLite,
  type ReminderState,
} from "../src/lib/obligations";
import { normalizeWaDigits } from "../src/lib/recovery";

// ============================================================
// QA — MESIN REMINDER KEWAJIBAN BULANAN VIA WA
// (langkah 19 ROADMAP-99, Task 100)
// Jalankan: npm run test:reminders  (npx tsx scripts/verify-reminders.ts)
// Kalender deterministik, render pesan, plan penerima (pure),
// state IO, stoplist, wiring file — plus integrasi DB ringan.
// ============================================================

let pass = 0;
let fail = 0;
function ok(cond: boolean, name: string, extra?: string) {
  if (cond) {
    pass += 1;
    console.log(`  PASS ${name}`);
  } else {
    fail += 1;
    console.error(`  FAIL ${name}${extra ? " — " + extra : ""}`);
  }
}

function recipient(partial: Partial<RecipientLite>): RecipientLite {
  return { wa: "0812-3456-7890", name: "Budi Santoso", kind: "lead-mrr", ...partial };
}

async function main() {
  // ---------- 1. KALENDER DETERMINISTIK ----------
  console.log("\n[1] Kalender kewajiban deterministik & fakta tenggat");
  const des2026 = buildMonthlyCalendar(2026, 11);
  const keysDes = des2026.map((i) => i.key);
  // FIX Task 113 (BKPM 5/2024): LKPM kini semesteran (mikro/kecil, Jan+Jul) &
  // triwulanan (menengah/besar, Jan/Apr/Jul/Okt) — Desember TANPA LKPM.
  ok(des2026.length >= 5, "Desember ≥ 5 kewajiban rutin (tanpa LKPM)", `dapet ${des2026.length}: ${keysDes.join(",")}`);
  ok(!keysDes.some((k) => k.startsWith("lkpm-")), "Desember TANPA LKPM (jadwal BKPM 5/2024)");
  ok(keysDes.includes("setor-pph-bulanan") && keysDes.includes("spt-masa-pph"), "PPh setor (10 HK) & SPT Masa (20 HK) ada");
  ok(keysDes.includes("spt-masa-ppn") && keysDes.includes("pph-final-umkm") && keysDes.includes("bpjs-kesehatan"), "PPN + PPh final 0,5% + BPJS ada");
  ok(des2026.every((i) => i.dueDate.getUTCMonth() === 11 && i.dueDate.getUTCFullYear() === 2026), "semua due date di bulan target");
  ok(des2026.every((i) => !Number.isNaN(i.dueDate.getTime())), "semua due date valid (bukan NaN)");

  // Determinisme: dua panggilan → serialisasi identik
  const a = buildMonthlyCalendar(2026, 11).map((i) => ({ k: i.key, d: i.dueDate.toISOString() }));
  const b = buildMonthlyCalendar(2026, 11).map((i) => ({ k: i.key, d: i.dueDate.toISOString() }));
  ok(JSON.stringify(a) === JSON.stringify(b), "deterministik — dua panggilan hasil identik");

  // FIX Task 113 (BKPM 5/2024): Januari = bulan ganda — LKPM triwulanan
  // (menengah/besar, tgl 10) SEKALIGUS semesteran (mikro/kecil, tgl 20).
  const jan2027 = buildMonthlyCalendar(2027, 0);
  const lkpmJan = jan2027.filter((i) => i.key === "lkpm-triwulanan" || i.key === "lkpm-semesteran");
  ok(lkpmJan.length === 2, "Januari = LKPM triwulanan + semesteran sekaligus (BKPM 5/2024)", `dapet ${lkpmJan.map((i) => i.key).join(",")}`);
  ok(jan2027.find((i) => i.key === "lkpm-triwulanan")?.dueDate.getUTCDate() === 10, "LKPM triwulanan jatuh tgl 10 (menengah/besar)");
  ok(jan2027.find((i) => i.key === "lkpm-semesteran")?.dueDate.getUTCDate() === 20, "LKPM semesteran jatuh tgl 20 (mikro/kecil)");
  [3, 6, 9].forEach((m) => {
    const cal = buildMonthlyCalendar(2026, m);
    ok(cal.some((i) => i.key === "lkpm-triwulanan"), `${MONTH_NAMES_ID[m]} = bulan LKPM triwulanan`);
  });
  // Juli = bulan semesteran KEDUA (20 Juli, kegiatan Jan–Jun — BKPM 5/2024)
  const jul2026 = buildMonthlyCalendar(2026, 6);
  ok(jul2026.some((i) => i.key === "lkpm-semesteran" && i.dueDate.getUTCDate() === 20), "Juli = LKPM semesteran s.d. tgl 20");
  ok(jul2026.some((i) => i.key === "lkpm-triwulanan"), "Juli juga LKPM triwulanan (bulan ganda kedua)");
  [1, 2, 4, 5, 7, 8, 10, 11].forEach((m) => {
    const cal = buildMonthlyCalendar(2026, m);
    ok(!cal.some((i) => i.key === "lkpm-triwulanan"), `${MONTH_NAMES_ID[m]} TIDAK ada LKPM triwulanan`);
  });
  [1, 2, 3, 4, 5, 7, 8, 9, 10, 11].forEach((m) => {
    const cal = buildMonthlyCalendar(2026, m);
    ok(!cal.some((i) => i.key === "lkpm-semesteran"), `${MONTH_NAMES_ID[m]} TIDAK ada LKPM semesteran`);
  });

  // SPT Tahunan: Maret (OP 31 Mar) & April (badan 30 Apr)
  const mar2026 = buildMonthlyCalendar(2026, 2);
  ok(mar2026.some((i) => i.key === "spt-tahunan-op" && i.dueDate.getUTCDate() === 31), "Maret: SPT Tahunan OP s.d. 31 Maret");
  ok(!buildMonthlyCalendar(2027, 0).some((i) => i.key.startsWith("spt-tahunan")), "Januari tanpa SPT Tahunan");
  const apr2026 = buildMonthlyCalendar(2026, 3);
  ok(apr2026.some((i) => i.key === "spt-tahunan-badan" && i.dueDate.getUTCDate() === 30), "April: SPT Tahunan Badan s.d. 30 April");
  ok(apr2026.some((i) => i.key === "lkpm-triwulanan"), "April juga LKPM triwulanan (2 tenggat besar bertemu)");

  // Hari kerja: hasil Mon–Fri, rentang wajar, tetap di bulan yang sama
  for (const n of [10, 20]) {
    const d = nthBusinessDayOfMonth(2026, 11, n);
    const wd = d.getUTCDay();
    ok(wd !== 0 && wd !== 6, `hari kerja ke-${n} Des 2026 = Mon–Fri`);
    ok(n === 10 ? d.getUTCDate() >= 12 && d.getUTCDate() <= 16 : d.getUTCDate() >= 26 && d.getUTCDate() <= 31, `hari kerja ke-${n} dalam rentang wajar (tgl ${d.getUTCDate()})`);
  }
  ok(lastDayOfMonth(2026, 11).getUTCDate() === 31, "akhir Desember = 31");
  ok(lastDayOfMonth(2024, 1).getUTCDate() === 29, "Februari 2024 (kabisat) = 29");
  ok(lastDayOfMonth(2026, 1).getUTCDate() === 28, "Februari 2026 = 28");

  // Label tanggal Indonesia
  const label = dueDateId(new Date(Date.UTC(2026, 11, 10, 12)));
  ok(/^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu), 10 Desember 2026$/.test(label), `dueDateId format Indonesia (${label})`);

  // ---------- 2. RENDER PESAN WA ----------
  console.log("\n[2] Render pesan WA (text murni, CTA audit, identitas, keluar)");
  const msg = renderReminderWa(des2026, { name: "budi santoso", year: 2026, monthIdx: 11 });
  ok(msg.startsWith("Halo Kak Budi 👋"), "sapaan nama depan ter-kapitalisasi");
  ok(msg.includes("KALENDER KEPATUHAN DESEMBER 2026"), `judul bulan+tahun (${msg.split("\n")[2] ?? "-"})`);
  ok(new RegExp(`\\b${des2026.length}\\b.*tenggat`).test(msg.split("\n")[2] ?? ""), "jumlah tenggat tercantum");
  for (const it of des2026) ok(msg.includes(it.title), `item tercantum: ${it.title}`);
  // Dasar hukum LKPM (Peraturan BKPM 5/2024) — Desember tanpa LKPM, jadi
  // uji pada kalender Januari (bulan ganda triwulanan + semesteran).
  const msgJan = renderReminderWa(buildMonthlyCalendar(2027, 0), { name: "budi santoso", year: 2027, monthIdx: 0 });
  ok(msgJan.includes("Peraturan BKPM 5/2024"), "dasar hukum LKPM (BKPM 5/2024) tercantum di kalender Januari");
  ok(msg.includes("PP 5/2021") === false || buildMonthlyCalendar(2026, 11).some((i) => i.legalBasis.includes("PP 5/2021")), "basis PP 5/2021 hanya bila item LKPM hadir");
  ok(msg.includes("UU PDP") === false && msg.includes("PDP") === false, "tidak mengklaim PDP (bukan modulnya)");
  ok(msg.includes("/kepatuhan-pro"), "tautan KepatuhanPRO tercantum");
  ok(msg.includes('Balas "BERHENTI"'), "jalur berhenti (balas BERHENTI) dijanjikan jelas");
  ok(!msg.includes("undefined") && !msg.includes("NaN"), "tanpa undefined/NaN");
  const href = auditWaHref();
  ok(href.startsWith("https://wa.me/6281269999910?text="), "CTA wa.me prefill ke nomor bisnis resmi");
  ok(decodeURIComponent(href.split("text=")[1] ?? "").includes("audit kepatuhan gratis"), "prefill CTA audit gratis");
  ok(msg.includes(href), "CTA audit ada di pesan");

  // ---------- 3. PLAN PENERIMA (pure) ----------
  console.log("\n[3] Plan penerima — jendela, dedupe, stoplist, kap, prioritas MRR");
  const now = new Date(Date.UTC(2026, 11, 5, 8, 0, 0)); // 5 Des → dalam jendela
  const mk = "2026-12";
  const recips: RecipientLite[] = [
    recipient({ wa: "081234567890", name: "Ana", kind: "subscriber" }),
    recipient({ wa: "6281234567890", name: "Budi", kind: "lead-mrr" }), // dedupe dgn Ana (digits sama)
    recipient({ wa: "0813-9999-0001", name: "Cici", kind: "lead-mrr" }),
    recipient({ wa: "+62 813 9999 0002", name: "Dedi", kind: "subscriber" }),
    recipient({ wa: "12345", name: "Rusak", kind: "subscriber" }), // invalid <8 digits
  ];
  const plan = planReminders(recips, {}, {}, now);
  ok(plan.length === 3, "dedupe per digits + invalid ditolak (5 → 3)", `dapet ${plan.length}`);
  ok(plan[0].kind === "lead-mrr" && plan[0].name === "Cici", "lead-MRR diprioritaskan di atas subscriber");
  ok(plan.every((p) => p.wa.startsWith("62")), "nomor ternormalisasi ke 62…");
  // sekali per bulan
  const plan2 = planReminders(recips, { [plan[0].wa]: mk }, {}, now);
  ok(plan2.length === 2 && !plan2.some((p) => p.wa === plan[0].wa), "sudah kirim bulan ini → di-skip");
  // stoplist
  const plan3 = planReminders(recips, {}, { [plan[0].wa]: "2026-12-01T00:00:00.000Z" }, now);
  ok(plan3.length === 2 && !plan3.some((p) => p.wa === plan[0].wa), "stoplist dihormati");
  // jendela tanggal
  ok(planReminders(recips, {}, {}, new Date(Date.UTC(2026, 11, 1, 0, 0, 0))).length === 3, "tgl 1 = jendela buka");
  ok(planReminders(recips, {}, {}, new Date(Date.UTC(2026, 11, 10, 23, 0, 0))).length === 3, "tgl 10 = jendela terakhir");
  ok(planReminders(recips, {}, {}, new Date(Date.UTC(2026, 11, 11, 0, 0, 0))).length === 0, "tgl 11 → di luar jendela (skip bulan itu)");
  ok(planReminders(recips, {}, {}, new Date(Date.UTC(2026, 11, 20, 0, 0, 0))).length === 0, "tgl 20 → di luar jendela");
  ok(SEND_WINDOW_FROM === 1 && SEND_WINDOW_UNTIL === 10, "konstanta jendela 1–10");
  // kap
  const many = Array.from({ length: 30 }, (_, i) => recipient({ wa: `0812000${String(i).padStart(5, "0")}`, name: `User${i}` }));
  ok(planReminders(many, {}, {}, now).length === MAX_PER_SWEEP, `kap per denyut = ${MAX_PER_SWEEP}`);

  // ---------- 4. STATE IO & STOPLIST ----------
  console.log("\n[4] State file atomik — roundtrip, korup, versi asing, stoplist");
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "qa-reminders-"));
  const file = path.join(tmpDir, "state.json");
  ok(JSON.stringify(EMPTY_STATE) === JSON.stringify({ version: 1, sent: {}, stopped: {} }), "EMPTY_STATE bentuk baku");
  const st: ReminderState = { version: 1, sent: { "628111": "2026-12" }, stopped: { "628222": "2026-12-02T00:00:00.000Z" } };
  await persistStateFile(st, file);
  const back = await loadStateFile(file);
  ok(back.version === 1 && back.sent["628111"] === "2026-12" && back.stopped["628222"] === st.stopped["628222"], "roundtrip state utuh");
  await persistStateFile({ version: 1, sent: {}, stopped: {} }, file);
  await persistStateFile(st, file);
  const back2 = await loadStateFile(file);
  ok(back2.sent["628111"] === "2026-12", "tulis beruntung tak saling menimpa (rantai tulis)");
  rmSync(file);
  ok((await loadStateFile(file)).version === 1 && Object.keys((await loadStateFile(file)).sent).length === 0, "file hilang → state bersih (tidak meledak)");
  await persistStateFile({ version: 2, sent: {}, stopped: {} } as unknown as ReminderState, file);
  ok((await loadStateFile(file)).version === 1, "versi asing → state bersih (anti korup)");
  require("node:fs").writeFileSync(file, "{corrupt!!!");
  ok((await loadStateFile(file)).version === 1, "JSON korup → state bersih");
  const stoppedFile = path.join(tmpDir, "stop.json");
  ok((await stopReminder("0812-7777-5555", stoppedFile)) === true, "stopReminder menerima format apa adanya");
  ok((await stopReminder("6281277775555", stoppedFile)) === true, "stopReminder idempoten (nomor sama)");
  const st3 = await loadStateFile(stoppedFile);
  ok(Boolean(st3.stopped["6281277775555"]) && Object.keys(st3.stopped).length === 1, "stoplist tercatat sekali");
  ok((await stopReminder("", stoppedFile)) === false, "nomor kosong ditolak");
  const counts = await reminderCounts(stoppedFile);
  ok(counts.stopped === 1 && counts.totalSentKeys === 0 && counts.monthActive === 0, `counts konsisten (${JSON.stringify(counts)})`);
  rmSync(tmpDir, { recursive: true, force: true });

  // ---------- 5. WIRING ----------
  console.log("\n[5] Wiring — scheduler, cron route, rate limit, package, contract");
  const sched = readFileSync(path.join(process.cwd(), "src/lib/scheduler.ts"), "utf8");
  ok(sched.includes('from "./obligations"') && sched.includes("sweepMonthlyReminders()"), "detak jantung memanggil sweep reminder");
  const route = readFileSync(path.join(process.cwd(), "src/app/api/cron/reminders/route.ts"), "utf8");
  ok(route.includes('from "@/lib/obligations"') && route.includes("CRON_SECRET"), "route cron reminders ada + auth fail-closed");
  const ratel = readFileSync(path.join(process.cwd(), "src/lib/api-rate-limit.ts"), "utf8");
  ok(ratel.includes('"/api/cron/reminders": "cron"'), "route terproteksi tier cron");
  const pkg = JSON.parse(readFileSync(path.join(process.cwd(), "package.json"), "utf8"));
  ok(Boolean(pkg.scripts?.["test:reminders"]), "npm run test:reminders terdaftar");
  const contract = readFileSync(path.join(process.cwd(), "src/prisma/contract.prisma"), "utf8");
  ok(contract.includes("model Employee") && contract.includes("model AttendanceRecord") && contract.includes("model LeaveRequest") && contract.includes("model EmployeeDocument"), "kontrak HRIS 4 model ada (langkah 100)");
  ok(!/model\s+\w+\s*\{[^}]*@db\.Date/.test(contract), "kontrak konsisten tanpa @db.Date (gaya repo)");

  // ---------- 6. INTEGRASI DB RINGAN ----------
  console.log("\n[6] Integrasi DB ringan — fail-closed & nol attempt tanpa gateway");
  try {
    const { sweepMonthlyReminders, reminderChannelReady } = await import("../src/lib/obligations");
    const ready = await reminderChannelReady();
    ok(typeof ready === "boolean", `reminderChannelReady boolean (${ready} — gateway sandbox memang belum terpasang)`);
    const r = await sweepMonthlyReminders();
    ok(typeof r.scanned === "number" && typeof r.sent === "number" && typeof r.failed === "number", "sweep hasil lengkap tanpa lempar error");
    const hariIni = new Date().getUTCDate();
    if (hariIni < SEND_WINDOW_FROM || hariIni > SEND_WINDOW_UNTIL) {
      ok(r.skippedWindow === true, `di luar jendela (tgl ${hariIni}) → skippedWindow true, nol attempt`);
    } else {
      ok(r.skippedNoChannel >= 0 && r.sent === 0, "di dalam jendela + tanpa gateway → nol pengiriman (fail-closed)");
    }
    ok(r.skippedConcurrent === false, "tak ada denyut tabrakan saat QA");
  } catch (e) {
    ok(false, "integrasi DB ringan gagal jalan", e instanceof Error ? e.message : String(e));
  }

  // ---------- RINGKASAN ----------
  console.log(`\n===== QA REMINDER BULANAN: ${pass} PASS / ${fail} FAIL =====`);
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error("QA error fatal:", e);
  process.exit(1);
});
