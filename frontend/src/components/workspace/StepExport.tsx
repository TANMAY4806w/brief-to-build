"use client";

import { ArrowLeft, Check, Copy, Download, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { SlideIn } from "@/components/ui/MotionPrimitives";
import { exportSowMarkdown } from "@/lib/api";
import type { ArchitectureProposal } from "@/types/brief";
import { MermaidViewer } from "./MermaidViewer";

interface StepExportProps {
  proposal: ArchitectureProposal;
  onBackToArchitect: () => void;
}

export function StepExport({ proposal, onBackToArchitect }: StepExportProps) {
  const [viewMode, setViewMode] = useState<"client" | "internal">("client");
  const [markdown, setMarkdown] = useState<string>("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    exportSowMarkdown(proposal, viewMode)
      .then((res) => {
        if (!cancelled) setMarkdown(res.markdown);
      })
      .catch(() => {
        if (!cancelled) {
          setMarkdown(
            `# Statement of Work — ${proposal.project_name}\n\n${proposal.executive_summary}`
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [proposal, viewMode]);

  const handleCopyMarkdown = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadMd = () => {
    const safeName = proposal.project_name.replace(/[^a-zA-Z0-9_-]+/g, "_");
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `BriefToBuild_${safeName}_SOW.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const costs = proposal.cost_breakdown;
  const terms = proposal.commercial_terms;
  const deposit = Math.round(
    costs.total_development_cost_inr * (terms.deposit_percentage / 100)
  );
  const mid = Math.round(
    costs.total_development_cost_inr * (terms.milestone_percentage / 100)
  );
  const finalAmt = costs.total_development_cost_inr - deposit - mid;

  return (
    <SlideIn direction="up" className="space-y-6">
      {/* Toolbar (hidden in Print/PDF) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#CBD5E1] bg-white p-4">
        <div className="flex items-center gap-3">
          <IndustrialButton
            type="button"
            variant="outline"
            size="sm"
            onClick={onBackToArchitect}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back</span>
          </IndustrialButton>

          <div className="inline-flex rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("client")}
              className={`cursor-pointer rounded px-3 py-1 font-mono text-xs transition-colors ${
                viewMode === "client"
                  ? "bg-white font-semibold text-[#0F172A] shadow-2xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Client-Ready SOW
            </button>
            <button
              type="button"
              onClick={() => setViewMode("internal")}
              className={`cursor-pointer rounded px-3 py-1 font-mono text-xs transition-colors ${
                viewMode === "internal"
                  ? "bg-white font-semibold text-[#0F172A] shadow-2xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              Internal Engineering
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <IndustrialButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void handleCopyMarkdown()}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                <span>Copied .md</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Markdown</span>
              </>
            )}
          </IndustrialButton>

          <IndustrialButton
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDownloadMd}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .md</span>
          </IndustrialButton>

          <IndustrialButton
            type="button"
            variant="primary"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </IndustrialButton>
        </div>
      </div>

      {/* Printable SOW Packet */}
      <article className="print-container space-y-6 rounded-lg border border-[#CBD5E1] bg-white p-8">
        <header className="border-b border-[#E2E8F0] pb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Statement of Work &amp; Solution Blueprint
              </span>
              <h1 className="mt-1 text-2xl font-semibold text-[#0F172A]">
                {proposal.project_name}
              </h1>
              <p className="mt-1 font-mono text-xs text-[#64748B]">
                Industry: {proposal.client_industry} · Lens: {proposal.project_lens} · Generated: {proposal.generated_at}
              </p>
            </div>
            {viewMode === "internal" && proposal.readiness_score !== null && (
              <div className="rounded border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-right font-mono text-xs">
                <div className="text-[#64748B]">Internal Readiness</div>
                <div className="text-base font-semibold text-[#0F172A]">
                  {proposal.readiness_score}%
                </div>
              </div>
            )}
          </div>
        </header>

        <section className="print-break-inside-avoid">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#0F172A]">
            1. Executive Summary
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            {proposal.executive_summary}
          </p>
        </section>

        <section className="print-break-inside-avoid space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#0F172A]">
            2. Verified Scope Contract
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs font-semibold text-[#047857]">
                Must Implement
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#0F172A]">
                {proposal.scope_contract.must_implement.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-xs font-semibold text-[#475569]">
                Excluded / Out of Scope
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#475569]">
                {proposal.scope_contract.excluded_out_of_scope.map((ex, i) => (
                  <li key={i}>{ex}</li>
                ))}
              </ul>
            </div>
          </div>
          {proposal.scope_contract.open_assumptions.length > 0 && (
            <div className="rounded border border-[#D97706]/30 bg-[#FFFBEB] p-3">
              <h3 className="font-mono text-xs font-semibold text-[#B45309]">
                Open Assumptions (Carried Forward Transparently)
              </h3>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[#0F172A]">
                {proposal.scope_contract.open_assumptions.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="print-break-inside-avoid">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[#0F172A]">
            3. Cloud System Architecture
          </h2>
          <MermaidViewer chart={proposal.mermaid_diagram} />
        </section>

        <section className="print-break-inside-avoid">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#0F172A]">
            4. Commercial Investment &amp; Payment Schedule
          </h2>
          <div className="mt-3 overflow-x-auto rounded border border-[#E2E8F0]">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] font-mono text-[11px] text-[#64748B]">
                  <th className="px-3 py-2">Payment Gate</th>
                  <th className="px-3 py-2">Share</th>
                  <th className="px-3 py-2">Amount (INR)</th>
                  <th className="px-3 py-2">Trigger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                <tr>
                  <td className="px-3 py-2 font-medium text-[#0F172A]">1. Upfront Deposit</td>
                  <td className="px-3 py-2 font-mono">{terms.deposit_percentage}%</td>
                  <td className="px-3 py-2 font-mono">₹{deposit.toLocaleString()}</td>
                  <td className="px-3 py-2 text-[#475569]">Kickoff &amp; repo provisioning</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-[#0F172A]">2. Mid-Point Milestone</td>
                  <td className="px-3 py-2 font-mono">{terms.milestone_percentage}%</td>
                  <td className="px-3 py-2 font-mono">₹{mid.toLocaleString()}</td>
                  <td className="px-3 py-2 text-[#475569]">Core API &amp; UI demo</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-medium text-[#0F172A]">3. Final Delivery</td>
                  <td className="px-3 py-2 font-mono">{terms.final_percentage}%</td>
                  <td className="px-3 py-2 font-mono">₹{finalAmt.toLocaleString()}</td>
                  <td className="px-3 py-2 text-[#475569]">Staging sign-off &amp; launch</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-2 font-mono text-xs text-[#64748B]">
            Total Scoped Effort: {costs.total_engineering_hours} hrs · Total Development: ₹
            {costs.total_development_cost_inr.toLocaleString()} · Est. Monthly Cloud Burn: ₹
            {costs.estimated_cloud_monthly_inr.toLocaleString()}/mo
          </p>
        </section>

        {viewMode === "internal" && (
          <section className="no-print border-t border-[#E2E8F0] pt-4">
            <h3 className="font-mono text-xs font-semibold uppercase text-[#64748B]">
              Raw Exported Markdown Preview
            </h3>
            <pre className="mt-2 max-h-64 overflow-auto rounded border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-[11px] text-[#0F172A]">
              {markdown}
            </pre>
          </section>
        )}
      </article>
    </SlideIn>
  );
}
