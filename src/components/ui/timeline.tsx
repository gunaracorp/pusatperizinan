import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// ============================================================
// PUSATPERIZINAN.COM — TIMELINE (Task 121, v1.86.0)
// Padanan widget "Timeline" AdminLTE v4 (UI Elements → Timeline):
// rel kiri, penanda ikon berwarna, waktu + judul + isi.
// Bentuknya sengaja sama dengan linimasa /lacak agar portal dan
// halaman publik terasa satu produk. Komponen server-safe.
// ============================================================

export type TimelineTone = "primary" | "success" | "warning" | "danger" | "info" | "muted";

const DOT: Record<TimelineTone, string> = {
  primary: "bg-primary text-primary-foreground",
  success: "bg-emerald-700 text-white",
  warning: "bg-amber-500 text-white",
  danger: "bg-destructive text-white",
  info: "bg-sky-700 text-white",
  muted: "bg-muted-foreground/50 text-white",
};

export function Timeline({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  /** Nama yang dibaca pembaca layar (mis. "Linimasa pesanan INV-…"). */
  label?: string;
}) {
  return (
    <ol className={cn("relative space-y-5 border-l-2 border-border/60 pl-6", className)} aria-label={label}>
      {children}
    </ol>
  );
}

export function TimelineItem({
  icon,
  time,
  header,
  children,
  tone = "muted",
}: {
  /** Ikon di penanda (ukuran h-3.5 w-3.5). */
  icon: ReactNode;
  /** Waktu tampil (teks bebas). */
  time?: ReactNode;
  /** Judul butir. */
  header: ReactNode;
  /** Isi butir. */
  children?: ReactNode;
  tone?: TimelineTone;
}) {
  return (
    <li className="relative">
      <span
        className={cn(
          "absolute -left-[34px] top-0 flex h-6 w-6 items-center justify-center rounded-full ring-4 ring-background",
          DOT[tone],
        )}
        aria-hidden
      >
        {icon}
      </span>
      {time && <p className="text-xs text-muted-foreground">{time}</p>}
      <p className="text-sm font-bold">{header}</p>
      {children && <div className="mt-0.5 text-sm leading-relaxed text-foreground/80">{children}</div>}
    </li>
  );
}
