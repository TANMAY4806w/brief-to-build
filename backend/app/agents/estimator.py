"""
Agent 4: Sprint Roadmap & Commercial Cost Estimator.
Computes engineering hours, INR/USD development cost, monthly cloud burn, and sprint milestones.
"""

from typing import Dict, List, Tuple
from app.schemas.synthesize import CostBreakdown, SprintMilestone, SynthesizeRequest


def calculate_engineering_metrics(
    req: SynthesizeRequest,
) -> Tuple[CostBreakdown, List[SprintMilestone]]:
    scale = req.concurrency_tier.lower()

    if "enterprise" in scale or "100k" in scale:
        base_hours, cloud_base = 640, 550
    elif "high" in scale or "50k" in scale:
        base_hours, cloud_base = 480, 350
    elif "medium" in scale or "10k" in scale:
        base_hours, cloud_base = 360, 220
    else:
        base_hours, cloud_base = 240, 120

    compliance_hours = 0
    compliance_cloud = 0
    for tag in req.compliance_tags:
        t = tag.lower()
        if "hipaa" in t:
            compliance_hours += 50
            compliance_cloud += 80
        elif "gdpr" in t:
            compliance_hours += 35
            compliance_cloud += 40
        elif "soc2" in t:
            compliance_hours += 45
            compliance_cloud += 60
        elif "pci" in t:
            compliance_hours += 50
            compliance_cloud += 90

    total_hours = base_hours + compliance_hours
    hourly_rate_inr = 2500
    total_cost_inr = total_hours * hourly_rate_inr

    cloud_items: Dict[str, int] = {
        f"Compute Cluster ({req.preferred_cloud})": int(cloud_base * 35),
        "Managed PostgreSQL DB (Multi-AZ)": int(cloud_base * 22),
        "Redis Cache Tier": int(cloud_base * 9),
        "Vector DB / Semantic Search": int(cloud_base * 12),
        "LLM Token Inference Budget": 5000,
        "Storage & Network Egress": int(cloud_base * 8),
    }
    if compliance_cloud > 0:
        cloud_items["Security & Audit Logging Compliance Tier"] = int(compliance_cloud * 85)

    monthly_cloud_inr = sum(cloud_items.values())

    cost_breakdown = CostBreakdown(
        total_engineering_hours=total_hours,
        currency="INR",
        currency_symbol="₹",
        blended_hourly_rate_inr=hourly_rate_inr,
        total_development_cost_inr=total_cost_inr,
        estimated_cloud_monthly_inr=monthly_cloud_inr,
        cloud_cost_items=cloud_items,
        blended_hourly_rate_usd=45,
        total_development_cost_usd=int(total_cost_inr / 85),
        estimated_cloud_monthly_usd=int(monthly_cloud_inr / 85),
    )

    weeks = req.target_timeline_weeks
    num_sprints = max(3, min(6, weeks // 2))
    sprint_duration = max(1, weeks // num_sprints)

    sprints: List[SprintMilestone] = [
        SprintMilestone(
            sprint_number=1,
            sprint_name="Foundation, Data Modeling & Ingress",
            duration_weeks=sprint_duration,
            deliverables=[
                "Repository setup, Docker baseline & CI/CD pipeline",
                "PostgreSQL schema migrations & ACID entity models",
                "OAuth2/JWT authentication & RBAC policies",
            ],
            acceptance_criteria=[
                "All auth endpoints pass automated integration tests",
                "Database migrations apply cleanly in staging",
            ],
            core_focus="System backbone, security posture, and data model",
        ),
        SprintMilestone(
            sprint_number=2,
            sprint_name="Core Business Logic & API Services",
            duration_weeks=sprint_duration,
            deliverables=[
                "FastAPI core domain endpoints with Pydantic v2 validation",
                "Redis caching & async background task queue",
                "Pytest unit & integration suite (>80% coverage)",
            ],
            acceptance_criteria=[
                "P95 API latency < 200ms under staging load",
                "Zero unhandled 500 errors across core CRUD flows",
            ],
            core_focus="Core functional workflows and service boundaries",
        ),
        SprintMilestone(
            sprint_number=3,
            sprint_name="Frontend UI & Client Experience",
            duration_weeks=sprint_duration,
            deliverables=[
                "Responsive Next.js / React application",
                "Live API integration & state management",
                "Accessibility & mobile breakpoint verification",
            ],
            acceptance_criteria=[
                "All primary user journeys verified on desktop & 390px mobile",
                "Client stakeholder walkthrough sign-off",
            ],
            core_focus="User interface, interactive flows, and UX polish",
        ),
    ]

    if num_sprints >= 4:
        sprints.append(
            SprintMilestone(
                sprint_number=4,
                sprint_name="AI Pipeline & Integrations",
                duration_weeks=sprint_duration,
                deliverables=[
                    "LLM orchestration with multi-provider fallback & offline safety",
                    "Third-party webhook / payment / notification integrations",
                    "Structured output validation & adversarial evals",
                ],
                acceptance_criteria=[
                    "100% schema compliance on structured AI outputs",
                    "Graceful fallback verified when primary API is unavailable",
                ],
                core_focus="AI capabilities and external system integrations",
            )
        )

    if num_sprints >= 5:
        sprints.append(
            SprintMilestone(
                sprint_number=5,
                sprint_name="Compliance Hardening & Load Testing",
                duration_weeks=sprint_duration,
                deliverables=[
                    "Encryption-at-rest, audit logging & security headers",
                    "Load testing up to targeted concurrency tier",
                    "Automated backup & disaster recovery drill",
                ],
                acceptance_criteria=[
                    "Zero critical/high vulnerabilities in security scan",
                    "System sustains target concurrency without error spikes",
                ],
                core_focus="Production hardening, compliance, and scale",
            )
        )

    if num_sprints >= 6:
        sprints.append(
            SprintMilestone(
                sprint_number=6,
                sprint_name="Production Rollout & Handover",
                duration_weeks=sprint_duration,
                deliverables=[
                    f"Production deployment on {req.preferred_cloud}",
                    "Monitoring & alerting dashboards",
                    "OpenAPI documentation & client UAT sign-off",
                ],
                acceptance_criteria=[
                    "Zero-downtime production cutover completed",
                    "Client UAT sign-off & warranty period initiated",
                ],
                core_focus="Launch readiness and final client handover",
            )
        )

    return cost_breakdown, sprints
