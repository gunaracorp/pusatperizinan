// ============================================================
// PUSATPERIZINAN.COM — KUPON & FLASH SALE ENGINE
// (ROADMAP-99 langkah 11, v1.47.0 "Mesin Promo")
// ------------------------------------------------------------
// SATU-SATUNYA sumber kebenaran kupon. Server-only — kode promo
// TIDAK PERNAH divalidasi di client (anti-tamper, melanjutkan
// kontrak pricing.ts: harga & diskon selalu dihitung server).
//
// Fitur sesuai roadmap:
//   • Kode promo per kategori/paket/katalog + nilai diskon
//   • Flash sale = kupon dengan jendela waktu (startsAt/endsAt)
//     → UI checkout menampilkan countdown dari `endsAt`
//   • Kuota total per kode (anti abuse) — dicatat di file JSON
//     `.data/coupon-usage.json` (VPS tunggal, atomik tmp+rename;
//     bila nanti multi-replika → pindah ke tabel DB)
//
// Skema DB TIDAK berubah (kontrak contract.prisma ter-hash-gate
// lintas repo) — jejak pemakaian cukup di file + suffix notes.
// ============================================================

import { promises as fs } from "node:fs";
import path from "node:path";
import type { PaketCategory } from "@/lib/pricing";

export interface CouponDef {
  /** Kode promo yang diketik klien — UPPERCASE, tanpa spasi. */
  code: string;
  /** Label singkat untuk UI checkout. */
  label: string;
  /** "percent" = diskon % dari harga item; "fixed" = potongan Rp per pesanan. */
  kind: "percent" | "fixed";
  /** percent: 10 = 10% · fixed: 150000 = Rp 150.000. */
  value: number;
  /** Batas diskon maksimum per pesanan (Rupiah, opsional). */
  maxDiscount?: number;
  /** Nilai pesanan minimum agar kupon berlaku (Rupiah, opsional). */
  minAmount?: number;
  /** Kategori paket siap-jual yang berlaku (kosong = semua). */
  categories?: PaketCategory[];
  /** id paket siap-jual spesifik yang berlaku (kosong = semua). */
  packageIds?: string[];
  /** Prefix kode katalog v1/v2/v3 yang berlaku (kosong = semua), mis. ["BU-", "PP3-"]. */
  catalogPrefixes?: string[];
  /** Awal jendela promo (ISO 8601 dengan offset WIB). */
  startsAt?: string;
  /** Akhir jendela promo — selesai = countdown habis + ditolak (flash sale). */
  endsAt?: string;
  /** Kuota total pemakaian di seluruh situs. */
  quota: number;
  /** Saklar induk — kupon nonaktif ditolak tanpa pesan rahasia. */
  active: boolean;
}

/**
 * Katalog kupon aktif. Owner cukup edit array ini (tanpa deploy DB):
 * - Naikkan/ turunkan `quota`, geser `endsAt` untuk perpanjang flash sale.
 * - `active: false` = kupon disimpan tapi ditolak (pesan "tidak valid").
 */
export const COUPONS: CouponDef[] = [
  {
    code: "TUTUPTAHUN",
    label: "Flash Sale Tutup Tahun — 10% semua layanan",
    kind: "percent",
    value: 10,
    maxDiscount: 500_000,
    minAmount: 100_000,
    startsAt: "2026-12-15T00:00:00+07:00",
    endsAt: "2026-12-31T23:59:59+07:00",
    quota: 100,
    active: true,
  },
  {
    code: "UMKM150",
    label: "Potongan Rp 150.000 untuk legalitas UMKM (NIB & PT Perorangan)",
    kind: "fixed",
    value: 150_000,
    minAmount: 455_000,
    packageIds: ["nib", "nib-ss-npwp", "pt-perorangan"],
    catalogPrefixes: ["BU-"],
    endsAt: "2026-12-31T23:59:59+07:00",
    quota: 50,
    active: true,
  },
  {
    code: "BADANUSAHA15",
    label: "15% pendirian badan usaha (CV & PT) — maks Rp 1.000.000",
    kind: "percent",
    value: 15,
    maxDiscount: 1_000_000,
    minAmount: 1_000_000,
    categories: ["legalitas"],
    endsAt: "2027-01-15T23:59:59+07:00",
    quota: 20,
    active: true,
  },
];

/** Batas bawah nilai pesanan setelah diskon — gateway menolak Rp 0. */
const MIN_FINAL_AMOUNT = 1_000;

// ---------- penyimpanan kuota (file JSON, cache memori) ----------

interface UsageEntry {
  used: number;
  /** orderNo terakhir (jejak audit ringkas, maks 50 entri terakhir). */
  recentOrders: string[];
}

type UsageStore = Record<string, UsageEntry>;

const DATA_DIR = path.join(process.cwd(), ".data");
const USAGE_FILE = path.join(DATA_DIR, "coupon-usage.json");

const memory: { store: UsageStore | null; loaded: boolean } = { store: null, loaded: false };

async function loadStore(): Promise<UsageStore> {
  if (memory.loaded && memory.store) return memory.store;
  try {
    const raw = await fs.readFile(USAGE_FILE, "utf8");
    memory.store = JSON.parse(raw) as UsageStore;
  } catch {
    memory.store = {};
  }
  memory.loaded = true;
  return memory.store;
}

/** Tulis atomik (tmp + rename) — crash di tengah tidak merusak file lama. */
async function persistStore(store: UsageStore): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = USAGE_FILE + ".tmp";
    await fs.writeFile(tmp, JSON.stringify(store, null, 2), "utf8");
    await fs.rename(tmp, USAGE_FILE);
  } catch (e) {
    // Kuota tetap berlaku di memori; kegagalan disk tidak boleh meledakkan order.
    console.error("[coupons] gagal menyimpan kuota:", e);
  }
}

