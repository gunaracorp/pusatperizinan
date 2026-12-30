"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

// Tombol keluar portal klien — POST /api/portal/logout lalu refresh
// (server component /portal/dashboard akan me-redirect ke /portal
// karena cookie sesi sudah kosong).
export function PortalLogoutButton() {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="outline"
      onClick={async () => {
        await fetch("/api/portal/logout", { method: "POST" });
        router.refresh();
      }}
      className="rounded-xl"
    >
      <LogOut className="h-4 w-4" aria-hidden /> Keluar
    </Button>
  );
}
