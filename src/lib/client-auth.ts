import crypto from "crypto";

// ============================================================
// PUSATPERIZINAN.COM — Client Portal Auth (langkah 51, v1.63.0)
// Pola = admin-auth (HMAC-SHA256 cookie httpOnly), TAPI token
// terikat ke user: `${userId}.${expiry}.${HMAC(userId.expiry)}`.
// Password di-hash scrypt (bawaan Node — tanpa dependency baru),
// format "scrypt:<saltHex>:<hashHex>" di kolom ClientUser.passwordHash.
// Secret produksi: CLIENT_AUTH_SECRET (fallback ADMIN_SECRET).
// ============================================================

import { db } from "@/lib/db";

export const CLIENT_COOKIE = "pp_client_token";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // sesi klien 30 hari

function secret(): string {
  if (process.env.CLIENT_AUTH_SECRET) return process.env.CLIENT_AUTH_SECRET;
  const admin = process.env.ADMIN_SECRET;
  if (admin) return admin;
  if (process.env.NODE_ENV === "production") {
    throw new Error("CLIENT_AUTH_SECRET atau ADMIN_SECRET wajib diatur di production.");
  }
  return "pusatperizinan-client-portal-secret";
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

/** Normalisasi nomor Indonesia → format 62xxx (sama dgn Order.customerPhone). */
export function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/[^0-9]/g, "");
  let norm: string;
  if (digits.startsWith("62")) norm = digits;
  else if (digits.startsWith("0")) norm = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) norm = `62${digits}`;
  else return null;
  // HP Indonesia: 62 + 9..13 digit (8xx…)
  if (norm.length < 11 || norm.length > 15 || !norm.startsWith("628")) return null;
  return norm;
}

// ---------- Password (scrypt, tanpa dependency) ----------

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split(":");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

// ---------- Token sesi ----------

export function createSession(userId: string): { token: string; maxAge: number } {
  const expiry = Date.now() + TTL_MS;
  const payload = `${userId}.${expiry}`;
  const token = `${payload}.${sign(payload)}`;
  return { token, maxAge: Math.floor(TTL_MS / 1000) };
}

export type ClientSession = { userId: string };

export function verifySession(token: string | undefined | null): ClientSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [userId, expiryStr, sig] = parts;
  if (!userId || !expiryStr || !sig) return null;
  const expiry = Number(expiryStr);
  if (!Number.isFinite(expiry) || expiry < Date.now()) return null;
  const expected = sign(`${userId}.${expiryStr}`);
  if (expected.length !== sig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig))) return null;
  return { userId };
}

/** Ambil user dari cookie request (server-side). */
export async function currentUser(token: string | undefined | null) {
  const session = verifySession(token);
  if (!session) return null;
  const user = await db.clientUser.findUnique({ where: { id: session.userId } });
  return user;
}
