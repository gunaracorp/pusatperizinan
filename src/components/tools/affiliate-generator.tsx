"use client";

import { useState } from "react";
import { Link2, Copy, Check, Loader2, SendHorizonal, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { affUrl } from "@/lib/referral";
import { PACKAGES } from "@/lib/pricing";
import { trackEvent } from "@/components/landing/analytics";

// ============================================================
// ROADMAP-99 langkah 77 — generator tautan afiliator + pendaftaran.
// Kode afiliator ditentukan admin saat pendaftaran disetujui (format
// bebas 3-24 alfanumerik); di sini afiliator membuat & menyalin
// tautan ber-tag untuk halaman mana pun. Dashboard komisi penuh
// menyusul bersama portal akun klien (langkah 51) — v1: konfirmasi
// komisi via WhatsApp admin dari atribusi "Ref:" di catatan pesanan.
// ============================================================

const POPULER = PACKAGES.filter((p) => p.popular || p.price <= 900_000).slice(0, 6);

export function AffiliateGenerator() {
  const [kode, setKode] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [kontak, setKontak] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const valid = /^[A-Za-z0-9_-]{3,24}$/.test(kode.trim());

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied(null), 1600);
      trackEvent("affiliate_copy", {});
    } catch {
      // clipboard ditolak — pengguna salin manual
    }
  }

  async function daftar(e: React.FormEvent) {
    e.preventDefault();
    if (nama.trim().length < 2 || kontak.trim().length < 8) {
      setError("Isi nama & WhatsApp yang valid");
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
          whatsapp: kontak.trim(),
          package: "Belum tahu",
          businessDesc: "PENDAFTARAN PROGRAM AFILIASI — minta kode afiliator (komisi 10-15% per transaksi sukses)",
          source: "afiliasi",
        }),
      });
      const j = await res.json();
      if (j.success) {
        setSent(true);
        trackEvent("affiliate_signup", {});
      } else {
        setError(j.error || "Gagal mendaftar — coba lagi");
      }
    } catch {
      setError("Koneksi bermasalah — coba lagi");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* GENERATOR */}
      <div className="rounded-2xl border bg-card p-5 md:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Link2 className="h-5 w-5 text-primary" aria-hidden /> Generator tautan afiliator
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Masukkan kode afiliatormu (diberikan admin saat pendaftaranmu disetujui), lalu salin tautan yang siap disebar.
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <Input
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="cth: BUDIUMKM"
            aria-label="Kode afiliator"
            className="sm:max-w-xs font-mono uppercase"
            maxLength={24}
          />
          <span className="self-center text-xs text-muted-foreground">{valid ? "Kode valid ✓" : kode ? "3–24 huruf/angka" : ""}</span>
        </div>
        {valid && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Tautan siap-bagikan</p>
            {[{ label: "Beranda (paling aman untuk semua konten)", path: "/" }, ...POPULER.map((p) => ({ label: p.name, path: `/checkout?paket=${p.id}` }))].map((tgt) => {
              const url = affUrl(kode.trim(), tgt.path);
              return (
                <div key={tgt.path} className="flex items-center gap-2 rounded-xl border bg-background p-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11px] font-bold">{tgt.label}</span>
                    <span className="block truncate font-mono text-[11px] text-muted-foreground">{url}</span>
                  </span>
                  <Button type="button" variant="outline" size="sm" className="shrink-0 rounded-lg" onClick={() => copy(url)}>
                    {copied === url ? <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
                    {copied === url ? "Tersalin" : "Salin"}
                  </Button>
                </div>
              );
            })}
            <p className="text-[11px] text-muted-foreground">
              Tips: sematkan <code className="font-mono">?ref=KODEMU</code> ke URL mana pun di situs ini — termasuk artikel blog & halaman layanan.
            </p>
          </div>
        )}
      </div>

      {/* PENDAFTARAN */}
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5 md:p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <UserPlus className="h-5 w-5 text-primary" aria-hidden /> Belum punya kode? Daftar di sini — gratis
        </h2>
        {sent ? (
          <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm">
            <strong>Pendaftaran terkirim!</strong> Tim menghubungi WhatsApp-mu maks. 1 hari kerja dengan kode afiliator + ketentuan komisi.
          </p>
        ) : (
          <form onSubmit={daftar} className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="aff-nama">Nama lengkap *</Label>
              <Input id="aff-nama" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama / nama brand" autoComplete="name" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="aff-wa">WhatsApp *</Label>
              <Input id="aff-wa" type="tel" inputMode="tel" value={kontak} onChange={(e) => setKontak(e.target.value)} placeholder="0812xxxxxxx" autoComplete="tel" className="mt-1" />
            </div>
            {error && <p role="alert" className="sm:col-span-2 text-xs font-semibold text-destructive">{error}</p>}
            <div className="sm:col-span-2">
              <Button type="submit" disabled={sending} className="rounded-xl font-bold">
                {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <SendHorizonal className="h-4 w-4" aria-hidden />}
                Daftar Program Afiliasi
              </Button>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Komisi 10–15% per transaksi sukses · atribusi 90 hari · pembayaran komisi bulanan via transfer.
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
