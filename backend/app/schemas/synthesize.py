"""
Pydantic v2 schemas for Step 3 (Architecture & Cost Synthesis) & Step 4 (SOW Export).
"""

from typing import Dict, List, Optional
from pydantic import BaseModel, Field
from .verify import ProjectLens, VerifyResponse


class ScopeContract(BaseModel):
    must_implement: List[str] = Field(
        default_factory=list,
        description="Confirmed deliverables and functional requirements locked from client input.",
    )
    excluded_out_of_scope: List[str] = Field(
        default_factory=list,
        description="Items explicitly excluded to prevent silent scope creep.",
    )
    open_assumptions: List[str] = Field(
        default_factory=list,
        description="Unresolved or unclear items carried forward transparently as assumptions.",
    )


class TechStackItem(BaseModel):
    category: str = Field(..., description="Stack category (Frontend, Backend, Database, AI/ML, Cache/Queue, Cloud/DevOps)")
    technology_name: str = Field(..., description="Selected framework or tool")
    rationale: str = Field(..., description="Technical justification")


class ArchitectureLayer(BaseModel):
    layer_name: str = Field(..., description="Name of layer (Ingress, Application Core, AI Pipeline, Data Store, Cloud)")
    components: List[str] = Field(..., description="List of services or modules in this layer")
    description: str = Field(..., description="Brief architectural summary of this layer")


class SprintMilestone(BaseModel):
    sprint_number: int = Field(..., ge=1)
    sprint_name: str = Field(..., description="Name of the sprint milestone")
    duration_weeks: int = Field(default=2, ge=1)
    deliverables: List[str] = Field(..., description="Concrete engineering outputs")
    acceptance_criteria: List[str] = Field(default_factory=list, description="Verifiable sprint sign-off criteria")
    core_focus: str = Field(..., description="Key technical milestone achieved")


class CostBreakdown(BaseModel):
    total_engineering_hours: int = Field(..., ge=1, description="Total developer hours")
    currency: str = Field(default="INR")
    currency_symbol: str = Field(default="₹")
    blended_hourly_rate_inr: int = Field(default=2500)
    total_development_cost_inr: int = Field(..., ge=0)
    estimated_cloud_monthly_inr: int = Field(..., ge=0)
    cloud_cost_items: Dict[str, int] = Field(default_factory=dict)
    blended_hourly_rate_usd: int = Field(default=45)
    total_development_cost_usd: int = Field(default=0)
    estimated_cloud_monthly_usd: int = Field(default=0)


class CommercialTerms(BaseModel):
    deposit_percentage: int = Field(default=30)
    milestone_percentage: int = Field(default=40)
    final_percentage: int = Field(default=30)
    warranty_days: int = Field(default=60)
    intellectual_property_clause: str = Field(
        default="100% intellectual property (IP), source code, and design assets transfer to the client upon final payment receipt."
    )
    change_order_policy: str = Field(
        default="Scope expansions exceeding sprint parameters billed at ₹2,500/hour via written Change Order addendum."
    )


class SynthesizeRequest(BaseModel):
    project_name: str = Field(..., min_length=1, max_length=120)
    client_industry: str = Field(default="SaaS", min_length=1, max_length=80)
    vision_description: str = Field(..., min_length=15, max_length=12000)
    project_lens: ProjectLens = Field(default="Auto")
    voice_transcript: Optional[str] = Field(default=None)
    target_audience: str = Field(default="B2B / B2C")
    concurrency_tier: str = Field(default="Medium (1k - 10k DAU)")
    compliance_tags: List[str] = Field(default_factory=list)
    preferred_cloud: str = Field(default="AWS")
    budget_tier: str = Field(default="Growth ($10k - $25k)")
    target_timeline_weeks: int = Field(default=8, ge=2, le=52)
    verified_analysis: Optional[VerifyResponse] = Field(
        default=None,
        description="Optional Step 2 verified discovery output used to lock Scope Contract.",
    )
    proceed_with_assumptions: bool = Field(
        default=False,
        description="Explicit override when Readiness Score < 75%.",
    )


class ArchitectureProposal(BaseModel):
    project_name: str
    client_industry: str
    project_lens: ProjectLens = "Auto"
    readiness_score: Optional[int] = Field(default=None)
    scope_contract: ScopeContract
    executive_summary: str
    key_architectural_decisions: List[str]
    architecture_layers: List[ArchitectureLayer]
    tech_stack: List[TechStackItem]
    mermaid_diagram: str
    sprint_plan: List[SprintMilestone]
    cost_breakdown: CostBreakdown
    commercial_terms: CommercialTerms = Field(default_factory=CommercialTerms)
    compliance_and_security: List[str] = Field(default_factory=list)
    key_risks_and_mitigations: List[str] = Field(default_factory=list)
    generation_mode: str
    generated_at: str


class ExportSOWRequest(BaseModel):
    proposal: ArchitectureProposal
    view_mode: str = Field(default="client", pattern="^(client|internal)$")
