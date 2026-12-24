"""
Deterministic vague-term lexicon detector.
Scans raw client text for subjective qualifiers and returns exact character-offset hits.
"""

import re
from typing import List, Tuple
from app.schemas.verify import VagueTermHit

_VAGUE_LEXICON: List[Tuple[re.Pattern[str], str]] = [
    (re.compile(r"\bmodern\b", re.IGNORECASE), "Subjective design style; needs reference URLs or brand guidelines."),
    (re.compile(r"\bsimple\b", re.IGNORECASE), "Ambiguous scope; specify exact pages, flows, or features."),
    (re.compile(r"\bclean\b", re.IGNORECASE), "Subjective UI preference; clarify layout/design expectations."),
    (re.compile(r"\basap\b", re.IGNORECASE), "No concrete deadline; confirm an exact target launch date."),
    (re.compile(r"\bquickly\b", re.IGNORECASE), "No concrete timeline; confirm target delivery date or sprint length."),
    (re.compile(r"\bfast\b", re.IGNORECASE), "Ambiguous speed/timeline expectation; clarify target date or performance metric."),
    (re.compile(r"\bsoon\b", re.IGNORECASE), "Unbounded timeline; ask for a specific target date."),
    (re.compile(r"\baffordable\b", re.IGNORECASE), "No budget range stated; confirm an explicit budget ceiling."),
    (re.compile(r"\buser-friendly\b", re.IGNORECASE), "Subjective UX goal; define key user journeys or accessibility targets."),
    (re.compile(r"\bmobile-friendly\b", re.IGNORECASE), "Clarify responsive breakpoints or mobile-first priorities."),
    (re.compile(r"\bseamless\b", re.IGNORECASE), "Vague integration/UX expectation; specify exact systems or flows."),
    (re.compile(r"\bscalable\b", re.IGNORECASE), "Undefined scale target; clarify expected traffic or user volume."),
    (re.compile(r"\bminimal\b", re.IGNORECASE), "Ambiguous scope; confirm which features are must-have vs. excluded."),
    (re.compile(r"\betc\.?", re.IGNORECASE), "Open-ended list; ask the client to enumerate all remaining items."),
    (re.compile(r"\baround\s+[\d$₹€£,]+k?\b", re.IGNORECASE), "Approximate budget/estimate; confirm whether fixed or flexible."),
    (re.compile(r"\blike\s+[A-Z][a-zA-Z0-9]+\b"), "Reference-product comparison ('like X') hides specific feature expectations."),
]


def detect_vague_terms(raw_text: str) -> List[VagueTermHit]:
    """
    Deterministically scans `raw_text` for common ambiguous qualifiers and returns
    exact character-offset hits sorted by start_offset.
    """
    hits: List[VagueTermHit] = []
    for pattern, reason in _VAGUE_LEXICON:
        for match in pattern.finditer(raw_text):
            hits.append(
                VagueTermHit(
                    term=match.group(0),
                    start_offset=match.start(),
                    end_offset=match.end(),
                    reason=reason,
                )
            )
    hits.sort(key=lambda h: h.start_offset)
    return hits
