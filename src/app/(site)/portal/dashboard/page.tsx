import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  BadgeCheck,
  Bot,
  Calculator,
  CalendarDays,
  ClipboardList,
  Clock3,
  FileCheck2,
  FileSearch,
  History,
  LifeBuoy,
  Loader2,
  Mail,
  PackageCheck,
  Phone,
  Radar,
  Search,
  ShoppingBag,
  ShoppingCart,
  StickyNote,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { DashboardCard } from "@/components/ui/dashboard-card";
import { SmallBox } from "@/components/ui/small-box";
import { InfoBox, Sparkline } from "@/components/ui/info-box";
import { Callout } from "@/components/ui/callout";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { CONTACT } from "@/lib/site";
import { monthlyActivity } from "@/lib/portal/activity";
import { formatWib, rupiah } from "@/lib/portal/format";
import { loadPortalOrders, requirePortalUser } from "@/lib/portal/load-portal";
import { deriveOrderProgress, STAGE_LABEL } from "@/lib/portal/progress";
import { orderDetailPath } from "@/lib/portal/notifications";
import { computePortalStats } from "@/lib/portal/stats";
import { isAwaitingPayment } from "@/lib/portal/status";
import type { PortalOrder } from "@/lib/portal/types";
import { OrderCompactRow, OrderProgressCard } from "./_components/order-progress-card";
import { StatusBadge } from "./_components/status-badge";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · BERANDA DASHBOARD (Task 121, v1.86.0)
// Dari satu daftar pesanan menjadi dashboard ala AdminLTE v4 /
// Gentelella: kotak KPI (Small Box / Info Box), pesanan berjalan
// dengan stepper, linimasa terbaru, "perlu tindakan", aksi cepat,
// dan bantuan. SEMUA angka dihitung dari Order + OrderEvent milik
// klien (server) — tidak ada progres buatan.
// Guard sesi + noindex dilakukan di layout.
// ============================================================

export const metadata: Metadata = {
  title: "Dashboard Klien — PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const ORDERS_PATH = "/portal/dashboard/orders";

/** Pintasan ke halaman situs yang benar-benar ada (dicek verify-portal.ts). */
const QUICK_LINKS: Array<{ href: string; label: string; icon: LucideIcon }> = [
  { href: "/paket", label: "Pesan layanan", icon: ShoppingCart },
  { href: "/konsultasi", label: "Konsultasi AI", icon: Bot },
  { href: "/lacak", label: "Lacak pesanan", icon: Search },
  { href: "/kalkulator-kebutuhan", label: "Kalkulator izin", icon: Calculator },
  { href: "/kalender-kepatuhan", label: "Kalender kepatuhan", icon: CalendarDays },
  { href: "/prediksi-kepatuhan", label: "Prediksi kepatuhan", icon: Radar },
];

function greetingWib(now: Date): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hourCycle: "h23" }).format(now));
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 19) return "Selamat sore";
  return "Selamat malam";
}

const STAGE_ICON_TONE = {
  SELESAI: "success",
  VERIFIKASI: "primary",
  DIPROSES: "info",
  DOKUMEN: "success",
  CATATAN: "warning",
} as const;

/** Ikon tahap — sama dengan linimasa /lacak agar konsisten. */
const STAGE_ICON: Record<string, LucideIcon> = {
  VERIFIKASI: FileSearch,
  DIPROSES: ClipboardList,
  DOKUMEN: FileCheck2,
  SELESAI: PackageCheck,
  CATATAN: StickyNote,
};

