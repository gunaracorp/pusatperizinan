// ============================================================
// PUSATPERIZINAN.COM — Theme init (server-safe, tanpa "use client")
// Dipakai layout.tsx (server) untuk skrip inline anti-FOUC dan
// theme-provider.tsx (client) untuk kunci localStorage.
// ============================================================

export const THEME_KEY = "pp-theme";

/** Skrip inline <head> — pasang class .dark SEBELUM paint pertama (anti-FOUC). */
export const THEME_INIT_SCRIPT = `(function(){try{var k=localStorage.getItem("${THEME_KEY}");var d=k?k==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d){document.documentElement.classList.add("dark");}document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;
