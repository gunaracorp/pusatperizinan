"use client";

import { useEffect, useRef } from "react";

// ============================================================
// PUSATPERIZINAN.COM — ScrollProgress (v1.60.0, langkah 56)
// Bar progres baca 2px di puncak halaman — rAF + transform scaleX
// (GPU, tanpa reflow). Hormat prefers-reduced-motion (CSS mematikan
// transisi; elemen tetap fungsional). Tak dirender di /admin dsb.
// ============================================================

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const ticking = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      ticking.current = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      el.style.transform = `scaleX(${p})`;
    };
    const onScroll = () => {
      if (!ticking.current) {
        ticking.current = true;
        raf = window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px]">
      <div
        ref={ref}
        className="h-full origin-left scale-x-0 bg-gradient-to-r from-primary via-emerald-500 to-gold motion-safe:transition-transform motion-safe:duration-150 motion-safe:ease-out"
      />
    </div>
  );
}
