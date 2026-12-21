"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Radar, Loader2, ArrowRight, ArrowLeft, CalendarClock, Info, Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trackEvent } from "@/components/landing/analytics";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";

// ============================================================
// ROADMAP-99 langkah 89 — RADAR KEPATUHAN (client)
// Profil usaha (izin dimiliki, sektor, skala, pegawai, usia izin)
// → POST /api/compliance-forecast → timeline kewajiban berikutnya
// ("izin Anda siap; X bulan lagi wajib laporan Y") + CTA WA prefill.
// Semua angka & tanggal datang dari SERVER (server-truth) — client
// hanya menyalin tampilan.
// ============================================================

type Permit =
  | "nib" | "badan" | "pma" | "pkp" | "halal" | "bpom"
  | "pirt" | "pbg" | "slf" | "pse" | "ppiu" | "tka";

interface RadarItem {
  key: string;
  title: string;
  category: "kewajiban" | "perpanjangan" | "peluang";
  dueDate?: string;
  horizonLabel: string;
  daysAhead?: number;
  basis: string;
  note: string;
  cta: { label: string; href: string };
}

interface RadarResponse {
  ok: boolean;
  headline?: string;
  summary?: string;
  items?: RadarItem[];
  profileNote?: string;
  error?: string;
}

const PERMIT_OPTIONS: { value: Permit; label: string; hint: string }[] = [
  { value: "nib", label: "NIB / OSS", hint: "Nomor Induk Berusaha sudah terbit" },
  { value: "badan", label: "PT / CV", hint: "Badan hukum (akta + SK Kemenkumham)" },
  { value: "pma", label: "PT PMA", hint: "Penanaman modal asing" },
  { value: "pkp", label: "PKP", hint: "NPWP pengusaha kena pajak" },
  { value: "halal", label: "Sertifikat Halal", hint: "Sudah bersertifikat halal" },
  { value: "bpom", label: "BPOM MD/ML", hint: "Izin edar pangan/obat/kosmetik" },
  { value: "pirt", label: "SPP-IRT", hint: "Pangan olahan rumah tangga" },
  { value: "pbg", label: "PBG", hint: "Persetujuan bangunan gedung" },
  { value: "slf", label: "SLF", hint: "Sertifikat laik fungsi gedung" },
  { value: "pse", label: "PSE", hint: "Sistem elektronik terdaftar" },
  { value: "ppiu", label: "PPIU", hint: "Izin biro perjalanan umrah" },
  { value: "tka", label: "Punya TKA", hint: "Memakai tenaga kerja asing" },
];

const SEKTOR_OPTIONS = [
  { value: "dagang", label: "Dagang / distribusi", hint: "Toko, grosir, ekspor-impor, marketplace" },
  { value: "mamin", label: "Makanan & minuman", hint: "Restoran, kafe, frozen food, catering" },
  { value: "digital", label: "Online / digital", hint: "Toko online, aplikasi, jasa IT" },
  { value: "konstruksi", label: "Konstruksi & properti", hint: "Kontraktor, SBU, bangunan" },
  { value: "kesehatan", label: "Kesehatan", hint: "Klinik, farmasi, alat kesehatan" },
  { value: "transportasi", label: "Transportasi & logistik", hint: "Angkutan, kargo, gudang" },
  { value: "umum", label: "Lainnya / umum", hint: "Sektor umum" },
] as const;

const SKALA_OPTIONS = [
  { value: "mikro", label: "Mikro", hint: "Modal ≤ Rp 1 M (PP 7/2021)" },
  { value: "kecil", label: "Kecil", hint: "Modal ≤ Rp 5 M" },
  { value: "menengah", label: "Menengah", hint: "Modal ≤ Rp 10 M" },
  { value: "besar", label: "Besar", hint: "Di atas menengah" },
] as const;

const KARYAWAN_OPTIONS = [
  { value: 0, label: "Belum ada pegawai", hint: "Jalan sendiri / keluarga inti" },
  { value: 1, label: "1–9 pegawai", hint: "Tim kecil — kewajiban BPJS mulai muncul" },
  { value: 10, label: "10 pegawai ke atas", hint: "Tim stabil — kepatuhan ketenagakerjaan penuh" },
] as const;

