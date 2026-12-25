import { ArrowRight, Cpu, Database, FileCheck2, Shield } from "lucide-react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { SlideIn, SlideReveal } from "@/components/ui/MotionPrimitives";

const ARCHITECTURE_LAYERS = [
  {
    layer: "Frontend Tier",
    tech: "Next.js 15 (App Router), TypeScript, Tailwind CSS, Motion",
    role: "4-step guided SaaS workspace, split-pane verbatim quote highlighter, Readiness Gauge, interactive Mermaid viewer, and Print/PDF SOW export.",
    icon: Cpu,
  },
  {
    layer: "Discovery & Provenance Core",
    tech: "FastAPI, Pydantic v2, Deterministic 2-Pass Matcher",
    role: "Validates inputs (15–12,000 chars), verifies every AI claim against exact [start_offset, end_offset] spans, flags vague terms, and enforces the 75% Scope Gate.",
    icon: Shield,
  },
  {
    layer: "Multi-Provider AI + Audio",
    tech: "Gemini 2.5 Flash → Groq → OpenRouter → Offline Heuristic + AssemblyAI",
    role: "Transcribes uploaded or streamed client audio via AssemblyAI and guarantees 100% uptime via deterministic offline heuristics if external APIs hit rate limits.",
    icon: Database,
  },
  {
    layer: "5-Agent SOW Pipeline",
    tech: "Discovery Contract, Architect, Diagrammer, Estimator, SOW Exporter",
    role: "Generates Scope Contract (Must / Excluded / Assumptions), high-contrast Mermaid diagrams, sprint roadmaps, and INR/USD cost estimates.",
    icon: FileCheck2,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <SlideIn direction="up">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
          System Architecture
        </span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#0F172A]">
          How BriefToBuild prevents silent AI scope creep.
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#475569]">
          Standard AI proposal tools read a vague two-line inquiry and silently
          hallucinate pages, authentication, hosting, and deadlines. BriefToBuild
          separates <strong>deterministic verification</strong> from{" "}
          <strong>generative synthesis</strong> using a decoupled Next.js 15
          frontend and FastAPI modular-monolith backend.
        </p>
      </SlideIn>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {ARCHITECTURE_LAYERS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <SlideReveal key={item.layer} delay={idx * 0.06}>
              <div className="flex h-full flex-col rounded-lg border border-[#E2E8F0] bg-white p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold text-[#0F172A]">
                      {item.layer}
                    </h2>
                    <p className="font-mono text-[11px] text-[#2563EB]">
                      {item.tech}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[#475569]">
                  {item.role}
                </p>
              </div>
            </SlideReveal>
          );
        })}
      </div>

      <SlideReveal delay={0.1}>
        <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              Explore the 4-Step Workspace
            </h2>
            <p className="mt-1 text-sm text-[#475569]">
              Test the quote-locking engine and SOW generator directly in your
              browser.
            </p>
          </div>
          <IndustrialButton href="/workspace" variant="primary" size="md">
            <span>Open Workspace</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </IndustrialButton>
        </div>
      </SlideReveal>
    </div>
  );
}
