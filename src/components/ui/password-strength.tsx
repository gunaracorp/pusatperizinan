import { cn } from "@/lib/utils";
import { scorePassword } from "@/lib/portal/password-strength";

// ============================================================
// PUSATPERIZINAN.COM — METER KEKUATAN PASSWORD (Task 121, v1.86.0)
// Padanan "password strength meter" Gentelella (form_validation /
// register): bilah + label + saran, muncul saat pengguna mengetik.
// Hanya panduan visual — aturan wajib tetap divalidasi server.
// ============================================================

const TONE = {
  weak: { bar: "bg-destructive", text: "text-destructive" },
  fair: { bar: "bg-amber-500", text: "text-amber-700" },
  strong: { bar: "bg-emerald-700", text: "text-emerald-700" },
} as const;

export function PasswordStrengthMeter({ password, className }: { password: string; className?: string }) {
  if (!password) return null;
  const s = scorePassword(password);
  const tone = s.score <= 1 ? TONE.weak : s.score === 2 ? TONE.fair : TONE.strong;
  return (
    <div className={cn("rounded-xl border border-border/60 bg-muted/30 p-3", className)} aria-live="polite">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-foreground/80">Kekuatan password</span>
        <span className={cn("font-bold", tone.text)}>{s.label}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className={cn("h-full rounded-full transition-all duration-300", tone.bar)} style={{ width: `${s.percent}%` }} />
      </div>
      {s.hints.length > 0 && (
        <ul className="mt-2 space-y-0.5 text-xs leading-relaxed text-muted-foreground">
          {s.hints.slice(0, 3).map((h) => (
            <li key={h}>{h}</li>
          ))}
          {s.hints.length > 3 && <li>+{s.hints.length - 3} saran lain</li>}
        </ul>
      )}
    </div>
  );
}
