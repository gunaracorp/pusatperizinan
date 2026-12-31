import type { Metadata } from "next";
import Link from "next/link";
import { Eye, KeyRound, Palette } from "lucide-react";
import { DashboardCard } from "@/components/ui/dashboard-card";
import { CONTACT } from "@/lib/site";
import { requirePortalUser } from "@/lib/portal/load-portal";
import { AppearanceSettings } from "../_components/appearance-settings";
import { PasswordForm } from "../_components/password-form";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · PENGATURAN (Task 121, v1.86.0)
// /portal/dashboard/pengaturan — padanan halaman "Settings"
// AdminLTE v4 & Gentelella settings.html: keamanan (ganti password),
// tampilan (mode gelap, sidebar ringkas, tampilan padat), dan
// data & privasi. Guard sesi + noindex di layout.
// ============================================================

export const metadata: Metadata = {
  title: "Pengaturan — Portal Klien | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function PortalSettingsPage() {
  await requirePortalUser();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">Pengaturan</h1>
        <p className="mt-1 text-sm text-muted-foreground">Keamanan akun dan preferensi tampilan portal Anda.</p>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <DashboardCard title="Keamanan" subtitle="Ganti password login portal" icon={<KeyRound className="h-4 w-4" aria-hidden />}>
          <PasswordForm />
        </DashboardCard>

        <DashboardCard title="Tampilan" subtitle="Preferensi tersimpan di perangkat ini" icon={<Palette className="h-4 w-4" aria-hidden />}>
          <AppearanceSettings />
        </DashboardCard>

        <DashboardCard title="Data & privasi" subtitle="Apa yang kami simpan" icon={<Eye className="h-4 w-4" aria-hidden />} className="xl:col-span-2">
          <div className="grid gap-4 text-sm leading-relaxed text-muted-foreground md:grid-cols-3">
            <div>
              <p className="font-bold text-foreground">Yang kami simpan</p>
              <p className="mt-1">Nama, nomor WhatsApp, password terenkripsi, dan riwayat pesanan Anda. Kami tidak menyimpan detail kartu pembayaran.</p>
            </div>
            <div>
              <p className="font-bold text-foreground">Preferensi perangkat</p>
              <p className="mt-1">Mode gelap, tampilan padat, dan status lipat kartu disimpan hanya di browser Anda (localStorage), tidak dikirim ke server.</p>
            </div>
            <div>
              <p className="font-bold text-foreground">Hak Anda (UU PDP)</p>
              <p className="mt-1">
                Minta salinan atau penghapusan data melalui WhatsApp{" "}
                <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-bold text-primary hover:underline">
                  {CONTACT.phoneDisplay}
                </a>
                . Detail di{" "}
                <Link href="/kebijakan-privasi" className="font-semibold text-primary hover:underline">kebijakan privasi</Link>.
              </p>
            </div>
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
