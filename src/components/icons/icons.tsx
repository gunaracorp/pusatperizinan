// ============================================================
// PUSATPERIZINAN.COM — SPRITE ICONS (PERF-18, v1.85.0)
// ============================================================
// Masalah: 561 inline <svg> lucide di beranda = 280 KB HTML + ±2.200
// node DOM — kontributor terbesar kedua setelah payload flight.
//
// Solusi: SATU blok <svg><symbol id="i-Nama">…</symbol></svg> dirender
// sekali per halaman (server component, nol JS), lalu setiap pemakaian
// menjadi <svg><use href="#i-Nama"/></svg> (±60 byte vs ±500 byte).
// Penghematan terukur: ±250 KB raw HTML dan ±1.800 node DOM per
// halaman beranda, tanpa mengubah satu piksel visual.
//
// Data path dihasilkan build-time oleh scripts/perf18-gen-sprite.mjs
// dari node_modules/lucide-react (sumber kebenaran path tetap lucide).
// Override fill/stroke per-pemakaian tetap bisa via class Tailwind
// (mis. fill-amber-400) — atribut default dipasang di <svg> luar,
// bukan di <symbol>, sehingga CSS class selalu menang.
// ============================================================

import { SPRITE } from "./sprite-data.generated";

/** Ikon server-rendered via sprite <use>. Nama PascalCase lucide. */
export function I({
  n,
  className,
  strokeWidth,
}: {
  n: string;
  className?: string;
  strokeWidth?: number;
}) {
  if (!SPRITE[n]) return null;
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <use href={`#i-${n}`} />
    </svg>
  );
}

/** Blok sprite — pasang SEKALI per halaman (beranda). */
export function IconSprite() {
  const names = Object.keys(SPRITE);
  if (names.length === 0) return null;
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      <defs>
        {names.map((n) => (
          <symbol key={n} id={`i-${n}`}>
            {(SPRITE[n] as [string, Record<string, string>][]).map(
              ([tag, attrs], i) => {
                const { key: _k, ...rest } = attrs;
                const Tag = tag as
                  | "path"
                  | "circle"
                  | "rect"
                  | "line"
                  | "polyline"
                  | "polygon"
                  | "ellipse";
                return <Tag key={i} {...rest} />;
              }
            )}
          </symbol>
        ))}
      </defs>
    </svg>
  );
}
