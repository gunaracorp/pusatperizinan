// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · FORMAT TAMPILAN (Task 121)
// ------------------------------------------------------------
// Semua waktu portal ditampilkan dalam WIB (Asia/Jakarta), sama
// dengan halaman /lacak. Deterministik untuk ISO yang sama → aman
// dipakai di server maupun client tanpa beda hidrasi.
// ============================================================

const TZ = "Asia/Jakarta";

export function formatWib(
  iso: string | null | undefined,
  style: "long" | "medium" | "short" | "date" | "time" = "medium",
): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const base = { timeZone: TZ } as const;
  const opts: Intl.DateTimeFormatOptions =
    style === "long"
      ? { ...base, dateStyle: "long" }
      : style === "date"
        ? { ...base, day: "2-digit", month: "2-digit", year: "numeric" }
        : style === "time"
          ? { ...base, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }
          : { ...base, dateStyle: "medium", timeStyle: "short" };
  try {
    return new Intl.DateTimeFormat("id-ID", opts).format(d);
  } catch {
    return d.toISOString();
  }
}

/** "12 Des 2026, 14.05" untuk seluler — ringkas. */
export function formatWibShort(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      timeZone: TZ,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(d);
  } catch {
    return d.toISOString();
  }
}

export function rupiah(n: number): string {
  const safe = Number.isFinite(n) ? n : 0;
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(safe);
}

/** Inisial nama untuk avatar (maks. 2 huruf). */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Nomor 62xxx → 0812-3456-7890 agar mudah dibaca. */
export function formatPhoneId(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("62")) {
    const rest = digits.slice(2);
    return `0${rest.slice(0, 3)}-${rest.slice(3, 7)}-${rest.slice(7)}`;
  }
  return phone;
}
