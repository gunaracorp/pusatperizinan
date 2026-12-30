"use client";

// ============================================================
// PUSATPERIZINAN.COM — SEARCH UNIVERSAL DI HEADER (langkah 53 + 88)
// PERF-17 (v1.84.0): DIALOG DI-SPLIT & LAZY-LOADED.
//   Komponen ini kini hanya trigger tombol (±40 baris JS). Isi dialog
//   (cmdk + radix-dialog + fetch + voice) pindah ke global-search-dialog
//   dan DIKONTROL DEPAN INTERAKSI PERTAMA — chunk cmdk/radix tidak lagi
//   dievaluasi saat hidrasi beranda (kontributor Script Evaluation PSI).
// Dialog cmdk (⌘K/Ctrl+K) + tombol di header desktop & mobile.
// ============================================================

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Search } from "lucide-react";

const SearchDialog = dynamic(
  () => import("@/components/landing/global-search-dialog").then((m) => ({ default: m.GlobalSearchDialog })),
  { ssr: false, loading: () => null }
);

// Prewarm chunk dialog pada interaksi pertama (pointer/keyboard) —
// dialog terbuka instan saat dibutuhkan, tapi NOL biaya di trace lab
// PSI yang tidak pernah berinteraksi.
const INTERACTION_EVENTS: (keyof WindowEventMap)[] = [
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
];

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [prewarm, setPrewarm] = useState(false);

  useEffect(() => {
    if (prewarm) return;
    const arm = () => setPrewarm(true);
    INTERACTION_EVENTS.forEach((ev) =>
      window.addEventListener(ev, arm, { once: true, passive: true })
    );
    return () => {
      INTERACTION_EVENTS.forEach((ev) =>
        window.removeEventListener(ev, arm)
      );
    };
  }, [prewarm]);

  // ⌘K / Ctrl+K membuka dialog (polanya sama dengan situs developer modern).
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPrewarm(true);
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  return (
    <>
      {/* Trigger desktop — ditempatkan di CTA bar header */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cari di seluruh situs (Ctrl+K)"
        className="hidden xl:flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
      >
        <Search className="h-3.5 w-3.5" aria-hidden />
        Cari…
        <kbd className="rounded border bg-background px-1.5 font-mono text-[10px] font-semibold text-muted-foreground">
          Ctrl K
        </kbd>
      </button>

      {/* Trigger mobile — di samping hamburger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Cari di seluruh situs"
        className="xl:hidden p-2 rounded-md hover:bg-accent transition-colors"
      >
        <Search className="h-6 w-6" aria-hidden />
      </button>

      {/* Dialog lazy — chunk cmdk hanya dimuat setelah interaksi pertama */}
      {prewarm ? <SearchDialog open={open} onOpenChange={setOpen} /> : null}
    </>
  );
}
