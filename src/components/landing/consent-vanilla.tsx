// PERF-18 (v1.85.0): banner persetujuan cookie versi VANILLA untuk
// beranda (nol React). Markup di-render server ke <template> (inert,
// tidak memakan paint — kelas Tailwind tetap terkompilasi karena ada
// di source .tsx). Script mikro inline di page.tsx memeriksa
// localStorage "pp-consent-v1" (kontrak sama dengan lib/consent.ts):
// belum memutuskan → kloning template tampil setelah 1,2 dtk;
// tombol → simpan keputusan + (granted) injeksi GA4 gtag lazy.
// Tanpa keputusan → TANPA script pihak ketiga (fail-closed, UU PDP).
import { I } from "@/components/icons/icons";

export function ConsentVanilla() {
  return (
    <template id="pp-consent-tpl">
      <div
        role="dialog"
        aria-label="Persetujuan cookie"
        className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-3 sm:px-4 sm:pb-4 md:pb-20"
      >
        <div className="mx-auto max-w-3xl rounded-2xl border border-border bg-card/95 shadow-2xl backdrop-blur supports-[backdrop-filter]:bg-card/80">
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <I n="Cookie" className="h-5 w-5" />
            </span>
            <p className="min-w-0 flex-1 text-xs leading-relaxed text-foreground/85">
              Kami pakai cookie &amp; penyimpanan lokal untuk keranjang, preferensi, dan{" "}
              <strong>analitik anonim</strong> (GA4/Clarity — IP dianonimkan, tanpa jual data). UU PDP: pilihan Anda.
              Detail:{" "}
              <a href="/kebijakan-privasi" className="font-semibold text-primary hover:underline">
                Kebijakan Privasi
              </a>
              .
            </p>
            <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
              <button
                type="button"
                data-consent="essential"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-border bg-background px-3 h-9 text-xs font-bold shadow-sm hover:bg-accent transition-colors"
              >
                Hanya Esensial
              </button>
              <button
                type="button"
                data-consent="granted"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-primary px-3 h-9 text-xs font-bold text-primary-foreground shadow hover:bg-primary/90 transition-colors"
              >
                <I n="ShieldCheck" className="mr-1 h-3.5 w-3.5" /> Terima Semua
              </button>
            </div>
          </div>
        </div>
      </div>
    </template>
  );
}
