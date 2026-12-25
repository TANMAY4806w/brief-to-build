"use client";

import { Lock, ShieldAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { sliceHighlightedText } from "@/lib/workspaceUtils";
import type { VagueTermHit, VerifiedItem } from "@/types/brief";

interface ProvenanceSourcePaneProps {
  rawText: string;
  selectedItem: VerifiedItem | null;
  vagueHits: VagueTermHit[];
}

export function ProvenanceSourcePane({
  rawText,
  selectedItem,
  vagueHits,
}: ProvenanceSourcePaneProps) {
  const highlightRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [selectedItem?.id]);

  const segments = sliceHighlightedText(
    rawText,
    selectedItem?.start_offset ?? null,
    selectedItem?.end_offset ?? null
  );

  return (
    <div className="flex h-full flex-col rounded-lg border border-[#CBD5E1] bg-white">
      <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
        <div className="flex items-center gap-2">
          <Lock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
            Immutable Source Log
          </h2>
        </div>
        {selectedItem?.start_offset !== null &&
        selectedItem?.start_offset !== undefined ? (
          <span className="rounded border border-[#2563EB]/30 bg-[#EFF6FF] px-2 py-0.5 font-mono text-[10px] text-[#1D4ED8] tabular-nums">
            Span [{selectedItem.start_offset}..{selectedItem.end_offset}]
          </span>
        ) : (
          <span className="font-mono text-[10px] text-[#64748B]">
            Click a card to highlight span
          </span>
        )}
      </div>

      <div className="max-h-[480px] flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#0F172A]">
        {segments.map((seg, idx) =>
          seg.highlight === "selected" ? (
            <mark
              key={idx}
              ref={highlightRef}
              className="rounded bg-[#DBEAFE] px-0.5 text-[#0F172A] ring-1 ring-[#2563EB]"
            >
              {seg.text}
            </mark>
          ) : (
            <span key={idx}>{seg.text}</span>
          )
        )}
      </div>

      <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#0F172A]">
          <ShieldAlert className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
          <span>Vague Qualifiers Detected ({vagueHits.length})</span>
        </div>
        {vagueHits.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {vagueHits.map((hit, idx) => (
              <li
                key={`${hit.term}-${idx}`}
                title={hit.reason}
                className="rounded border border-[#D97706]/30 bg-[#FFFBEB] px-2 py-0.5 font-mono text-[11px] text-[#B45309]"
              >
                &ldquo;{hit.term}&rdquo; [{hit.start_offset}..{hit.end_offset}]
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-[11px] text-[#64748B]">
            No subjective qualifiers flagged by the lexicon.
          </p>
        )}
      </div>
    </div>
  );
}
