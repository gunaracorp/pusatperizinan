import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// ============================================================
// PUSATPERIZINAN.COM — INFO BOX (Task 121, v1.86.0)
// Padanan widget "Info Box" AdminLTE v4 (Widgets → Info Box):
// kotak ikon di kiri, teks + angka + bilah kemajuan di kanan.
// Diadaptasi ke Tailwind + token warna situs (nada "terang" agar
// kontras teks tetap AA). Komponen server-safe (tanpa state).
// ============================================================

export type BoxTone = "primary" | "success" | "warning" | "danger" | "info" | "muted";

/** Ubin ikon berwarna lembut (teks gelap di atas latar transparan). */
export const BOX_TILE: Record<BoxTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-emerald-700/10 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  danger: "bg-destructive/10 text-destructive",
  info: "bg-sky-700/10 text-sky-800",
  muted: "bg-muted text-muted-foreground",
};

/** Warna pekat untuk bilah kemajuan / sparkline. */
export const BOX_BAR: Record<BoxTone, string> = {
  primary: "bg-primary",
  success: "bg-emerald-700",
  warning: "bg-amber-500",
  danger: "bg-destructive",
  info: "bg-sky-700",
  muted: "bg-muted-foreground/60",
};

/** Warna isi untuk bentuk SVG (fill — bg-* tidak berlaku pada <rect>/<path>). */
export const BOX_FILL: Record<BoxTone, string> = {
  primary: "fill-primary",
  success: "fill-emerald-700",
  warning: "fill-amber-500",
  danger: "fill-destructive",
  info: "fill-sky-700",
  muted: "fill-muted-foreground/60",
};

/** Warna teks aksen. */
export const BOX_TEXT: Record<BoxTone, string> = {
  primary: "text-primary",
  success: "text-emerald-700",
  warning: "text-amber-800",
  danger: "text-destructive",
  info: "text-sky-800",
  muted: "text-muted-foreground",
};

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Bilah kemajuan tipis dengan lebar aman (0–100). */
export function BoxProgress({ value, tone, className }: { value: number; tone: BoxTone; className?: string }) {
  return (
    <div className={cn("h-1.5 overflow-hidden rounded-full bg-muted", className)} aria-hidden>
      <div className={cn("h-full rounded-full transition-[width] duration-500", BOX_BAR[tone])} style={{ width: `${clampPercent(value)}%` }} />
    </div>
  );
}

/**
 * Sparkline batang mini ala Gentelella (ubin statistik kecil di dashboard)
 * — SVG murni tanpa library. Semua nilai 0 → garis dasar tipis.
 */
export function Sparkline({ values, tone, className, label }: { values: number[]; tone: BoxTone; className?: string; label?: string }) {
  const data = values.length > 0 ? values : [0];
  const w = 100;
  const h = 28;
  const gap = 2;
  const bw = (w - gap * (data.length - 1)) / data.length;
  const max = Math.max(1, ...data);
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn("h-7 w-full", className)}
      preserveAspectRatio="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {data.map((v, i) => {
        const bh = v <= 0 ? 1 : Math.max(2, (v / max) * (h - 2));
        return (
          <rect
            key={`${label ?? "spark"}-${i}`}
            x={i * (bw + gap)}
            y={h - bh}
            width={Math.max(1, bw - 1)}
            height={bh}
            rx={1}
            className={cn(v <= 0 ? "fill-border" : BOX_FILL[tone])}
          />
        );
      })}
    </svg>
  );
}

export function InfoBox({
  tone = "primary",
  icon,
  text,
  number,
  percent,
  description,
  className,
}: {
  tone?: BoxTone;
  icon: ReactNode;
  /** Label kecil di atas angka (mis. "Pesanan selesai"). */
  text: string;
  /** Angka utama. */
  number: ReactNode;
  /** Bila diisi → bilah kemajuan ditampilkan. */
  percent?: number;
  /** Keterangan di bawah bilah. */
  description?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm", className)}>
      <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-xl", BOX_TILE[tone])} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">{text}</p>
        <p className="mt-0.5 text-xl font-extrabold tabular-nums leading-tight">{number}</p>
        {percent !== undefined && <BoxProgress value={percent} tone={tone} className="mt-2" />}
        {description && <div className="mt-1 text-xs text-muted-foreground">{description}</div>}
      </div>
    </div>
  );
}
