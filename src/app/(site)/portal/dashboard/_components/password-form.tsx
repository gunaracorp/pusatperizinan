"use client";

import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordStrengthMeter } from "@/components/ui/password-strength";
import { useToast } from "@/hooks/use-toast";
import { PASSWORD_MAX, PASSWORD_MIN } from "@/lib/portal/account-rules";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · GANTI PASSWORD (Task 121)
// Padanan halaman "Settings" (AdminLTE) / form_validation Gentelella
// dengan meter kekuatan password. Password LAMA wajib dikirim dan
// diverifikasi server (scrypt) sebelum diganti.
// Catatan kejujuran: sesi portal adalah token HMAC tanpa daftar
// sesi di server — ganti password TIDAK mengeluarkan sesi yang
// sudah terbuka di perangkat lain (berlaku untuk login berikutnya).
// ============================================================

export function PasswordForm() {
  const { toast } = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const mismatch = confirm.length > 0 && confirm !== next;
  const tooShort = next.length > 0 && next.length < PASSWORD_MIN;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (mismatch) {
      setError("Konfirmasi password baru tidak sama");
      return;
    }
    if (tooShort) {
      setError(`Password baru minimal ${PASSWORD_MIN} karakter`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/portal/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error ?? "Gagal mengganti password — coba lagi");
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      toast({ title: "Password berhasil diganti", description: "Gunakan password baru saat masuk di perangkat lain." });
    } catch {
      setError("Jaringan bermasalah — coba lagi");
    } finally {
      setBusy(false);
    }
  }

  const input = "mt-1.5 rounded-xl";

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="pp-pass-current">Password saat ini</Label>
        <Input
          id="pp-pass-current"
          type="password"
          value={current}
          onChange={(e) => setCurrent(e.target.value)}
          required
          autoComplete="current-password"
          className={input}
        />
      </div>
      <div>
        <Label htmlFor="pp-pass-new">Password baru</Label>
        <Input
          id="pp-pass-new"
          type="password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          required
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX}
          autoComplete="new-password"
          className={input}
          aria-describedby="pp-pass-strength"
        />
        <PasswordStrengthMeter password={next} className="mt-2" />
      </div>
      <div>
        <Label htmlFor="pp-pass-confirm">Ulangi password baru</Label>
        <Input
          id="pp-pass-confirm"
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          minLength={PASSWORD_MIN}
          maxLength={PASSWORD_MAX}
          autoComplete="new-password"
          aria-invalid={mismatch}
          className={input}
        />
        {mismatch && <p className="mt-1 text-xs font-semibold text-destructive">Belum sama dengan password baru.</p>}
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={busy || !current || tooShort || mismatch || next.length === 0} className="rounded-xl">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <KeyRound className="h-4 w-4" aria-hidden />}
        {busy ? "Menyimpan…" : "Ganti password"}
      </Button>
      <p className="text-xs leading-relaxed text-muted-foreground">
        Password baru berlaku untuk login berikutnya. Sesi yang sedang terbuka di perangkat lain tidak otomatis keluar.
      </p>
    </form>
  );
}
