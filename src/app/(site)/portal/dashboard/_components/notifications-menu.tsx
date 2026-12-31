"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Inbox } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { countUnseen, type PortalNotification } from "@/lib/portal/notifications";
import { formatWibShort } from "@/lib/portal/format";
import { cn } from "@/lib/utils";

// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · MENU NOTIFIKASI (Task 121)
// Padanan menu "Notifications" di navbar AdminLTE v4. Isi daftar
// 100% data server (progres pesanan + tagihan tertunda). Penanda
// "belum dilihat" disimpan di perangkat: lencana = jumlah notifikasi
// yang lebih baru dari kunjungan terakhir.
// ============================================================

const SEEN_KEY = "pp-portal-notif-seen";

const KIND_DOT = { success: "bg-emerald-700", info: "bg-primary", warning: "bg-amber-500" } as const;

export function NotificationsMenu({ notifications }: { notifications: PortalNotification[] }) {
  const [seenAt, setSeenAt] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setSeenAt(window.localStorage.getItem(SEEN_KEY));
    } catch {
      /* abaikan */
    }
    setReady(true);
  }, []);

  const unseen = ready ? countUnseen(notifications, seenAt) : notifications.length;

  function markAllSeen() {
    const now = new Date().toISOString();
    setSeenAt(now);
    try {
      window.localStorage.setItem(SEEN_KEY, now);
    } catch {
      /* abaikan */
    }
  }

  return (
    <DropdownMenu onOpenChange={(open) => { if (open) markAllSeen(); }}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-background shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={unseen > 0 ? `Notifikasi (${unseen} baru)` : "Notifikasi"}
        >
          <Bell className="h-4 w-4" aria-hidden />
          {unseen > 0 && (
            <span
              className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-white"
              aria-hidden
            >
              {unseen > 9 ? "9+" : unseen}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <p className="text-sm font-extrabold">Notifikasi</p>
          <button
            type="button"
            onClick={markAllSeen}
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden /> Tandai dibaca
          </button>
        </div>
        {notifications.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            <Inbox className="mx-auto h-8 w-8 opacity-50" aria-hidden />
            <p className="mt-2">Belum ada notifikasi. Progres pesanan Anda akan muncul di sini.</p>
          </div>
        ) : (
          <ul className="max-h-80 overflow-y-auto">
            {notifications.map((n) => (
              <li key={n.id}>
                <DropdownMenuItem asChild className="items-start gap-2.5 px-4 py-3">
                  <Link href={n.href} className="w-full">
                    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", KIND_DOT[n.kind])} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold">{n.title}</span>
                      <span className="mt-0.5 block line-clamp-2 text-xs leading-relaxed text-muted-foreground">{n.body}</span>
                      <span className="mt-1 block text-[11px] text-muted-foreground/80">{formatWibShort(n.at)} WIB</span>
                    </span>
                  </Link>
                </DropdownMenuItem>
              </li>
            ))}
          </ul>
        )}
        <DropdownMenuSeparator className="my-0" />
        <DropdownMenuItem asChild className="justify-center text-xs font-bold text-primary">
          <Link href="/portal/dashboard/orders">Lihat semua pesanan</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
