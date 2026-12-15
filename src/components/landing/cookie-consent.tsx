"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readConsent, writeConsent, type ConsentDecision } from "@/lib/consent";

// ============================================================
// PUSATPERIZINAN.COM — BANNER PERSSETUJUAN COOKIE (langkah 72)
// Kepatuhan UU 27/2022 (PDP): analytics pihak ketiga (GA4, Microsoft
// Clarity) TIDAK dimuat sebelum pengunjung memilih. Banner bottom,
// ramah mobile, menghormati reduced-motion, sembunyi di halaman
// internal (/admin, /webmaster).
// ============================================================

const HIDDEN_PREFIXES = ["/admin", "/webmaster"];

export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (readConsent()) return; // sudah memutuskan — banner tak tampil
    const path = window.location.pathname;
    if (HIDDEN_PREFIXES.some((p) => path.startsWith(p))) return;
    // Tunda 1.2s agar LCP hero tidak bersaing dengan banner (CWV).
    const t = setTimeout(() => setVisible(true), 1200);
    return () => clearTimeout(t);
  }, []);

  function decide(decision: ConsentDecision) {
    writeConsent(decision);
    setVisible(false);
  }

  if (!mounted || !visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Persetujuan cookie"
      className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-3 sm:px-4 sm:pb-4 motion-reduce:transition-none"
    >
      <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card/95 shadow-2xl backdrop-blur supports-[backdrop-filter]:bg-card/80">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Cookie className="h-5 w-5" aria-hidden />
          </span>
          <p className="min-w-0 flex-1 text-xs leading-relaxed text-foreground/85">
            Kami pakai cookie & penyimpanan lokal untuk keranjang, preferensi, dan{" "}
            <strong>analitik anonim</strong> (GA4/Clarity — IP dianonimkan, tanpa jual data). UU PDP: pilihan Anda.
            Detail:{" "}
            <Link href="/kebijakan-privasi" className="font-semibold text-primary hover:underline">
              Kebijakan Privasi
            </Link>
            .
          </p>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Button
              size="sm"
              variant="outline"
              className="rounded-xl text-xs font-bold"
              onClick={() => decide("essential")}
            >
              Hanya Esensial
            </Button>
            <Button size="sm" className="rounded-xl text-xs font-bold" onClick={() => decide("granted")}>
              <ShieldCheck className="mr-1 h-3.5 w-3.5" aria-hidden /> Terima Semua
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
