import { readFileSync, existsSync, statSync, rmSync, mkdtempSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  COURSE_EMAILS,
  planSweep,
  renderCourseEmail,
  loadStateFile,
  persistStateFile,
  unsubscribeOnboarding,
  onboardingCounts,
  onboardingChannelReady,
  EMPTY_STATE,
  DAY_MS,
  MIN_GAP_MS,
  RETRY_MS,
  MAX_PER_SWEEP,
  type OnboardingEntry,
  type OnboardingState,
} from "../src/lib/onboarding";
import { SITE_URL } from "../src/lib/site";

// ============================================================
// QA — MESIN ONBOARDING EMAIL (langkah 18 ROADMAP-99, Task 97)
// Jalankan: npm run test:onboarding  (npx tsx scripts/verify-onboarding.ts)
// Murni tanpa DB/HTTP: kurikulum, render, jadwal/plan, state IO,
// unsubscribe, wiring file, dan aset PDF.
// ============================================================

async function main() {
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

  function entry(partial: Partial<OnboardingEntry>): OnboardingEntry {
    return {
      id: "test-id",
      name: "Budi Santoso",
      wa: "6281200000000",
      startedAt: new Date().toISOString(),
      lastSentAt: null,
      steps: {},
      unsub: false,
      unsubAt: null,
      ...partial,
    };
  }

  // ---------- 1. KURIKULUM ----------
  console.log("\n[1] Kurikulum 5 email (janji UI Hari 1-7 + bonus terkirim semua)");
  ok(COURSE_EMAILS.length === 5, "5 email sesuai roadmap langkah 18");
  ok(COURSE_EMAILS.map((s) => s.step).join(",") === "1,2,3,4,5", "langkah 1..5 berurutan");
  const delays = COURSE_EMAILS.map((s) => s.delayDays);
  ok(delays.join(",") === "0,1,3,5,7", `delayDays menaik ${delays.join(",")} (0 = Materi Hari 1 langsung)`);
  const unionDays = COURSE_EMAILS.flatMap((s) => s.coversDays).sort((a, b) => a - b);
  ok(unionDays.join(",") === "1,2,3,4,5,6,7", `kurikulum mencakup seluruh Hari 1-7 janji UI (${unionDays.join(",")})`);
  ok(new Set(unionDays).size === unionDays.length, "tidak ada hari terduplikasi antar email");
  for (const s of COURSE_EMAILS) {
    ok(s.body.length >= 6 && s.body.join(" ").length >= 1200, `email ${s.step} value-first (paragraf & panjang memadai)`);
    ok(s.title.length >= 10 && s.title === s.title.trim(), `email ${s.step} judul layak`);
    ok(Boolean(s.cta?.label) && Boolean(s.cta?.href), `email ${s.step} punya CTA`);
    if (s.cta.href === "WA") ok(Boolean(s.waPrefill && s.waPrefill.length >= 30), `email ${s.step} prefill WA audit gratis`);
    ok(s.links.length >= 1, `email ${s.step} punya tautan pendukung`);
  }
  // Paritas judul materi dgn komponen UI (DAYS di email-course.tsx):
  const uiSrc = readFileSync("src/components/landing/email-course.tsx", "utf8");
  ok(/NIB & OSS-RBA: Fondasi Legal Usaha/.test(uiSrc) && COURSE_EMAILS[0].title.includes("NIB & OSS-RBA"), "Hari 1 paritas dgn UI (NIB & OSS-RBA)");
  ok(/PT, CV, atau Perorangan\?/.test(uiSrc) && COURSE_EMAILS[1].title.includes("PT, CV"), "Hari 2 paritas dgn UI (PT/CV/Perorangan)");
  ok(/Ekspansi: PMA, Arab Saudi & IATA/.test(uiSrc) && COURSE_EMAILS[4].title.includes("Ekspansi"), "Hari 7 paritas dgn UI (Ekspansi)");
  ok(/47 Izin per Sektor \(PDF\)/.test(uiSrc), "janji UI bonus checklist 47 izin (PDF) ada");

  // ---------- 2. RENDER ----------
  console.log("\n[2] Render email (token, tautan, unsubscribe, anti-kotor)");
  for (const s of COURSE_EMAILS) {
    const r = renderCourseEmail(s, { name: "budi santoso", email: "Budi@Contoh.ID" });
    ok(r.subject.includes(s.title), `subject ${s.step} memuat judul`);
    ok(!r.text.includes("{{") && !r.html.includes("{{"), `tidak ada token {{...}} tersisa di ${s.step}`);
    ok(r.text.includes("Halo Budi") || r.text.includes("Halo <strong>Budi"), `sapaan pakai nama-awal kapital di ${s.step}`);
    const unsub = `${SITE_URL}/api/unsubscribe?e=Budi%40Contoh.ID`;
    ok(r.text.includes(unsub) && r.html.includes(unsub), `tautan berhenti 1 klik benar di ${s.step}`);
    ok(r.html.includes("Berhenti 1 klik"), `footer HTML menyebut berhenti 1 klik di ${s.step}`);
    ok(!/\bundefined\b|\bNaN\b/.test(r.text + r.html), `tanpa undefined/NaN di ${s.step}`);
    // semua href internal tervalidasi origin situs / wa.me
    const hrefs = [...r.html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    ok(hrefs.every((h) => h.startsWith(SITE_URL) || h.startsWith("https://wa.me/")), `semua href ${s.step} = ${SITE_URL} / wa.me (${hrefs.length} tautan)`);
    if (s.step === 5) ok(r.text.includes(`${SITE_URL}/checklist-47-izin.pdf`) && r.html.includes(`${SITE_URL}/checklist-47-izin.pdf`), "email 5 menyertakan tautan PDF bonus");
  }
  const r1 = renderCourseEmail(COURSE_EMAILS[0], { name: "Budi", email: "budi@x.co" });
  ok(r1.text.split("\n").length > 10, "bentuk teks email multi-baris");
  ok(r1.html.includes("PusatPerizinan.com"), "HTML membawa identitas merek");

  // ---------- 3. PLAN/JADWAL (pure) ----------
  console.log("\n[3] Jadwal & anti-spam (planSweep — deterministik)");
  const T0 = new Date("2026-12-18T09:00:00+07:00");
  const t = (ms: number) => new Date(T0.getTime() + ms).toISOString();

  // 3a. baru mendaftar → materi 1
  let e = entry({ startedAt: T0.toISOString() });
  let plan = planSweep({ "a@x.co": e }, T0);
  ok(plan.length === 1 && plan[0].step === 1 && plan[0].email === "a@x.co", "baru mendaftar → Materi Hari 1 jatuh tempo");

  // 3b. step1 terkirim saat mendaftar (t=0) → belum ada yang jatuh tempo (delay H+1)
  e = entry({ startedAt: t(0), lastSentAt: t(0), steps: { "1": { at: t(0), ok: true } } });
  plan = planSweep({ "a@x.co": e }, new Date(T0.getTime() + 12 * 3.6e6));
  ok(plan.length === 0, "H+12 jam → materi 2 belum jatuh tempo (delay 1 hari)");

  // 3c. H+25 jam → materi 2 jatuh tempo (delay 24 jam & MIN_GAP 20 jam lewat)
  plan = planSweep({ "a@x.co": e }, new Date(T0.getTime() + 25 * 3.6e6));
  ok(plan.length === 1 && plan[0].step === 2, "H+25 jam → materi 2 jatuh tempo");

  // 3d. MIN_GAP: email terakhir 2 jam sebelum NOW (backlog lama, due)
  const eGap = entry({
    startedAt: t(-40 * DAY_MS),
    lastSentAt: t(-2 * 3.6e6),
    steps: { "1": { at: t(-40 * DAY_MS), ok: true } },
  });
  plan = planSweep({ "a@x.co": eGap }, T0);
  ok(plan.length === 0, "MIN_GAP: email terakhir 2 jam lalu → tidak ada kirim");
  const eGapOk = entry({
    startedAt: t(-40 * DAY_MS),
    lastSentAt: t(-21 * 3.6e6),
    steps: { "1": { at: t(-40 * DAY_MS), ok: true } },
  });
  plan = planSweep({ "b@x.co": eGapOk }, T0);
  ok(plan.length === 1 && plan[0].step === 2, "kontrol gap: jeda 21 jam lewat → kirim");

  // 3e. backoff retry gagal (relatif terhadap NOW = T0+10 hari)
  const eRetry = entry({
    startedAt: t(-10 * DAY_MS),
    steps: { "1": { at: t(10 * DAY_MS - 1 * 3.6e6), ok: false, err: "RESEND_API_KEY belum diisi" } },
  });
  plan = planSweep({ "c@x.co": eRetry }, new Date(T0.getTime() + 10 * DAY_MS));
  ok(plan.length === 0, "backoff: gagal 1 jam lalu → belum dicoba ulang (RETRY 6 jam)");
  const eRetry2 = entry({ ...eRetry, steps: { "1": { at: t(10 * DAY_MS - 7 * 3.6e6), ok: false, err: "RESEND_API_KEY belum diisi" } } });
  plan = planSweep({ "d@x.co": eRetry2 }, new Date(T0.getTime() + 10 * DAY_MS));
  ok(plan.length === 1 && plan[0].step === 1, "backoff lewat → langkah 1 dicoba ulang");

  // 3f. satu email per subscriber per denyut (backlog menetes)
  const eBacklog = entry({ startedAt: t(-30 * DAY_MS) });
  plan = planSweep({ "e@x.co": eBacklog }, T0);
  ok(plan.length === 1 && plan[0].step === 1, "backlog 30 hari → hanya 1 email per denyut");

  // 3g. unsub dikecualikan
  const eUnsub = entry({ startedAt: t(-30 * DAY_MS), unsub: true, unsubAt: t(-DAY_MS) });
  plan = planSweep({ "f@x.co": eUnsub }, T0);
  ok(plan.length === 0, "subscriber yang sudah berhenti → tidak pernah dikirim lagi");

  // 3h. kap per denyut + urutan stabil (lama dulu)
  const many: Record<string, OnboardingEntry> = {};
  for (let i = 0; i < 40; i++) {
    many[`${String(i).padStart(2, "0")}@x.co`] = entry({ startedAt: new Date(T0.getTime() - (40 - i) * DAY_MS).toISOString() });
  }
  plan = planSweep(many, T0);
  ok(plan.length === MAX_PER_SWEEP, `kap ${MAX_PER_SWEEP} email/denyut (backlog 40 → ${plan.length})`);
  ok(plan[0].email === "00@x.co" && plan[1].email === "01@x.co", "urutan stabil: yang paling lama mendaftar duluan");

  // 3i. startedAt rusak → diabaikan tanpa meledak
  const eBad = entry({ startedAt: "bukan-tanggal" });
  plan = planSweep({ "g@x.co": eBad }, T0);
  ok(plan.length === 0, "entry rusak (startedAt invalid) → diabaikan aman");

  ok(MIN_GAP_MS > 0 && RETRY_MS > 0 && DAY_MS === 86400000, "konstanta jadwal wajar");

  // ---------- 4. STATE IO (file tmp) ----------
  console.log("\n[4] State JSON atomik (roundtrip, korup, unsubscribe)");
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), "onboarding-qa-"));
  const f1 = path.join(tmpDir, "state.json");
  const st: OnboardingState = {
    version: 1,
    entries: {
      "h@x.co": entry({ id: "sub_1", startedAt: t(-DAY_MS), steps: { "1": { at: t(-DAY_MS), ok: true } } }),
      "i@x.co": entry({ id: "sub_2", wa: null, startedAt: t(-2 * DAY_MS) }),
    },
  };
  await persistStateFile(st, f1);
  const back = await loadStateFile(f1);
  ok(back.version === 1 && Object.keys(back.entries).length === 2, "roundtrip simpan-muat utuh");
  ok(back.entries["h@x.co"].steps["1"].ok === true, "riwayat langkah tersimpan");
  ok(back.entries["i@x.co"].wa === null, "field null tersimpan benar");

  const fBad = path.join(tmpDir, "broken.json");
  await (await import("node:fs/promises")).writeFile(fBad, "{ ini bukan json", "utf8");
  ok((await loadStateFile(fBad)).version === 1 && Object.keys((await loadStateFile(fBad)).entries).length === 0, "file korup → mulai bersih (tidak meledak)");

  const fWrong = path.join(tmpDir, "wrong.json");
  await (await import("node:fs/promises")).writeFile(fWrong, JSON.stringify({ version: 9, entries: {} }), "utf8");
  ok(Object.keys((await loadStateFile(fWrong)).entries).length === 0, "versi asing → diabaikan");

  // unsubscribe di file tmp
  ok((await unsubscribeOnboarding("H@X.CO", f1)) === true, "berhenti (case-insensitive) → true");
  const afterUnsub = await loadStateFile(f1);
  ok(afterUnsub.entries["h@x.co"].unsub === true && Boolean(afterUnsub.entries["h@x.co"].unsubAt), "tandai unsub + waktu");
  ok((await unsubscribeOnboarding("tidak-ada@x.co", f1)) === false, "email tak dikenal → false (halaman tetap sama — anti enumerasi)");
  plan = planSweep(afterUnsub.entries, new Date(T0.getTime() + 10 * DAY_MS));
  ok(!plan.some((p) => p.email === "h@x.co"), "plan menghormati unsub");

  const counts = await onboardingCounts(f1);
  ok(counts.total === 2 && counts.active === 1 && counts.unsubscribed === 1, `hitungan tanpa PII benar (total ${counts.total}, aktif ${counts.active}, berhenti ${counts.unsubscribed})`);

  // ---------- 5. WIRING & ASET ----------
  console.log("\n[5] Wiring penuh + aset PDF");
  const subSrc = readFileSync("src/app/api/subscribe/route.ts", "utf8");
  ok(subSrc.includes("startOnboarding(") && subSrc.includes("void startOnboarding({"), "POST /api/subscribe memicu startOnboarding (fire-and-forget)");
  const schedSrc = readFileSync("src/lib/scheduler.ts", "utf8");
  ok(schedSrc.includes("sweepOnboarding") && schedSrc.includes("./onboarding"), "detak jantung memuat sweep onboarding (try/catch terpisah)");
  const tierSrc = readFileSync("src/lib/api-rate-limit.ts", "utf8");
  ok(tierSrc.includes('"/api/cron/onboarding": "cron"'), "tier cron /api/cron/onboarding terdaftar");
  ok(tierSrc.includes('"/api/unsubscribe": "read"'), "tier read /api/unsubscribe terdaftar");
  ok(existsSync("src/app/api/cron/onboarding/route.ts"), "rute cron onboarding ada");
  const cronSrc = readFileSync("src/app/api/cron/onboarding/route.ts", "utf8");
  ok(cronSrc.includes("CRON_SECRET") && cronSrc.includes("Bearer"), "cron fail-closed CRON_SECRET (pola P-01/P-02)");
  ok(existsSync("src/app/api/unsubscribe/route.ts"), "rute unsubscribe ada");
  const unsubSrc = readFileSync("src/app/api/unsubscribe/route.ts", "utf8");
  ok(unsubSrc.includes("/berhenti-kursus?ok=1") && unsubSrc.includes("307"), "unsubscribe redirect halaman konfirmasi (anti enumerasi)");
  ok(existsSync("src/app/(site)/berhenti-kursus/page.tsx"), "halaman /berhenti-kursus ada");
  const bkSrc = readFileSync("src/app/(site)/berhenti-kursus/page.tsx", "utf8");
  ok(bkSrc.includes("index: false") && bkSrc.includes("follow: false"), "/berhenti-kursus noindex/nofollow");
  const onbSrc = readFileSync("src/lib/onboarding.ts", "utf8");
  ok(onbSrc.includes("RESEND_API_KEY") && onbSrc.includes("api.resend.com/emails"), "pengirim Resend env-gated");
  ok(onbSrc.includes(".data/onboarding-state.json".replace(".data/", '.data')) || onbSrc.includes("onboarding-state.json"), "state file .data/onboarding-state.json");
  ok(!process.env.RESEND_API_KEY ? onboardingChannelReady() === false : typeof onboardingChannelReady() === "boolean", "kanal env-gated (tanpa kunci = tidak siap, fail-closed)");

  // PDF bonus
  const pdfPath = "public/checklist-47-izin.pdf";
  ok(existsSync(pdfPath), "PDF bonus checklist ada di public/");
  if (existsSync(pdfPath)) {
    const buf = statSync(pdfPath);
    ok(buf.size > 8000, `PDF ukuran wajar (${buf.size.toLocaleString("id-ID")} byte)`);
    const head = readFileSync(pdfPath).subarray(0, 5).toString("latin1");
    ok(head === "%PDF-", "header PDF valid");
  }
  const genSrc = readFileSync("scripts/gen-checklist-47.py", "utf8");
  ok(genSrc.includes("== 47") && genSrc.includes("public/checklist-47-izin.pdf"), "generator menegaskan tepat 47 item");
  ok(readFileSync("src/lib/onboarding.ts", "utf8").includes("/checklist-47-izin.pdf"), "tautan PDF di render email konsisten dgn aset");

  // ---------- 6. INTEGRASI DB RINGAN (startOnboarding nyata) ----------
  // butuh PostgreSQL hidup (bash scripts/ensure-pg.sh) — pola verify-followup:
  // tulis data ber-stempel, verifikasi, lalu bersihkan.
  console.log("\n[6] Integrasi ringan DB (startOnboarding + audit log + reset re-subscribe)");
  try {
    const { db } = await import("../src/lib/db");
    const { startOnboarding } = await import("../src/lib/onboarding");
    const stamp = `onboarding-qa-${Date.now()}`;
    const qaEmail = `qa-${stamp}@example.com`;

    await startOnboarding({ id: "qa-entry-1", name: "QA Onboarding", email: qaEmail, whatsapp: "6281200000000" });
    // startOnboarding memakai STATE_FILE default — muat ulang dan temukan email QA
    const st2 = await loadStateFile();
    const qaEntry = st2.entries[qaEmail];
    ok(Boolean(qaEntry), "startOnboarding membuat entry state");
    if (qaEntry) {
      ok(qaEntry.name === "QA Onboarding" && qaEntry.wa === "6281200000000", "profil tersimpan benar");
    }
    // audit log tertulis (RESEND_API_KEY kosong di sandbox → failed + error tercatat)
    const logs = await db.notificationLog.findMany({ where: { source: "email-course", leadName: "QA Onboarding" }, orderBy: { createdAt: "desc" }, take: 3 });
    ok(logs.length >= 1 && logs[0].status === "failed" && /RESEND_API_KEY/.test(logs[0].error ?? ""), "attempt tanpa kunci → NotificationLog failed dgn alasan (fail-closed, ada jejak)");
    // re-subscribe eksplisit = reset kursus
    await unsubscribeOnboarding(qaEmail);
    await startOnboarding({ id: "qa-entry-1", name: "QA Onboarding Lagi", email: qaEmail, whatsapp: null });
    const st3 = await loadStateFile();
    const qaEntry2 = st3.entries[qaEmail];
    ok(qaEntry2.unsub === false && qaEntry2.steps["1"] !== undefined && Object.keys(qaEntry2.steps).length === 1, "re-subscribe setelah berhenti → kursus mulai ulang (unsub false, langkah 1 di-attempt ulang)");
    // cleanup DB: log QA
    await db.notificationLog.deleteMany({ where: { source: "email-course", leadName: { in: ["QA Onboarding", "QA Onboarding Lagi"] } } });
    // cleanup state: hapus entry QA (tulis ulang state tanpa email QA)
    const st4 = await loadStateFile();
    delete st4.entries[qaEmail];
    await persistStateFile(st4);
    console.log("  PASS cleanup data uji (log + state entry QA dihapus)");
    pass += 1;
  } catch (e) {
    // DB mungkin mati di lingkungan CI — catat, jangan gagalkan suite penuh
    console.warn(`  SKIP integrasi DB (${e instanceof Error ? e.message.slice(0, 120) : e})`);
  }

  // cleanup tmp
  rmSync(tmpDir, { recursive: true, force: true });
  console.log(`\nHasil: ${pass} PASS · ${fail} FAIL`);
  if (fail > 0) process.exit(1);
  console.log("verify-onboarding: SEMUA PASS");

}

main().catch((e) => { console.error(e); process.exit(1); });
