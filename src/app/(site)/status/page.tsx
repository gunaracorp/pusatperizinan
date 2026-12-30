import type { Metadata } from "next";
import Link from "next/link";
import { Activity, CheckCircle2, XCircle, MinusCircle, Clock, Database, CreditCard, Bell, Search, ShieldCheck, RefreshCcw } from "lucide-react";
import { runHealthChecks, type ComponentStatus } from "@/lib/uptime";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// ============================================================
// PUSATPERIZINAN.COM — /status (ROADMAP-99 langkah 71, v1.49.0)
// Status page publik: kesehatan komponen dievaluasi LIVE tiap
// muat (force-dynamic). Tanpa kredensial — hanya boolean/enum.
// Konsumen uptime eksternal: GET /api/health (200/503).
// Alert ops: GET /api/cron/uptime (fail-closed + Telegram).
// noindex — halaman operasional, bukan aset SEO (indeks tetap).
// ============================================================

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Status Sistem — Kesehatan Layanan Real-Time",
  description:
    "Status kesehatan real-time komponen PusatPerizinan.com: database, gateway pembayaran, notifikasi, dan ping SEO. Diperiksa langsung saat halaman dimuat.",
  alternates: { canonical: "/status" },
  robots: { index: false, follow: true },
};

const ICONS: Record<string, typeof Activity> = {
  database: Database,
  payment: CreditCard,
  notify: Bell,
  indexnow: Search,
  cron: ShieldCheck,
};

function StatusIcon({ ok, optional }: { ok: boolean; optional?: boolean }) {
  if (ok) return <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden />;
  if (optional) return <MinusCircle className="h-5 w-5 text-amber-500" aria-hidden />;
  return <XCircle className="h-5 w-5 text-destructive" aria-hidden />;
}

function statusWord(c: ComponentStatus): string {
  if (c.ok) return "Operasional";
  if (c.optional) return "Belum aktif (opsional)";
  return "Terdegradasi";
}

export default async function StatusPage() {
  const report = await runHealthChecks();
  const wib = new Date(report.timestamp).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "full",
    timeStyle: "medium",
  });
  const criticalFailed = report.components.some((c) => !c.ok && !c.optional);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Status Sistem — ${SITE_NAME}`,
    url: `${SITE_URL}/status`,
    description: "Status kesehatan real-time komponen layanan PusatPerizinan.com.",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 px-4 py-1 text-xs font-semibold text-primary">
          <Activity className="h-3.5 w-3.5" aria-hidden /> Status Sistem
        </span>
        <h1 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight">
          Kesehatan Layanan <span className="text-gradient-brand">Real-Time</span>
        </h1>
        <p className="mt-3 text-muted-foreground">
          Pemeriksaan dijalankan langsung saat halaman ini dimuat — bukan angka cache.
        </p>
      </div>

      {/* Ringkasan keseluruhan */}
      <div
        className={`mt-8 flex items-center gap-4 rounded-2xl border p-5 ${
          criticalFailed ? "border-destructive/40 bg-destructive/5" : "border-emerald-500/40 bg-emerald-500/5"
        }`}
      >
        {criticalFailed ? (
          <XCircle className="h-10 w-10 shrink-0 text-destructive" aria-hidden />
        ) : (
          <CheckCircle2 className="h-10 w-10 shrink-0 text-emerald-600" aria-hidden />
        )}
        <div>
          <p className="text-lg font-extrabold">
            {criticalFailed ? "Sebagian layanan terdegradasi" : "Semua sistem operasional"}
          </p>
          <p className="text-sm text-muted-foreground">
            v{report.version} — {report.releaseName} · uptime proses {Math.floor(report.uptimeSeconds / 60)} menit ·{" "}
            memori {report.memoryMb} MB
          </p>
        </div>
      </div>

      {/* Daftar komponen */}
      <ul className="mt-6 space-y-3">
        {report.components.map((c) => {
          const Icon = ICONS[c.key] ?? Activity;
          return (
            <li key={c.key} className="flex items-start gap-3 rounded-xl border bg-card p-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4.5 w-4.5" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                  {c.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      c.ok
                        ? "bg-emerald-500/10 text-emerald-700"
                        : c.optional
                          ? "bg-amber-500/10 text-amber-700"
                          : "bg-destructive/10 text-destructive"
                    }`}
                  >
                    {statusWord(c)}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{c.detail}</p>
              </div>
              <span className="shrink-0 pt-0.5">
                <StatusIcon ok={c.ok} optional={c.optional} />
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
        <Clock className="h-3.5 w-3.5" aria-hidden /> Diperiksa {wib} WIB
      </p>

      <div className="mt-8 rounded-xl border bg-muted/40 p-4 text-xs text-muted-foreground space-y-1.5">
        <p className="font-semibold text-foreground">Untuk pemantauan otomatis:</p>
        <p>
          • JSON monitor eksternal: <code className="font-mono text-foreground">GET /api/health</code> — 200 = sehat, 503 = terdegradasi
          (cocok untuk UptimeRobot/Better Stack, interval 1-5 menit).
        </p>
        <p>
          • Cron alert ops: <code className="font-mono text-foreground">GET /api/cron/uptime</code> dengan header{" "}
          <code className="font-mono text-foreground">Authorization: Bearer &lt;CRON_SECRET&gt;</code> — komponen kritis merah → Telegram
          (dedup 30 menit).
        </p>
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Ada gangguan? Hubungi tim via WhatsApp — link di footer.{" "}
        <Link href="/" className="inline-flex items-center gap-1 text-primary hover:underline">
          <RefreshCcw className="h-3 w-3" aria-hidden /> Kembali ke beranda
        </Link>
      </p>
    </div>
  );
}
