import type { Metadata } from "next";
import { redirect } from "next/navigation";

// ============================================================
// PUSATPERIZINAN.COM — /admin (v1.44.0, Task 75)
// Dashboard admin berpindah ke domain terpisah pusatperizinan.web.id
// (repo: gunaracorp/pusatperizinan.web.id) — satu database yang sama,
// aplikasi terpisah (mandat "pisahkan publik vs admin, saling terhubung").
// Halaman ini hanya meneruskan; URL lama /admin tetap tidak 404.
// ============================================================

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mission Control Pindah Alamat — PusatPerizinan",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRedirectPage() {
  const target = process.env.ADMIN_SITE_URL || "https://pusatperizinan.web.id";
  redirect(target);
}
