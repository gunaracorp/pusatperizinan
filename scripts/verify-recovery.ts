import { db } from "../src/lib/db";
import { getRecoveryQueue, sweepAbandonedCheckouts } from "../src/lib/recovery";

// ============================================================
// QA E2E — MESIN PEMULIHAN CHECKOUT (langkah 12 ROADMAP-99)
// Task 75 (v1.44.0): verifikasi langsung lewat library
// (getRecoveryQueue + sweepAbandonedCheckouts) — API admin kini
// di repo pusatperizinan.web.id; cron sweep dipanggil via lib.
// Jalankan: npx tsx scripts/verify-recovery.ts
// ============================================================

const stamp = `recovery-prisma8-${Date.now()}`;
let orderId: string | undefined;

async function main() {
  try {
    // 1) Seed order PENDING berumur 2 jam (due step 1) — nilai tinggi
    const order = await db.order.create({
      data: {
        orderNo: `INV-QA-${Date.now()}`,
        serviceId: "QA-RECOVERY",
        serviceName: "QA Pemulihan Checkout",
        amount: 2_500_000,
        customerName: "QA Recovery Tester",
        customerPhone: "6281200000001",
        provider: "demo",
        status: "PENDING",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    });
    orderId = order.id;
    console.log("[recovery-smoke] PASS create due PENDING order");

    // 2) Antrean recovery memuat order + prefill + payUrl + step benar
    const queue = await getRecoveryQueue(50);
    const candidate = queue.candidates.find((item) => item.orderNo === order.orderNo);
    if (!candidate) throw new Error("Due order not found in recovery queue");
    if (candidate.nextStep !== 1) throw new Error(`Expected step 1, got ${candidate.nextStep}`);
    if (!String(candidate.prefill || "").startsWith("https://wa.me/6281200000001?text=")) {
      throw new Error("Recovery WhatsApp prefill URL is invalid");
    }
    if (!String(candidate.payUrl || "").includes(`/payment/${order.orderNo}`)) {
      throw new Error("Payment URL is invalid");
    }
    console.log("[recovery-smoke] PASS due queue, step, wa.me prefill, and payment URL");

    // 3) Sweep langsung via library (tanpa kanal → skippedNoChannel, tetap sukses)
    const sweep = await sweepAbandonedCheckouts({ maxOrders: 50 });
    if (typeof sweep.scanned !== "number") throw new Error("Sweep result.scanned missing");
    if (sweep.skippedNoChannel !== true) {
      // Kanal bisa saja terpasang di env — bukan kegagalan QA, hanya catatan.
      console.log("[recovery-smoke] NOTE channel configured; sweep executed with sends:", JSON.stringify({ scanned: sweep.scanned, adminSent: sweep.adminSent }));
    }
    console.log("[recovery-smoke] PASS sweep via library");

    // 4) Idempotensi struktur: log unik per (orderId, step, lane)
    const logs = await db.recoveryLog.findMany({ where: { orderId } });
    const unique = new Set(logs.map((l) => `${l.step}:${l.lane}`));
    if (unique.size !== logs.length) throw new Error("RecoveryLog violated (orderId, step, lane) uniqueness");
    console.log("[recovery-smoke] PASS recovery log uniqueness");
  } finally {
    if (orderId) {
      await db.recoveryLog.deleteMany({ where: { orderId } });
      await db.order.deleteMany({ where: { id: orderId } });
      console.log("[recovery-smoke] Cleaned temporary test records");
    }
  }
}

main().catch((error) => {
  console.error("[recovery-smoke] FAIL:", error instanceof Error ? error.stack : error);
  process.exitCode = 1;
});
