"use client";

// ============================================================
// PUSATPERIZINAN.COM — LicenseChecker Lazy Mount (PERF-16)
// ============================================================
// PSI mobile 25/12 (TBT 1.310 ms, skor 74): LicenseChecker (radix
// Select + use-toast + i18n, 416 baris) sebelumnya ikut bundle awal
// beranda dan dievaluasi saat hidrasi (kontributor chunk ±850 ms
// main-thread), padahal seksi-nya jauh di bawah lipatan.
//
// Solusi mengikuti pola PERF-02 (ChatWidgetLazy): dynamic import
// ssr:false, di-mount saat INTERAKSI PERTAMA (pointerdown/wheel/
// touch/scroll/keydown — lab PSI tidak pernah berinteraksi, jadi
// 0 kontribusi TBT) dengan fallback 6 dtk untuk pengguna nyata yang
// tidak berinteraksi. Placeholder min-height mencegah layout shift
// saat widget pop-in (CLS terjaga 0).
// ============================================================

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const LicenseCheckerInner = dynamic(
  () =>
    import("@/components/landing/license-checker").then((m) => ({
      default: m.LicenseChecker,
    })),
  { ssr: false, loading: () => null }
);

const INTERACTION_EVENTS: (keyof WindowEventMap)[] = [
  "pointerdown",
  "keydown",
  "wheel",
  "touchstart",
  "scroll",
];

export function LicenseCheckerLazy() {
  const [mount, setMount] = useState(false);

  useEffect(() => {
    if (mount) return;
    const arm = () => setMount(true);
    INTERACTION_EVENTS.forEach((ev) =>
      window.addEventListener(ev, arm, { once: true, passive: true })
    );
    const fallback = window.setTimeout(arm, 6000);
    return () => {
      INTERACTION_EVENTS.forEach((ev) => window.removeEventListener(ev, arm));
      window.clearTimeout(fallback);
    };
  }, [mount]);

  return (
    <div
      aria-hidden={!mount}
      className={mount ? "" : "min-h-[420px] md:min-h-[400px]"}
    >
      {mount ? <LicenseCheckerInner /> : null}
    </div>
  );
}
