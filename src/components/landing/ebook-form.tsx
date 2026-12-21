"use client";

import { useState } from "react";
import { Download, LoaderCircle, MailCheck, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// ============================================================
// PUSATPERIZINAN.COM — FORM E-BOOK LEAD MAGNET (Task 111, langkah 40)
// Nama + email (+ WA opsional) → /api/subscribe (sudah ada):
//   • Subscriber tersimpan (anti-duplikat upsert email)
//   • Otomatis terdaftar Kursus Perizinan 7 Hari (startOnboarding)
// Setelah sukses → tombol unduh langsung tampil (anti-frustrasi:
// tautan unduh langsung tetap tersedia di bawah form).
// Tidak pernah throw — error jaringan tampil sebagai pesan.
// ============================================================

export function EbookForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), whatsapp: whatsapp.trim() || undefined }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.ok) {
        setDone(true);
      } else {
        setError(json?.error || "Gagal mendaftar — periksa koneksi lalu coba lagi.");
      }
    } catch {
      setError("Gagal mendaftar — periksa koneksi lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center" role="status">
        <MailCheck className="mx-auto mb-3 h-10 w-10 text-emerald-700" aria-hidden="true" />
        <p className="font-bold text-emerald-900">Terkirim! Materi Hari 1 sedang meluncur ke {email}.</p>
        <p className="mt-1 text-sm text-emerald-800/80">Sambil menunggu, e-booknya langsung diambil saja:</p>
        <a
          href="/download/panduan-izin-usaha-2026.pdf"
          download
          className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow active:scale-[0.98] transition"
        >
          <Download className="h-4 w-4" aria-hidden="true" /> Unduh E-Book (PDF, 12 halaman)
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border bg-card p-6 shadow-sm" noValidate={false}>
      <p className="mb-4 flex items-center gap-2 font-bold">
        <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
        Kirim e-book + ikut Kursus Perizinan 7 Hari (gratis)
      </p>
      <div className="grid gap-3">
        <div className="grid gap-1.5">
          <Label htmlFor="ebook-nama">Nama *</Label>
          <Input
            id="ebook-nama"
            name="name"
            required
            minLength={2}
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Anda"
            autoComplete="name"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ebook-email">Email *</Label>
          <Input
            id="ebook-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@perusahaan.com"
            autoComplete="email"
          />
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor="ebook-wa">Nomor WhatsApp (opsional)</Label>
          <Input
            id="ebook-wa"
            name="whatsapp"
            type="tel"
            inputMode="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="08xxxxxxxxxx — untuk reminder kepatuhan"
            autoComplete="tel"
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy || name.trim().length < 2 || !email.trim()} className="mt-4 w-full min-h-[44px] font-bold">
        {busy ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> Mengirim…
          </>
        ) : (
          "Kirim E-Book ke Email Saya"
        )}
      </Button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        Tanpa spam. Berhenti 1 klik kapan pun — tautan berhenti ada di setiap email.
      </p>
    </form>
  );
}
