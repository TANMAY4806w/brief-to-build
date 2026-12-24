"""
100% Deterministic Offline Heuristic Verifier.
Used when external LLM APIs are unavailable, rate-limited, or unconfigured.
Extracts verbatim spans from raw_text so provenance quote-locking remains 100% exact.
"""

import re
from typing import List, Optional, Tuple
from app.core.vague_detector import detect_vague_terms
from app.schemas.verify import (
    BriefDimension,
    ClientQuestion,
    CompiledBriefData,
    DeliverableChecklistItem,
    ProjectLens,
    RawExtractedItem,
    RawLLMExtraction,
)

_DIMENSION_PATTERNS: List[Tuple[BriefDimension, str, re.Pattern[str], str]] = [
    (
        "deliverables",
        "Requested Platform / Deliverables",
        re.compile(
            r"\b(?:next\.?js|react|fastapi|python|mobile app|web app|dashboard|portal|landing pages?|e-commerce store|figma|api|backend|frontend|app|website|platform)\b",
            re.IGNORECASE,
        ),
        "Client named specific deliverable or platform keywords.",
    ),
    (
        "features",
        "Core Functional Requirements",
        re.compile(
            r"\b(?:auth(?:entication)?|rbac|role-based|stripe|razorpay|checkout|pdf|ocr|csv export|summarization|search|inventory|triage|login|billing|notifications?)\b",
            re.IGNORECASE,
        ),
        "Client specified concrete functional capabilities.",
    ),
    (
        "timeline",
        "Target Timeline / Launch Window",
        re.compile(
            r"\b(?:\d+\s*(?:weeks?|months?|days?)|q[1-4]|next\s+(?:week|friday|monday|month)|deadline|launch)\b",
            re.IGNORECASE,
        ),
        "Timeline or target launch reference found in request.",
    ),
    (
        "constraints_budget",
        "Budget, Scale & Compliance Constraints",
        re.compile(
            r"\b(?:budget|hipaa|gdpr|soc2|pci-dss|aws|gcp|azure|\d+k\s*(?:users|mau|dau)|[$₹€£]\s*\d[\d,]*k?)\b",
            re.IGNORECASE,
        ),
        "Budget, cloud, scale, or compliance constraint mentioned.",
    ),
    (
        "content_ownership",
        "Content & Brand Asset Ownership",
        re.compile(
            r"\b(?:provide\s+(?:our\s+)?(?:brand|logo|copy|content|templates?|assets?)|copywriting|photography|who is writing)\b",
            re.IGNORECASE,
        ),
        "Content or asset ownership mentioned.",
    ),
    (
        "definition_of_done",
        "Acceptance Criteria / Definition of Done",
        re.compile(
            r"\b(?:acceptance criteria|uat|sign-?off|security checklist|test coverage|definition of done)\b",
            re.IGNORECASE,
        ),
        "Acceptance criteria or sign-off condition mentioned.",
    ),
]

_DEFAULT_QUESTIONS: dict[BriefDimension, Tuple[str, str, str]] = {
    "deliverables": (
        "P0",
        "Could you confirm the exact list of deliverables (e.g., web app, mobile app, admin portal, or specific pages)?",
        "Undefined deliverables cause direct scope and effort variance.",
    ),
    "features": (
        "P0",
        "Which core user flows and integrations (auth, payments, third-party APIs) are mandatory for v1?",
        "Core feature boundaries determine engineering sprint count and cost.",
    ),
    "timeline": (
        "P1",
        "What is your target launch date or preferred sprint timeline in weeks?",
        "Concrete dates are required to schedule engineering capacity.",
    ),
    "constraints_budget": (
        "P0",
        "Do you have an approved budget ceiling, preferred cloud provider, or compliance requirements (GDPR/HIPAA/SOC2)?",
        "Budget and compliance constraints dictate architecture and hosting choices.",
    ),
    "content_ownership": (
        "P1",
        "Will your team provide final copy, branding, and media assets, or should we include content production?",
        "Unassigned content ownership is the #1 cause of launch delays.",
    ),
    "definition_of_done": (
        "P2",
        "What acceptance criteria or UAT sign-off process will we use to mark v1 complete?",
        "Shared acceptance criteria prevent post-delivery disputes.",
    ),
}


