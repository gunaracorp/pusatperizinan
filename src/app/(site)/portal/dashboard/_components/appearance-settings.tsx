"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Switch } from "@/components/ui/switch";
import { applyAppearance, isDarkNow, readAppearance, toggleDark, type AppearancePrefs } from "./appearance";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · PENGATURAN TAMPILAN (Task 121)
// Dipakai di dua tempat: panel samping kanan (control sidebar ala
// AdminLTE) dan halaman /portal/dashboard/pengaturan. Setiap saklar
// langsung berlaku + tersimpan di perangkat.
// ============================================================

function Row({ label, description, children }: { label: string; description: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-bold">{label}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function AppearanceSettings() {
  const [prefs, setPrefs] = useState<AppearancePrefs>({ mini: false, compact: false });
  const [dark, setDark] = useState(false);

  // Sinkronkan dengan <html> setelah mount (nilai awal server tidak diketahui).
  useEffect(() => {
    setPrefs(readAppearance());
    setDark(isDarkNow());
  }, []);

  function update(patch: Partial<AppearancePrefs>) {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      applyAppearance(next);
      return next;
    });
  }

  return (
    <div className="space-y-5">
      <Row label="Mode gelap" description="Nyaman di mata saat malam hari. Pilihan ini juga berlaku di situs utama.">
        <Switch
          checked={dark}
          onCheckedChange={() => setDark(toggleDark())}
          aria-label="Mode gelap"
        />
      </Row>
      <Row label="Sidebar ringkas" description="Menu di sisi kiri tampil sebagai ikon saja agar ruang konten lebih lebar.">
        <Switch checked={prefs.mini} onCheckedChange={(v) => update({ mini: v })} aria-label="Sidebar ringkas" />
      </Row>
      <Row label="Tampilan padat" description="Jarak antar elemen dipersempit — lebih banyak informasi dalam satu layar.">
        <Switch checked={prefs.compact} onCheckedChange={(v) => update({ compact: v })} aria-label="Tampilan padat" />
      </Row>
    </div>
  );
}
