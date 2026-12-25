"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MessageSquarePlus,
  ShieldAlert,
} from "lucide-react";
import { useState } from "react";
import { IndustrialButton } from "@/components/ui/IndustrialButton";
import { SlideIn } from "@/components/ui/MotionPrimitives";
import { formatClientQuestionsMessage } from "@/lib/workspaceUtils";
import type { ToneStyle, VerifiedItem, VerifyResponse } from "@/types/brief";
import { ProvenanceSourcePane } from "./ProvenanceSourcePane";
import { ReadinessGauge } from "./ReadinessGauge";

interface StepDiscoveryProps {
  analysis: VerifyResponse;
  proceedWithAssumptions: boolean;
  isResolving: boolean;
  onToggleProceed: (val: boolean) => void;
  onResolveInline: (itemId: string, resolvedDetail: string) => Promise<void>;
  onResolveReply: (replyText: string) => Promise<void>;
  onContinueToStep3: () => void;
}

const STATUS_BADGE: Record<
  VerifiedItem["status"],
  { label: string; cls: string }
> = {
  confirmed: {
    label: "Confirmed",
    cls: "border-[#059669]/30 bg-[#ECFDF5] text-[#047857]",
  },
  unclear: {
    label: "Unclear",
    cls: "border-[#D97706]/30 bg-[#FFFBEB] text-[#B45309]",
  },
  missing: {
    label: "Missing",
    cls: "border-[#E11D48]/30 bg-[#FFF1F2] text-[#BE123C]",
  },
};

