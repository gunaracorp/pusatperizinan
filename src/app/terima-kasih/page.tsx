import type { Metadata } from "next";
import { HeaderServer } from "@/components/landing/header-server";
import { Footer } from "@/components/landing/footer";
import { IconSprite } from "@/components/icons/icons";
import { WHATSAPP_NUMBER } from "@/lib/landing-data";
import { SITE_URL } from "@/lib/site";

// ============================================================
// PUSATPERIZINAN.COM — Terima Kasih (tujuan redirect form native)
// PERF-18 (v1.85.0): form beranda HTML murni → POST API form adapter
// → redirect 303 ke halaman ini. Server component murni (nol JS),
// bisa di-prerender; parameter query hanya memengaruhi teks.
// Fallback WhatsApp selalu ada — lead tidak pernah hangus.
// ============================================================

export const metadata: Metadata = {
  title: "Terima Kasih — Permintaan Anda Diterima",
  description:
    "Permintaan konsultasi PusatPerizinan.com diterima. Konsultan kami menghubungi Anda maksimal 24 jam kerja.",
  robots: { index: false, follow: true, nocache: true },
};

const REASON_TEXT: Record<string, string> = {
  "form-tidak-valid": "Data form tidak terbaca. Silakan coba lagi.",
  server: "Server sedang sibuk. Coba beberapa saat lagi atau langsung chat WhatsApp.",
};

export default async function TerimaKasihPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; alasan?: string; nama?: string; wa?: string; ket?: string; kursus?: string; email?: string; sumber?: string }>;
}) {
  const sp = await searchParams;
  const gagal = sp.status === "gagal";
  const alasan = REASON_TEXT[sp.alasan ?? "server"] ?? "Terjadi kendala saat mengirim. Silakan coba lagi.";
  const waPrefill = encodeURIComponent(
    `Halo PusatPerizinan.com! Saya ${sp.nama || "(nama)"}${sp.wa ? ` (${sp.wa})` : ""}.\nKebutuhan: ${sp.ket || "konsultasi izin usaha"}.\nMohon dibantu ya.`
  );
  return (
    <div className="min-h-screen flex flex-col">
      <IconSprite />
      <HeaderServer />
      <main className="flex-1">
        <section className="hero-gradient pattern-grid relative overflow-hidden py-24 md:py-32">
          <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <svg
                viewBox="0 0 24 24"
                className="h-11 w-11 text-primary"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21.801 10A10 10 0 1 1 17 3.335" />
                <path d="m9 11 3 3L22 4" />
              </svg>
            </div>
            {sp.kursus === "1" ? (
              <>
                <h1 className="mt-6 text-3xl md:text-4xl font-extrabold tracking-tight">
                  Berhasil bergabung!{" "}
                  <span className="text-gradient-brand">Cek email Anda</span>
                </h1>
                <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                  Materi <strong className="text-foreground">Hari 1</strong> sedang meluncur ke{" "}
                  <strong className="text-foreground">{sp.email || "email Anda"}</strong>. Belum muncul
                  dalam 5 menit? Cek folder <em>spam</em> / <em>promosi</em> ya.
                </p>
              </>
            ) : (
              <>
                <h1 className="mt-6 text-3xl md:text-4xl font-extrabold tracking-tight">
                  {gagal ? "Permintaan belum terkirim" : (
                    <>
                      Terima kasih! Permintaan Anda{" "}
                      <span className="text-gradient-brand">sudah masuk</span>
                    </>
                  )}
                </h1>
                {gagal ? (
                  <p role="alert" className="mt-4 inline-block rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm font-semibold text-red-600 dark:text-red-300">
                    {alasan}
                  </p>
                ) : (
                  <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                    Tim konsultan kami akan menghubungi Anda via WhatsApp maksimal{" "}
                    <strong className="text-foreground">24 jam kerja</strong>.
                  </p>
                )}
              </>
            )}
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              {gagal
                ? "Jangan khawatir — lead Anda tetap bisa masuk lewat WhatsApp resmi di bawah (fallback otomatis)."
                : "Sambil menunggu, dua cara mempercepat proses:"}
            </p>

            <div className="mt-8 grid sm:grid-cols-2 gap-4 text-left">
              <div className="rounded-2xl border border-primary/25 bg-card p-5">
                <p className="font-bold text-[15px]">Langsung chat WhatsApp resmi</p>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  Balas lebih cepat — chat langsung dengan konsultan senior kami.
                </p>
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${waPrefill}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/25 hover:shadow-lg transition-shadow"
                >
                  Chat WhatsApp Sekarang
                </a>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5">
                <p className="font-bold text-[15px]">Cek kebutuhan izin dengan AI</p>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
                  Analisis gratis 60 detik: izin apa saja yang wajib & opsional untuk usaha Anda.
                </p>
                <a
                  href="/cek-izin"
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/40 px-5 py-2.5 text-sm font-bold text-primary hover:bg-primary/10 transition-colors"
                >
                  Coba Cek Izin AI
                </a>
              </div>
            </div>

            <p className="mt-8 text-xs text-muted-foreground">
              PusatPerizinan.com — kantor SCBD Jakarta, melayani 38 provinsi.{" "}
              <a href="/" className="font-semibold text-primary hover:underline">
                Kembali ke beranda
              </a>
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${SITE_URL}/terima-kasih`,
            name: "Terima Kasih — PusatPerizinan.com",
            noindex: true,
          }).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
