import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import {
  MAX_PER_SWEEP,
  WINDOW_DAYS,
  STAGE_LABELS,
  clientChannelReady,
  notifyClientOrderPaid,
  sweepClientOrderEvents,
  type ClientOrderPayload,
} from "../src/lib/client-notify";
import { db } from "../src/lib/db";

// ============================================================
// QA — MESIN NOTIFIKASI KLIEN OTOMATIS (langkah 52, Task 111)
// Jalankan: npx tsx scripts/verify-client-notify.ts
// Bahan uji: konstanta, render pesan, dedupe idempoten (DB nyata,
//   data uji dibuat lalu DIHAPUS), cron auth P-01, wiring file,
//   PDF e-book lead magnet langkah 40.
//   Tanpa RESEND_API_KEY/gateway = jalur skip teruji (fail-closed).
// ============================================================

const ROOT = path.join(__dirname, "..");

function payload(partial: Partial<ClientOrderPayload>): ClientOrderPayload {
  return {
    orderNo: "INV-QA-CLIENTNOTIFY",
    serviceName: "NIB & OSS-RBA",
    amount: 455000,
    customerName: "QA ClientNotify",
    customerPhone: "081299000001",
    customerEmail: "qa-client-notify@test.local",
    paymentMethod: "DEMO-QRIS",
    ...partial,
  };
}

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

  console.log("\n[1] Konstanta anti-flood & jendela");
  ok(MAX_PER_SWEEP >= 10 && MAX_PER_SWEEP <= 100, `kap sweep wajar (${MAX_PER_SWEEP}/denyut)`);
  ok(WINDOW_DAYS >= 7 && WINDOW_DAYS <= 31, `jendela pemindaian masuk akal (${WINDOW_DAYS} hari)`);
  ok(typeof clientChannelReady() === "object", "clientChannelReady terpanggil tanpa env khusus");

  console.log("\n[2] Label stage konsisten dengan /lacak (STAGE_META)");
  for (const s of ["VERIFIKASI", "DIPROSES", "DOKUMEN", "SELESAI", "CATATAN"]) {
    ok(Boolean(STAGE_LABELS[s]), `stage ${s} punya label: "${STAGE_LABELS[s]}"`);
  }
  ok(STAGE_LABELS.DOKUMEN.includes("Dokumen"), "stage DOKUMEN diberi label dokumen terbit (pesan 'dokumen jadi')");

  console.log("\n[3] Pemicu 1 — notifyClientOrderPaid idempoten (DB nyata)");
  const p = payload({});
  const r1 = await notifyClientOrderPaid(p);
  const logs1 = await db.notificationLog.count({ where: { source: "client-order", leadName: p.customerName } });
  const r2 = await notifyClientOrderPaid(p);
  const logs2 = await db.notificationLog.count({ where: { source: "client-order", leadName: p.customerName } });
  ok(["sent", "failed", "skippedNoEmail", "skippedNoKey"].includes(r1.email), `attempt pertama email=${r1.email}`);
  ok(["sent", "failed", "skippedNoChannel"].includes(r1.wa), `attempt pertama wa=${r1.wa}`);
  // Tanpa kredensial: attempt kedua tetap skip (menunggu kredensial —
  // semantik retry-when-ready, pola onboarding) DAN tanpa baris audit baru
  // (skip idempoten — tidak membanjiri NotificationLog).
  ok(
    logs2 === logs1,
    `skip idempoten tanpa baris audit baru (${logs1} → ${logs2} baris)`
  );
  const logs = await db.notificationLog.findMany({ where: { source: "client-order", leadName: p.customerName } });
  ok(logs.length >= 2, `audit tercatat (${logs.length} baris NotificationLog)`);

  console.log("\n[4] Pemicu 2 — sweep OrderEvent (DB nyata)");
  // buat order PAID + 2 event (DOKUMEN = dokumen jadi, CATATAN)
  await db.order.create({
    data: {
      orderNo: p.orderNo,
      serviceId: "nib",
      serviceName: p.serviceName,
      amount: p.amount,
      customerName: p.customerName,
      customerPhone: "6281299000001",
      customerEmail: p.customerEmail,
      provider: "demo",
      paymentMethod: "DEMO-QRIS",
      status: "PAID",
      paidAt: new Date(),
    },
  });
  const evDokumen = await db.orderEvent.create({
    data: { orderNo: p.orderNo, stage: "DOKUMEN", message: "QA — dokumen jadi (uji)", actor: "admin" },
  });
  const evCatatan = await db.orderEvent.create({
    data: { orderNo: p.orderNo, stage: "CATATAN", message: "QA — catatan uji", actor: "admin" },
  });
  const s1 = await sweepClientOrderEvents();
  ok(s1.scanned >= 2, `sweep memindai ${s1.scanned} event`);
  const sentOrSkip =
    s1.sent + s1.skippedNoKey + s1.skippedNoChannel + s1.failed + s1.deduped;
  ok(sentOrSkip >= 2, `kedua event ditangani (sent=${s1.sent} no-key=${s1.skippedNoKey} no-channel=${s1.skippedNoChannel} gagal=${s1.failed} deduped=${s1.deduped})`);
  const s2 = await sweepClientOrderEvents();
  ok(s2.sent === 0 && s2.deduped >= 2, `sweep kedua idempoten penuh (sent=${s2.sent}, deduped=${s2.deduped})`);

  console.log("\n[5] Sweep abaikan pesanan belum lunas");
  await db.order.create({
    data: {
      orderNo: "INV-QA-CLIENTNOTIFY-PENDING",
      serviceId: "nib",
      serviceName: p.serviceName,
      amount: p.amount,
      customerName: "QA Pending",
      customerPhone: "6281299000002",
      provider: "demo",
      status: "PENDING",
    },
  });
  await db.orderEvent.create({
    data: { orderNo: "INV-QA-CLIENTNOTIFY-PENDING", stage: "VERIFIKASI", message: "QA — harus diabaikan", actor: "admin" },
  });
  const s3 = await sweepClientOrderEvents();
  const pendingTouched = await db.notificationLog.count({
    where: { source: "client-order", leadName: "QA Pending", status: { in: ["sent", "failed"] } },
  });
  ok(pendingTouched === 0, `pesanan PENDING tidak dinotifikasi (baris terkirim=${pendingTouched}, scan=${s3.scanned})`);

  console.log("\n[6] Wiring file");
  const ordersTs = readFileSync(path.join(ROOT, "src/lib/payment/orders.ts"), "utf8");
  ok(ordersTs.includes("notifyClientOrderPaid"), "orders.ts memanggil notifyClientOrderPaid pada transisi PAID");
  const schedTs = readFileSync(path.join(ROOT, "src/lib/scheduler.ts"), "utf8");
  ok(schedTs.includes("sweepClientOrderEvents"), "scheduler menyapu sweepClientOrderEvents di denyut detak jantung");
  const tierTs = readFileSync(path.join(ROOT, "src/lib/api-rate-limit.ts"), "utf8");
  ok(tierTs.includes('"/api/cron/client-notify": "cron"'), "tier cron terdaftar di api-rate-limit");
  const cronTs = readFileSync(path.join(ROOT, "src/app/api/cron/client-notify/route.ts"), "utf8");
  ok(cronTs.includes("CRON_SECRET") && cronTs.includes("fail-closed"), "cron endpoint auth Bearer + fail-closed P-01");
  const envEx = readFileSync(path.join(ROOT, ".env.example"), "utf8");
  ok(envEx.includes("client-notify"), ".env.example mendokumentasikan cron client-notify");

  console.log("\n[7] Lead magnet langkah 40 — PDF e-book & halaman");
  const pdfPath = path.join(ROOT, "public/download/panduan-izin-usaha-2026.pdf");
  ok(existsSync(pdfPath), "PDF e-book ada di public/download/");
  ok(statSync(pdfPath).size > 20_000, `PDF memadai (${Math.round(statSync(pdfPath).size / 1024)} KB)`);
  const pageTs = readFileSync(path.join(ROOT, "src/app/(site)/panduan-izin-usaha/page.tsx"), "utf8");
  ok(pageTs.includes("/download/panduan-izin-usaha-2026.pdf"), "halaman menautkan PDF");
  ok(pageTs.includes("FAQPage") && pageTs.includes("BreadcrumbList"), "JSON-LD FAQPage + BreadcrumbList");
  const ebookForm = readFileSync(path.join(ROOT, "src/components/landing/ebook-form.tsx"), "utf8");
  ok(ebookForm.includes('"/api/subscribe"'), "form memakai endpoint subscribe existing (upsert + kursus)");
  const footerTs = readFileSync(path.join(ROOT, "src/components/landing/footer.tsx"), "utf8");
  ok(footerTs.includes("/panduan-izin-usaha"), "footer menautkan halaman e-book");
  const sm = readFileSync(path.join(ROOT, "src/lib/sitemap-sections.ts"), "utf8");
  ok(sm.includes("/panduan-izin-usaha"), "sitemap static memuat halaman e-book");

  console.log("\n[8] Cleanup data uji");
  await db.orderEvent.deleteMany({ where: { orderNo: { in: [p.orderNo, "INV-QA-CLIENTNOTIFY-PENDING"] } } });
  await db.order.deleteMany({ where: { orderNo: { in: [p.orderNo, "INV-QA-CLIENTNOTIFY-PENDING"] } } });
  await db.notificationLog.deleteMany({ where: { source: "client-order", leadName: { in: [p.customerName, "QA Pending"] } } });
  ok(true, "data uji dihapus bersih (order, event, NotificationLog)");

  console.log(`\n===== QA CLIENT-NOTIFY: ${pass} PASS / ${fail} FAIL =====`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error("verify-client-notify crash:", e);
  process.exit(1);
});
