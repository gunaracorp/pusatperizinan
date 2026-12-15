import { NextRequest, NextResponse } from "next/server";
import { runHealthChecks } from "@/lib/uptime";
import { enforceRateLimit } from "@/lib/api-rate-limit";

// ============================================================
// GET /api/health — kesehatan sistem untuk uptime monitor eksternal
// (ROADMAP-99 langkah 71). Poling pasif oleh UptimeRobot/Better
// Stack/panel VPS: HTTP 200 = sehat, 503 = terdegradasi.
// Respons HANYA boolean/enum — tidak ada kredensial yang bocor.
// ============================================================

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const guard = enforceRateLimit(req, "/api/health");
  if (guard) return guard;

  const report = await runHealthChecks();
  return NextResponse.json(
    {
      ok: report.ok,
      version: report.version,
      timestamp: report.timestamp,
      uptimeSeconds: report.uptimeSeconds,
      components: report.components.map((c) => ({
        key: c.key,
        ok: c.ok,
        optional: c.optional ?? false,
        detail: c.detail,
      })),
    },
    { status: report.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } }
  );
}
