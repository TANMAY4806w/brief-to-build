"""Step 3 & Step 4: Architecture Synthesis & SOW Export endpoints."""

from fastapi import APIRouter, HTTPException, Request
from app.agents.architect import generate_full_proposal
from app.agents.sow_exporter import export_proposal_markdown
from app.core.rate_limiter import SlidingWindowRateLimiter
from app.schemas.synthesize import (
    ArchitectureProposal,
    ExportSOWRequest,
    SynthesizeRequest,
)

router = APIRouter(prefix="/api", tags=["Architecture & SOW"])
_limiter = SlidingWindowRateLimiter(max_requests=20, window_seconds=60)


@router.post("/synthesize", response_model=ArchitectureProposal)
def synthesize_proposal(payload: SynthesizeRequest, request: Request):
    """
    Synthesizes Scope Contract, high-contrast Mermaid architecture, tech stack,
    sprint roadmap, and commercial cost estimate from verified client scope.
    """
    client_ip = request.client.host if request.client else "local"
    if _limiter.is_limited(client_ip):
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please wait a minute and try again.",
        )

    if (
        payload.verified_analysis is not None
        and payload.verified_analysis.readiness_score < 75
        and not payload.proceed_with_assumptions
    ):
        raise HTTPException(
            status_code=422,
            detail=(
                f"Scope Readiness Score is {payload.verified_analysis.readiness_score}% (< 75%). "
                "Clarify open items or set proceed_with_assumptions=true to generate a draft SOW."
            ),
        )

    return generate_full_proposal(payload)


@router.post("/export-sow")
def export_sow(payload: ExportSOWRequest):
    """Exports the ArchitectureProposal as Client-Ready or Internal Engineering Markdown."""
    markdown = export_proposal_markdown(payload.proposal, view_mode=payload.view_mode)
    return {"markdown": markdown, "view_mode": payload.view_mode}
