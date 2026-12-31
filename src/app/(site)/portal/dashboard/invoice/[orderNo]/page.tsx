import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Wallet } from "lucide-react";
import { Callout } from "@/components/ui/callout";
import { getPaymentConfig } from "@/lib/payment/config";
import { CONTACT, LEGAL_ENTITY, SITE_NAME } from "@/lib/site";
import { formatWib, formatPhoneId, rupiah } from "@/lib/portal/format";
import { loadPortalOrder, requirePortalUser } from "@/lib/portal/load-portal";
import { isAwaitingPayment, isClosedOrder, statusLabel } from "@/lib/portal/status";
import { InvoicePrintButton } from "../../_components/invoice-print-button";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · INVOICE PESANAN (Task 121, v1.86.0)
// /portal/dashboard/invoice/[orderNo] — padanan halaman "Invoice"
// AdminLTE v4 & Gentelella: dokumen siap cetak (A4) berisi penjual,
// pembeli, rincian, status pembayaran, dan total.
// • Nomor dokumen = nomor pesanan resmi (Order.orderNo) — tidak ada
//   penomoran invoice buatan.
// • Jujur soal status: pesanan belum dibayar diberi tanda "BELUM
//   DIBAYAR" + jumlah terbayar Rp 0.
// • Dokumen ini BUKAN faktur pajak — dinyatakan di kaki dokumen.
// Kepemilikan dijaga loadPortalOrder (nomor milik orang lain → 404).
// Saat mencetak, seluruh cangkang dashboard disembunyikan.
// ============================================================

