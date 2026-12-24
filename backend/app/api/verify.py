"""Step 2: Zero-Assumption Discovery Gate verification endpoint."""

import uuid
from fastapi import APIRouter, HTTPException, Request
from app.core.gate import apply_provenance_gate
from app.core.rate_limiter import SlidingWindowRateLimiter
from app.core.readiness import compute_readiness_score
from app.schemas.verify import VerifyRequest, VerifyResponse
from app.services.llm_chain import extract_brief_with_fallback

router = APIRouter(prefix="/api", tags=["Discovery Gate"])
_limiter = SlidingWindowRateLimiter(max_requests=30, window_seconds=60)


@router.post("/verify", response_model=VerifyResponse)
def verify_brief(payload: VerifyRequest, request: Request):
    """
    Extracts claims from raw client input, runs deterministic [start_offset, end_offset]
    quote-locking, detects vague qualifiers, and computes the 6-dimension Readiness Score.
    """
    client_ip = request.client.host if request.client else "local"
    if _limiter.is_limited(client_ip):
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please wait a minute and try again.",
        )

    extraction, provider_used, latency_ms = extract_brief_with_fallback(
        payload.raw_text, payload.project_lens
    )
    items, vague_hits, compiled_brief = apply_provenance_gate(
        payload.raw_text, extraction
    )
    score, band, dim_scores = compute_readiness_score(items)

    return VerifyResponse(
        request_id=str(uuid.uuid4()),
        raw_text=payload.raw_text,
        project_lens=payload.project_lens,
        provider_used=provider_used,
        latency_ms=latency_ms,
        readiness_score=score,
        readiness_band=band,
        dimension_scores=dim_scores,
        items=items,
        vague_hits=vague_hits,
        client_questions=extraction.client_questions,
        compiled_brief=compiled_brief,
    )