export function StepDiscovery({
  analysis,
  proceedWithAssumptions,
  isResolving,
  onToggleProceed,
  onResolveInline,
  onResolveReply,
  onContinueToStep3,
}: StepDiscoveryProps) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    analysis.items[0]?.id ?? null
  );
  const [inlineDrafts, setInlineDrafts] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tone, setTone] = useState<ToneStyle>("concise");
  const [copied, setCopied] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");

  const selectedItem =
    analysis.items.find((i) => i.id === selectedItemId) ?? null;

  const isGateBlocked =
    analysis.readiness_score < 75 && !proceedWithAssumptions;

  const formattedQuestions = formatClientQuestionsMessage(
    analysis.client_questions,
    tone
  );

  const handleCopyQuestions = async () => {
    await navigator.clipboard.writeText(formattedQuestions);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim()) return;
    await onResolveReply(replyText.trim());
    setReplyText("");
    setReplyOpen(false);
  };

  return (
    <SlideIn direction="up" className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Pane: Immutable Source Log */}
        <div className="lg:col-span-5">
          <ProvenanceSourcePane
            rawText={analysis.raw_text}
            selectedItem={selectedItem}
            vagueHits={analysis.vague_hits}
          />
        </div>

        {/* Right Pane: Readiness + Triage Cards + Questions */}
        <div className="space-y-6 lg:col-span-7">
          <ReadinessGauge
            score={analysis.readiness_score}
            band={analysis.readiness_band}
            dimensionScores={analysis.dimension_scores}
            providerUsed={analysis.provider_used}
            latencyMs={analysis.latency_ms}
          />

          {/* Triage Cards */}
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Verified Scope Triage ({analysis.items.length} items)
              </h2>
              <button
                type="button"
                onClick={() => setReplyOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#2563EB] hover:bg-white"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                <span>Paste Client Reply</span>
              </button>
            </div>

            <AnimatePresence>
              {replyOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 rounded-md border border-[#2563EB]/30 bg-[#F8FAFC] p-3.5">
                    <label
                      htmlFor="client-reply-input"
                      className="block text-xs font-semibold text-[#0F172A]"
                    >
                      Paste Follow-Up Client Reply
                    </label>
                    <textarea
                      id="client-reply-input"
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="e.g., Launch is 8 weeks from Monday, budget is $18,000, and we will provide all brand copy."
                      className="mt-2 w-full rounded border border-[#CBD5E1] bg-white p-2.5 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <IndustrialButton
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setReplyOpen(false)}
                      >
                        Cancel
                      </IndustrialButton>
                      <IndustrialButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={!replyText.trim() || isResolving}
                        onClick={() => void handleSubmitReply()}
                      >
                        {isResolving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <span>Merge Reply &amp; Re-Score</span>
                        )}
                      </IndustrialButton>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-4 space-y-2.5">
              {analysis.items.map((item) => {
                const badge = STATUS_BADGE[item.status];
                const isSelected = item.id === selectedItemId;
                const isEditing = editingId === item.id;

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItemId(item.id)}
                    className={`cursor-pointer rounded-md border p-3.5 transition-colors ${
                      isSelected
                        ? "border-[#2563EB] bg-[#F8FAFC]"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] uppercase text-[#64748B]">
                          {item.dimension}
                        </span>
                        <span className="text-xs font-semibold text-[#0F172A]">
                          {item.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {item.user_confirmed && (
                          <span className="rounded border border-[#2563EB]/30 bg-[#EFF6FF] px-1.5 py-0.5 font-mono text-[10px] text-[#1D4ED8]">
                            User-Confirmed
                          </span>
                        )}
                        <span
                          className={`rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                      </div>
                    </div>

                    <p className="mt-1.5 text-xs text-[#0F172A]">
                      {item.detail}
                    </p>

                    {item.verbatim_quote && (
                      <p className="mt-1.5 rounded bg-[#F1F5F9] px-2 py-1 font-mono text-[11px] text-[#475569]">
                        &ldquo;{item.verbatim_quote}&rdquo;
                      </p>
                    )}

                    {item.unverified_citation && (
                      <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#B45309]">
                        <ShieldAlert className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>Auto-downgraded: quote not found verbatim.</span>
                      </p>
                    )}

                    {item.status !== "confirmed" && !item.user_confirmed && (
                      <div
                        className="mt-2.5 border-t border-[#E2E8F0] pt-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isEditing ? (
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                              type="text"
                              value={inlineDrafts[item.id] ?? ""}
                              onChange={(e) =>
                                setInlineDrafts((prev) => ({
                                  ...prev,
                                  [item.id]: e.target.value,
                                }))
                              }
                              placeholder="Enter confirmed client decision..."
                              className="flex-1 rounded border border-[#CBD5E1] bg-white px-2.5 py-1 text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                            />
                            <div className="flex gap-1.5">
                              <IndustrialButton
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={
                                  !(inlineDrafts[item.id] ?? "").trim() ||
                                  isResolving
                                }
                                onClick={async () => {
                                  await onResolveInline(
                                    item.id,
                                    (inlineDrafts[item.id] ?? "").trim()
                                  );
                                  setEditingId(null);
                                }}
                              >
                                Save
                              </IndustrialButton>
                              <IndustrialButton
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setEditingId(null)}
                              >
                                Cancel
                              </IndustrialButton>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setEditingId(item.id)}
                            className="cursor-pointer font-mono text-[11px] font-medium text-[#2563EB] hover:underline"
                          >
                            + Resolve inline as User-Confirmed
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Prioritised Client Questions */}
          <div className="rounded-lg border border-[#E2E8F0] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Client Clarification Message ({analysis.client_questions.length})
                </h2>
                <p className="text-xs text-[#64748B]">
                  Choose a tone and copy to WhatsApp or email.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-md border border-[#CBD5E1] bg-[#F8FAFC] p-0.5">
                  {(["concise", "friendly", "formal"] as ToneStyle[]).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTone(t)}
                      className={`cursor-pointer rounded px-2.5 py-1 font-mono text-[11px] capitalize transition-colors ${
                        tone === t
                          ? "bg-white font-semibold text-[#0F172A] shadow-2xs"
                          : "text-[#64748B] hover:text-[#0F172A]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <IndustrialButton
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopyQuestions()}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </IndustrialButton>
              </div>
            </div>

            <pre className="mt-3 overflow-x-auto rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#0F172A]">
              {formattedQuestions}
            </pre>
          </div>

          {/* 75% Scope Gate Bar */}
          <div className="rounded-lg border border-[#CBD5E1] bg-white p-5">
            {analysis.readiness_score < 75 ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#0F172A]">
                      Scope Gate: Clarify First ({analysis.readiness_score}% &lt; 75%)
                    </p>
                    <label className="mt-1.5 flex cursor-pointer items-center gap-2 text-xs text-[#475569]">
                      <input
                        type="checkbox"
                        checked={proceedWithAssumptions}
                        onChange={(e) => onToggleProceed(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-[#CBD5E1] text-[#2563EB]"
                      />
                      <span>
                        Proceed with Recorded Assumptions (carry open items into Scope Contract)
                      </span>
                    </label>
                  </div>
                </div>

                <IndustrialButton
                  type="button"
                  variant="primary"
                  size="md"
                  disabled={isGateBlocked}
                  onClick={onContinueToStep3}
                >
                  <span>Architect &amp; Estimate</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </IndustrialButton>
              </div>
            ) : (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-[#047857]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Scope Readiness cleared ({analysis.readiness_score}% ≥ 75%). Ready for architecture synthesis.
                  </span>
                </div>
                <IndustrialButton
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={onContinueToStep3}
                >
                  <span>Architect &amp; Estimate</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </IndustrialButton>
              </div>
            )}
          </div>
        </div>
      </div>
    </SlideIn>
  );
}
