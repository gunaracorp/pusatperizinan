import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackFromQuery } from "@/components/order/track-client";

// ============================================================
// PUSATPERIZINAN.COM — LACAK PROGRES PESANAN (langkah 15 ROADMAP-99)
// /lacak atau /lacak?no=INV-... — timeline progres kerja nyata.
// noindex (data pesanan). Pola Suspense + useSearchParams mengikuti
// kontrak /checkout (halaman tetap bisa di-prerender statis).
// ============================================================

export const metadata: Metadata = {
  title: "Lacak Progres Pesanan | PusatPerizinan.com",
  description:
    "Pantau progres pengurusan izin Anda secara real-time: pembayaran, verifikasi dokumen, proses, hingga selesai.",
  robots: { index: false, follow: false },
};

export default function LacakPage() {
  return (
    <Suspense fallback={null}>
      <TrackFromQuery />
    </Suspense>
  );
}
