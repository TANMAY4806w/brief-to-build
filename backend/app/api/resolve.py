"""Step 2 Multi-Turn Resolution endpoint."""

from fastapi import APIRouter, HTTPException, Request
from app.core.rate_limiter import SlidingWindowRateLimiter
from app.core.resolver import resolve_brief_turn
from app.schemas.verify import ResolveRequest, VerifyResponse

router = APIRouter(prefix="/api", tags=["Discovery Gate"])
_limiter = SlidingWindowRateLimiter(max_requests=30, window_seconds=60)


@router.post("/resolve", response_model=VerifyResponse)
def resolve_brief(payload: ResolveRequest, request: Request):
    """
    Merges inline User-Confirmed resolutions and/or a pasted client reply into
    the previous discovery state, preserving unanswered Turn-0 questions and
    monotonically updating the Readiness Score.
    """
    client_ip = request.client.host if request.client else "local"
    if _limiter.is_limited(client_ip):
        raise HTTPException(
            status_code=429,
            detail="Rate limit exceeded. Please wait a minute and try again.",
        )

    if not payload.client_reply and not payload.inline_resolutions:
        raise HTTPException(
            status_code=400,
            detail="Provide either a client_reply or at least one inline_resolution.",
        )

    return resolve_brief_turn(payload)
