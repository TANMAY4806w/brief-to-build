"use client";

import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Cpu,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { SlideIn } from "@/components/ui/MotionPrimitives";
import type { ArchitectureProposal } from "@/types/brief";
import { MermaidViewer } from "./MermaidViewer";

export interface SynthesisConfig {
  project_name: string;
  client_industry: string;
  preferred_cloud: string;
  concurrency_tier: string;
  target_timeline_weeks: number;
  compliance_tags: string[];
}

interface StepArchitectProps {
  config: SynthesisConfig;
  proposal: ArchitectureProposal | null;
  isSynthesizing: boolean;
  error: string | null;
  onChangeConfig: (cfg: SynthesisConfig) => void;
  onUpdateExecutiveSummary: (summary: string) => void;
  onSynthesize: () => Promise<void>;
  onContinueToExport: () => void;
}

const COMPLIANCE_OPTIONS = ["GDPR", "HIPAA", "SOC2", "PCI-DSS"];
const INDUSTRIES = ["SaaS", "Healthcare", "FinTech", "E-Commerce", "EdTech", "Logistics"];
const CLOUDS = ["AWS", "GCP", "Azure"];
const SCALES = [
  "Small (< 1k DAU)",
  "Medium (1k - 10k DAU)",
  "High (10k - 50k DAU)",
  "Enterprise (100k+ DAU)",
];

