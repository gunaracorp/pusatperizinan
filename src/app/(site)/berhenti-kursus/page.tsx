import type { Metadata } from "next";
import Link from "next/link";
import { Mail, ShieldCheck, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

// ============================================================
// PUSATPERIZINAN.COM — BERHENTI KURSUS EMAIL (langkah 18, Task 97)
// Halaman tujuan tautan "berhenti 1 klik" di footer email kursus.
// Prinsip anti user-enumeration: pesan selalu sama — halaman tidak
// membocorkan apakah email tersebut memang terdaftar.
// Halaman utilitas → noindex/nofollow.
// ============================================================

export const metadata: Metadata = {
  title: "Berhenti Berlangganan Kursus Email | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function BerhentiKursusPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  const sp = await searchParams;
  const confirmed = sp.ok === "1";

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
      <section className="mx-auto max-w-md w-full">
        <div className="rounded-3xl border border-border bg-card p-8 sm:p-10 shadow-sm text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/5 px-4 py-1 text-xs font-bold text-primary">
            <GraduationCap className="h-3.5 w-3.5" aria-hidden />
            Kursus Perizinan 7 Hari
          </span>

          <div className="mt-6 mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10" aria-hidden>
            {confirmed ? (
              <ShieldCheck className="h-8 w-8 text-primary" />
            ) : (
              <Mail className="h-8 w-8 text-primary" />
            )}
          </div>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-foreground">
            {confirmed
              ? "Permintaan berhenti diterima"
              : "Berhenti Berlangganan Kursus"}
          </h1>

          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            {confirmed
              ? "Anda tidak akan menerima email kursus 7 Hari selanjutnya dari PusatPerizinan.com. Pilihan Anda dihormati seketika — tanpa email penyesalan, tanpa pertanyaan balik."
              : "Gunakan tautan “berhenti 1 klik” yang ada di bagian bawah email kursus yang Anda terima. Satu klik — selesai."}
          </p>

          <div className="mt-8 space-y-3">
            <Button asChild className="w-full rounded-full font-bold h-11">
              <Link href="/kbli">Jelajahi 1.559 kode KBLI 2025</Link>
            </Button>
            <Button asChild variant="outline" className="w-full rounded-full font-semibold h-11">
              <Link href="/">Kembali ke Beranda</Link>
            </Button>
          </div>

          <p className="mt-6 text-xs text-muted-foreground leading-relaxed">
            Kalau nanti berubah pikiran, Anda bisa mendaftar lagi kapan saja dari halaman utama.
            Data diri Anda tetap kami lindungi sesuai Kebijakan Privasi.
          </p>
        </div>
      </section>
    </main>
  );
}
