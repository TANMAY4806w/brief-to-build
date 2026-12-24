"""
Algorithmic 6-dimension Scope Readiness Score (0-100%).
"""

from typing import Dict, List, Tuple
from app.schemas.verify import BriefDimension, ReadinessBand, VerifiedItem

ALL_DIMENSIONS: List[BriefDimension] = [
    "deliverables",
    "features",
    "timeline",
    "constraints_budget",
    "content_ownership",
    "definition_of_done",
]


def compute_readiness_score(
    items: List[VerifiedItem],
) -> Tuple[int, ReadinessBand, Dict[str, float]]:
    """
    Computes a deterministic 0-100 Scope Readiness Score across the 6 core brief dimensions.
    Per dimension:
      - All confirmed (or user_confirmed): 1.0
      - Mixed confirmed + unclear/missing: 0.65
      - Unclear only: 0.4
      - Missing / absent: 0.0
    Band thresholds (per PRD FR-2.4):
      - >= 75: "Ready to Quote"
      - 45..74: "Clarify First"
      - < 45: "High Risk"
    """
    total = 0.0
    dimension_scores: Dict[str, float] = {}

    for dim in ALL_DIMENSIONS:
        dim_items = [item for item in items if item.dimension == dim]
        if not dim_items:
            dim_score = 0.0
        else:
            has_confirmed = any(i.status == "confirmed" or i.user_confirmed for i in dim_items)
            has_unclear = any(i.status == "unclear" and not i.user_confirmed for i in dim_items)
            all_missing = all(i.status == "missing" and not i.user_confirmed for i in dim_items)

            if all_missing:
                dim_score = 0.0
            elif has_confirmed and not has_unclear:
                dim_score = 1.0
            elif has_confirmed and has_unclear:
                dim_score = 0.65
            else:
                dim_score = 0.4

        dimension_scores[dim] = round(dim_score * 100, 1)
        total += dim_score

    score = round((total / len(ALL_DIMENSIONS)) * 100)
    if score >= 75:
        band: ReadinessBand = "Ready to Quote"
    elif score >= 45:
        band = "Clarify First"
    else:
        band = "High Risk"

    return score, band, dimension_scores