export function StepArchitect({
  config,
  proposal,
  isSynthesizing,
  error,
  onChangeConfig,
  onUpdateExecutiveSummary,
  onSynthesize,
  onContinueToExport,
}: StepArchitectProps) {
  const [editingSummary, setEditingSummary] = useState(false);

  const toggleTag = (tag: string) => {
    const exists = config.compliance_tags.includes(tag);
    onChangeConfig({
      ...config,
      compliance_tags: exists
        ? config.compliance_tags.filter((t) => t !== tag)
        : [...config.compliance_tags, tag],
    });
  };

  return (
    <SlideIn direction="up" className="space-y-6">
      {/* Architecture Configuration Form */}
      <div className="rounded-lg border border-[#CBD5E1] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Architecture &amp; Estimation Parameters
            </h2>
            <p className="text-xs text-[#64748B]">
              Configure target cloud, concurrency scale, and compliance baseline before synthesis.
            </p>
          </div>
          <IndustrialButton
            type="button"
            variant="secondary"
            size="md"
            disabled={!config.project_name.trim() || isSynthesizing}
            onClick={() => void onSynthesize()}
          >
            {isSynthesizing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Synthesizing 5 Agents...</span>
              </>
            ) : (
              <>
                <Cpu className="h-4 w-4" aria-hidden="true" />
                <span>{proposal ? "Re-Synthesize Proposal" : "Synthesize Architecture & Cost"}</span>
              </>
            )}
          </IndustrialButton>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label htmlFor="arch-project-name" className="block font-mono text-[11px] text-[#475569]">
              Project Name
            </label>
            <input
              id="arch-project-name"
              type="text"
              value={config.project_name}
              onChange={(e) => onChangeConfig({ ...config, project_name: e.target.value })}
              className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="arch-industry" className="block font-mono text-[11px] text-[#475569]">
              Industry
            </label>
            <select
              id="arch-industry"
              value={config.client_industry}
              onChange={(e) => onChangeConfig({ ...config, client_industry: e.target.value })}
              className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="arch-cloud" className="block font-mono text-[11px] text-[#475569]">
              Preferred Cloud
            </label>
            <select
              id="arch-cloud"
              value={config.preferred_cloud}
              onChange={(e) => onChangeConfig({ ...config, preferred_cloud: e.target.value })}
              className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            >
              {CLOUDS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="arch-scale" className="block font-mono text-[11px] text-[#475569]">
              Concurrency Scale
            </label>
            <select
              id="arch-scale"
              value={config.concurrency_tier}
              onChange={(e) => onChangeConfig({ ...config, concurrency_tier: e.target.value })}
              className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
            >
              {SCALES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="arch-weeks" className="block font-mono text-[11px] text-[#475569]">
              Target Weeks
            </label>
            <input
              id="arch-weeks"
              type="number"
              min={2}
              max={52}
              value={config.target_timeline_weeks}
              onChange={(e) =>
                onChangeConfig({
                  ...config,
                  target_timeline_weeks: Math.max(2, Math.min(52, Number(e.target.value) || 8)),
                })
              }
              className="mt-1 w-full rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[11px] text-[#64748B]">Compliance:</span>
          {COMPLIANCE_OPTIONS.map((tag) => {
            const active = config.compliance_tags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`cursor-pointer rounded border px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-[#2563EB] bg-[#EFF6FF] font-semibold text-[#1D4ED8]"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1]"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs text-[#BE123C]">
            {error}
          </p>
        )}
      </div>

      {proposal && (
        <>
          {/* Editable Executive Summary */}
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
                  Mode: {proposal.generation_mode}
                </span>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Executive Summary — {proposal.project_name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingSummary((v) => !v)}
                className="cursor-pointer font-mono text-xs text-[#2563EB] hover:underline"
              >
                {editingSummary ? "Done Editing" : "Edit Summary"}
              </button>
            </div>
            {editingSummary ? (
              <textarea
                rows={3}
                value={proposal.executive_summary}
                onChange={(e) => onUpdateExecutiveSummary(e.target.value)}
                className="mt-3 w-full rounded-md border border-[#2563EB] bg-[#F8FAFC] p-3 text-sm text-[#0F172A] focus:outline-none"
              />
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {proposal.executive_summary}
              </p>
            )}
          </div>

          {/* Verified Scope Contract */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-[#059669]/30 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#047857]">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Must Implement ({proposal.scope_contract.must_implement.length})</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-[#0F172A]">
                {proposal.scope_contract.must_implement.map((m, i) => (
                  <li key={i} className="rounded bg-[#ECFDF5]/60 px-2.5 py-1.5">
                    {m}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#475569]">
                <Ban className="h-4 w-4 text-[#E11D48]" aria-hidden="true" />
                <span>Excluded / Out of Scope</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-[#475569]">
                {proposal.scope_contract.excluded_out_of_scope.map((ex, i) => (
                  <li key={i} className="rounded bg-[#F8FAFC] px-2.5 py-1.5">
                    {ex}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-[#D97706]/30 bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#B45309]">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Open Assumptions ({proposal.scope_contract.open_assumptions.length})</span>
              </div>
              <ul className="mt-3 space-y-1.5 text-xs text-[#0F172A]">
                {proposal.scope_contract.open_assumptions.length > 0 ? (
                  proposal.scope_contract.open_assumptions.map((a, i) => (
                    <li key={i} className="rounded bg-[#FFFBEB] px-2.5 py-1.5">
                      {a}
                    </li>
                  ))
                ) : (
                  <li className="text-[#64748B]">No open assumptions remaining.</li>
                )}
              </ul>
            </div>
          </div>

          {/* Interactive Mermaid Architecture */}
          <MermaidViewer chart={proposal.mermaid_diagram} />

          {/* Tech Stack & Compliance Matrix */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-white lg:col-span-8">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                  Production Technology Stack
                </h3>
              </div>
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[11px] text-[#64748B]">
                    <th className="px-4 py-2.5">Category</th>
                    <th className="px-4 py-2.5">Technology</th>
                    <th className="px-4 py-2.5">Rationale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {proposal.tech_stack.map((item, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 font-semibold text-[#0F172A]">
                        {item.category}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-[#2563EB]">
                        {item.technology_name}
                      </td>
                      <td className="px-4 py-2.5 text-[#475569]">
                        {item.rationale}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-4 lg:col-span-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                <ShieldCheck className="h-4 w-4 text-[#059669]" aria-hidden="true" />
                <span>Compliance &amp; Security</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs text-[#475569]">
                {proposal.compliance_and_security.map((note, idx) => (
                  <li key={idx} className="rounded border border-[#E2E8F0] bg-[#F8FAFC] p-2">
                    {note}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sprint Roadmap & Cost Breakdown */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-lg border border-[#E2E8F0] bg-white p-5 lg:col-span-7">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                Sprint Engineering Roadmap ({proposal.sprint_plan.length} Sprints)
              </h3>
              <div className="mt-4 space-y-3">
                {proposal.sprint_plan.map((sprint) => (
                  <div
                    key={sprint.sprint_number}
                    className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0F172A]">
                        Sprint {sprint.sprint_number}: {sprint.sprint_name}
                      </span>
                      <span className="font-mono text-[11px] text-[#2563EB]">
                        {sprint.duration_weeks}w
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#64748B]">
                      {sprint.core_focus}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#0F172A]">
                      {sprint.deliverables.map((d, idx) => (
                        <li key={idx}>{d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-lg border border-[#CBD5E1] bg-white p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
                  Commercial Investment
                </h3>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#64748B]">Scoped Engineering Effort</dt>
                    <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                      {proposal.cost_breakdown.total_engineering_hours} hrs
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#64748B]">Total Development Estimate</dt>
                    <dd className="font-mono font-semibold text-[#0F172A] tabular-nums">
                      ₹{proposal.cost_breakdown.total_development_cost_inr.toLocaleString()} (~$
                      {proposal.cost_breakdown.total_development_cost_usd.toLocaleString()})
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#64748B]">Milestone Split</dt>
                    <dd className="font-mono text-[#0F172A] tabular-nums">
                      {proposal.commercial_terms.deposit_percentage}% /{" "}
                      {proposal.commercial_terms.milestone_percentage}% /{" "}
                      {proposal.commercial_terms.final_percentage}%
                    </dd>
                  </div>
                </dl>

                <h4 className="mt-4 border-t border-[#E2E8F0] pt-3 font-mono text-[11px] font-semibold uppercase text-[#64748B]">
                  Est. Monthly Cloud Burn: ₹
                  {proposal.cost_breakdown.estimated_cloud_monthly_inr.toLocaleString()}/mo
                </h4>
                <ul className="mt-2 space-y-1 text-xs text-[#475569]">
                  {Object.entries(proposal.cost_breakdown.cloud_cost_items).map(
                    ([service, cost]) => (
                      <li key={service} className="flex justify-between">
                        <span>{service}</span>
                        <span className="font-mono tabular-nums">
                          ₹{cost.toLocaleString()}
                        </span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="flex justify-end">
                <IndustrialButton
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={onContinueToExport}
                >
                  <span>Continue to SOW Export</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </IndustrialButton>
              </div>
            </div>
          </div>
        </>
      )}
    </SlideIn>
  );
}
