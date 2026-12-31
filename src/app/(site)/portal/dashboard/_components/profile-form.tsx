"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { NAME_MAX, NAME_MIN } from "@/lib/portal/account-rules";
import type { PortalUser } from "@/lib/portal/types";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · FORMULIR PROFIL (Task 121)
// Ubah nama tampilan → PATCH /api/portal/profile { name } lalu
// router.refresh() agar bilah atas ikut memakai nama baru.
// Nomor telepon sengaja TIDAK bisa diubah di sini: nomor adalah
// kunci penghubung pesanan (lihat penjelasan di halaman).
// ============================================================

export function ProfileForm({ user }: { user: PortalUser }) {
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState(user.name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const trimmed = name.trim();
  const dirty = trimmed !== user.name && trimmed.length >= NAME_MIN;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!dirty) {
      toast({ title: "Tidak ada perubahan", description: "Nama Anda sudah tersimpan." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/portal/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.error ?? "Gagal menyimpan — coba lagi");
        return;
      }
      toast({ title: "Profil diperbarui", description: "Nama Anda sudah tersimpan." });
      router.refresh();
    } catch {
      setError("Jaringan bermasalah — coba lagi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <Label htmlFor="pp-profile-name">Nama lengkap</Label>
        <Input
          id="pp-profile-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          minLength={NAME_MIN}
          maxLength={NAME_MAX}
          autoComplete="name"
          className="mt-1.5 rounded-xl"
        />
        <p className="mt-1 text-xs text-muted-foreground">{NAME_MIN}–{NAME_MAX} karakter. Nama ini tampil di dashboard dan pada invoice.</p>
      </div>

      <div>
        <Label htmlFor="pp-profile-phone">Nomor WhatsApp</Label>
        <Input id="pp-profile-phone" value={user.phone.replace(/^62/, "0")} readOnly disabled className="mt-1.5 rounded-xl font-mono" />
        <p className="mt-1 text-xs text-muted-foreground">
          Nomor tidak dapat diubah sendiri karena menjadi kunci penghubung pesanan Anda. Perlu ganti nomor? Hubungi WhatsApp kami.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" disabled={busy || !dirty} className="rounded-xl">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
        {busy ? "Menyimpan…" : "Simpan perubahan"}
      </Button>
    </form>
  );
}
