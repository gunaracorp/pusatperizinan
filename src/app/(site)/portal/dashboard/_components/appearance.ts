import { THEME_KEY } from "@/lib/theme-init";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · PREFERENSI TAMPILAN (Task 121)
// Padanan "Layout Options" AdminLTE v4 (sidebar mini) + panel
// tema Gentelella (theme.html). Preferensi disimpan di perangkat
// pengguna (localStorage) dan diterapkan sebagai atribut pada
// <html> — pola yang sama dengan pp-theme, sehingga skrip pre-paint
// kecil dapat memulihkannya SEBELUM paint pertama (tanpa kedip).
// Mode gelap memakai kontrak situs yang sudah ada (pp-theme).
// ============================================================

export interface AppearancePrefs {
  /** Sidebar mini: ikon saja. */
  mini: boolean;
  /** Jarak antar elemen lebih rapat. */
  compact: boolean;
}

export const APPEARANCE_KEY = "pp-portal-appearance";

export const DEFAULT_APPEARANCE: AppearancePrefs = { mini: false, compact: false };

/** Skrip pre-paint — pasang atribut tampilan sebelum kartu pertama digambar. */
export const APPEARANCE_INIT_SCRIPT = `(function(){try{var a=JSON.parse(localStorage.getItem("${APPEARANCE_KEY}")||"{}");var d=document.documentElement;d.setAttribute("data-pp-mini",a.mini?"1":"0");d.setAttribute("data-pp-compact",a.compact?"1":"0")}catch(e){}})();`;

export function readAppearance(): AppearancePrefs {
  if (typeof window === "undefined") return DEFAULT_APPEARANCE;
  try {
    const raw = window.localStorage.getItem(APPEARANCE_KEY);
    if (!raw) return DEFAULT_APPEARANCE;
    const parsed = JSON.parse(raw) as Partial<AppearancePrefs> | null;
    return {
      mini: parsed?.mini === true,
      compact: parsed?.compact === true,
    };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

/** Simpan + terapkan ke <html> sekaligus (satu pintu, tidak bisa beda). */
export function applyAppearance(next: AppearancePrefs): void {
  const root = document.documentElement;
  root.setAttribute("data-pp-mini", next.mini ? "1" : "0");
  root.setAttribute("data-pp-compact", next.compact ? "1" : "0");
  try {
    window.localStorage.setItem(APPEARANCE_KEY, JSON.stringify(next));
  } catch {
    /* penyimpanan tidak tersedia — preferensi tetap berlaku selama halaman terbuka */
  }
}

export function isDarkNow(): boolean {
  return typeof document !== "undefined" && document.documentElement.classList.contains("dark");
}

/** Ganti mode gelap/terang — kontrak sama dengan toggle di header situs. */
export function toggleDark(): boolean {
  const root = document.documentElement;
  const dark = root.classList.toggle("dark");
  root.style.colorScheme = dark ? "dark" : "light";
  try {
    window.localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  } catch {
    /* abaikan */
  }
  return dark;
}
