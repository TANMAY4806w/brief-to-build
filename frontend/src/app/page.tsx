import { ArrowRight, Check, Layers, Lock, Minus, Terminal } from "lucide-react";
import { PipelinePreview } from "@/components/home/PipelinePreview";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { SlideIn, SlideReveal } from "@/components/ui/MotionPrimitives";

const COMPARISON_ROWS = [
  {
    criterion: "Missing client requirements",
    generic: "Silently invents auth, pages, and timelines",
    brieftobuild: "Locks unstated fields to 'To be confirmed'",
  },
  {
    criterion: "Claim verification",
    generic: "Unchecked LLM summary with paraphrased scope",
    brieftobuild: "Deterministic [start, end] substring quote-lock",
  },
  {
    criterion: "Vague words ('modern', 'ASAP')",
    generic: "Treats subjective adjectives as concrete specs",
    brieftobuild: "Lexicon flags & generates P0/P1/P2 client questions",
  },
  {
    criterion: "Presales output",
    generic: "Generic bullet list without cost or architecture",
    brieftobuild: "Scope Contract, Mermaid diagram, sprints & SOW PDF",
  },
];

const PILLARS = [
  {
    index: "01",
    icon: Lock,
    title: "Zero-Assumption Discovery Gate",
    body: "Every confirmed claim is verified verbatim against the client message. Anything unverified is downgraded; anything missing stays explicitly open.",
  },
  {
    index: "02",
    icon: Layers,
    title: "5-Agent Architecture & Cost Engine",
    body: "Once scope readiness clears the 75% gate (or is explicitly overridden), five specialized stages synthesize stack, Mermaid topology, sprints, and cloud burn.",
  },
  {
    index: "03",
    icon: Terminal,
    title: "Dual-View Client SOW Export",
    body: "Switch between Internal Engineering View (full provenance and assumptions) and Client-Ready SOW View, then export Markdown or multi-page Print PDF.",
  },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="bg-engineering-grid border-b border-[#E2E8F0]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <SlideIn direction="left" className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded border border-[#CBD5E1] bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-[#475569]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              Presales Engineering &amp; Scope Verification
            </div>

            <h1 className="mt-5 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
              Turn messy client inquiries into quote-locked scope &amp; SOWs.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#475569]">
              BriefToBuild audits WhatsApp threads, emails, and voice
              transcripts before a single line of architecture is proposed—locking
              verbatim client quotes, scoring readiness, and generating
              client-ready Statements of Work with zero silent AI assumptions.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <IndustrialButton href="/workspace" variant="primary" size="lg">
                <span>Open Workspace</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </IndustrialButton>
              <IndustrialButton href="/about" variant="outline" size="lg">
                <span>Inspect Architecture</span>
              </IndustrialButton>
            </div>

            <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E2E8F0] pt-6">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                  Quote Lock
                </dt>
                <dd className="mt-1 text-lg font-semibold text-[#0F172A] tabular-nums">
                  100% Verbatim
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                  Readiness Gate
                </dt>
                <dd className="mt-1 text-lg font-semibold text-[#0F172A] tabular-nums">
                  6 Dimensions
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                  Fallback Mode
                </dt>
                <dd className="mt-1 text-lg font-semibold text-[#0F172A] tabular-nums">
                  4-Tier Chain
                </dd>
              </div>
            </dl>
          </SlideIn>

          <SlideIn direction="right" delay={0.08} className="lg:col-span-6">
            <PipelinePreview />
          </SlideIn>
        </div>
      </section>

      {/* Three Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SlideReveal>
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              System Capabilities
            </span>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A]">
              Built for freelancers, boutique agencies, and solutions architects.
            </h2>
          </div>
        </SlideReveal>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <SlideReveal key={pillar.index} delay={idx * 0.06}>
                <div className="flex h-full flex-col rounded-lg border border-[#E2E8F0] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-[#64748B]">
                      {pillar.index}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-[#0F172A]">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                    {pillar.body}
                  </p>
                </div>
              </SlideReveal>
            );
          })}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SlideReveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Why Zero-Assumption Matters
                </span>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A]">
                  Generic AI Chat vs. BriefToBuild
                </h2>
              </div>
              <IndustrialButton href="/workspace" variant="outline" size="sm">
                <span>Try Preset Scenarios</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </IndustrialButton>
            </div>
          </SlideReveal>

          <div className="mt-8 overflow-x-auto rounded-lg border border-[#E2E8F0]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                  <th
                    scope="col"
                    className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#475569]"
                  >
                    Presales Dimension
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#64748B]"
                  >
                    Generic AI Wrapper
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#0F172A]"
                  >
                    BriefToBuild Engine
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion} className="bg-white">
                    <th
                      scope="row"
                      className="px-4 py-3.5 font-medium text-[#0F172A]"
                    >
                      {row.criterion}
                    </th>
                    <td className="px-4 py-3.5 text-[#64748B]">
                      <span className="inline-flex items-center gap-2">
                        <Minus
                          className="h-3.5 w-3.5 shrink-0 text-[#E11D48]"
                          aria-hidden="true"
                        />
                        {row.generic}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#0F172A]">
                      <span className="inline-flex items-center gap-2">
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#059669]"
                          aria-hidden="true"
                        />
                        {row.brieftobuild}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SlideReveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-lg border border-[#CBD5E1] bg-[#0F172A] p-8 text-white sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">
                Ready to audit a client brief?
              </h2>
              <p className="mt-1.5 text-sm text-[#CBD5E1]">
                No account required. Paste a message, upload call audio, or load
                one of 4 realistic presets.
              </p>
            </div>
            <IndustrialButton href="/workspace" variant="secondary" size="lg">
              <span>Launch 4-Step Workspace</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </IndustrialButton>
          </div>
        </SlideReveal>
      </section>
    </div>
  );
}
