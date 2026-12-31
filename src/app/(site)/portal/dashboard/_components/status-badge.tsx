import { cn } from "@/lib/utils";
import { statusLabel, statusTone } from "@/lib/portal/status";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · LENCANA STATUS (Task 121)
// Label Indonesia + warna aman kontras (mode terang & gelap
// ditangani kelas .dark di globals.css). Komponen server-safe.
// ============================================================

const TONE_CLASS = {
  success: "border-emerald-700/40 bg-emerald-50 text-emerald-800",
  warning: "border-amber-500/50 bg-amber-50 text-amber-800",
  danger: "border-destructive/40 bg-destructive/10 text-destructive",
  muted: "border-border bg-muted text-muted-foreground",
} as const;

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-bold",
        TONE_CLASS[statusTone(status)],
        className,
      )}
    >
      {statusLabel(status)}
    </span>
  );
}
