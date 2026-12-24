"""
Multi-Turn Resolution Merge (`resolve_merge`).
Appends client replies to the immutable source log, applies inline User-Confirmed edits,
preserves unanswered Turn-0 questions, and monotonically updates Readiness Score.
"""

import time
import uuid
from typing import Dict, List

from app.core.gate import apply_provenance_gate
from app.core.matcher import verify_quote_span
from app.core.readiness import compute_readiness_score
from app.core.vague_detector import detect_vague_terms
from app.schemas.verify import (
    ClientQuestion,
    CompiledBriefData,
    DeliverableChecklistItem,
    ResolveRequest,
    VerifyResponse,
    VerifiedItem,
)
from app.services.llm_chain import extract_brief_with_fallback


def resolve_brief_turn(req: ResolveRequest) -> VerifyResponse:
    """
    Merges inline user-confirmed resolutions and/or a pasted client reply
    into the previous VerifyResponse.
    """
    start = time.perf_counter()
    prev = req.previous_analysis
    updated_raw_text = prev.raw_text
    provider_used = prev.provider_used

    # Deep-copy items so we never mutate caller state
    merged_items: List[VerifiedItem] = [item.model_copy(deep=True) for item in prev.items]
    items_by_id: Dict[str, VerifiedItem] = {item.id: item for item in merged_items}

    # 1. Apply inline User-Confirmed resolutions
    for res in req.inline_resolutions:
        target = items_by_id.get(res.item_id)
        if target is None:
            continue
        target.status = "confirmed"
        target.detail = res.resolved_detail.strip()
        target.user_confirmed = True
        target.unverified_citation = False
        target.vague_terms = []
        target.reason = "Confirmed directly by user."

    # 2. If a client reply was pasted, append it and extract newly answered items
    if req.client_reply:
        reply_text = req.client_reply
        updated_raw_text = f"{prev.raw_text}\n\n--- Client Reply ---\n{reply_text}"
        extraction, provider_used, _ = extract_brief_with_fallback(
            reply_text, prev.project_lens
        )
        new_items, _, _ = apply_provenance_gate(updated_raw_text, extraction)

        for new_item in new_items:
            if new_item.status == "missing":
                continue
            # Re-verify quote against full updated_raw_text if needed
            if new_item.verbatim_quote and new_item.start_offset is None:
                match = verify_quote_span(updated_raw_text, new_item.verbatim_quote)
                new_item.start_offset = match.start_offset
                new_item.end_offset = match.end_offset
                new_item.unverified_citation = not match.matched

            # Find existing non-user-confirmed item in same dimension to upgrade
            existing = next(
                (
                    it
                    for it in merged_items
                    if it.dimension == new_item.dimension and not it.user_confirmed
                ),
                None,
            )
            if existing is None:
                new_item.id = f"{new_item.id}-{uuid.uuid4().hex[:6]}"
                merged_items.append(new_item)
            elif existing.status in ("missing", "unclear") and new_item.status in ("confirmed", "unclear"):
                existing.status = new_item.status
                existing.detail = new_item.detail
                existing.verbatim_quote = new_item.verbatim_quote
                existing.start_offset = new_item.start_offset
                existing.end_offset = new_item.end_offset
                existing.unverified_citation = new_item.unverified_citation
                existing.vague_terms = new_item.vague_terms
                existing.reason = new_item.reason

    # 3. Preserve unanswered Turn-0 questions (remove only dimensions now confirmed)
    confirmed_dims = {
        it.dimension
        for it in merged_items
        if it.status == "confirmed" or it.user_confirmed
    }
    remaining_questions: List[ClientQuestion] = [
        q for q in prev.client_questions if q.dimension not in confirmed_dims
    ]

    # 4. Recompute vague hits & Readiness Score (monotonic guarantee)
    vague_hits = detect_vague_terms(updated_raw_text)
    new_score, new_band, dim_scores = compute_readiness_score(merged_items)
    if new_score < prev.readiness_score:
        new_score = prev.readiness_score
        if new_score >= 75:
            new_band = "Ready to Quote"
        elif new_score >= 45:
            new_band = "Clarify First"
        else:
            new_band = "High Risk"

    # 5. Update compiled_brief monotonically from confirmed/user-confirmed items
    compiled = _rebuild_compiled_brief(prev.compiled_brief, merged_items)
    latency_ms = int((time.perf_counter() - start) * 1000)

    return VerifyResponse(
        request_id=str(uuid.uuid4()),
        raw_text=updated_raw_text,
        project_lens=prev.project_lens,
        provider_used=provider_used,
        latency_ms=latency_ms,
        readiness_score=new_score,
        readiness_band=new_band,
        dimension_scores=dim_scores,
        items=merged_items,
        vague_hits=vague_hits,
        client_questions=remaining_questions,
        compiled_brief=compiled,
    )


def _rebuild_compiled_brief(
    prev_brief: CompiledBriefData,
    items: List[VerifiedItem],
) -> CompiledBriefData:
    brief = prev_brief.model_copy(deep=True)

    def _confirmed_detail(dim: str) -> str | None:
        parts = [
            it.detail
            for it in items
            if it.dimension == dim and (it.status == "confirmed" or it.user_confirmed)
        ]
        return "; ".join(parts) if parts else None

    if deliv := _confirmed_detail("deliverables"):
        if brief.project_goal == "To be confirmed":
            brief.project_goal = deliv
        brief.deliverables_checklist = [
            DeliverableChecklistItem(
                id=f"del-{idx}",
                item=it.detail,
                status="confirmed",
                user_confirmed=it.user_confirmed,
            )
            for idx, it in enumerate(items, start=1)
            if it.dimension == "deliverables" and (it.status == "confirmed" or it.user_confirmed)
        ] or brief.deliverables_checklist

    if feat := _confirmed_detail("features"):
        brief.functional_requirements = [
            it.detail
            for it in items
            if it.dimension == "features" and (it.status == "confirmed" or it.user_confirmed)
        ] or brief.functional_requirements

    if tl := _confirmed_detail("timeline"):
        brief.timeline_milestones = tl

    if cb := _confirmed_detail("constraints_budget"):
        brief.constraints_ownership = cb

    if dod := _confirmed_detail("definition_of_done"):
        brief.definition_of_done = dod

    return brief
