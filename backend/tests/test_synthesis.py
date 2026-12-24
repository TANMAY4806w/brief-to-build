"""
Unit tests for 5-agent SOW synthesis: Scope Contract, high-contrast Mermaid diagram,
cost & sprint math, offline fallback, and Markdown SOW export.
"""

from app.agents.architect import generate_full_proposal
from app.agents.diagrammer import build_mermaid_flowchart
from app.agents.estimator import calculate_engineering_metrics
from app.agents.sow_exporter import export_proposal_markdown
from app.schemas.synthesize import ArchitectureProposal, SynthesizeRequest
from app.schemas.verify import CompiledBriefData, VerifyResponse, VerifiedItem


def _sample_verified() -> VerifyResponse:
    return VerifyResponse(
        request_id="v-1",
        raw_text="Build MedBridge HIPAA portal on AWS with Next.js and FastAPI in 8 weeks.",
        project_lens="Web / SaaS App",
        provider_used="offline-heuristic",
        latency_ms=4,
        readiness_score=80,
        readiness_band="Ready to Quote",
        dimension_scores={},
        items=[
            VerifiedItem(
                id="1",
                dimension="deliverables",
                label="Web Portal",
                detail="Next.js & FastAPI portal",
                status="confirmed",
            ),
            VerifiedItem(
                id="2",
                dimension="constraints_budget",
                label="Compliance",
                detail="HIPAA on AWS",
                status="confirmed",
            ),
            VerifiedItem(
                id="3",
                dimension="definition_of_done",
                label="Acceptance Criteria",
                detail="To be confirmed",
                status="missing",
            ),
        ],
        vague_hits=[],
        client_questions=[],
        compiled_brief=CompiledBriefData(),
    )


def test_mermaid_high_contrast_rules():
    req = SynthesizeRequest(
        project_name="MedBridge",
        client_industry="Healthcare",
        vision_description="HIPAA-compliant patient triage portal on AWS.",
        compliance_tags=["HIPAA", "GDPR"],
        preferred_cloud="AWS",
    )
    mermaid = build_mermaid_flowchart(req)
    assert mermaid.startswith("flowchart TD")
    assert "fill:#" not in mermaid
    assert "HIPAA" in mermaid
    assert "GDPR" in mermaid


def test_cost_and_sprint_math():
    req = SynthesizeRequest(
        project_name="SaaSKit",
        client_industry="SaaS",
        vision_description="Multi-tenant B2B analytics platform with RBAC.",
        concurrency_tier="Medium (1k - 10k DAU)",
        compliance_tags=["SOC2"],
        target_timeline_weeks=10,
    )
    cost, sprints = calculate_engineering_metrics(req)
    assert cost.total_development_cost_inr == cost.total_engineering_hours * cost.blended_hourly_rate_inr
    assert cost.estimated_cloud_monthly_inr == sum(cost.cloud_cost_items.values())
    assert len(sprints) >= 4
    assert sprints[0].sprint_number == 1
    assert len(sprints[0].acceptance_criteria) >= 1


def test_full_proposal_and_sow_export(monkeypatch):
    # Force deterministic offline fallback by clearing provider keys in test env
    for key in ("GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY"):
        monkeypatch.delenv(key, raising=False)

    req = SynthesizeRequest(
        project_name="MedBridge",
        client_industry="Healthcare",
        vision_description="HIPAA-compliant patient triage portal on AWS with Next.js and FastAPI.",
        compliance_tags=["HIPAA"],
        preferred_cloud="AWS",
        target_timeline_weeks=8,
        verified_analysis=_sample_verified(),
    )
    proposal = generate_full_proposal(req)
    assert isinstance(proposal, ArchitectureProposal)
    assert proposal.generation_mode == "offline-heuristic"
    assert len(proposal.scope_contract.must_implement) == 2
    assert len(proposal.scope_contract.open_assumptions) == 1
    assert "fill:#" not in proposal.mermaid_diagram

    client_md = export_proposal_markdown(proposal, view_mode="client")
    assert "Verified Scope Contract" in client_md
    assert "```mermaid" in client_md
    assert "Milestone Payment Schedule" in client_md
    assert "Internal Discovery Readiness Score" not in client_md

    internal_md = export_proposal_markdown(proposal, view_mode="internal")
    assert "Internal Discovery Readiness Score" in internal_md
