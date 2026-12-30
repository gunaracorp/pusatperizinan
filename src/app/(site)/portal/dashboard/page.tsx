import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { PackageOpen, FileText, Clock, ExternalLink, LogOut } from "lucide-react";
import { currentUser, CLIENT_COOKIE } from "@/lib/client-auth";
import { PortalLogoutButton } from "./logout-button";

// ============================================================
// PUSATPERIZINAN.COM — Dashboard Portal Klien (langkah 51, v1.63.0)
// Riwayat pesanan server-truth: dicocokkan dari Order.customerPhone.
// Timeline per pesanan = OrderEvent admin (bukan progres buatan).
// Guard: cookie sesi invalid → redirect /portal. noindex.
// ============================================================

export const metadata: Metadata = {
  title: "Dashboard Klien — Riwayat Pesanan | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const STATUS_STYLE: Record<string, string> = {
  PAID: "border-primary/40 bg-primary/10 text-primary",
  PENDING: "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-400",
  FAILED: "border-destructive/40 bg-destructive/10 text-destructive",
  EXPIRED: "border-border bg-muted text-muted-foreground",
  CANCELLED: "border-border bg-muted text-muted-foreground",
  CHALLENGE: "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-400",
};

function rupiah(n: number): string {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
}

export default async function PortalDashboardPage() {
  const token = (await cookies()).get(CLIENT_COOKIE)?.value;
  const user = await currentUser(token);
  if (!user) redirect("/portal");

  const orders = await db_orderList(String(user.phone));

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b bg-gradient-to-br from-primary/5 via-transparent to-gold/5">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Halo, {String(user.name)} 👋
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Semua pesanan dengan nomor {String(user.phone)} muncul di sini — otomatis, tanpa setup.
              </p>
            </div>
            <PortalLogoutButton />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <PackageOpen className="h-5 w-5 text-primary" aria-hidden /> Riwayat Pesanan ({orders.length})
        </h2>

        {orders.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-dashed bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Belum ada pesanan dengan nomor ini. Setiap kali Anda memesan layanan
              (apapun) dengan nomor WhatsApp yang sama, pesanan langsung muncul di sini.
            </p>
            <Link
              href="/paket"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
            >
              Lihat Paket Layanan <ExternalLink className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        ) : (
          <ul className="mt-5 space-y-4">
            {orders.map((o) => {
              const status = String(o.status);
              const style = STATUS_STYLE[status] ?? STATUS_STYLE.EXPIRED;
              return (
                <li key={String(o.orderNo)} className="hover-lift rounded-2xl border bg-card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold">{String(o.serviceName)}</h3>
                      <p className="mt-0.5 font-mono text-xs text-muted-foreground">{String(o.orderNo)}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold ${style}`}>
                      {status === "PAID" ? "LUNAS" : status === "PENDING" ? "MENUNGGU BAYAR" : status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-primary">{rupiah(Number(o.amount))}</p>

                  {Array.isArray(o.events) && o.events.length > 0 && (
                    <ol className="mt-3 space-y-1.5 border-t border-border/60 pt-3">
                      {o.events.map((e, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary/70" aria-hidden />
                          <span>
                            {String((e as Record<string, unknown>).note ?? (e as Record<string, unknown>).status ?? "Update")}
                            {" — "}
                            <time className="text-muted-foreground/70">
                              {new Date(String((e as Record<string, unknown>).createdAt)).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                            </time>
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-border/60 pt-3">
                    <Link href={`/payment/${String(o.orderNo)}`} className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                      Detail & pembayaran <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" aria-hidden />
                      {new Date(String(o.createdAt)).toLocaleDateString("id-ID", { dateStyle: "long" })}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          Garansi 100% berlaku untuk semua pesanan. Butuh bantuan? WA{" "}
          <a href="https://wa.me/6281269999910" className="font-semibold text-primary hover:underline">0812-6999-9910</a>{" "}
          (respons ≤15 menit jam kerja) atau baca{" "}
          <Link href="/sla" className="font-semibold text-primary hover:underline">SLA layanan</Link>.
        </p>
      </section>
    </main>
  );
}

/** Server-truth: pesanan + event via db langsung (bukan fetch internal). */
async function db_orderList(phone: string): Promise<Array<Record<string, unknown>>> {
  const { db } = await import("@/lib/db");
  const orders = (await db.order.findMany({
    where: { customerPhone: phone },
    orderBy: { createdAt: "desc" },
    take: 100,
  })) as unknown as Array<Record<string, unknown>>;
  if (orders.length === 0) return orders;
  const events = (await db.orderEvent.findMany({
    where: { orderNo: { in: orders.map((o) => String(o.orderNo)) } },
    orderBy: { createdAt: "asc" },
    take: 500,
  })) as unknown as Array<Record<string, unknown>>;
  return orders.map((o) => ({ ...o, events: events.filter((e) => String(e.orderNo) === String(o.orderNo)) }));
}