def _extract_sentence_span(raw_text: str, start: int, end: int) -> str:
    """Extracts the surrounding clause/sentence verbatim from raw_text."""
    left = max(raw_text.rfind(".", 0, start), raw_text.rfind("\n", 0, start))
    clause_start = left + 1 if left != -1 else 0
    right_candidates = [idx for idx in (raw_text.find(".", end), raw_text.find("\n", end)) if idx != -1]
    clause_end = min(right_candidates) + 1 if right_candidates else len(raw_text)
    snippet = raw_text[clause_start:clause_end].strip()
    if len(snippet) > 220:
        snippet = raw_text[max(0, start - 30) : min(len(raw_text), end + 60)].strip()
    return snippet


def run_offline_verification(
    raw_text: str,
    project_lens: ProjectLens = "Auto",
) -> RawLLMExtraction:
    """
    Deterministically extracts confirmed, unclear, and missing items from raw_text
    without any external LLM call.
    """
    vague_hits = detect_vague_terms(raw_text)
    items: List[RawExtractedItem] = []
    questions: List[ClientQuestion] = []
    deliverables_checklist: List[DeliverableChecklistItem] = []
    functional_reqs: List[str] = []

    timeline_str = "To be confirmed"
    constraints_str = "To be confirmed"
    dod_str = "To be confirmed"

    for idx, (dim, label, pattern, reason) in enumerate(_DIMENSION_PATTERNS, start=1):
        matches = list(pattern.finditer(raw_text))
        if not matches:
            items.append(
                RawExtractedItem(
                    id=f"item-{idx}",
                    dimension=dim,
                    label=label,
                    detail="To be confirmed",
                    status="missing",
                    verbatim_quote=None,
                    reason=f"Not specified in client request ({project_lens} lens).",
                )
            )
            prio, q_text, q_reason = _DEFAULT_QUESTIONS[dim]
            questions.append(
                ClientQuestion(
                    id=f"q-{idx}",
                    priority=prio,  # type: ignore[arg-type]
                    dimension=dim,
                    question=q_text,
                    reason=q_reason,
                )
            )
            continue

        first_match = matches[0]
        quote = _extract_sentence_span(raw_text, first_match.start(), first_match.end())
        # Check if any vague term overlaps this quote or if uncertainty markers exist
        has_uncertainty = bool(
            re.search(r"\b(?:not sure|maybe|or|wait|actually)\b", quote, re.IGNORECASE)
        )
        overlaps_vague = any(
            v.term.lower() in quote.lower() for v in vague_hits
        )
        status = "unclear" if (has_uncertainty or overlaps_vague) else "confirmed"

        matched_terms = list(dict.fromkeys(m.group(0) for m in matches))
        detail = f"Mentioned: {', '.join(matched_terms)}" if status == "confirmed" else f"Needs clarification: {quote}"

        items.append(
            RawExtractedItem(
                id=f"item-{idx}",
                dimension=dim,
                label=label,
                detail=detail,
                status=status,
                verbatim_quote=quote,
                reason="Contains subjective/ambiguous qualifiers." if status == "unclear" else reason,
            )
        )

        if status == "unclear":
            prio, q_text, q_reason = _DEFAULT_QUESTIONS[dim]
            questions.append(
                ClientQuestion(
                    id=f"q-{idx}",
                    priority=prio,  # type: ignore[arg-type]
                    dimension=dim,
                    question=q_text,
                    reason=q_reason,
                )
            )

        if dim == "deliverables":
            for d_idx, term in enumerate(matched_terms[:4], start=1):
                deliverables_checklist.append(
                    DeliverableChecklistItem(
                        id=f"del-{d_idx}",
                        item=term,
                        status=status,
                    )
                )
        elif dim == "features" and status == "confirmed":
            functional_reqs.extend(matched_terms[:6])
        elif dim == "timeline" and status == "confirmed":
            timeline_str = quote
        elif dim == "constraints_budget" and status == "confirmed":
            constraints_str = quote
        elif dim == "definition_of_done" and status == "confirmed":
            dod_str = quote

    # Determine project goal only from first confirmed deliverables/features sentence
    confirmed_items = [i for i in items if i.status == "confirmed"]
    project_goal = (
        confirmed_items[0].verbatim_quote
        if confirmed_items and confirmed_items[0].verbatim_quote
        else "To be confirmed"
    )

    if not deliverables_checklist:
        deliverables_checklist.append(
            DeliverableChecklistItem(id="del-1", item="Core Deliverables", status="missing")
        )

    compiled_brief = CompiledBriefData(
        project_goal=project_goal,
        deliverables_checklist=deliverables_checklist,
        functional_requirements=functional_reqs or ["To be confirmed"],
        timeline_milestones=timeline_str,
        constraints_ownership=constraints_str,
        definition_of_done=dod_str,
    )

    return RawLLMExtraction(
        items=items,
        client_questions=questions[:6],
        compiled_brief=compiled_brief,
    )
