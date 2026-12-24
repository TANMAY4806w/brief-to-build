"""
Zero-Assumption Provenance Gate.
Verifies every Confirmed/Unclear quote against `raw_text`, auto-downgrades unverified
Confirmed claims to Unclear, locks Missing items to "To be confirmed", and guarantees
all 6 core dimensions are represented.
"""

from typing import Dict, List, Optional, Tuple
from app.schemas.verify import (
    BriefDimension,
    CompiledBriefData,
    DeliverableChecklistItem,
    RawLLMExtraction,
    VagueTermHit,
    VerifiedItem,
)
from .matcher import verify_quote_span
from .readiness import ALL_DIMENSIONS
from .vague_detector import detect_vague_terms

DIMENSION_LABELS: Dict[BriefDimension, str] = {
    "deliverables": "Deliverables & Pages",
    "features": "Core Functional Features",
    "timeline": "Timeline & Target Deadline",
    "constraints_budget": "Budget & Technical Constraints",
    "content_ownership": "Content & Asset Ownership",
    "definition_of_done": "Definition of Done / Acceptance Criteria",
}


def _find_overlapping_vague_terms(
    start_offset: Optional[int],
    end_offset: Optional[int],
    vague_hits: List[VagueTermHit],
) -> List[str]:
    if start_offset is None or end_offset is None:
        return []
    return [
        v.term
        for v in vague_hits
        if v.start_offset < end_offset and v.end_offset > start_offset
    ]


def apply_provenance_gate(
    raw_text: str,
    extraction: RawLLMExtraction,
) -> Tuple[List[VerifiedItem], List[VagueTermHit], CompiledBriefData]:
    """
    Enforces BriefToBuild's zero-assumption contract on raw LLM or heuristic extractions.
    """
    vague_hits = detect_vague_terms(raw_text)
    verified_items: List[VerifiedItem] = []

    for item in extraction.items:
        if item.status == "missing":
            verified_items.append(
                VerifiedItem(
                    id=item.id,
                    dimension=item.dimension,
                    label=item.label,
                    detail="To be confirmed",
                    status="missing",
                    verbatim_quote=None,
                    reason=item.reason or "Not specified in the client request.",
                    start_offset=None,
                    end_offset=None,
                    unverified_citation=False,
                    vague_terms=[],
                    user_confirmed=False,
                )
            )
            continue

        match = verify_quote_span(raw_text, item.verbatim_quote)
        unverified_citation = not match.matched
        final_status = (
            "unclear"
            if (item.status == "confirmed" and unverified_citation)
            else item.status
        )
        overlapping_vague = _find_overlapping_vague_terms(
            match.start_offset, match.end_offset, vague_hits
        )

        reason = item.reason or ""
        if unverified_citation:
            note = "[Auto-downgraded: quote not found verbatim in original request]"
            reason = f"{reason} {note}".strip()

        verified_items.append(
            VerifiedItem(
                id=item.id,
                dimension=item.dimension,
                label=item.label,
                detail=item.detail,
                status=final_status,
                verbatim_quote=item.verbatim_quote if match.matched else None,
                reason=reason or None,
                start_offset=match.start_offset,
                end_offset=match.end_offset,
                unverified_citation=unverified_citation,
                vague_terms=overlapping_vague,
                user_confirmed=False,
            )
        )

    # Ensure every core dimension has at least one entry
    present_dims = {i.dimension for i in verified_items}
    for dim in ALL_DIMENSIONS:
        if dim not in present_dims:
            verified_items.append(
                VerifiedItem(
                    id=f"missing-{dim}",
                    dimension=dim,
                    label=DIMENSION_LABELS[dim],
                    detail="To be confirmed",
                    status="missing",
                    verbatim_quote=None,
                    reason="Not mentioned in the original client request.",
                    start_offset=None,
                    end_offset=None,
                    unverified_citation=False,
                    vague_terms=[],
                    user_confirmed=False,
                )
            )

    def safe_field(val: Optional[str]) -> str:
        return val.strip() if val and val.strip() else "To be confirmed"

    checklist = [
        DeliverableChecklistItem(
            id=d.id,
            item=f"{d.item} (To be confirmed)" if d.status == "missing" and "to be confirmed" not in d.item.lower() else d.item,
            status=d.status,
            user_confirmed=False,
        )
        for d in extraction.compiled_brief.deliverables_checklist
    ]

    func_reqs = [
        r.strip()
        for r in extraction.compiled_brief.functional_requirements
        if r and r.strip()
    ] or ["To be confirmed"]

    compiled_brief = CompiledBriefData(
        project_goal=safe_field(extraction.compiled_brief.project_goal),
        deliverables_checklist=checklist,
        functional_requirements=func_reqs,
        timeline_milestones=safe_field(extraction.compiled_brief.timeline_milestones),
        constraints_ownership=safe_field(extraction.compiled_brief.constraints_ownership),
        definition_of_done=safe_field(extraction.compiled_brief.definition_of_done),
    )

    return verified_items, vague_hits, compiled_brief
