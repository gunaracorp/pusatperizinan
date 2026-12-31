import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  ClipboardList,
  Clock3,
  FileCheck2,
  FileSearch,
  MessageCircle,
  PackageCheck,
  Printer,
  StickyNote,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Callout } from "@/components/ui/callout";
import { DashboardCard } from "@/components/ui/dashboard-card";
import { Stepper } from "@/components/ui/stepper";
import { Timeline, TimelineItem } from "@/components/ui/timeline";
import { CONTACT } from "@/lib/site";
import { formatWib, formatPhoneId, rupiah } from "@/lib/portal/format";
import { loadPortalOrder, requirePortalUser } from "@/lib/portal/load-portal";
import { deriveOrderProgress, STAGE_LABEL } from "@/lib/portal/progress";
import { isAwaitingPayment } from "@/lib/portal/status";
import { StatusBadge } from "../../_components/status-badge";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · DETAIL PESANAN (Task 121, v1.86.0)
// /portal/dashboard/orders/[orderNo] — padanan halaman "order
// detail" (AdminLTE e-commerce / Gentelella order_detail):
// stepper progres, linimasa lengkap, rincian, dan tindakan.
// Kepemilikan dijaga loadPortalOrder (filter nomor telepon);
// nomor pesanan milik orang lain → 404.
// ============================================================

export const metadata: Metadata = {
  title: "Detail Pesanan — Portal Klien | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const STAGE_ICON: Record<string, LucideIcon> = {
  VERIFIKASI: FileSearch,
  DIPROSES: ClipboardList,
  DOKUMEN: FileCheck2,
  SELESAI: PackageCheck,
  CATATAN: StickyNote,
};

const STAGE_TONE: Record<string, "primary" | "success" | "info" | "warning"> = {
  VERIFIKASI: "primary",
  DIPROSES: "info",
  DOKUMEN: "success",
  SELESAI: "success",
  CATATAN: "warning",
};

const FIELD_LABEL = "text-xs font-bold uppercase tracking-wide text-muted-foreground";

