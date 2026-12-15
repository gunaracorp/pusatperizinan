"use client";

import { useState } from "react";
import Link from "next/link";
import { Calculator, Loader2, ArrowRight, ArrowLeft, ShoppingCart, Plus, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/lib/cart";
import { trackEvent } from "@/components/landing/analytics";

// ============================================================
// ROADMAP-99 langkah 37 — wizard 4 langkah → 3 rekomendasi layanan
// + estimasi total (fee jasa, server-truth). Hasil bisa langsung
// masuk keranjang atau dibayar satu-persatu di /checkout.
// ============================================================

interface ResultItem {
  code: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  normalPrice: number;
  estimate: string;
  description: string;
  reason: string;
}

interface WizardResponse {
  ok: boolean;
  items?: ResultItem[];
  total?: number;
  note?: string;
  error?: string;
}

type Bentuk = "perseorangan" | "badan" | "ragu";
type Sektor = "dagang" | "mamin" | "digital" | "konstruksi" | "kesehatan" | "transportasi" | "umum";
type Skala = "baru" | "berkembang" | "bertim";
type Alamat = "punya" | "butuh";

const QUESTIONS = [
  {
    key: "bentuk" as const,
    title: "1. Bentuk usaha apa yang dijalankan?",
    options: [
      { value: "perseorangan" as Bentuk, label: "Perseorangan / UMKM", hint: "Belum berbadan hukum — NIB & OSS dulu" },
      { value: "badan" as Bentuk, label: "Badan usaha (PT/CV)", hint: "Sudah atau sedang mempersiapkan akta notaris" },
      { value: "ragu" as Bentuk, label: "Masih ragu", hint: "Perlu pendampingan memilih bentuk" },
    ],
  },
  {
    key: "sektor" as const,
    title: "2. Sektor usahamu apa?",
    options: [
      { value: "dagang" as Sektor, label: "Dagang / distribusi", hint: "Toko, grosir, ekspor-impor, marketplace" },
      { value: "mamin" as Sektor, label: "Makanan & minuman", hint: "Restoran, kafe, frozen food, catering" },
      { value: "digital" as Sektor, label: "Online / digital", hint: "Toko online, aplikasi, jasa IT (PSE)" },
      { value: "konstruksi" as Sektor, label: "Konstruksi & properti", hint: "Kontraktor, SBU, LPJK, bangunan" },
      { value: "kesehatan" as Sektor, label: "Kesehatan", hint: "Klinik, farmasi, alat kesehatan" },
      { value: "transportasi" as Sektor, label: "Transportasi & logistik", hint: "Angkutan, kargo, gudang" },
      { value: "umum" as Sektor, label: "Lainnya / umum", hint: "Sektor umum — mulai dari dasar" },
    ],
  },
  {
    key: "skala" as const,
    title: "3. Skala usahamu sekarang?",
    options: [
      { value: "baru" as Skala, label: "Baru mulai", hint: "Belum punya izin apa pun" },
      { value: "berkembang" as Skala, label: "Sedang berkembang", hint: "Punya NIB, butuh izin lanjutan" },
      { value: "bertim" as Skala, label: "Punya tim / karyawan", hint: "Perlu kepatuhan ketenagakerjaan" },
    ],
  },
  {
    key: "alamat" as const,
    title: "4. Sudah punya alamat usaha terdaftar?",
    options: [
      { value: "punya" as Alamat, label: "Sudah ada", hint: "Rumah / kantor / ruko atas nama usaha" },
      { value: "butuh" as Alamat, label: "Belum / butuh alamat kantor", hint: "Virtual office 48 lokasi tersedia" },
    ],
  },
];

export function WizardKebutuhanClient() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Record<"bentuk" | "sektor" | "skala" | "alamat", string>>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WizardResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const cartAdd = useCartStore((s) => s.add);
  const cartItems = useCartStore((s) => s.items);

  const pick = async (key: "bentuk" | "sektor" | "skala" | "alamat", value: string) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (step < QUESTIONS.length - 1) {
      setStep(step + 1);
      return;
    }
    // Jawaban lengkap → hitung server.
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/wizard-kebutuhan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const j: WizardResponse = await r.json();
      if (j.ok && j.items?.length) {
        setResult(j);
        trackEvent("wizard_result", { total: j.total ?? 0 });
      } else {
        setError(j.error || "Gagal menghitung — coba lagi");
      }
    } catch {
      setError("Koneksi bermasalah — coba lagi");
    } finally {
      setLoading(false);
    }
  };

  function restart() {
    setAnswers({});
    setResult(null);
    setStep(0);
    setError(null);
  }

  const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

  if (result?.items) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Rekomendasi untuk kebutuhanmu</h2>
          <Button variant="outline" size="sm" onClick={restart} className="rounded-xl text-xs font-bold">
            <ArrowLeft className="h-3.5 w-3.5" /> Ulangi
          </Button>
        </div>
        <ul className="space-y-3">
          {result.items.map((item) => (
            <li key={item.code} className="flex flex-col gap-2 rounded-xl border bg-card p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
                  <span className="font-mono text-xs font-bold text-primary">{item.code}</span>
                  {item.name}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{item.description}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                  <Badge variant="outline" className="text-[10px]">{item.category}</Badge>
                  <span>⏱ {item.estimate}</span>
                  <span className="italic">cocok karena: {item.reason}</span>
                </p>
              </div>
              <div className="shrink-0 sm:text-right">
                <p className="text-base font-extrabold text-primary">{fmt(item.price)}</p>
                {item.normalPrice > item.price && (
                  <p className="text-[11px] text-muted-foreground line-through">{fmt(item.normalPrice)}</p>
                )}
                <div className="mt-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-lg text-[11px] font-bold"
                    onClick={() => cartAdd({ id: item.code, name: item.name, price: item.price, strike: item.normalPrice, duration: item.estimate })}
                    disabled={cartItems.some((i) => i.id === item.code)}
                  >
                    <Plus className="h-3 w-3" /> Keranjang
                  </Button>
                  <Button asChild size="sm" className="rounded-lg text-[11px] font-bold">
                    <Link href={`/checkout?paket=${item.code}`}>Pesan</Link>
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-start gap-2 rounded-xl border border-primary/25 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold">
              Estimasi total jasa: <span className="text-primary">{fmt(result.total ?? 0)}</span>
            </p>
            <p className="mt-0.5 flex items-start gap-1.5 text-[11px] text-muted-foreground">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden /> {result.note}
            </p>
          </div>
          <Button asChild className="shrink-0 rounded-xl font-bold" size="sm">
            <Link href="/checkout">
              <ShoppingCart className="h-4 w-4" /> Bayar di Keranjang
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const q = QUESTIONS[step];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm font-bold">
          <Calculator className="h-4 w-4 text-primary" aria-hidden /> {q.title}
        </p>
        <span className="shrink-0 text-xs font-semibold text-muted-foreground">{step + 1}/{QUESTIONS.length}</span>
      </div>
      <div aria-hidden className="h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all motion-reduce:transition-none" style={{ width: `${((step) / QUESTIONS.length) * 100}%` }} />
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {q.options.map((o) => (
          <button
            key={o.value}
            type="button"
            disabled={loading}
            onClick={() => pick(q.key, o.value)}
            className="flex flex-col items-start rounded-xl border bg-card p-3.5 text-left transition-all hover:border-primary hover:shadow-sm disabled:opacity-60"
          >
            <span className="text-sm font-bold">{o.label}</span>
            <span className="mt-0.5 text-xs text-muted-foreground">{o.hint}</span>
          </button>
        ))}
      </div>
      {loading && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Menghitung kombinasi terbaik dari 1.500+ layanan…
        </p>
      )}
      {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
      {step > 0 && !loading && (
        <Button variant="ghost" size="sm" onClick={() => setStep(step - 1)} className="rounded-lg text-xs font-semibold">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali
        </Button>
      )}
      {!loading && step === QUESTIONS.length - 1 && (
        <p className="text-[11px] text-muted-foreground">
          Jawab semua → hasil muncul otomatis <ArrowRight className="inline h-3 w-3" aria-hidden />
        </p>
      )}
    </div>
  );
}
