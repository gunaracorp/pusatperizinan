import type { Metadata } from "next";
import { SignClient } from "@/components/order/sign-client";

// ============================================================
// PUSATPERIZINAN.COM — TANDA TANGAN ELEKTRONIK (langkah 14 ROADMAP-99)
// /tanda-tangan/[id] — id cuid2 = token akses unguessable (pola
// /payment/[orderNo]); noindex. Klien menandatangani dokumen kuasa
// langsung di browser (mouse + layar sentuh), PNG tersimpan server.
// ============================================================

export const metadata: Metadata = {
  title: "Tanda Tangan Dokumen | PusatPerizinan.com",
  description: "Tanda tangani dokumen kuasa pengurusan perizinan langsung dari perangkat Anda.",
  robots: { index: false, follow: false },
};

export default async function TandaTanganPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SignClient id={id} />;
}