export default async function PortalOrderDetailPage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const user = await requirePortalUser();
  const order = await loadPortalOrder(user.phone, orderNo);
  if (!order) notFound();

  const progress = deriveOrderProgress(order);
  const awaiting = isAwaitingPayment(order);
  const paid = order.status === "PAID";
  const invoicePath = `/portal/dashboard/invoice/${encodeURIComponent(order.orderNo)}`;
  const waText = encodeURIComponent(
    `Halo PusatPerizinan, saya ${user.name} — ingin menanyakan pesanan ${order.orderNo} (${order.serviceName}, ${rupiah(order.amount)}). Mohon dibantu.`,
  );

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Link href="/portal/dashboard/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Semua pesanan
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{order.serviceName}</h1>
            <p className="mt-1 font-mono text-sm text-muted-foreground">{order.orderNo}</p>
          </div>
          <StatusBadge status={order.status} className="px-3 py-1 text-sm" />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <DashboardCard title="Progres pesanan" subtitle="Setiap langkah dicatat oleh tim kami" icon={<ClipboardList className="h-4 w-4" aria-hidden />}>
            <Stepper steps={progress.steps} label={`Progres pesanan ${order.orderNo}`} />
            <p className="mt-4 text-sm text-muted-foreground">
              {progress.completed
                ? "Pesanan Anda sudah selesai. Terima kasih telah mempercayakan pengurusan kepada kami."
                : progress.stopped
                  ? "Pesanan ini tidak berlanjut. Buat pesanan baru bila ingin melanjutkan."
                  : awaiting
                    ? "Selesaikan pembayaran agar pesanan mulai diproses."
                    : `Progres ${progress.percent}% — tim kami sedang mengerjakan tahap berikutnya.`}
            </p>
          </DashboardCard>

          <DashboardCard title="Linimasa" subtitle="Riwayat lengkap pesanan ini" icon={<Clock3 className="h-4 w-4" aria-hidden />}>
            <Timeline label={`Linimasa pesanan ${order.orderNo}`}>
              <TimelineItem tone="success" icon={<BadgeCheck className="h-3.5 w-3.5" />} time={`${formatWib(order.createdAt)} WIB`} header="Pesanan dibuat" />
              <TimelineItem
                tone={paid ? "success" : awaiting ? "warning" : "muted"}
                icon={paid ? <Wallet className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
                time={paid ? `${formatWib(order.paidAt ?? order.createdAt)} WIB` : undefined}
                header={paid ? "Pembayaran diterima" : awaiting ? "Menunggu pembayaran" : "Pembayaran tidak selesai"}
              >
                {paid
                  ? order.paymentMethod ? `Metode: ${order.paymentMethod.toUpperCase()}` : "Metode: manual"
                  : awaiting
                    ? `Batas waktu pembayaran: ${order.expiresAt ? `${formatWib(order.expiresAt)} WIB` : "—"}.`
                    : ""}
              </TimelineItem>
              {order.events.map((ev, i) => {
                const Icon = STAGE_ICON[ev.stage] ?? StickyNote;
                return (
                  <TimelineItem
                    key={`${ev.createdAt}-${i}`}
                    tone={STAGE_TONE[ev.stage] ?? "info"}
                    icon={<Icon className="h-3.5 w-3.5" />}
                    time={`${formatWib(ev.createdAt)} WIB`}
                    header={STAGE_LABEL[ev.stage] ?? ev.stage}
                  >
                    {ev.message}
                  </TimelineItem>
                );
              })}
              {paid && order.events.length === 0 && (
                <TimelineItem tone="muted" icon={<Clock3 className="h-3.5 w-3.5" />} header="Pemrosesan disiapkan">
                  Tim kami sudah menerima pesanan — pembaruan tahap kerja akan tampil di sini.
                </TimelineItem>
              )}
            </Timeline>
          </DashboardCard>
        </div>

        <div className="space-y-6">
          <DashboardCard title="Rincian pesanan">
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-start justify-between gap-3"><dt className={FIELD_LABEL}>Layanan</dt><dd className="text-right font-semibold">{order.serviceName}</dd></div>
              <div className="flex items-start justify-between gap-3"><dt className={FIELD_LABEL}>Tanggal pesan</dt><dd className="text-right font-semibold">{formatWib(order.createdAt)} WIB</dd></div>
              {order.paidAt && (
                <div className="flex items-start justify-between gap-3"><dt className={FIELD_LABEL}>Dibayar</dt><dd className="text-right font-semibold">{formatWib(order.paidAt)} WIB</dd></div>
              )}
              {order.paymentMethod && (
                <div className="flex items-start justify-between gap-3"><dt className={FIELD_LABEL}>Metode bayar</dt><dd className="text-right font-semibold uppercase">{order.paymentMethod}</dd></div>
              )}
              <div className="flex items-start justify-between gap-3"><dt className={FIELD_LABEL}>Nama pemesan</dt><dd className="text-right font-semibold">{order.customerName}</dd></div>
              {order.customerEmail && (
                <div className="flex items-start justify-between gap-3"><dt className={FIELD_LABEL}>Email</dt><dd className="text-right font-semibold break-all">{order.customerEmail}</dd></div>
              )}
              {order.notes && (
                <div className="flex items-start justify-between gap-3"><dt className={FIELD_LABEL}>Catatan</dt><dd className="text-right font-semibold">{order.notes}</dd></div>
              )}
              <div className="flex items-start justify-between gap-3 border-t border-border/60 pt-3"><dt className="text-sm font-bold">Total</dt><dd className="text-xl font-extrabold text-primary tabular-nums">{rupiah(order.amount)}</dd></div>
            </dl>
          </DashboardCard>

          <DashboardCard title="Tindakan">
            <div className="space-y-2.5">
              {awaiting && (
                <Link href={`/payment/${encodeURIComponent(order.orderNo)}`} className="flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-extrabold text-primary-foreground hover:bg-primary/90">
                  <Wallet className="h-4 w-4" aria-hidden /> Bayar sekarang
                </Link>
              )}
              <Link href={invoicePath} className="flex h-11 items-center justify-center gap-2 rounded-xl border bg-background text-sm font-bold shadow-xs hover:bg-accent">
                <Printer className="h-4 w-4" aria-hidden /> Invoice &amp; cetak
              </Link>
              <a
                href={`https://wa.me/${CONTACT.whatsapp}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-11 items-center justify-center gap-2 rounded-xl border bg-background text-sm font-bold shadow-xs hover:bg-accent"
              >
                <MessageCircle className="h-4 w-4" aria-hidden /> Tanya via WhatsApp
              </a>
            </div>
            {order.provider === "demo" && (
              <Callout tone="info" className="mt-4">Pesanan ini dibuat dalam mode uji coba — tidak ada uang sungguhan yang terlibat.</Callout>
            )}
          </DashboardCard>
        </div>
      </div>
    </div>
  );
}
