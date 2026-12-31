import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { BOX_BAR, BOX_TEXT, BOX_TILE, BoxProgress, Sparkline, type BoxTone } from "./info-box";

// ============================================================
// PUSATPERIZINAN.COM — SMALL BOX (Task 121, v1.86.0)
// Padanan widget "Small Box" AdminLTE v4 (Widgets → Small Box):
// ikon, angka besar, judul, bilah kemajuan + tautan "selengkapnya"
// di kaki kartu. Opsi `spark` menambahkan sparkline bulanan ala
// Gentelella. Komponen server-safe (tanpa state).
// ============================================================

export function SmallBox({
  tone = "primary",
  icon,
  value,
  title,
  hint,
  percent,
  spark,
  href,
  footerLabel,
  className,
}: {
  tone?: BoxTone;
  icon: ReactNode;
  /** Angka / nilai utama. */
  value: ReactNode;
  /** Judul kotak (mis. "Total pesanan"). */
  title: string;
  /** Keterangan kecil di bawah angka. */
  hint?: ReactNode;
  /** Bila diisi → bilah kemajuan ditampilkan. */
  percent?: number;
  /** Deret nilai bulanan untuk sparkline. */
  spark?: number[];
  href?: string;
  /** Teks tautan kaki kartu (butuh `href`). */
  footerLabel?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm",
        href && "hover-lift",
        className,
      )}
    >
      <div className="flex items-start gap-4 p-5 pb-3">
        <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", BOX_TILE[tone])} aria-hidden>
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold uppercase tracking-wide text-muted-foreground">{title}</p>
          <p className="mt-1 break-words text-2xl font-extrabold leading-none tabular-nums">{value}</p>
          {hint && <p className={cn("mt-1.5 text-xs font-semibold", BOX_TEXT[tone])}>{hint}</p>}
        </div>
      </div>

      {spark && <Sparkline values={spark} tone={tone} className="px-5" label={`Aktivitas 12 bulan terakhir — ${title}`} />}

      <div className="mt-auto">
        {percent !== undefined && <BoxProgress value={percent} tone={tone} className="mx-5 mb-4" />}
        {href && footerLabel && (
          <Link
            href={href}
            className="flex items-center justify-between border-t border-border/60 px-5 py-2.5 text-xs font-bold text-primary transition-colors hover:bg-accent/50"
          >
            {footerLabel}
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        )}
        {!href && percent === undefined && !spark && <div className="h-2" />}
      </div>
      {/* Aksen samping ala AdminLTE small-box (garis warna di tepi kiri). */}
      <span className={cn("absolute inset-y-0 left-0 w-1", BOX_BAR[tone])} aria-hidden />
    </div>
  );
}
