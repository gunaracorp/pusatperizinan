// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · PROGRES PESANAN (Task 121)
// ------------------------------------------------------------
// Stepper "wizard" ala Gentelella form_wizards — tetapi setiap
// langkahnya DITURUNKAN dari data server, tidak dibuat-buat:
//   Pembayaran  ← Order.status === "PAID" (waktu: Order.paidAt)
//   Verifikasi → Diproses → Dokumen → Selesai
//               ← tahap-tahap OrderEvent.stage yang dicatat admin
// Tahap CATATAN tidak memajukan progres (hanya tampil di linimasa).
// Murni & deterministik — diuji scripts/verify-portal.ts.
// ============================================================

import type { PortalOrder } from "./types";

export const STAGE_LABEL: Record<string, string> = {
  VERIFIKASI: "Verifikasi dokumen",
  DIPROSES: "Diproses",
  DOKUMEN: "Dokumen terbit",
  SELESAI: "Selesai",
  CATATAN: "Catatan",
};

/** Tahap kerja berurutan — kunci = OrderEvent.stage. */
const WORK_STAGES = ["VERIFIKASI", "DIPROSES", "DOKUMEN", "SELESAI"] as const;

export const ORDER_STEPS = [
  { key: "BAYAR", label: "Pembayaran" },
  { key: "VERIFIKASI", label: "Verifikasi" },
  { key: "DIPROSES", label: "Diproses" },
  { key: "DOKUMEN", label: "Dokumen" },
  { key: "SELESAI", label: "Selesai" },
] as const;

export type StepState = "done" | "current" | "pending";

export interface OrderStep {
  key: string;
  label: string;
  state: StepState;
  /** ISO string waktu langkah selesai; null bila belum. */
  at: string | null;
}

export interface OrderProgress {
  /** Indeks langkah berjalan; -1 bila tidak ada (selesai / berhenti). */
  current: number;
  /** Tahap SELESAI sudah dicatat admin. */
  completed: boolean;
  /** Pesanan tidak berlanjut (gagal / kedaluwarsa / dibatalkan). */
  stopped: boolean;
  /** Persentase langkah yang selesai (0–100). */
  percent: number;
  steps: OrderStep[];
}

function parseTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : null;
}

type ProgressInput = Pick<PortalOrder, "status" | "paidAt" | "createdAt" | "events">;

export function deriveOrderProgress(order: ProgressInput): OrderProgress {
  const steps: OrderStep[] = ORDER_STEPS.map((s) => ({
    key: s.key,
    label: s.label,
    state: "pending" as StepState,
    at: null,
  }));

  const paid = order.status === "PAID";
  const awaiting = order.status === "PENDING" || order.status === "CHALLENGE";

  // ---------- Belum lunas ----------
  if (!paid) {
    if (awaiting) steps[0].state = "current";
    return {
      current: awaiting ? 0 : -1,
      completed: false,
      stopped: !awaiting,
      percent: 0,
      steps,
    };
  }

  // ---------- Lunas: langkah 1 selesai ----------
  steps[0].state = "done";
  steps[0].at = order.paidAt ?? order.createdAt;
  let done = 1;

  // Waktu paling awal per tahap (jangan andalkan urutan array).
  // Disimpan dalam bentuk ISO baku agar aman dibandingkan/diformat.
  const firstByStage = new Map<string, { t: number; iso: string }>();
  for (const ev of order.events) {
    if (!(WORK_STAGES as readonly string[]).includes(ev.stage)) continue;
    const t = parseTime(ev.createdAt);
    if (t === null) continue;
    const prev = firstByStage.get(ev.stage);
    if (!prev || t < prev.t) firstByStage.set(ev.stage, { t, iso: new Date(t).toISOString() });
  }

  let highest = -1;
  WORK_STAGES.forEach((stage, i) => {
    if (firstByStage.has(stage)) highest = i;
  });

  for (let i = 0; i <= highest; i++) {
    const step = steps[i + 1];
    step.state = "done";
    step.at = firstByStage.get(WORK_STAGES[i])?.iso ?? null;
    done += 1;
  }

  const completed = highest === WORK_STAGES.length - 1;
  if (!completed) steps[highest + 2].state = "current";

  return {
    current: completed ? -1 : highest + 2,
    completed,
    stopped: false,
    percent: Math.round((done / steps.length) * 100),
    steps,
  };
}
