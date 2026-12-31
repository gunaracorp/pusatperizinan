import { Fragment } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

// ============================================================
// PUSATPERIZINAN.COM — STEPPER (Task 121, v1.86.0)
// Padanan "Form Wizard / steps" Gentelella (form_wizards.html):
// langkah bernomor terhubung garis, status selesai / berjalan /
// menunggu. Dipakai untuk progres pesanan — status setiap langkah
// DITURUNKAN dari data server (lib/portal/progress.ts).
// Komponen server-safe (tanpa state).
// ============================================================

export type StepState = "done" | "current" | "pending";

export interface StepView {
  key: string;
  label: string;
  state: StepState;
}

const STEP_LABEL = { done: "selesai", current: "sedang berjalan", pending: "belum" } as const;

export function Stepper({ steps, label, className }: { steps: StepView[]; label: string; className?: string }) {
  return (
    <ol className={cn("flex w-full items-start", className)} aria-label={label}>
      {steps.map((step, i) => {
        const isLast = i === steps.length - 1;
        return (
          <Fragment key={step.key}>
            <li
              className="flex w-14 shrink-0 flex-col items-center text-center sm:w-20"
              aria-current={step.state === "current" ? "step" : undefined}
            >
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold tabular-nums",
                  step.state === "done" && "bg-emerald-700 text-white",
                  step.state === "current" && "bg-primary text-primary-foreground ring-4 ring-primary/20",
                  step.state === "pending" && "border-2 border-border bg-card text-muted-foreground",
                )}
              >
                <span className="sr-only">
                  Langkah {i + 1} dari {steps.length}: {step.label} ({STEP_LABEL[step.state]})
                </span>
                {step.state === "done" ? (
                  <Check className="h-4 w-4" aria-hidden />
                ) : (
                  <span aria-hidden>{i + 1}</span>
                )}
              </span>
              <span
                className={cn(
                  "mt-1.5 text-[11px] font-semibold leading-tight sm:text-xs",
                  step.state === "pending" ? "text-muted-foreground" : "text-foreground",
                )}
              >
                {step.label}
              </span>
            </li>
            {!isLast && (
              <li aria-hidden className="mt-[13px] h-0.5 min-w-2 flex-1 overflow-hidden rounded-full bg-border">
                <span
                  className={cn("block h-full rounded-full bg-emerald-700 transition-all duration-500", step.state === "done" ? "w-full" : "w-0")}
                />
              </li>
            )}
          </Fragment>
        );
      })}
    </ol>
  );
}
