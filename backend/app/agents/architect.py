"""
Agent 2 & Master Orchestrator: Architecture Synthesizer + 5-Agent Pipeline.
"""

from datetime import datetime, timezone
from typing import Any, Dict, List

from app.schemas.synthesize import (
    ArchitectureLayer,
    ArchitectureProposal,
    CommercialTerms,
    SynthesizeRequest,
    TechStackItem,
)
from app.services.llm_chain import synthesize_json_with_fallback
from app.services.prompts import ARCHITECT_SYSTEM_PROMPT
from .diagrammer import build_mermaid_flowchart
from .discovery import build_scope_contract
from .estimator import calculate_engineering_metrics


def _get_heuristic_architecture(req: SynthesizeRequest) -> Dict[str, Any]:
    industry = req.client_industry.lower()
    tags_lower = [t.lower() for t in req.compliance_tags]
    has_hipaa = any("hipaa" in t for t in tags_lower)
    has_gdpr = any("gdpr" in t for t in tags_lower)
    cloud = req.preferred_cloud or "AWS"

    if "health" in industry or "med" in industry or has_hipaa:
        exec_summary = (
            f"HIPAA-ready clinical platform architecture for {req.project_name}, "
            "engineered with encrypted storage, strict RBAC isolation, and resilient async workflows."
        )
        decisions = [
            "FastAPI microservices with strict Pydantic v2 validation and mTLS service boundaries",
            "PostgreSQL 16 with Row-Level Security (RLS) and AES-256 encryption at rest",
            "Redis 7.2 for low-latency session caching and API rate limiting",
        ]
        stack = [
            TechStackItem(category="Frontend", technology_name="Next.js 15 + Tailwind CSS", rationale="Accessible SSR clinical web portal"),
            TechStackItem(category="Backend API", technology_name="FastAPI (Python 3.12)", rationale="Async REST API with strict schema contracts"),
            TechStackItem(category="Primary DB", technology_name="PostgreSQL 16 (Multi-AZ)", rationale="ACID relational storage with RLS isolation"),
            TechStackItem(category="Cache & Queue", technology_name="Redis 7.2 + Celery", rationale="Session caching and background document jobs"),
            TechStackItem(category="Cloud & Infra", technology_name=f"{cloud} ECS / Managed Containers", rationale=f"BAA-capable container hosting on {cloud}"),
        ]
    elif "fin" in industry or "bank" in industry or "pay" in industry:
        exec_summary = (
            f"PCI-DSS aligned financial platform architecture for {req.project_name}, "
            "featuring idempotent transaction processing, immutable audit logs, and real-time anomaly checks."
        )
        decisions = [
            "Idempotent webhook and ledger transaction design with ACID guarantees",
            "PostgreSQL 16 with write-ahead logging (WAL) archiving",
            "Redis cluster for real-time velocity checks and rate limiting",
        ]
        stack = [
            TechStackItem(category="Frontend", technology_name="Next.js 15 + TypeScript", rationale="Type-safe financial dashboard"),
            TechStackItem(category="Backend API", technology_name="FastAPI (Python 3.12)", rationale="High-throughput API with strict validation"),
            TechStackItem(category="Primary DB", technology_name="PostgreSQL 16 (ACID)", rationale="Transactional integrity and point-in-time recovery"),
            TechStackItem(category="Cache Tier", technology_name="Redis 7.2", rationale="Sub-5ms rate limiting and session state"),
            TechStackItem(category="Cloud & Infra", technology_name=f"{cloud} Managed Kubernetes / ECS", rationale=f"Network-segmented compute on {cloud}"),
        ]
    elif "commerce" in industry or "retail" in industry or req.project_lens == "E-Commerce":
        exec_summary = (
            f"Scalable e-commerce architecture for {req.project_name}, "
            "decoupling the Next.js storefront from catalog, inventory, and payment services."
        )
        decisions = [
            "Headless storefront architecture for sub-second Core Web Vitals",
            "Redis caching for catalog reads and cart session state",
            "Async worker queue for payment webhooks and order fulfillment",
        ]
        stack = [
            TechStackItem(category="Storefront", technology_name="Next.js 15 + Tailwind CSS", rationale="Edge-rendered catalog and checkout UX"),
            TechStackItem(category="Backend API", technology_name="FastAPI (Python 3.12)", rationale="Order, inventory, and checkout microservices"),
            TechStackItem(category="Primary DB", technology_name="PostgreSQL 16", rationale="Relational integrity for orders and inventory"),
            TechStackItem(category="Cache & Session", technology_name="Redis 7.2", rationale="Distributed cart state and inventory locks"),
            TechStackItem(category="Cloud & Infra", technology_name=f"{cloud} Cloud Run / ECS", rationale=f"Auto-scaling compute on {cloud}"),
        ]
    else:
        exec_summary = (
            f"Production SaaS architecture for {req.project_name} ({req.project_lens} lens), "
            "combining Next.js 15, FastAPI, PostgreSQL, Redis, and multi-provider AI resilience."
        )
        decisions = [
            "Decoupled Next.js 15 frontend and FastAPI backend with Pydantic v2 contracts",
            "Multi-provider LLM fallback chain with deterministic offline safety",
            "Containerized CI/CD deployment with automated Pytest and Vitest gates",
        ]
        stack = [
            TechStackItem(category="Frontend", technology_name="Next.js 15 + Tailwind CSS", rationale="Modern responsive SaaS workspace"),
            TechStackItem(category="Backend API", technology_name="FastAPI (Python 3.12)", rationale="High-speed async API with OpenAPI docs"),
            TechStackItem(category="Primary DB", technology_name="PostgreSQL 16", rationale="Reliable relational storage for tenant data"),
            TechStackItem(category="Cache & Queue", technology_name="Redis 7.2 + Celery", rationale="Caching and async background tasks"),
            TechStackItem(category="Cloud & Infra", technology_name=f"{cloud} Managed Containers", rationale=f"Automated deployment and scaling on {cloud}"),
        ]

    layers = [
        ArchitectureLayer(
            layer_name="1. Client & Ingress Tier",
            components=["Next.js Web App", "Responsive Mobile Web", "WAF & TLS 1.3 Gateway"],
            description="Secure ingress routing, SSL termination, and rate limiting.",
        ),
        ArchitectureLayer(
            layer_name="2. Application & API Core",
            components=["Auth & RBAC Service", "FastAPI Core Services", "Async Worker Queue"],
            description="Stateless business logic and background job execution.",
        ),
        ArchitectureLayer(
            layer_name="3. AI & Integration Tier",
            components=["LLM Fallback Chain", "Vector Store", "External Webhooks"],
            description="Resilient AI orchestration with deterministic offline fallback.",
        ),
        ArchitectureLayer(
            layer_name="4. Persistence & Cache Tier",
            components=["PostgreSQL 16", "Redis 7.2", "S3 Encrypted Object Storage"],
            description="ACID relational storage, in-memory cache, and file vaults.",
        ),
        ArchitectureLayer(
            layer_name=f"5. Cloud & Observability ({cloud})",
            components=["Docker Containers", "Prometheus & Grafana", "GitHub Actions CI/CD"],
            description=f"Automated build, test, and monitoring on {cloud}.",
        ),
    ]

    compliance_notes = [
        "End-to-end TLS 1.3 encryption in transit and AES-256 encryption at rest",
        "Role-Based Access Control (RBAC) with least-privilege enforcement",
        "Automated daily database snapshots and point-in-time recovery",
    ]
    if has_hipaa:
        compliance_notes.append("HIPAA Business Associate Agreement (BAA) & PHI audit logging")
    if has_gdpr:
        compliance_notes.append("GDPR consent tracking and right-to-forget deletion workflow")

    risks = [
        "Scope creep during UI iterations — mitigated via locked Scope Contract and sprint gates.",
        "Third-party LLM rate limits — mitigated via multi-provider fallback and offline mode.",
        "Peak traffic spikes — mitigated via Redis caching and auto-scaling containers.",
    ]

    return {
        "executive_summary": exec_summary,
        "key_architectural_decisions": decisions,
        "architecture_layers": layers,
        "tech_stack": stack,
        "compliance_and_security": compliance_notes,
        "key_risks_and_mitigations": risks,
    }


