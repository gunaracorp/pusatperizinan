"use client";

import { useEffect } from "react";
import Link from "next/link";
import { House, RotateCcw } from "lucide-react";
import { CONTACT } from "@/lib/site";

// ============================================================
// PUSATPERIZINAN.COM — HALAMAN ERROR 500 (Task 121, v1.86.0)
// Padanan halaman "Error 500" AdminLTE v4 & Gentelella page_500:
// batas error per-segmen — bila sebuah halaman gagal dirender,
// pengunjung tetap mendapat halaman ramah + "Coba lagi", bukan
// layar kosong. Komponen ini hanya dimuat browser SAAT terjadi
// error (tidak masuk jalur JS normal halaman mana pun).
// ============================================================

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app/error]", error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-sm">
        <p className="text-6xl font-extrabold tracking-tight text-primary">500</p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight">Terjadi kesalahan pada halaman ini</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Halaman gagal dimuat sesaat — biasanya sementara. Silakan coba lagi. Bila masalah berlanjut, tim kami siap membantu.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground hover:bg-primary/90"
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> Coba lagi
          </button>
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-2 rounded-xl border bg-background px-5 text-sm font-bold shadow-xs hover:bg-accent"
          >
            <House className="h-4 w-4" aria-hidden /> Kembali ke beranda
          </Link>
        </div>
        <p className="mt-6 text-xs text-muted-foreground">
          Butuh bantuan sekarang?{" "}
          <a
            href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent("Halo PusatPerizinan, saya menemukan kesalahan di website Anda.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-primary hover:underline"
          >
            WhatsApp {CONTACT.phoneDisplay}
          </a>
          {error.digest && <p className="mt-4 font-mono text-xs text-muted-foreground">Kode kesalahan: {error.digest}</p>}
        </p>
      </div>
    </main>
  );
}
