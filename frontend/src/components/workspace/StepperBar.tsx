"use client";

import { Check, RotateCcw } from "lucide-react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";

export interface StepperBarProps {
  activeStep: 1 | 2 | 3 | 4;
  canAccessStep2: boolean;
  canAccessStep3: boolean;
  canAccessStep4: boolean;
  onSelectStep: (step: 1 | 2 | 3 | 4) => void;
  onReset: () => void;
}

const STEPS: Array<{ id: 1 | 2 | 3 | 4; code: string; label: string }> = [
  { id: 1, code: "01", label: "Client Intake" },
  { id: 2, code: "02", label: "Verify & Clarify" },
  { id: 3, code: "03", label: "Architect & Cost" },
  { id: 4, code: "04", label: "Export SOW" },
];

export function StepperBar({
  activeStep,
  canAccessStep2,
  canAccessStep3,
  canAccessStep4,
  onSelectStep,
  onReset,
}: StepperBarProps) {
  const isAccessible = (id: 1 | 2 | 3 | 4) => {
    if (id === 1) return true;
    if (id === 2) return canAccessStep2;
    if (id === 3) return canAccessStep3;
    return canAccessStep4;
  };

  return (
    <div className="no-print mb-6 flex flex-col gap-3 rounded-lg border border-[#E2E8F0] bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
      <ol className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((step) => {
          const active = step.id === activeStep;
          const completed = step.id < activeStep;
          const enabled = isAccessible(step.id);

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!enabled}
                onClick={() => enabled && onSelectStep(step.id)}
                aria-current={active ? "step" : undefined}
                className={`flex w-full items-center gap-2 rounded-md border px-3 py-2 text-left transition-colors ${
                  active
                    ? "border-[#2563EB] bg-[#2563EB]/5 text-[#0F172A]"
                    : enabled
                      ? "cursor-pointer border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                      : "cursor-not-allowed border-transparent bg-transparent text-[#94A3B8]"
                }`}
              >
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-semibold ${
                    active
                      ? "bg-[#2563EB] text-white"
                      : completed
                        ? "bg-[#059669] text-white"
                        : "border border-[#CBD5E1] bg-white text-[#64748B]"
                  }`}
                >
                  {completed ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    step.code
                  )}
                </span>
                <span className="truncate text-xs font-medium">
                  {step.label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <IndustrialButton
        type="button"
        variant="outline"
        size="sm"
        onClick={onReset}
        title="Clear current session and start a new project"
      >
        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        <span>New Project</span>
      </IndustrialButton>
    </div>
  );
}