def generate_full_proposal(req: SynthesizeRequest) -> ArchitectureProposal:
    """
    Executes the 5-agent synthesis pipeline:
    1. Discovery Scope Contract
    2. Cloud Architecture & Tech Stack (LLM fallback -> deterministic heuristic)
    3. High-Contrast Mermaid Flowchart
    4. Sprint Roadmap & Cost Estimation
    5. Validated ArchitectureProposal contract
    """
    scope_contract = build_scope_contract(req)
    cost_breakdown, sprint_plan = calculate_engineering_metrics(req)
    mermaid_diagram = build_mermaid_flowchart(req)
    timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")

    voice_ctx = f"\nVoice Transcript: {req.voice_transcript}" if req.voice_transcript else ""
    must_ctx = "\n".join(f"- {m}" for m in scope_contract.must_implement[:10])
    assump_ctx = "\n".join(f"- {a}" for a in scope_contract.open_assumptions[:8])

    user_prompt = (
        f"Project Name: {req.project_name}\n"
        f"Industry: {req.client_industry}\n"
        f"Project Lens: {req.project_lens}\n"
        f"Vision: {req.vision_description}{voice_ctx}\n"
        f"Confirmed Must-Implement Items:\n{must_ctx}\n"
        f"Open Assumptions:\n{assump_ctx or 'None'}\n"
        f"Scale: {req.concurrency_tier}\n"
        f"Compliance: {', '.join(req.compliance_tags) or 'Standard'}\n"
        f"Cloud: {req.preferred_cloud}\n"
        f"Timeline: {req.target_timeline_weeks} weeks"
    )

    llm_data = synthesize_json_with_fallback(ARCHITECT_SYSTEM_PROMPT, user_prompt)
    readiness_score = req.verified_analysis.readiness_score if req.verified_analysis else None

    if llm_data:
        provider = str(llm_data.get("_provider", "llm-synthesized"))
        layers: List[ArchitectureLayer] = [
            ArchitectureLayer(
                layer_name=str(l.get("layer_name", "Service Layer")),
                components=[str(c) for c in l.get("components", ["Core Service"])],
                description=str(l.get("description", "Architectural tier")),
            )
            for l in llm_data.get("architecture_layers", [])
            if isinstance(l, dict)
        ]
        stack: List[TechStackItem] = [
            TechStackItem(
                category=str(s.get("category", "Component")),
                technology_name=str(s.get("technology_name", "Standard Tool")),
                rationale=str(s.get("rationale", "Production best practice")),
            )
            for s in llm_data.get("tech_stack", [])
            if isinstance(s, dict)
        ]
        fallback_h = _get_heuristic_architecture(req)
        return ArchitectureProposal(
            project_name=req.project_name,
            client_industry=req.client_industry,
            project_lens=req.project_lens,
            readiness_score=readiness_score,
            scope_contract=scope_contract,
            executive_summary=str(llm_data.get("executive_summary") or fallback_h["executive_summary"]),
            key_architectural_decisions=[
                str(d) for d in (llm_data.get("key_architectural_decisions") or fallback_h["key_architectural_decisions"])
            ],
            architecture_layers=layers or fallback_h["architecture_layers"],
            tech_stack=stack or fallback_h["tech_stack"],
            mermaid_diagram=mermaid_diagram,
            sprint_plan=sprint_plan,
            cost_breakdown=cost_breakdown,
            commercial_terms=CommercialTerms(),
            compliance_and_security=[
                str(c) for c in (llm_data.get("compliance_and_security") or fallback_h["compliance_and_security"])
            ],
            key_risks_and_mitigations=[
                str(r) for r in (llm_data.get("key_risks_and_mitigations") or fallback_h["key_risks_and_mitigations"])
            ],
            generation_mode=provider,
            generated_at=timestamp,
        )

    h = _get_heuristic_architecture(req)
    return ArchitectureProposal(
        project_name=req.project_name,
        client_industry=req.client_industry,
        project_lens=req.project_lens,
        readiness_score=readiness_score,
        scope_contract=scope_contract,
        executive_summary=h["executive_summary"],
        key_architectural_decisions=h["key_architectural_decisions"],
        architecture_layers=h["architecture_layers"],
        tech_stack=h["tech_stack"],
        mermaid_diagram=mermaid_diagram,
        sprint_plan=sprint_plan,
        cost_breakdown=cost_breakdown,
        commercial_terms=CommercialTerms(),
        compliance_and_security=h["compliance_and_security"],
        key_risks_and_mitigations=h["key_risks_and_mitigations"],
        generation_mode="offline-heuristic",
        generated_at=timestamp,
    )
