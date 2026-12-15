"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { THEME_KEY } from "@/lib/theme-init";

// ============================================================
// PUSATPERIZINAN.COM — ThemeProvider (ROADMAP-99 langkah 56)
// Mode gelap penuh: palet .dark sudah ada di globals.css; file ini
// memasang saklar + persistensi + tanpa kilatan (FOUC) via skrip
// inline di <head> (THEME_INIT_SCRIPT — diinject layout).
// Kunci: localStorage "pp-theme" = "dark" | "light" | (null → ikut
// prefers-color-scheme). Semua progresif: JS mati = tampilan tetap
// terang & konten utuh.
// ============================================================

/** Terapkan perubahan tema dengan transisi warna halus (150ms, sekali). */
function applyTheme(dark: boolean, animate: boolean) {
  const el = document.documentElement;
  if (animate) el.classList.add("theme-anim");
  el.classList.toggle("dark", dark);
  el.style.colorScheme = dark ? "dark" : "light";
  if (animate) {
    window.setTimeout(() => el.classList.remove("theme-anim"), 320);
  }
}

export function ThemeToggle() {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !(dark ?? document.documentElement.classList.contains("dark"));
    setDark(next);
    applyTheme(next, true);
    try {
      window.localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {
      // penyimpanan diblokir — tema tetap berlaku untuk sesi ini
    }
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      aria-pressed={dark === true}
      title={dark ? "Mode terang" : "Mode gelap"}
      className="rounded-xl text-muted-foreground hover:text-foreground"
    >
      {/* Kedua ikon dirender + CSS memilih: tanpa JS → sun tampil (default terang) */}
      <Sun className="hidden dark:block h-[1.15rem] w-[1.15rem]" aria-hidden />
      <Moon className="block dark:hidden h-[1.15rem] w-[1.15rem]" aria-hidden />
    </Button>
  );
}