export async function couponUsage(code: string): Promise<number> {
  const store = await loadStore();
  return store[code]?.used ?? 0;
}

export async function resetCouponUsageCacheForTests(): Promise<void> {
  memory.store = null;
  memory.loaded = false;
}

// ---------- evaluasi kupon (sumber kebenaran) ----------

export type CouponRejection =
  | "format"
  | "unknown"
  | "inactive"
  | "not_started"
  | "expired"
  | "quota"
  | "scope"
  | "min_amount"
  | "no_effect";

export interface CouponEvaluation {
  ok: boolean;
  /** Alasan penolakan (untuk pesan UI berbahasa Indonesia di API). */
  reason?: CouponRejection;
  code?: string;
  label?: string;
  /** Diskon final untuk item ini (Rupiah, ≥ 0). */
  discount?: number;
  /** Harga setelah diskon (Rupiah, ≥ MIN_FINAL_AMOUNT). */
  finalAmount?: number;
  endsAt?: string;
  /** Sisa kuota global kode ini. */
  remaining?: number;
}

function inWindow(def: CouponDef, now: Date): CouponRejection | null {
  if (def.startsAt && now < new Date(def.startsAt)) return "not_started";
  if (def.endsAt && now > new Date(def.endsAt)) return "expired";
  return null;
}

function scopeMatch(def: CouponDef, ctx: { packageId?: string; category?: PaketCategory; isCatalog: boolean; catalogCode?: string }): boolean {
  const hasScope = def.categories || def.packageIds || def.catalogPrefixes;
  if (!hasScope) return true;
  if (def.categories && ctx.category && def.categories.includes(ctx.category)) return true;
  if (def.packageIds && ctx.packageId && def.packageIds.includes(ctx.packageId)) return true;
  if (def.catalogPrefixes && ctx.isCatalog && ctx.catalogCode) {
    const up = ctx.catalogCode.toUpperCase();
    if (def.catalogPrefixes.some((p) => up.startsWith(p.toUpperCase()))) return true;
  }
  return false;
}

export function computeDiscount(def: CouponDef, amount: number): number {
  let discount = def.kind === "percent" ? Math.floor((amount * def.value) / 100) : def.value;
  if (def.maxDiscount != null) discount = Math.min(discount, def.maxDiscount);
  discount = Math.min(discount, amount - MIN_FINAL_AMOUNT);
  return Math.max(0, discount);
}

/**
 * Evaluasi kupon untuk SATU item pesanan.
 * @param ctx identitas item hasil resolve server (getPackage/resolveAnyService)
 */
export async function evaluateCoupon(
  rawCode: string,
  ctx: { packageId: string; category?: PaketCategory; isCatalog: boolean; catalogCode?: string; amount: number },
  now: Date = new Date()
): Promise<CouponEvaluation> {
  const code = String(rawCode || "").trim().toUpperCase().slice(0, 40);
  if (!/^[A-Z0-9-]{4,40}$/.test(code)) return { ok: false, reason: "format" };

  const def = COUPONS.find((c) => c.code === code);
  if (!def) return { ok: false, reason: "unknown" };
  if (!def.active) return { ok: false, reason: "inactive" };

  const win = inWindow(def, now);
  if (win) return { ok: false, reason: win, code: def.code, endsAt: def.endsAt, remaining: Math.max(0, def.quota - (await couponUsage(def.code))) };

  const used = await couponUsage(def.code);
  if (used >= def.quota) return { ok: false, reason: "quota", code: def.code, endsAt: def.endsAt, remaining: 0 };

  if (!scopeMatch(def, { packageId: ctx.packageId, category: ctx.category, isCatalog: ctx.isCatalog, catalogCode: ctx.catalogCode })) {
    return { ok: false, reason: "scope", code: def.code, endsAt: def.endsAt, remaining: Math.max(0, def.quota - used) };
  }
  if (def.minAmount != null && ctx.amount < def.minAmount) {
    return { ok: false, reason: "min_amount", code: def.code, endsAt: def.endsAt, remaining: Math.max(0, def.quota - used) };
  }

  const discount = computeDiscount(def, ctx.amount);
  if (discount <= 0) return { ok: false, reason: "no_effect", code: def.code, endsAt: def.endsAt, remaining: Math.max(0, def.quota - used) };

  return {
    ok: true,
    code: def.code,
    label: def.label,
    discount,
    finalAmount: ctx.amount - discount,
    endsAt: def.endsAt,
    remaining: Math.max(0, def.quota - used),
  };
}

/**
 * Kunci 1 pemakaian kuota setelah order sukses dibuat (idempoten per
 * orderNo — orderNo unik, dipanggil sekali dari /api/payment/create).
 */
export async function recordCouponUse(code: string, orderNo: string): Promise<void> {
  const store = await loadStore();
  const entry = store[code] ?? { used: 0, recentOrders: [] };
  entry.used += 1;
  entry.recentOrders = [orderNo, ...entry.recentOrders].slice(0, 50);
  store[code] = entry;
  await persistStore(store);
}

/** Ringkasan aman-publik untuk endpoint validasi (tanpa detail internal). */
export async function couponPublicSummary(rawCode: string, now: Date = new Date()): Promise<{
  exists: boolean;
  active: boolean;
  label?: string;
  endsAt?: string;
  remaining?: number;
}> {
  const code = String(rawCode || "").trim().toUpperCase();
  const def = COUPONS.find((c) => c.code === code);
  if (!def) return { exists: false, active: false };
  const win = inWindow(def, now);
  return {
    exists: true,
    active: def.active && !win,
    label: def.label,
    endsAt: def.endsAt,
    remaining: Math.max(0, def.quota - (await couponUsage(def.code))),
  };
}
