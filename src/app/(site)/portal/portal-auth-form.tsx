"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogIn, UserPlus, Loader2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordStrengthMeter } from "@/components/ui/password-strength";
import { CONTACT } from "@/lib/site";

// ============================================================
// Form login/daftar portal klien (langkah 51) — dua tab, satu komponen.
// Panggil /api/portal/login atau /api/portal/register lalu router.refresh
// (server component /portal akan me-redirect ke dashboard saat sesi valid).
// Task 121 (v1.86.0) — padanan halaman auth AdminLTE v4 / Gentelella:
// meter kekuatan password saat daftar + tombol lihat/sembunyikan password
// + tautan bantuan "lupa password" (via WhatsApp — akun berbasis nomor,
// tidak ada kanal email untuk pemulihan mandiri).
// ============================================================

type Mode = "login" | "register";

export function PortalAuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/portal/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "register" ? { name, phone, password } : { phone, password }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error ?? "Terjadi kesalahan — coba lagi");
        return;
      }
      router.refresh();
    } catch {
      setError("Jaringan bermasalah — coba lagi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3.5">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1" role="tablist" aria-label="Masuk atau daftar">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => { setMode("login"); setError(""); }}
          className={`rounded-lg px-3 py-2 text-sm font-bold transition-colors ${mode === "login" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          Masuk
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => { setMode("register"); setError(""); }}
          className={`rounded-lg px-3 py-2 text-sm font-bold transition-colors ${mode === "register" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          Daftar
        </button>
      </div>

      {mode === "register" && (
        <div>
          <label htmlFor="pp-name" className="mb-1 block text-xs font-bold text-foreground/80">Nama lengkap *</label>
          <input
            id="pp-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            placeholder="Nama sesuai KTP"
            className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
          />
        </div>
      )}

      <div>
        <label htmlFor="pp-phone" className="mb-1 block text-xs font-bold text-foreground/80">Nomor WhatsApp *</label>
        <input
          id="pp-phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
          inputMode="tel"
          autoComplete="tel"
          placeholder="0812-3456-7890"
          className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
        />
      </div>

      <div>
        <label htmlFor="pp-pass" className="mb-1 block text-xs font-bold text-foreground/80">
          Password {mode === "register" ? "* (min. 8 karakter)" : "*"}
        </label>
        <div className="relative">
          <input
            id="pp-pass"
            type={showPass ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            maxLength={128}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            placeholder="••••••••"
            className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 pr-11 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30"
          />
          <button
            type="button"
            onClick={() => setShowPass((v) => !v)}
            aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"}
            aria-pressed={showPass}
            className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            {showPass ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        </div>
        {mode === "register" && <PasswordStrengthMeter password={password} className="mt-2" />}
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={busy} className="w-full rounded-xl">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : mode === "login" ? <LogIn className="h-4 w-4" aria-hidden /> : <UserPlus className="h-4 w-4" aria-hidden />}
        {busy ? "Memproses…" : mode === "login" ? "Masuk ke Portal" : "Buat Akun & Masuk"}
      </Button>

      {mode === "login" && (
        <p className="text-center text-xs text-muted-foreground">
          Lupa password?{" "}
          <a
            href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Halo PusatPerizinan, saya lupa password portal klien dan ingin memulihkan akses akun.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:underline"
          >
            Pemulihan via WhatsApp
          </a>
        </p>
      )}
    </form>
  );
}
