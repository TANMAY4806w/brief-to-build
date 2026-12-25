"use client";

import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, FileText, Lock, ShieldAlert } from "lucide-react";
import { useState } from "react";

const STEPS = [
  {
    id: "intake",
    step: "01",
    label: "Client Intake",
    title: "Raw Text, Email, or Voice Transcript",
    tag: "Input Normalization",
    payload: {
      source:
        "Hey, we need a modern fitness portal built ASAP with Next.js and Stripe. Budget is around 50k.",
      meta: "Lens: Web / SaaS App · 96 chars",
      status: "Ready for Provenance Gate",
    },
  },
  {
    id: "verify",
    step: "02",
    label: "Discovery Gate",
    title: "Deterministic [start, end] Quote-Lock",
    tag: "Readiness: 52% — Clarify First",
    payload: {
      source: "Verbatim span [51..70]: \"Next.js and Stripe\"",
      meta: "Flagged Vague: \"modern\", \"ASAP\", \"around 50k\"",
      status: "Missing: Definition of Done -> Locked to 'To be confirmed'",
    },
  },
  {
    id: "architect",
    step: "03",
    label: "5-Agent Synthesis",
    title: "Scope Contract, Mermaid & Cost Burn",
    tag: "Guardrail: Zero Silent Assumptions",
    payload: {
      source: "Must Implement: Next.js Web Portal + Stripe Checkout",
      meta: "Stack: Next.js 15 · FastAPI · PostgreSQL 16 · Redis 7.2",
      status: "Estimate: 360 hrs · 4 Sprints · Monthly Cloud Burn modeled",
    },
  },
  {
    id: "export",
    step: "04",
    label: "SOW Export",
    title: "Client-Ready Statement of Work",
    tag: "Deliverable: .md & Print PDF",
    payload: {
      source: "Views: Internal Engineering View | Client-Ready SOW View",
      meta: "Milestones: 30% Kickoff / 40% Mid-Point / 30% Sign-off",
      status: "Export: BriefToBuild_FitPulse_SOW.pdf",
    },
  },
] as const;

export function PipelinePreview() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = STEPS[activeIndex];

  return (
    <div className="overflow-hidden rounded-lg border border-[#CBD5E1] bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#0F172A]" />
          <span className="font-mono text-[11px] font-medium text-[#475569]">
            pipeline.preview // 4-step workflow
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
          Step {current.step} / 04
        </span>
      </div>

      <div
        role="tablist"
        aria-label="BriefToBuild workflow stages"
        className="grid grid-cols-4 border-b border-[#E2E8F0] bg-[#F8FAFC]"
      >
        {STEPS.map((s, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIndex(idx)}
              className={`relative cursor-pointer px-2 py-2.5 text-left transition-colors ${
                active
                  ? "bg-white text-[#0F172A]"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <span className="block font-mono text-[10px] text-[#64748B]">
                {s.step}
              </span>
              <span className="block truncate text-xs font-medium">
                {s.label}
              </span>
              {active && (
                <motion.span
                  layoutId="pipeline-tab-indicator"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-[#2563EB]"
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="min-h-[210px] p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {current.title}
              </h3>
              <span className="inline-flex items-center gap-1 rounded border border-[#CBD5E1] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] text-[#0F172A]">
                <Lock className="h-3 w-3 text-[#2563EB]" aria-hidden="true" />
                {current.tag}
              </span>
            </div>

            <div className="space-y-2.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 font-mono text-xs text-[#0F172A]">
              <div className="flex items-start gap-2">
                <FileText
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]"
                  aria-hidden="true"
                />
                <span>{current.payload.source}</span>
              </div>
              <div className="flex items-start gap-2 text-[#475569]">
                <ShieldAlert
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D97706]"
                  aria-hidden="true"
                />
                <span>{current.payload.meta}</span>
              </div>
              <div className="flex items-start gap-2 text-[#059669]">
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{current.payload.status}</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
