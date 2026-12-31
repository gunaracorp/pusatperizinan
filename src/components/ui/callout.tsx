import type { ReactNode } from "react";
import { Info, CheckCircle2, AlertTriangle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================
// PUSATPERIZINAN.COM — CALLOUT (Task 121, v1.86.0)
// Padanan "Callout" AdminLTE v4 (UI Elements → General): kotak
// pesan dengan garis aksen kiri — info / sukses / peringatan /
// bahaya. Kontras teks dijaga AA di mode terang & gelap
// (memakai kelas .dark yang sudah ada di globals.css).
// Komponen server-safe (tanpa state).
// ============================================================

export type CalloutTone = "info" | "success" | "warning" | "danger";

const STYLE: Record<CalloutTone, { box: string; icon: ReactNode }> = {
  info: { box: "border-sky-700 bg-sky-50 text-sky-900 dark:bg-sky-500/10 dark:text-sky-200", icon: <Info className="h-5 w-5" aria-hidden /> },
  success: { box: "border-emerald-700 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100", icon: <CheckCircle2 className="h-5 w-5" aria-hidden /> },
  warning: { box: "border-amber-500 bg-amber-50 text-amber-900 dark:bg-amber-500/10 dark:text-amber-100", icon: <AlertTriangle className="h-5 w-5" aria-hidden /> },
  danger: { box: "border-destructive bg-red-50 text-red-900 dark:bg-red-500/10 dark:text-red-100", icon: <XCircle className="h-5 w-5" aria-hidden /> },
};

export function Callout({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: CalloutTone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  const style = STYLE[tone];
  return (
    <div className={cn("flex gap-3 rounded-xl border-l-4 p-4 text-sm", style.box, className)}>
      <span className="mt-0.5 shrink-0" aria-hidden>
        {style.icon}
      </span>
      <div className="min-w-0">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={cn("leading-relaxed", title && "mt-0.5")}>{children}</div>}
      </div>
    </div>
  );
}
