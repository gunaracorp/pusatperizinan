import { SEAL_SIZES, type Institution, type SealSize } from "@/lib/institutions";

/**
 * Seal SVG monogram instansi pemerintah — server-safe (tanpa client JS).
 * PERF-18 (v1.85.0): markup DIET 1,4 KB → 0,3 KB per seal (20 instansi
 * × 2 marquee = 40 render di beranda): tanpa <defs> gradient (solid
 * fill) dan tanpa 8 titik dekoratif — cincin + badan + monogram
 * tetap. Hemat ±45 KB raw HTML beranda, visual hampir identik.
 * Bukan logo resmi; identifikasi visual kanal yang kami urus.
 */
export function InstitutionSeal({
  inst,
  size = "md",
}: {
  inst: Institution;
  size?: SealSize;
}) {
  const px = SEAL_SIZES[size];
  const half = px / 2;
  const chars = inst.initials.length;
  const fontSize = chars <= 3 ? Math.round(px * 0.32) : Math.round(px * 0.2);

  return (
    <svg
      width={px}
      height={px}
      viewBox={`0 0 ${px} ${px}`}
      role="img"
      aria-label={`Seal ${inst.fullName}`}
      className="shrink-0"
    >
      {/* badan seal — solid (gradient <defs> dihapus: PERF-18) */}
      <circle cx={half} cy={half} r={half - 1} fill={inst.color} stroke={inst.color} strokeWidth="1.5" />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        fill="#ffffff"
        fontWeight="800"
        fontSize={fontSize}
        letterSpacing={chars > 3 ? "0.5" : "1"}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
      >
        {inst.initials}
      </text>
    </svg>  );
}
