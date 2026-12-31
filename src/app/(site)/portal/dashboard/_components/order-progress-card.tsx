import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Stepper } from "@/components/ui/stepper";
import { deriveOrderProgress } from "@/lib/portal/progress";
import { formatWibShort, rupiah } from "@/lib/portal/format";
import { orderDetailPath } from "@/lib/portal/notifications";
import type { PortalOrder } from "@/lib/portal/types";
import { StatusBadge } from "./status-badge";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · KARTU PROGRES PESANAN (Task 121)
// Satu pesanan berjalan: nomor, layanan, status + stepper langkah
// (semua turunan dari data server). Komponen server-safe.
// ============================================================

export function OrderProgressCard({ order }: { order: PortalOrder }) {
  const progress = deriveOrderProgress(order);
  const current = progress.current >= 0 ? progress.steps[progress.current] : null;
  return (
    <Link
      href={orderDetailPath(order.orderNo)}
      className="block rounded-xl border border-border/70 bg-background p-4 transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{order.serviceName}</p>
          <p className="font-mono text-xs text-muted-foreground">{order.orderNo}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="mt-4">
        <Stepper steps={progress.steps} label={`Progres pesanan ${order.orderNo}`} />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {progress.completed
            ? "Pesanan selesai — dokumen sudah terbit."
            : current
              ? `Sedang berjalan: ${current.label.toLowerCase()}`
              : progress.stopped
                ? "Pesanan tidak berlanjut."
                : ""}
        </span>
        <span className="inline-flex items-center gap-1 font-bold text-primary">
          Detail <ChevronRight className="h-3.5 w-3.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

/** Baris ringkas pesanan untuk daftar "terbaru". */
export function OrderCompactRow({ order }: { order: PortalOrder }) {
  return (
    <Link
      href={orderDetailPath(order.orderNo)}
      className="flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{order.serviceName}</p>
        <p className="truncate text-xs text-muted-foreground">
          {order.orderNo} · {formatWibShort(order.createdAt)} WIB
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <StatusBadge status={order.status} />
        <span className="hidden w-28 text-right text-sm font-bold tabular-nums sm:inline">{rupiah(order.amount)}</span>
      </div>
    </Link>
  );
}
