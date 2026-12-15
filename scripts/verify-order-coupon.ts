// Verifikasi order terdiskon (Task 78 smoke) — jalankan: npx tsx scripts/verify-order-coupon.ts
import { db } from "../src/lib/db";

async function main() {
  const rows = await db.order.findMany({
    where: { customerName: { contains: "Uji" } },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { orderNo: true, serviceId: true, amount: true, notes: true, customerName: true },
  });
  for (const r of rows) {
    console.log(`${r.customerName} | ${r.serviceId} | amount=${r.amount} | notes=${r.notes}`);
  }
  process.exit(0);
}
main().catch((e) => {
  console.error("ERR", e);
  process.exit(1);
});
