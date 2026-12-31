// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · TIPE DATA (Task 121, v1.86.0)
// ------------------------------------------------------------
// Bentuk data serializable server → client untuk seluruh dashboard
// portal. SEMUA angka berasal dari tabel Order / OrderEvent — tidak
// ada progres atau statistik buatan di sisi client.
// ============================================================

export type PortalEventStage = "VERIFIKASI" | "DIPROSES" | "DOKUMEN" | "SELESAI" | "CATATAN";

/** Satu entri progres kerja (tabel OrderEvent — dicatat admin). */
export interface PortalEvent {
  stage: string;
  message: string;
  actor: string;
  /** ISO string (UTC). */
  createdAt: string;
}

/** Satu pesanan milik klien (tabel Order + deret event-nya). */
export interface PortalOrder {
  orderNo: string;
  serviceId: string;
  serviceName: string;
  amount: number;
  customerName: string;
  /** Nomor 62xxx — kunci penghubung akun (Order.customerPhone). */
  customerPhone: string;
  customerEmail: string | null;
  notes: string | null;
  provider: string;
  paymentMethod: string | null;
  /** PENDING | PAID | FAILED | EXPIRED | CANCELLED | CHALLENGE */
  status: string;
  paidAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  /** Urut menaik berdasarkan waktu (paling lama dulu). */
  events: PortalEvent[];
}

/** Profil akun yang boleh dikirim ke browser (tanpa passwordHash). */
export interface PortalUser {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
}
