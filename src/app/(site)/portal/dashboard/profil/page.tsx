import type { Metadata } from "next";
import Link from "next/link";
import { Info, ShieldCheck } from "lucide-react";
import { DashboardCard } from "@/components/ui/dashboard-card";
import { Callout } from "@/components/ui/callout";
import { CONTACT } from "@/lib/site";
import { formatWib, formatPhoneId } from "@/lib/portal/format";
import { requirePortalUser } from "@/lib/portal/load-portal";
import { ProfileForm } from "../_components/profile-form";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · PROFIL (Task 121, v1.86.0)
// /portal/dashboard/profil — padanan halaman "Profile" AdminLTE v4
// & Gentelella profile.html: data akun + cara akun terhubung
// dengan pesanan. Guard sesi + noindex di layout.
// ============================================================

export const metadata: Metadata = {
  title: "Profil — Portal Klien | PusatPerizinan.com",
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function PortalProfilePage() {
  const user = await requirePortalUser();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">Profil</h1>
        <p className="mt-1 text-sm text-muted-foreground">Data akun portal klien Anda.</p>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <DashboardCard title="Data akun" subtitle={`Anggota sejak ${formatWib(user.createdAt, "long")}`} icon={<ShieldCheck className="h-4 w-4" aria-hidden />}>
          <ProfileForm user={user} />
        </DashboardCard>

        <DashboardCard title="Cara akun terhubung dengan pesanan" icon={<Info className="h-4 w-4" aria-hidden />}>
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Satu akun portal menampung <strong className="text-foreground">semua pesanan</strong> yang dibuat dengan nomor WhatsApp{" "}
              <span className="font-mono font-semibold text-foreground">{formatPhoneId(user.phone)}</span>. Pesanan baru dengan nomor yang sama
              otomatis muncul di dashboard tanpa pengaturan tambahan.
            </p>
            <ul className="list-disc space-y-1 pl-5">
              <li>Password disimpan terenkripsi (scrypt) — kami pun tidak dapat membacanya.</li>
              <li>Sesi disimpan di cookie aman <span className="font-mono">httpOnly</span> selama 30 hari.</li>
              <li>Riwayat pembayaran dan progres pesanan selalu berasal dari data resmi kami.</li>
            </ul>
            <Callout tone="info" title="Perlu mengganti nomor WhatsApp?">
              Hubungi WhatsApp{" "}
              <a href={`https://wa.me/${CONTACT.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-bold underline">
                {CONTACT.phoneDisplay}
              </a>{" "}
              dari nomor lama Anda agar identitas terverifikasi sebelum nomor akun diperbarui.
            </Callout>
            <p className="text-xs">
              Baca{" "}
              <Link href="/kebijakan-privasi" className="font-semibold text-primary hover:underline">kebijakan privasi</Link>{" "}
              untuk detail data yang kami simpan.
            </p>
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
