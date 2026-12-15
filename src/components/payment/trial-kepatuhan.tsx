"use client";

import { useEffect, useState } from "react";
import { Timer, Loader2, CheckCircle2, Sparkles, CreditCard, CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/components/landing/analytics";

// ============================================================
// ROADMAP-99 langkah 17 — TRIAL GRATIS 7 HARI KepatuhanPRO
// Registrasi trial via jalur leads resmi (server-truth, tersimpan
// di pipeline CRM) + status trial di perangkat (localStorage).
// KARTU TIDAK DIMINTA DI DEPAN: di hari ke-7 tim mengirim tautan
// pembayaran bulan pertama (VA/QRIS) — tanpa konfirmasi, trial
// berhenti otomatis (tanpa tagihan). Auto-charge penuh menyusul
// bersama gateway (langkah 1/2, kredensial owner).
// ============================================================

interface TrialState {
  paket: string;
  startedAt: string;
  expiresAt: string;
}

const KEY = "pp-trial-v1";
const TRIAL_MS = 7 * 24 * 60 * 60 * 1000;

function loadTrial(): TrialState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const t = JSON.parse(raw) as TrialState;
    return t?.expiresAt && new Date(t.expiresAt).getTime() > Date.now() ? t : null;
  } catch {
    return null;
  }
}

function hariKe(startedAt: string): number {
  const ms = Date.now() - new Date(startedAt).getTime();
  return Math.max(1, Math.min(7, Math.floor(ms / (24 * 60 * 60 * 1000)) + 1));
}

const TRIAL_PAKET = [
  { id: "kepatuhan-starter", name: "Starter", desc: "Alarm LKPM & pajak + 2 jam konsultasi/bln" },
  { id: "kepatuhan-growth", name: "Growth", desc: "SPT masa + LKPM dibantu + admin ≤30 mnt" },
];

export function TrialKepatuhan() {
  const [trial, setTrial] = useState<TrialState | null>(null);
  const [paket, setPaket] = useState("kepatuhan-starter");
  const [nama, setNama] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setTrial(loadTrial()), []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (nama.trim().length < 2 || whatsapp.trim().length < 8) {
      setError("Isi nama & nomor WhatsApp yang valid");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: nama.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          package: "Belum tahu",
          businessDesc: `TRIAL 7 HARI KepatuhanPRO (${paket === "kepatuhan-growth" ? "Growth" : "Starter"}) — aktivasi hari ini; hari ke-7 konfirmasi lanjutan via WA`,
          source: "trial-kepatuhanpro",
        }),
      });
      const j = await res.json();
      if (j.success) {
        const now = Date.now();
        const t: TrialState = { paket, startedAt: new Date(now).toISOString(), expiresAt: new Date(now + TRIAL_MS).toISOString() };
        try {
          window.localStorage.setItem(KEY, JSON.stringify(t));
        } catch {}
        setTrial(t);
        setDone(true);
        trackEvent("trial_started", { paket });
      } else {
        setError(j.error || "Gagal mendaftarkan trial — coba lagi");
      }
    } catch {
      setError("Koneksi bermasalah — coba lagi, atau hubungi WhatsApp kami");
    } finally {
      setSending(false);
    }
  }

  if (trial) {
    const h = hariKe(trial.startedAt);
    const sisa = 7 - h;
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 md:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
            <Timer className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold">Trial aktif — hari {h} dari 7</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Paket <strong>{trial.paket === "kepatuhan-growth" ? "Growth" : "Starter"}</strong> berakhir{" "}
              {new Date(trial.expiresAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} ·{" "}
              {sisa > 0 ? `${sisa} hari lagi` : "hari terakhir"}.
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-foreground/85">
              <li className="flex items-start gap-2">
                <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                Hari ke-7: tim menghubungi WhatsApp — lanjut langganan (tautan VA/QRIS bulan pertama) atau berhenti. Tanpa konfirmasi, trial selesai otomatis <strong>tanpa tagihan</strong>.
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />
                Kartu <strong>tidak</strong> diminta di depan — tidak ada auto-charge tersembunyi.
              </li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden />
        <h3 className="mt-2 text-lg font-bold">Trial 7 hari terdaftar!</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Tim menghubungi WhatsApp-mu maks. 15 menit (jam kerja) untuk aktivasi hari ini. Status trial kini tampil di halaman ini.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-card p-5 md:p-7">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg md:text-xl font-bold">Coba 7 hari — gratis, tanpa kartu</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Semua fitur KepatuhanPRO aktif 7 hari penuh. Di hari ke-7 kamu yang memutuskan: lanjut berlangganan atau berhenti —{" "}
            <strong className="text-foreground">tanpa tagihan otomatis</strong>.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label className="mb-1.5 block">Pilih paket trial</Label>
          <div className="grid gap-2 sm:grid-cols-2">
            {TRIAL_PAKET.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPaket(p.id)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  paket === p.id ? "border-emerald-500 bg-emerald-50 shadow-sm" : "bg-card hover:border-emerald-300"
                }`}
              >
                <span className="flex items-center justify-between text-sm font-bold">
                  {p.name}
                  {paket === p.id && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{p.desc}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label htmlFor="trial-nama">Nama *</Label>
          <Input id="trial-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama lengkap" autoComplete="name" className="mt-1" />
        </div>
        <div>
          <Label htmlFor="trial-wa">WhatsApp *</Label>
          <Input id="trial-wa" type="tel" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="0812xxxxxxx" autoComplete="tel" className="mt-1" />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="trial-email">Email (untuk akses dashboard trial)</Label>
          <Input id="trial-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" autoComplete="email" className="mt-1" />
        </div>
        {error && <p role="alert" className="sm:col-span-2 text-xs font-semibold text-destructive">{error}</p>}
        <div className="sm:col-span-2">
          <Button type="submit" disabled={sending} className="w-full rounded-xl bg-emerald-600 font-bold text-white shadow-lg shadow-emerald-200 hover:bg-emerald-700 sm:w-auto">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <CreditCard className="h-4 w-4" aria-hidden />}
            Aktifkan Trial 7 Hari
          </Button>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Tanpa kartu kredit · tanpa auto-charge · batalkan kapan saja di hari ke-7.
          </p>
        </div>
      </form>
    </div>
  );
}
