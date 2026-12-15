"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, Loader2, ArrowRight, SendHorizonal, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { trackEvent } from "@/components/landing/analytics";

// ============================================================
// ROADMAP-99 langkah 55 — "Tulis deskripsi usaha → 3–5 KBLI cocok"
// Deterministik via /api/kbli-recommend (tokenizer + sinonim +
// overlap 1.559 kode — nol biaya AI, instan). Jalur pendampingan
// penuh tetap diarahkan ke AI Roadmap (/roadmap).
// ============================================================

interface Rec {
  code: string;
  slug: string;
  title: string;
  section: string;
  risk: string;
  reason: string;
}

const CONTOH = [
  "jualan kopi kecil-kecilan di Bandung, kadang catering kantor",
  "toko online skincare dan kosmetik, kirim se-Indonesia",
  "bikin aplikasi website untuk klien UMKM",
  "bengkel motor dan servis berkala di rumah",
];

function riskBadgeClass(risk: string): string {
  const r = risk.toLowerCase();
  if (r.includes("tinggi")) return "bg-destructive/10 text-destructive border-destructive/30";
  if (r.includes("menengah")) return "bg-amber-500/10 text-amber-700 border-amber-500/30";
  return "bg-emerald-500/10 text-emerald-700 border-emerald-500/30";
}

export function KbliRecommender() {
  const [deskripsi, setDeskripsi] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<Rec[] | null>(null);
  const [tip, setTip] = useState<string | null>(null);
  const [keywords, setKeywords] = useState<string[]>([]);

  async function submit() {
    const d = deskripsi.trim();
    if (d.length < 5) {
      setError("Tulis deskripsi minimal 5 karakter — cth: jualan kopi di Bandung");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/kbli-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deskripsi: d }),
      });
      const j = await r.json();
      if (j.ok) {
        setResults(j.results as Rec[]);
        setTip(j.tip as string);
        setKeywords(j.keywords as string[]);
        trackEvent("kbli_recommend", { results: j.results.length });
      } else {
        setError(j.error || "Gagal memproses — coba lagi");
        setResults(null);
      }
    } catch {
      setError("Koneksi bermasalah — coba lagi");
      setResults(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-primary/25 bg-gradient-to-br from-primary/5 to-gold/5 p-5 md:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Sparkles className="h-4.5 w-4.5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="text-base md:text-lg font-bold">Bingung KBLI apa? Tulis usahamu, kami sarankan</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Deskripsi bebas, bahasa sehari-hari — mesin pencocok mencocokkan dengan 1.559 kode KBLI 2025 dalam hitungan milidetik.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        <Textarea
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
          placeholder="cth: saya buka kedai kopi sambil jual kue, nanti mau tambah layanan catering"
          rows={3}
          maxLength={600}
          aria-label="Deskripsi usaha untuk rekomendasi KBLI"
          className="bg-card"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={submit} disabled={loading} className="rounded-xl font-semibold">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <SendHorizonal className="h-4 w-4" aria-hidden />}
            Sarankan KBLI
          </Button>
          <span className="text-xs text-muted-foreground">Contoh:</span>
          {CONTOH.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setDeskripsi(c)}
              className="rounded-full border border-primary/25 bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
            >
              {c.length > 42 ? c.slice(0, 42) + "…" : c}
            </button>
          ))}
        </div>
        {error && (
          <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>
        )}
      </div>

      {/* ROADMAP-99 langkah 59 — skeleton selagi fetch (layout sama dgn hasil) */}
      {loading && !results && (
        <div className="mt-5 space-y-3" aria-hidden>
          <Skeleton className="h-3.5 w-40" />
          <div className="grid gap-2 sm:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="rounded-xl border bg-card p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="h-4 w-14 rounded-full" />
                </div>
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            ))}
          </div>
        </div>
      )}

      {results && (
        <div className="mt-5 space-y-3">
          <p className="text-xs font-semibold text-muted-foreground" aria-live="polite">
            {results.length} kode relevan{keywords.length ? ` · kata kunci: ${keywords.slice(0, 6).join(", ")}` : ""}
          </p>
          {results.length === 0 ? (
            /* ROADMAP-99 langkah 59 — empty state 0 hasil */
            <div className="rounded-xl border border-dashed bg-muted/30 p-6 text-center">
              <SearchX className="mx-auto h-8 w-8 text-muted-foreground/60" aria-hidden />
              <p className="mt-2 text-sm font-bold">Belum ada KBLI yang cocok dengan deskripsi itu</p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                Coba kalimat lebih spesifik (aktivitas utama + produk + lokasi), atau telusuri 1.559 kode langsung di{" "}
                <Link href="/kbli" className="font-semibold text-primary hover:underline">pencarian KBLI</Link> — atau{" "}
                <Link href="/konsultasi" className="font-semibold text-primary hover:underline">tanya konsultan gratis</Link>.
              </p>
            </div>
          ) : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {results.map((r) => (
                <li key={r.code}>
                  <Link
                    href={`/kbli/${r.slug}`}
                    className="group flex h-full flex-col gap-1.5 rounded-xl border bg-card p-3.5 transition-all hover:border-primary/40 hover:shadow-sm"
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-primary">{r.code}</span>
                      <Badge variant="outline" className={`text-[10px] ${riskBadgeClass(r.risk)}`}>{r.risk}</Badge>
                    </span>
                    <span className="text-sm font-bold leading-snug">{r.title}</span>
                    <span className="text-[11px] text-muted-foreground">Seksi {r.section}</span>
                    <span className="text-[11px] italic text-muted-foreground/80">{r.reason}</span>
                    <span className="mt-auto inline-flex items-center gap-1 pt-1 text-[11px] font-semibold text-primary">
                      Lihat izin, risiko & pajak <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {tip && <p className="text-xs text-muted-foreground">💡 {tip}</p>}
        </div>
      )}
    </div>
  );
}
