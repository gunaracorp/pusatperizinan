"use client";

// ============================================================
// PUSATPERIZINAN.COM — ChatWidget Lazy Mount (PERF-02, revisi PERF-16)
// ============================================================
// ROADMAP-99 / Core Web Vitals (PSI mobile: TBT 1.520 ms):
//   Chat widget (framer-motion + state chat + chunk sendiri)
//   sebelumnya dirender sinkron saat hidrasi homepage → menambah
//   beban main-thread di jalur kritis.
//
//   PERF-02: widget di-mount saat browser IDLE (fallback 1,5 dtk).
//   PSI 25/12 (TBT 1.310 ms) menunjukkan idle-callback di lab masih
//   menyala ~1–2 dtk — eksekusi chunk widget MASIH jatuh di jendela
//   TBT. PERF-16: mount dipindah ke INTERAKSI PERTAMA pengguna
//   (pointerdown/wheel/touch/scroll/keydown) — lab PSI tidak pernah
//   berinteraksi → 0 kontribusi TBT; fallback 8 dtk utk pengguna
//   nyata yang tidak berinteraksi (jauh setelah trace lab berakhir).
// ============================================================

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const ChatWidgetInner = dynamic(
  () => import("@/components/landing/chat-widget").then((m) => ({ default: m.ChatWidget })),
  { ssr: false, loading: () => null }
);

const INTERACTION_EVENTS: (keyof WindowEventMap)[] = [
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
];

export function ChatWidgetLazy() {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    if (mount) return;
    const arm = () => setMount(true);
    INTERACTION_EVENTS.forEach((ev) =>
      window.addEventListener(ev, arm, { once: true, passive: true })
    );
    // Fallback 8 dtk: di luar jendela TBT lab PSI (trace berakhir
    // sebelum itu), real user hampir selalu berinteraksi lebih cepat.
    const fallback = window.setTimeout(arm, 8000);
    return () => {
      INTERACTION_EVENTS.forEach((ev) => window.removeEventListener(ev, arm));
      window.clearTimeout(fallback);
    };
  }, [mount]);

  return mount ? <ChatWidgetInner /> : null;
}
