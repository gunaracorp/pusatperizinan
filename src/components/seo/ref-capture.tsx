"use client";

import { useEffect } from "react";
import { setReferral } from "@/lib/referral";
import { trackEvent } from "@/components/landing/analytics";

// ============================================================
// ROADMAP-99 langkah 77 — RefCapture: tangkap ?ref=KODE dari URL
// saat pengunjung mendarat → simpan ke perangkat (90 hari).
// Dipasang sitewide di layout; tak merender apa pun.
// ============================================================

export function RefCapture() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref && setReferral(ref)) {
        trackEvent("referral_capture", { code: ref });
      }
    } catch {
      // URL parsing gagal = biarkan tanpa atribusi
    }
  }, []);
  return null;
}
