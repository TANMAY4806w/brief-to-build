"use client";

import { motion } from "motion/react";
import type { ReadinessBand } from "@/types/brief";

interface ReadinessGaugeProps {
  score: number;
  band: ReadinessBand;
  dimensionScores: Record<string, number>;
  providerUsed: string;
  latencyMs: number;
}

const BAND_STYLES: Record<
  ReadinessBand,
  { badge: string; bar: string }
> = {
  "Ready to Quote": {
    badge: "border-[#059669]/30 bg-[#ECFDF5] text-[#047857]",
    bar: "bg-[#059669]",
  },
  "Clarify First": {
    badge: "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309]",
    bar: "bg-[#D97706]",
  },
  "High Risk": {
    badge: "border-[#E11D48]/30 bg-[#FFF1F2] text-[#BE123C]",
    bar: "bg-[#E11D48]",
  },
};

const DIMENSION_NAMES: Record<string, string> = {
  deliverables: "Deliverables",
  features: "Features",
  timeline: "Timeline",
  constraints_budget: "Budget/Stack",
  content_ownership: "Content",
  definition_of_done: "Done Criteria",
};

export function ReadinessGauge({
  score,
  band,
  dimensionScores,
  providerUsed,
  latencyMs,
}: ReadinessGaugeProps) {
  const styles = BAND_STYLES[band];

  return (
    <div className="rounded-lg border border-[#CBD5E1] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
            Scope Readiness Score
          </span>
          <div className="mt-1 flex items-baseline gap-2.5">
            <span className="text-3xl font-semibold tracking-tight text-[#0F172A] tabular-nums">
              {score}%
            </span>
            <span
              className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium ${styles.badge}`}
            >
              {band}
            </span>
          </div>
        </div>

        <div className="text-right font-mono text-[11px] text-[#64748B]">
          <div>Engine: {providerUsed}</div>
          <div className="tabular-nums">{latencyMs} ms</div>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Scope Readiness Score"
        className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]"
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className={`h-full rounded-full ${styles.bar}`}
        />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {Object.entries(DIMENSION_NAMES).map(([key, label]) => {
          const val = dimensionScores[key] ?? 0;
          return (
            <div
              key={key}
              className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1.5"
            >
              <span className="block truncate text-[10px] text-[#64748B]">
                {label}
              </span>
              <span className="font-mono text-xs font-semibold text-[#0F172A] tabular-nums">
                {Math.round(val)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