export default async function PortalDashboardPage() {
  const user = await requirePortalUser();
  const orders = await loadPortalOrders(user.phone);

  const stats = computePortalStats(orders);
  const activity = monthlyActivity(orders);
  const activeOrders = orders.filter((o) => o.status === "PAID" && !deriveOrderProgress(o).completed).slice(0, 4);
  const pendingOrders = orders.filter(isAwaitingPayment);
  const timelineItems = orders
    .flatMap((o) => o.events.map((e) => ({ event: e, order: o })))
    .sort((a, b) => (a.event.createdAt < b.event.createdAt ? 1 : a.event.createdAt > b.event.createdAt ? -1 : 0))
    .slice(0, 6);

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;
  const paidPercent = stats.total > 0 ? (stats.paid / stats.total) * 100 : 0;
  const donePercent = stats.paid > 0 ? (stats.completed / stats.paid) * 100 : 0;
  const yearTotal = activity.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="space-y-6">
      {/* ---------- Sapaan ---------- */}
      <section>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">
          {greetingWib(new Date())}, {firstName} 👋
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {stats.total === 0
            ? "Belum ada pesanan pada akun ini. Pesanan baru dengan nomor WhatsApp yang sama otomatis muncul di sini."
            : `${stats.inProgress} sedang dikerjakan · ${stats.pending} menunggu pembayaran · ${stats.completed} selesai`}
        </p>
      </section>

      {/* ---------- KPI — Small Box ala AdminLTE ---------- */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan akun">
        <SmallBox
          tone="primary"
          icon={<ShoppingBag className="h-6 w-6" aria-hidden />}
          value={stats.total}
          title="Total pesanan"
          hint={stats.lastOrderAt ? `Terakhir ${formatWib(stats.lastOrderAt, "date")}` : "Belum ada pesanan"}
          spark={activity.map((b) => b.count)}
          href={ORDERS_PATH}
          footerLabel="Semua pesanan"
        />
        <SmallBox
          tone="success"
          icon={<BadgeCheck className="h-6 w-6" aria-hidden />}
          value={stats.paid}
          title="Pesanan lunas"
          hint={stats.paid > 0 ? rupiah(stats.totalPaid) : "Belum ada pembayaran"}
          percent={paidPercent}
          href={`${ORDERS_PATH}?status=PAID`}
          footerLabel="Riwayat pesanan lunas"
        />
        <SmallBox
          tone="warning"
          icon={<Clock3 className="h-6 w-6" aria-hidden />}
          value={stats.pending}
          title="Menunggu pembayaran"
          hint={stats.pending > 0 ? rupiah(stats.totalPending) : "Tidak ada tagihan"}
          href={`${ORDERS_PATH}?status=PENDING`}
          footerLabel={stats.pending > 0 ? "Selesaikan pembayaran" : "Lihat pesanan"}
        />
        <SmallBox
          tone="info"
          icon={<ClipboardList className="h-6 w-6" aria-hidden />}
          value={stats.inProgress}
          title="Sedang dikerjakan"
          hint={`${stats.completed} sudah selesai`}
          href={`${ORDERS_PATH}?status=ACTIVE`}
          footerLabel="Pantau progres"
        />
      </section>

      {/* ---------- Info Box ala AdminLTE ---------- */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <InfoBox
          tone="success"
          icon={<PackageCheck className="h-7 w-7" aria-hidden />}
          text="Pesanan selesai"
          number={`${stats.completed} dari ${stats.paid} pesanan lunas`}
          percent={donePercent}
          description={stats.inProgress > 0 ? `${stats.inProgress} masih dikerjakan tim kami.` : "Semua pesanan lunas Anda sudah selesai."}
        />
        <InfoBox
          tone="primary"
          icon={<CalendarDays className="h-7 w-7" aria-hidden />}
          text="Aktivitas 12 bulan terakhir"
          number={`${yearTotal} pesanan`}
          description={<Sparkline values={activity.map((b) => b.paidAmount)} tone="primary" className="mt-1 h-8" label="Nilai pesanan lunas per bulan (12 bulan terakhir)" />}
        />
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* ---------- Kolom utama ---------- */}
        <div className="space-y-6 xl:col-span-2">
          <DashboardCard
            title="Pesanan berjalan"
            subtitle={activeOrders.length > 0 ? `${activeOrders.length} pesanan sedang dikerjakan tim kami` : "Pesanan lunas yang belum selesai"}
            icon={<Loader2 className="h-4 w-4" aria-hidden />}
            storageKey="home-active"
          >
            {activeOrders.length > 0 ? (
              <div className="space-y-4">
                {activeOrders.map((o) => (
                  <OrderProgressCard key={o.orderNo} order={o} />
                ))}
              </div>
            ) : (
              <Callout tone="info" title="Tidak ada pesanan yang sedang dikerjakan">
                {pendingOrders.length > 0
                  ? "Anda memiliki pesanan yang menunggu pembayaran. Setelah pembayaran dikonfirmasi, progres pengerjaannya tampil di sini."
                  : "Pesanan baru akan tampil di sini setelah pembayaran dikonfirmasi."}
              </Callout>
            )}
          </DashboardCard>

          <DashboardCard
            title="Linimasa terbaru"
            subtitle="Progres terbaru dari seluruh pesanan Anda"
            icon={<History className="h-4 w-4" aria-hidden />}
            storageKey="home-timeline"
          >
            {timelineItems.length > 0 ? (
              <Timeline label="Linimasa progres terbaru">
                {timelineItems.map(({ event, order }) => {
                  const Icon = STAGE_ICON[event.stage] ?? StickyNote;
                  return (
                    <TimelineItem
                      key={`${order.orderNo}:${event.stage}:${event.createdAt}`}
                      tone={STAGE_ICON_TONE[event.stage as keyof typeof STAGE_ICON_TONE] ?? "muted"}
                      icon={<Icon className="h-3.5 w-3.5" />}
                      time={`${formatWib(event.createdAt)} WIB · ${order.orderNo}`}
                      header={STAGE_LABEL[event.stage] ?? event.stage}
                    >
                      {event.message}{" "}
                      <Link href={orderDetailPath(order.orderNo)} className="font-semibold text-primary hover:underline">
                        Buka pesanan
                      </Link>
                    </TimelineItem>
                  );
                })}
              </Timeline>
            ) : (
              <p className="text-sm text-muted-foreground">
                Belum ada progres tercatat. Linimasa terisi otomatis setiap kali tim kami memperbarui status pengerjaan pesanan Anda.
              </p>
            )}
          </DashboardCard>

          <DashboardCard
            title="Pesanan terbaru"
            subtitle={orders.length > 5 ? "5 pesanan terakhir" : `${orders.length} pesanan`}
            icon={<ShoppingBag className="h-4 w-4" aria-hidden />}
            storageKey="home-recent"
            actions={
              <Link href={ORDERS_PATH} className="text-xs font-bold text-primary hover:underline">
                Lihat semua
              </Link>
            }
          >
            {orders.length > 0 ? (
              <div className="divide-y divide-border/60">
                {orders.slice(0, 5).map((o: PortalOrder) => (
                  <OrderCompactRow key={o.orderNo} order={o} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">
                Belum ada pesanan.{" "}
                <Link href="/paket" className="font-bold text-primary hover:underline">
                  Lihat paket layanan
                </Link>
              </div>
            )}
          </DashboardCard>
        </div>

        {/* ---------- Kolom samping ---------- */}
        <div className="space-y-6">
          <DashboardCard title="Perlu tindakan" subtitle="Tagihan yang belum dibayar" icon={<AlertCircle className="h-4 w-4" aria-hidden />} storageKey="home-action">
            {pendingOrders.length > 0 ? (
              <ul className="space-y-3">
                {pendingOrders.map((o) => (
                  <li key={o.orderNo} className="rounded-xl border border-amber-500/40 bg-amber-50 p-3 dark:bg-amber-500/10">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{o.serviceName}</p>
                        <p className="font-mono text-xs text-muted-foreground">{o.orderNo}</p>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-primary">{rupiah(o.amount)}</span>
                      <Link
                        href={`/payment/${encodeURIComponent(o.orderNo)}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90"
                      >
                        <Wallet className="h-3.5 w-3.5" aria-hidden /> Bayar sekarang
                      </Link>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Callout tone="success" title="Tidak ada tagihan tertunda">Semua pesanan sudah terbayar atau belum ada pesanan baru.</Callout>
            )}
          </DashboardCard>

          <DashboardCard title="Aksi cepat" subtitle="Layanan situs yang sering dipakai" icon={<Zap className="h-4 w-4" aria-hidden />} storageKey="home-quick">
            <ul className="grid grid-cols-2 gap-2">
              {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex h-full flex-col items-center justify-center gap-2 rounded-xl border border-border/70 bg-background p-3 text-center text-xs font-bold transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Icon className="h-5 w-5 text-primary" aria-hidden />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </DashboardCard>

          <DashboardCard title="Bantuan" subtitle="Respons ≤15 menit pada jam kerja" icon={<LifeBuoy className="h-4 w-4" aria-hidden />} storageKey="home-help">
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(`Halo PusatPerizinan, saya ${user.name} — butuh bantuan terkait pesanan saya di portal.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-bold text-primary hover:underline"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden /> WhatsApp {CONTACT.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 font-bold text-primary hover:underline break-all">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden /> {CONTACT.email}
                </a>
              </li>
              <li className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
                <Link href="/sla" className="font-semibold text-primary hover:underline">SLA layanan</Link>
                <Link href="/faq" className="font-semibold text-primary hover:underline">FAQ</Link>
                <Link href="/ketentuan-refund" className="font-semibold text-primary hover:underline">Ketentuan refund</Link>
              </li>
            </ul>
          </DashboardCard>
        </div>
      </div>
    </div>
  );
}
