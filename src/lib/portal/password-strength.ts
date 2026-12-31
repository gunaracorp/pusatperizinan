// ============================================================
// PUSATPERIZINAN.COM — PORTAL KLIEN · METER KEKUATAN PASSWORD (Task 121)
// ------------------------------------------------------------
// Padanan "password strength meter" ala Gentelella (form_validation
// / register) — TANPA dependency. Penilaian heuristik di sisi client
// hanya untuk MEMPANDU pengguna; aturan wajib tetap divalidasi
// server (panjang minimal 8 karakter).
// Murni & deterministik — diuji scripts/verify-portal.ts.
// ============================================================

export type StrengthScore = 0 | 1 | 2 | 3 | 4;

export interface PasswordStrength {
  score: StrengthScore;
  label: string;
  /** 0–100 untuk lebar meter. */
  percent: number;
  /** Saran perbaikan (bahasa Indonesia), kosong bila sudah kuat. */
  hints: string[];
}

const LABELS: Record<StrengthScore, string> = {
  0: "Sangat lemah",
  1: "Lemah",
  2: "Cukup",
  3: "Kuat",
  4: "Sangat kuat",
};

/** Daftar kecil password paling umum — bukan daftar lengkap, cukup penanda. */
const COMMON = new Set([
  "password", "passw0rd", "password1", "123456", "12345678", "123456789", "1234567890",
  "qwerty", "qwerty123", "abc123", "letmein", "iloveyou", "admin", "admin123", "welcome",
  "monkey", "dragon", "111111", "000000", "indonesia", "jakarta", "pusatperizinan",
]);

const SEQUENCES = ["abcdefghijklmnopqrstuvwxyz", "0123456789", "qwertyuiop", "asdfghjkl", "zxcvbnm"];

/** Ada run berurutan naik/turun sepanjang n (mis. "abcd", "4321"). */
function hasSequentialRun(text: string, n = 4): boolean {
  let run = 1;
  for (let i = 1; i < text.length; i++) {
    const diff = text.charCodeAt(i) - text.charCodeAt(i - 1);
    if (diff === 1 || diff === -1) {
      run += 1;
      if (run >= n) return true;
    } else {
      run = 1;
    }
  }
  return false;
}

function hasKeyboardRun(text: string, n = 4): boolean {
  for (const seq of SEQUENCES) {
    for (let i = 0; i + n <= seq.length; i++) {
      const piece = seq.slice(i, i + n);
      if (text.includes(piece) || text.includes(Array.from(piece).reverse().join(""))) return true;
    }
  }
  return false;
}

export function scorePassword(password: string): PasswordStrength {
  const pw = password ?? "";
  const len = pw.length;
  const lower = /[a-z]/.test(pw);
  const upper = /[A-Z]/.test(pw);
  const digit = /[0-9]/.test(pw);
  const symbol = /[^A-Za-z0-9]/.test(pw);
  const classes = [lower, upper, digit, symbol].filter(Boolean).length;

  const hints: string[] = [];
  const common = COMMON.has(pw.toLowerCase());
  const digitsOnly = /^\d+$/.test(pw);
  const repeated = /(.)\1{2,}/.test(pw);
  const sequential = hasSequentialRun(pw) || hasKeyboardRun(pw.toLowerCase());

  let score: number = 0;
  if (len >= 8) score += 1;
  if (classes >= 3) score += 1;
  if (len >= 12) score += 1;
  if (classes >= 3 && len >= 12 && !common && !sequential && !repeated) score += 1;

  // Penalti: pola lemah membatasi skor maksimum.
  if (len < 8) score = Math.min(score, 0);
  if (common || digitsOnly) score = Math.min(score, 1);
  if (repeated || sequential) score = Math.min(score, 2);

  if (len > 0 && len < 12) hints.push("Gunakan minimal 12 karakter.");
  if (len > 0 && !(lower && upper)) hints.push("Gabungkan huruf besar dan huruf kecil.");
  if (len > 0 && !digit) hints.push("Tambahkan angka.");
  if (len > 0 && !symbol) hints.push("Tambahkan simbol (mis. ! ? #).");
  if (common) hints.push("Hindari kata yang umum dipakai sebagai password.");
  if (digitsOnly) hints.push("Jangan gunakan angka saja.");
  if (repeated || sequential) hints.push("Hindari huruf atau angka yang berurutan dan berulang.");

  const safe = Math.max(0, Math.min(4, score)) as StrengthScore;
  return {
    score: safe,
    label: LABELS[safe],
    percent: len === 0 ? 0 : Math.max(8, Math.round((safe / 4) * 100)),
    hints,
  };
}
