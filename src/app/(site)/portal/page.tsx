import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { LayoutDashboard, KeyRound, ShieldCheck } from "lucide-react";
import { PortalAuthForm } from "./portal-auth-form";
import { currentUser, CLIENT_COOKIE } from "@/lib/client-auth";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN (langkah 51 ROADMAP-99, v1.63.0)
// Satu akun untuk semua layanan: riwayat pesanan dicocokkan dari
// nomor telepon (Order.customerPhone). Login phone+password —
// tanpa gateway email/WA. Halaman utilitas → noindex.
// ============================================================

export const metadata: Metadata = {
  title: "Portal Klien — Riwayat Pesanan & Dokumen | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function PortalPage() {
  const token = (await cookies()).get(CLIENT_COOKIE)?.value;
  const user = await currentUser(token);
  if (user) redirect("/portal/dashboard");

  return (
    <main className="min-h-screen bg-background">
      <section className="mx-auto max-w-md px-4 sm:px-6 py-12">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-4 py-1 text-xs font-bold text-primary">
            <LayoutDashboard className="h-3.5 w-3.5" aria-hidden /> Portal Klien
          </span>
          <h1 className="mt-4 text-2xl md:text-3xl font-extrabold tracking-tight">
            Satu akun, semua layanan
          </h1>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Daftar dengan nomor WhatsApp yang Anda pakai saat memesan — semua pesanan
            (NIB, Halal, PayrollPRO, dll.) otomatis muncul di satu tempat.
          </p>
        </div>

        <div className="mt-6 rounded-2xl border bg-card p-5 shadow-sm">
          <PortalAuthForm />
        </div>

        <div className="mt-5 rounded-xl border border-border/60 bg-muted/30 p-4">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            Password dienkripsi (scrypt) — kami pun tidak bisa membacanya. Sesi disimpan
            di cookie aman httpOnly selama 30 hari. Nomor yang belum pernah pesan tetap
            bisa daftar; pesanan baru otomatis tersambung.
          </p>
          <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
            Ingin lacak cepat tanpa akun?{" "}
            <Link href="/lacak" className="font-semibold text-primary hover:underline">Lacak pesanan</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
