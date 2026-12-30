"use client";

// ============================================================
// PUSATPERIZINAN.COM — Footer Client Islands (PERF-17, v1.84.0)
// ============================================================
// Footer kini SERVER COMPONENT (±850 baris JSX statis keluar dari
// bundle client). Dua interaksi kecil yang butuh JS diekstrak ke
// island mini ini — total ~40 baris JS, dari ±850 baris sebelumnya:
//   • WibClock — jam WIB berdetak 1 detik (hydration-safe: null
//     di server, "--:--:--" sebagai placeholder).
//   • BackToTop — tombol kembali ke atas, hormat reduced-motion.
// ============================================================

import { useEffect, useState } from "react";

export function WibClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const wib = new Date(now.getTime() + (now.getTimezoneOffset() + 7 * 60) * 60_000);
      setTime(
        `${String(wib.getHours()).padStart(2, "0")}:${String(wib.getMinutes()).padStart(2, "0")}:${String(wib.getSeconds()).padStart(2, "0")}`
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time ?? "--:--:--"}</span>;
}

export function BackToTop() {
  const scrollToTop = (): void => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-emerald-100/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/40 hover:text-white motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3.5 w-3.5"
        aria-hidden="true"
      >
        <path d="m5 12 7-7 7 7" />
        <path d="M12 19V5" />
      </svg>
    </button>
  );
}
