"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================
// PUSATPERIZINAN.COM — DASHBOARD CARD (Task 121, v1.86.0)
// Padanan "Cards + card-tools" AdminLTE v4 (Widgets → Cards):
// kepala kartu dengan alat LIPAT (collapse) dan PERBESAR
// (maximize ke layar penuh). Status lipat disimpan per kartu di
// perangkat pengguna (localStorage) — murni preferensi tampilan,
// bukan data pesanan.
// ============================================================

const TOOL =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function DashboardCard({
  title,
  subtitle,
  icon,
  actions,
  children,
  storageKey,
  className,
  bodyClassName,
}: {
  title: string;
  subtitle?: ReactNode;
  icon?: ReactNode;
  /** Tombol/tindakan tambahan di kepala kartu (sebelah alat lipat). */
  actions?: ReactNode;
  children: ReactNode;
  /** Kunci penyimpanan status lipat (bila kosong: status tidak disimpan). */
  storageKey?: string;
  className?: string;
  bodyClassName?: string;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!storageKey) return;
    try {
      setCollapsed(window.localStorage.getItem(`pp-card:${storageKey}`) === "1");
    } catch {
      /* penyimpanan tidak tersedia — abaikan */
    }
  }, [storageKey]);

  useEffect(() => {
    if (!maximized) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMaximized(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [maximized]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      if (storageKey) {
        try {
          window.localStorage.setItem(`pp-card:${storageKey}`, next ? "1" : "0");
        } catch {
          /* abaikan */
        }
      }
      return next;
    });
  }

  return (
    <section
      className={cn(
        "flex flex-col rounded-2xl border bg-card shadow-sm",
        maximized && "fixed inset-2 z-[55] overflow-auto shadow-2xl md:inset-6",
        className,
      )}
      aria-label={title}
    >
      <header className="flex items-center justify-between gap-2 border-b border-border/60 px-5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          {icon && <span className="shrink-0 text-primary" aria-hidden>{icon}</span>}
          <div className="min-w-0">
            <h2 className="truncate text-sm font-extrabold">{title}</h2>
            {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {actions}
          <button
            type="button"
            onClick={toggleCollapsed}
            className={TOOL}
            aria-expanded={!collapsed}
            aria-label={collapsed ? `Buka bagian ${title}` : `Lipat bagian ${title}`}
          >
            {collapsed ? <ChevronDown className="h-4 w-4" aria-hidden /> : <ChevronUp className="h-4 w-4" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => setMaximized((m) => !m)}
            className={TOOL}
            aria-pressed={maximized}
            aria-label={maximized ? `Kembalikan ukuran ${title}` : `Perbesar ${title}`}
          >
            {maximized ? <Minimize2 className="h-4 w-4" aria-hidden /> : <Maximize2 className="h-4 w-4" aria-hidden />}
          </button>
        </div>
      </header>
      {!collapsed && <div className={cn("pp-card-body flex-1 p-5", bodyClassName)}>{children}</div>}
    </section>
  );
}
