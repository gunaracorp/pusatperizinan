import { NextRequest, NextResponse } from "next/server";
import { runHealthChecks, alertFailures } from "@/lib/uptime";
import { enforceRateLimit } from "@/lib/api-rate-limit";

// ============================================================
// GET /api/cron/uptime — cron pemantau kesehatan + alert (langkah 71)
// Fail-closed: 401 tanpa CRON_SECRET (polanya sama dengan cron
// followup/recovery/seo-ping sejak v1.46.0). Komponen kritis merah
// → Telegram ops (env-gated, dedup 30 menit per komponen).
// Cron eksternal 1×/menit: */1 * * * * (contoh crontab VPS:
//   curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://pusatperizinan.com/api/cron/uptime)
// ============================================================

export const dynamic = "force-dynamic";

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false; // fail-closed (v1.46.0 P-01)
  const header = req.headers.get("authorization");
  if (header === `Bearer ${secret}`) return true;
  const url = new URL(req.url);
  const legacy = url.searchParams.get("secret");
  return legacy === secret; // jalur legacy masih diterima (deprecation pola repo)
}

export async function GET(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/cron/uptime");
  if (guard) return guard;

  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const report = await runHealthChecks();
  const alerted = await alertFailures(report);

  return NextResponse.json(
    {
      ok: report.ok,
      version: report.version,
      timestamp: report.timestamp,
      degraded: report.components.filter((c) => !c.ok).map((c) => c.key),
      alertSent: alerted,
      components: report.components.map((c) => ({ key: c.key, ok: c.ok, detail: c.detail })),
    },
    { status: report.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
