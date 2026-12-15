"use client";

import { useEffect } from "react";

// ============================================================
// ROADMAP-99 langkah 57 — registrasi service worker (offline shell).
// HANYA di production build: di dev, SW bisa mengganggu HMR &
// menyimpan chunk lama. Registrasi dipasang di layout sitewide.
// ============================================================

export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const onLoad = () => {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
        // SW gagal daftar = situs tetap normal (progressive enhancement).
      });
    };
    if (document.readyState === "complete") onLoad();
    else {
      window.addEventListener("load", onLoad, { once: true });
      return () => window.removeEventListener("load", onLoad);
    }
  }, []);
  return null;
}