export const metadata: Metadata = {
  title: "Invoice Pesanan — Portal Klien | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const LABEL = "text-xs font-bold uppercase tracking-wide text-muted-foreground";

export default async function PortalInvoicePage({ params }: { params: Promise<{ orderNo: string }> }) {
  const { orderNo } = await params;
  const user = await requirePortalUser();
  const order = await loadPortalOrder(user.phone, orderNo);
  if (!order) notFound();

  const paid = order.status === "PAID";
  const awaiting = isAwaitingPayment(order);
  const closed = isClosedOrder(order);
  const paidAmount = paid ? order.amount : 0;
  const dueAmount = Math.max(0, order.amount - paidAmount);
  const manualInfo = awaiting && order.provider === "manual" ? getPaymentConfig().manualInfo?.trim() ?? "" : "";

  return (
    <div className="space-y-4 print:space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link
          href={`/portal/dashboard/orders/${encodeURIComponent(order.orderNo)}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Kembali ke detail pesanan
        </Link>
        <InvoicePrintButton />
      </div>

      <article
        className="pp-invoice mx-auto max-w-3xl rounded-2xl border bg-card p-6 shadow-sm sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
        aria-label={`Invoice pesanan ${order.orderNo}`}
      >
        {/* ---------- Kepala dokumen ---------- */}
        <header className="flex flex-col gap-6 border-b border-border/60 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <img src="/logo-icon.webp" alt="" width={48} height={48} className="h-12 w-12 shrink-0" />
            <div>
              <p className="text-lg font-extrabold leading-tight">{SITE_NAME}</p>
              <p className="text-sm font-semibold">{LEGAL_ENTITY}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {CONTACT.address.street}
                <br />
                {CONTACT.address.city}, {CONTACT.address.region} {CONTACT.address.postalCode}
                <br />
                {CONTACT.phoneDisplay} · {CONTACT.email}
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-2xl font-extrabold tracking-widest">INVOICE</p>
            <p className="font-mono text-sm font-bold">{order.orderNo}</p>
            <p className="mt-1 text-xs text-muted-foreground">Diterbitkan {formatWib(order.createdAt, "date")}</p>
            <p
              className={`mt-3 inline-block rounded-md border-2 px-3 py-1 text-sm font-extrabold tracking-wide ${
                paid
                  ? "border-emerald-700 text-emerald-700"
                  : awaiting
                    ? "border-amber-500 text-amber-700"
                    : "border-border text-muted-foreground"
              }`}
            >
              {paid ? "LUNAS" : awaiting ? "BELUM DIBAYAR" : statusLabel(order.status).toUpperCase()}
            </p>
          </div>
        </header>

        {/* ---------- Pihak ---------- */}
        <section className="grid gap-6 py-6 sm:grid-cols-2">
          <div>
            <p className={LABEL}>Ditagihkan kepada</p>
            <p className="mt-1 font-bold">{order.customerName}</p>
            <p className="text-sm text-muted-foreground">{formatPhoneId(order.customerPhone)}</p>
            {order.customerEmail && <p className="text-sm text-muted-foreground">{order.customerEmail}</p>}
          </div>
          <dl className="space-y-1.5 text-sm sm:text-right">
            <div className="flex justify-between gap-3 sm:justify-end"><dt className={LABEL}>Tanggal pesan</dt><dd className="font-semibold">{formatWib(order.createdAt)}</dd></div>
            {order.paidAt && (
              <div className="flex justify-between gap-3 sm:justify-end"><dt className={LABEL}>Dibayar</dt><dd className="font-semibold">{formatWib(order.paidAt)}</dd></div>
            )}
            {order.paymentMethod && (
              <div className="flex justify-between gap-3 sm:justify-end"><dt className={LABEL}>Metode</dt><dd className="font-semibold uppercase">{order.paymentMethod}</dd></div>
            )}
          </dl>
        </section>

        {/* ---------- Rincian ---------- */}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/60 text-left">
              <th scope="col" className="py-2 pr-2 font-bold text-muted-foreground">No</th>
              <th scope="col" className="py-2 pr-2 font-bold text-muted-foreground">Keterangan</th>
              <th scope="col" className="py-2 pr-2 text-right font-bold text-muted-foreground">Qty</th>
              <th scope="col" className="py-2 pr-2 text-right font-bold text-muted-foreground">Harga satuan</th>
              <th scope="col" className="py-2 text-right font-bold text-muted-foreground">Jumlah</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/60">
              <td className="py-3 pr-2 align-top">1</td>
              <td className="py-3 pr-2 align-top">
                <span className="font-semibold">{order.serviceName}</span>
                {order.notes && <span className="block text-xs text-muted-foreground">Catatan: {order.notes}</span>}
              </td>
              <td className="py-3 pr-2 text-right align-top tabular-nums">1</td>
              <td className="py-3 pr-2 text-right align-top tabular-nums">{rupiah(order.amount)}</td>
              <td className="py-3 text-right align-top font-semibold tabular-nums">{rupiah(order.amount)}</td>
            </tr>
          </tbody>
        </table>

        <section className="mt-4 ml-auto w-full max-w-sm space-y-1.5 text-sm">
          <div className="flex justify-between gap-3"><span className="text-muted-foreground">Subtotal</span><span className="font-semibold tabular-nums">{rupiah(order.amount)}</span></div>
          <div className="flex justify-between gap-3"><span className="text-muted-foreground">Dibayar</span><span className="font-semibold tabular-nums">{rupiah(paidAmount)}</span></div>
          <div className="flex justify-between gap-3 border-t border-border/60 pt-2">
            <span className="font-bold">{paid ? "Total" : "Sisa tagihan"}</span>
            <span className="text-lg font-extrabold text-primary tabular-nums">{rupiah(paid ? order.amount : dueAmount)}</span>
          </div>
        </section>

        {/* ---------- Status & instruksi ---------- */}
        <section className="mt-6 space-y-3">
          {paid && (
            <p className="text-sm text-muted-foreground">
              Pembayaran sebesar {rupiah(paidAmount)} telah diterima
              {order.paidAt ? ` pada ${formatWib(order.paidAt)} WIB` : ""}. Terima kasih telah mempercayakan pengurusan kepada kami.
            </p>
          )}
          {awaiting && (
            <Callout tone="warning" title="Invoice ini belum dibayar">
              Selesaikan pembayaran
              {order.expiresAt ? ` sebelum ${formatWib(order.expiresAt)} WIB` : ""} melalui{" "}
              <Link href={`/payment/${encodeURIComponent(order.orderNo)}`} className="font-bold underline">
                halaman pembayaran pesanan
              </Link>
              {order.paymentMethod ? ` (metode ${order.paymentMethod.toUpperCase()}).` : "."}
            </Callout>
          )}
          {manualInfo && (
            <div className="rounded-xl border bg-muted/30 p-4 text-sm">
              <p className="font-bold">Informasi pembayaran</p>
              <p className="mt-1 whitespace-pre-line text-muted-foreground">{manualInfo}</p>
            </div>
          )}
          {closed && (
            <Callout tone="danger" title={`Pesanan ${statusLabel(order.status).toLowerCase()}`}>
              Dokumen ini disimpan sebagai arsip. Tidak ada pembayaran yang sedang ditagih untuk pesanan ini.
            </Callout>
          )}
        </section>

        {/* ---------- Kaki dokumen ---------- */}
        <footer className="mt-8 space-y-2 border-t border-border/60 pt-4 text-xs leading-relaxed text-muted-foreground">
          <p>
            Dokumen ini adalah bukti pesanan (invoice) dari {SITE_NAME} dan <strong className="text-foreground">bukan faktur pajak</strong>.
            Pembayaran hanya dilakukan melalui kanal resmi yang tercantum di halaman pembayaran pesanan Anda.
          </p>
          <p>
            Pertanyaan? WhatsApp {CONTACT.phoneDisplay} (respons ≤15 menit pada jam kerja) ·{" "}
            <Link href="/sla" className="font-semibold text-primary">SLA layanan</Link> ·{" "}
            <Link href="/ketentuan-refund" className="font-semibold text-primary">Ketentuan refund</Link>
          </p>
        </footer>
      </article>

      {awaiting && (
        <div className="flex justify-center print:hidden">
          <Link
            href={`/payment/${encodeURIComponent(order.orderNo)}`}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-extrabold text-primary-foreground hover:bg-primary/90"
          >
            <Wallet className="h-4 w-4" aria-hidden /> Bayar pesanan ini
          </Link>
        </div>
      )}
    </div>
  );
}
