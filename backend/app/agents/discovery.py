"""
Agent 1: Discovery & Scope Contract Builder.
Separates Must Implement (confirmed), Excluded / Out of Scope, and Open Assumptions
from Step 2's verified analysis so nothing is silently assumed.
"""

from typing import List
from app.schemas.synthesize import ScopeContract, SynthesizeRequest


def build_scope_contract(req: SynthesizeRequest) -> ScopeContract:
    must_implement: List[str] = []
    excluded: List[str] = [
        "Native desktop applications or unrequested hardware integrations",
        "Third-party paid SaaS subscriptions or licensing fees",
        "Post-launch feature additions outside signed sprint milestones",
    ]
    open_assumptions: List[str] = []

    if req.verified_analysis:
        for item in req.verified_analysis.items:
            if item.status == "confirmed" or item.user_confirmed:
                must_implement.append(f"[{item.dimension}] {item.label}: {item.detail}")
            elif item.status == "unclear":
                open_assumptions.append(
                    f"Unclear ({item.label}): {item.detail} — requires client confirmation before Sprint 1."
                )
            elif item.status == "missing":
                open_assumptions.append(
                    f"Missing ({item.label}): To be confirmed during kickoff workshop."
                )

    if not must_implement:
        must_implement.append(f"Core {req.project_lens} implementation: {req.vision_description[:160]}")

    return ScopeContract(
        must_implement=must_implement,
        excluded_out_of_scope=excluded,
        open_assumptions=open_assumptions,
    )
