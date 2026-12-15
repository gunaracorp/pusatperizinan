"use client";

import { useState } from "react";
import { BellRing, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/components/landing/analytics";

// ROADMAP-99 langkah 36 — form langganan alert regulasi (jalur
// subscriber resmi /api/subscribe; alert berkala dikirim oleh tim
// redaksi — cron otomatis menyusul bersama infra email owner).
export function NewsroomSubscribe() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [wa, setWa] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Isi nama & email yang valid");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), whatsapp: wa.trim() }),
      });
      const j = await res.json();
      if (j.ok || j.success) {
        setDone(true);
        trackEvent("newsroom_subscribe", {});
      } else {
        setError(j.error || "Gagal mendaftar — coba lagi");
      }
    } catch {
      setError("Koneksi bermasalah — coba lagi");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
        <div>
          <p className="text-sm font-bold">Terdaftar! Kamu akan menerima alert regulasi.</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Ringkasan peraturan baru yang relevan dikirim saat ada perubahan material — bukan spam.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-primary/25 bg-primary/5 p-4">
      <p className="flex items-center gap-1.5 text-sm font-bold">
        <BellRing className="h-4 w-4 text-primary" aria-hidden /> Langganan alert regulasi — gratis
      </p>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama" aria-label="Nama" autoComplete="name" />
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" autoComplete="email" />
        <Input type="tel" inputMode="tel" value={wa} onChange={(e) => setWa(e.target.value)} placeholder="WhatsApp (opsional)" aria-label="WhatsApp opsional" autoComplete="tel" />
      </div>
      {error && <p role="alert" className="mt-2 text-xs font-semibold text-destructive">{error}</p>}
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">Data diproses sesuai Kebijakan Privasi — berhenti kapan saja.</p>
        <Button type="submit" disabled={sending} className="shrink-0 rounded-xl font-bold">
          {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <BellRing className="h-4 w-4" aria-hidden />}
          Langganan
        </Button>
      </div>
    </form>
  );
}
