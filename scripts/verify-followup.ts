import { db } from "../src/lib/db";
import { getFollowUpQueue } from "../src/lib/followup";

// ============================================================
// QA — MESIN FOLLOW-UP 24 JAM (Task 75, v1.44.0)
// Verifikasi langsung lewat library (getFollowUpQueue) — API admin
// kini berada di repo pusatperizinan.web.id, logika follow-up
// tetap milik situs publik (cron + notifikasi).
// Jalankan: npx tsx scripts/verify-followup.ts
// ============================================================

const stamp = `followup-prisma8-${Date.now()}`;
let leadId: string | undefined;

async function main() {
  try {
    const lead = await db.lead.create({
      data: {
        name: stamp,
        whatsapp: "6281200000000",
        businessType: "Kuliner",
        package: "UMKM",
        source: "test",
        status: "NEW",
        estimatedValue: 1500000,
        createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
      },
    });
    leadId = lead.id;
    console.log("[followup-smoke] PASS create due lead");

    const queue = await getFollowUpQueue(50);
    const candidate = queue.candidates.find((item) => item.id === leadId);
    if (!candidate) throw new Error("Due lead not found in follow-up queue");
    if (candidate.nextStep !== 1) {
      throw new Error(`Expected follow-up step 1, got ${candidate.nextStep}`);
    }
    if (!String(candidate.prefill || "").startsWith("https://wa.me/6281200000000?text=")) {
      throw new Error("Follow-up WhatsApp prefill URL is invalid");
    }
    console.log("[followup-smoke] PASS due queue, step number, and wa.me prefill");

    if (typeof queue.stats?.due !== "number" || queue.stats.due < 1) {
      throw new Error("Queue stats.due missing");
    }
    console.log("[followup-smoke] PASS queue stats");
  } finally {
    if (leadId) {
      await db.followUpLog.deleteMany({ where: { leadId } });
      await db.lead.deleteMany({ where: { id: leadId } });
      console.log("[followup-smoke] Cleaned temporary test records");
    }
  }
}

main().catch((error) => {
  console.error("[followup-smoke] FAIL:", error instanceof Error ? error.stack : error);
  process.exitCode = 1;
});