const USIA_OPTIONS = [
  { value: "belum", label: "Belum punya izin", hint: "Radar penuh aktif setelah NIB terbit" },
  { value: "baru", label: "Baru terbit (< 3 bulan)", hint: "Masih masa awal beroperasi" },
  { value: "berjalan", label: "3–12 bulan", hint: "Sudah ada riwayat laporan" },
  { value: "lama", label: "Lebih dari 1 tahun", hint: "Pantau perpanjangan menyeluruh" },
] as const;

const CATEGORY_META: Record<RadarItem["category"], { label: string; className: string }> = {
  kewajiban: { label: "Kewajiban", className: "border-destructive/40 bg-destructive/10 text-destructive" },
  perpanjangan: { label: "Perpanjangan", className: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400" },
  peluang: { label: "Peluang", className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" },
};

function fmtDate(iso: string): string {
  const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  const [, m, d] = iso.split("-");
  return `${Number(d)} ${MONTHS[Number(m) - 1]}`;
}

export function RadarKepatuhanClient() {
  const [step, setStep] = useState(0);
  const [permits, setPermits] = useState<Permit[]>([]);
  const [sektor, setSektor] = useState<string | null>(null);
  const [skala, setSkala] = useState<string | null>(null);
  const [karyawan, setKaryawan] = useState<0 | 1 | 10 | null>(null);
  const [usia, setUsia] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RadarResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalSteps = 5;

  const waPrefill = useMemo(() => {
    const text = result?.headline
      ? `Halo, saya baru memetakan kewajiban usaha via Radar Kepatuhan: "${result.headline}". Saya ingin konsultasi gratis menindaklanjuti peta ini.`
      : "Halo, saya ingin konsultasi kepatuhan usaha.";
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  }, [result?.headline]);

  const submit = async (final: { usia: string }) => {
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/compliance-forecast", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ permits, sektor, skala, karyawan, usia: final.usia }),
      });
      const j: RadarResponse = await r.json();
      if (j.ok && j.items) {
        setResult(j);
        trackEvent("radar_result", { items: j.items.length, sektor, skala });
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
    setPermits([]); setSektor(null); setSkala(null); setKaryawan(null); setUsia(null);
    setResult(null); setStep(0); setError(null);
  }

  // ---------- HASIL ----------
  if (result?.items) {
    return (
      <div className="space-y-5">
        <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
            <Radar className="h-4 w-4" aria-hidden /> Radar kepatuhan usaha Anda
          </p>
          <p className="mt-2 text-base font-extrabold leading-snug sm:text-lg">{result.headline}</p>
          <p className="mt-1 text-xs text-muted-foreground">{result.summary}</p>
        </div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Timeline kepatuhan berikutnya</h2>
          <Button variant="outline" size="sm" onClick={restart} className="rounded-xl text-xs font-bold">
            <ArrowLeft className="h-3.5 w-3.5" /> Ulangi
          </Button>
        </div>
        <ol className="space-y-3">
          {result.items.map((item, idx) => (
            <li key={item.key} className="flex flex-col gap-2 rounded-xl border bg-card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">{idx + 1}</span>
                <Badge variant="outline" className={`text-[10px] font-bold ${CATEGORY_META[item.category].className}`}>
                  {CATEGORY_META[item.category].label}
                </Badge>
                {item.dueDate && (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-primary">
                    <CalendarClock className="h-3 w-3" aria-hidden /> {fmtDate(item.dueDate)}
                    {typeof item.daysAhead === "number" && item.daysAhead > 0 && ` · ${item.daysAhead} hari lagi`}
                  </span>
                )}
              </div>
              <p className="text-sm font-bold">{item.title}</p>
              <p className="text-xs text-muted-foreground">{item.horizonLabel} · {item.basis}</p>
              <p className="text-xs text-muted-foreground/90">{item.note}</p>
              <div>
                <Button asChild size="sm" variant="outline" className="rounded-lg text-[11px] font-bold">
                  <Link href={item.cta.href}>{item.cta.label} <ArrowRight className="h-3 w-3" /></Link>
                </Button>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-2 rounded-xl border border-primary/25 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-1.5 text-[11px] text-muted-foreground">
            <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden /> {result.profileNote}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild className="flex-1 rounded-xl font-bold">
            <a href={waPrefill} target="_blank" rel="noopener noreferrer">
              Tindaklanjuti via WhatsApp <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
          <Button asChild variant="outline" className="flex-1 rounded-xl font-bold">
            <Link href="/kepatuhan-pro">Langganan KepatuhanPRO</Link>
          </Button>
        </div>
      </div>
    );
  }

  // ---------- WIZARD ----------
  const stepLabel = [
    "1. Izin/dokumen apa yang SUDAH dimiliki usaha?",
    "2. Sektor usahamu apa?",
    "3. Skala usaha (PP 7/2021)?",
    "4. Berapa jumlah pegawai?",
    "5. Sudah berapa lama izin berdiri?",
  ][step];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-1.5 text-sm font-bold">
          <Radar className="h-4 w-4 text-primary" aria-hidden /> {stepLabel}
        </p>
        <span className="shrink-0 text-xs font-semibold text-muted-foreground">{step + 1}/{totalSteps}</span>
      </div>
      <div aria-hidden className="h-1 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all motion-reduce:transition-none" style={{ width: `${(step / totalSteps) * 100}%` }} />
      </div>

      {step === 0 ? (
        <div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {PERMIT_OPTIONS.map((o) => {
              const active = permits.includes(o.value);
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPermits(active ? permits.filter((p) => p !== o.value) : [...permits, o.value])}
                  className={`flex flex-col items-start rounded-xl border bg-card p-3.5 text-left transition-all hover:border-primary hover:shadow-sm ${active ? "border-primary ring-1 ring-primary/30" : ""}`}
                >
                  <span className="flex items-center gap-1.5 text-sm font-bold">
                    {active && <Check className="h-3.5 w-3.5 text-primary" aria-hidden />} {o.label}
                  </span>
                  <span className="mt-0.5 text-xs text-muted-foreground">{o.hint}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Pilih semua yang berlaku — belum ada pun tidak masalah, bisa loncat (opsional: <button type="button" className="underline" onClick={() => setPermits([])}>kosongkan</button>).
          </p>
        </div>
      ) : step === 1 ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {SEKTOR_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => { setSektor(o.value); setStep(2); }}
              className="flex flex-col items-start rounded-xl border bg-card p-3.5 text-left transition-all hover:border-primary hover:shadow-sm"
            >
              <span className="text-sm font-bold">{o.label}</span>
              <span className="mt-0.5 text-xs text-muted-foreground">{o.hint}</span>
            </button>
          ))}
        </div>
      ) : step === 2 ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {SKALA_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => { setSkala(o.value); setStep(3); }}
              className="flex flex-col items-start rounded-xl border bg-card p-3.5 text-left transition-all hover:border-primary hover:shadow-sm"
            >
              <span className="text-sm font-bold">{o.label}</span>
              <span className="mt-0.5 text-xs text-muted-foreground">{o.hint}</span>
            </button>
          ))}
        </div>
      ) : step === 3 ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {KARYAWAN_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => { setKaryawan(o.value); setStep(4); }}
              className="flex flex-col items-start rounded-xl border bg-card p-3.5 text-left transition-all hover:border-primary hover:shadow-sm"
            >
              <span className="text-sm font-bold">{o.label}</span>
              <span className="mt-0.5 text-xs text-muted-foreground">{o.hint}</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {USIA_OPTIONS.map((o) => (
            <button
              key={o.value}
              type="button"
              disabled={loading}
              onClick={() => { setUsia(o.value); submit({ usia: o.value }); }}
              className="flex flex-col items-start rounded-xl border bg-card p-3.5 text-left transition-all hover:border-primary hover:shadow-sm disabled:opacity-60"
            >
              <span className="text-sm font-bold">{o.label}</span>
              <span className="mt-0.5 text-xs text-muted-foreground">{o.hint}</span>
            </button>
          ))}
        </div>
      )}

      {loading && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Menghitung radar kepatuhan per regulasi berlaku…
        </p>
      )}
      {error && <p role="alert" className="text-xs font-semibold text-destructive">{error}</p>}
      {step > 0 && !loading && (
        <Button variant="ghost" size="sm" onClick={() => setStep(step - 1)} className="rounded-lg text-xs font-semibold">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali
        </Button>
      )}
      {step === 0 && (
        <Button
          size="sm"
          onClick={() => setStep(1)}
          className="rounded-lg text-xs font-bold"
        >
          Lanjut ke sektor <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      )}
      {!loading && step === totalSteps - 1 && (
        <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Plus className="inline h-3 w-3" aria-hidden /> Pilih usia izin → radar langsung dihitung server
        </p>
      )}
    </div>
  );
}
