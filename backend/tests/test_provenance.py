"""
Unit tests for deterministic provenance: quote-matcher, vague-term detector,
6-dimension readiness scoring, provenance gate, and multi-turn resolve merge.
"""

from app.core.gate import apply_provenance_gate
from app.core.matcher import verify_quote_span
from app.core.readiness import compute_readiness_score
from app.core.resolver import resolve_brief_turn
from app.core.vague_detector import detect_vague_terms
from app.schemas.verify import (
    ClientQuestion,
    CompiledBriefData,
    DeliverableChecklistItem,
    InlineResolution,
    RawExtractedItem,
    RawLLMExtraction,
    ResolveRequest,
    VerifyResponse,
    VerifiedItem,
)


def test_quote_matcher_exact_and_case_insensitive():
    raw = "We need a Next.js dashboard with Stripe checkout in 6 weeks."
    res_exact = verify_quote_span(raw, "Next.js dashboard")
    assert res_exact.matched is True
    assert raw[res_exact.start_offset : res_exact.end_offset] == "Next.js dashboard"

    res_ci = verify_quote_span(raw, "stripe checkout")
    assert res_ci.matched is True
    assert raw[res_ci.start_offset : res_ci.end_offset] == "Stripe checkout"


def test_quote_matcher_smart_quotes_and_whitespace():
    raw = "Client said: \u201cLaunch   by\nFriday\u201d with RBAC."
    res = verify_quote_span(raw, '"Launch by Friday"')
    assert res.matched is True
    assert res.start_offset is not None and res.end_offset is not None
    assert "Launch" in raw[res.start_offset : res.end_offset]


def test_quote_matcher_rejects_fabricated_quote():
    raw = "Build a fitness app ASAP."
    res = verify_quote_span(raw, "React Native mobile app with Apple HealthKit")
    assert res.matched is False
    assert res.start_offset is None
    assert res.end_offset is None


def test_vague_term_detector_offsets():
    raw = "Build a modern, clean fitness app ASAP like Peloton."
    hits = detect_vague_terms(raw)
    terms = [h.term.lower() for h in hits]
    assert "modern" in terms
    assert "clean" in terms
    assert "asap" in terms
    assert any("like peloton" in t for t in terms)
    for hit in hits:
        assert raw[hit.start_offset : hit.end_offset] == hit.term


def test_readiness_score_bands():
    # All 6 dimensions confirmed -> 100% Ready to Quote
    dims = [
        "deliverables",
        "features",
        "timeline",
        "constraints_budget",
        "content_ownership",
        "definition_of_done",
    ]
    full_items = [
        VerifiedItem(
            id=f"i-{idx}",
            dimension=d,  # type: ignore[arg-type]
            label=d,
            detail="Confirmed",
            status="confirmed",
        )
        for idx, d in enumerate(dims)
    ]
    score, band, _ = compute_readiness_score(full_items)
    assert score == 100
    assert band == "Ready to Quote"

    # 3 confirmed, 3 missing -> 50% Clarify First
    half_items = full_items[:3]
    score_half, band_half, _ = compute_readiness_score(half_items)
    assert score_half == 50
    assert band_half == "Clarify First"

    # 1 unclear -> ~7% High Risk
    low_items = [
        VerifiedItem(
            id="i-low",
            dimension="deliverables",
            label="Deliv",
            detail="Unclear",
            status="unclear",
        )
    ]
    score_low, band_low, _ = compute_readiness_score(low_items)
    assert score_low < 45
    assert band_low == "High Risk"


def test_provenance_gate_downgrades_unverified_and_locks_missing():
    raw = "We need a Next.js web app in 8 weeks."
    extraction = RawLLMExtraction(
        items=[
            RawExtractedItem(
                id="1",
                dimension="deliverables",
                label="Web App",
                detail="Next.js web app",
                status="confirmed",
                verbatim_quote="Next.js web app",
            ),
            RawExtractedItem(
                id="2",
                dimension="features",
                label="Auth",
                detail="OAuth2 SSO",
                status="confirmed",
                verbatim_quote="OAuth2 SSO",  # Fabricated!
            ),
            RawExtractedItem(
                id="3",
                dimension="constraints_budget",
                label="Budget",
                detail="$50,000",  # Should be forced to "To be confirmed"
                status="missing",
                verbatim_quote=None,
            ),
        ],
        client_questions=[],
        compiled_brief=CompiledBriefData(
            project_goal="Next.js web app",
            deliverables_checklist=[
                DeliverableChecklistItem(id="d1", item="Next.js web app", status="confirmed")
            ],
            functional_requirements=[],
        ),
    )

    items, _, compiled = apply_provenance_gate(raw, extraction)
    by_id = {i.id: i for i in items}

    assert by_id["1"].status == "confirmed"
    assert by_id["1"].unverified_citation is False
    assert by_id["1"].start_offset is not None

    # Fabricated quote must be auto-downgraded to unclear
    assert by_id["2"].status == "unclear"
    assert by_id["2"].unverified_citation is True
    assert by_id["2"].verbatim_quote is None

    # Missing item must be locked to "To be confirmed"
    assert by_id["3"].detail == "To be confirmed"

    # All 6 dimensions must be present
    assert len({i.dimension for i in items}) == 6
    assert compiled.functional_requirements == ["To be confirmed"]


def test_resolve_merge_monotonic_and_preserves_unanswered_questions():
    prev = VerifyResponse(
        request_id="req-1",
        raw_text="Need a modern web app ASAP.",
        project_lens="Web / SaaS App",
        provider_used="offline-heuristic",
        latency_ms=5,
        readiness_score=13,
        readiness_band="High Risk",
        dimension_scores={},
        items=[
            VerifiedItem(
                id="item-1",
                dimension="deliverables",
                label="Deliverables",
                detail="Needs clarification",
                status="unclear",
                verbatim_quote="modern web app",
                start_offset=7,
                end_offset=21,
            ),
            VerifiedItem(
                id="item-2",
                dimension="timeline",
                label="Timeline",
                detail="To be confirmed",
                status="missing",
            ),
        ],
        vague_hits=[],
        client_questions=[
            ClientQuestion(
                id="q-1",
                priority="P0",
                dimension="deliverables",
                question="What exact pages?",
                reason="Blocks scope",
            ),
            ClientQuestion(
                id="q-2",
                priority="P1",
                dimension="timeline",
                question="Target launch date?",
                reason="Blocks schedule",
            ),
        ],
        compiled_brief=CompiledBriefData(),
    )

    resolved = resolve_brief_turn(
        ResolveRequest(
            previous_analysis=prev,
            inline_resolutions=[
                InlineResolution(item_id="item-1", resolved_detail="3-page SaaS portal")
            ],
            client_reply="Target launch is 8 weeks from kickoff.",
        )
    )

    assert "--- Client Reply ---" in resolved.raw_text
    assert resolved.readiness_score >= prev.readiness_score
    deliv_item = next(i for i in resolved.items if i.id == "item-1")
    assert deliv_item.user_confirmed is True
    assert deliv_item.status == "confirmed"
    # Question q-1 was answered via inline resolution, so it is removed
    assert all(q.id != "q-1" for q in resolved.client_questions)
