"""
Pydantic v2 schemas for Step 1 (Intake) & Step 2 (Zero-Assumption Discovery Gate).
"""

from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

TriageStatus = Literal["confirmed", "unclear", "missing"]

BriefDimension = Literal[
    "deliverables",
    "features",
    "timeline",
    "constraints_budget",
    "content_ownership",
    "definition_of_done",
]

QuestionPriority = Literal["P0", "P1", "P2"]

ReadinessBand = Literal["Ready to Quote", "Clarify First", "High Risk"]

ProjectLens = Literal[
    "Auto",
    "Marketing Website",
    "Web / SaaS App",
    "Mobile App",
    "E-Commerce",
    "UI/UX Design",
]

ToneStyle = Literal["concise", "friendly", "formal"]


class RawExtractedItem(BaseModel):
    id: str = Field(..., min_length=1)
    dimension: BriefDimension
    label: str = Field(..., min_length=1)
    detail: str = Field(..., min_length=1)
    status: TriageStatus
    verbatim_quote: Optional[str] = Field(default=None)
    reason: Optional[str] = Field(default=None)


class VerifiedItem(RawExtractedItem):
    start_offset: Optional[int] = Field(default=None)
    end_offset: Optional[int] = Field(default=None)
    unverified_citation: bool = Field(default=False)
    vague_terms: List[str] = Field(default_factory=list)
    user_confirmed: bool = Field(default=False)


class VagueTermHit(BaseModel):
    term: str
    start_offset: int
    end_offset: int
    reason: str


class ClientQuestion(BaseModel):
    id: str = Field(..., min_length=1)
    priority: QuestionPriority
    dimension: BriefDimension
    question: str = Field(..., min_length=1)
    reason: str = Field(..., min_length=1)


class DeliverableChecklistItem(BaseModel):
    id: str = Field(..., min_length=1)
    item: str = Field(..., min_length=1)
    status: TriageStatus
    user_confirmed: bool = Field(default=False)


class CompiledBriefData(BaseModel):
    project_goal: str = Field(default="To be confirmed")
    deliverables_checklist: List[DeliverableChecklistItem] = Field(default_factory=list)
    functional_requirements: List[str] = Field(default_factory=list)
    timeline_milestones: str = Field(default="To be confirmed")
    constraints_ownership: str = Field(default="To be confirmed")
    definition_of_done: str = Field(default="To be confirmed")


class RawLLMExtraction(BaseModel):
    items: List[RawExtractedItem] = Field(..., min_length=1)
    client_questions: List[ClientQuestion] = Field(default_factory=list)
    compiled_brief: CompiledBriefData


class VerifyRequest(BaseModel):
    raw_text: str = Field(
        ...,
        description="Raw client message, WhatsApp thread, or voice transcript (15-12,000 chars).",
    )
    project_lens: ProjectLens = Field(
        default="Auto",
        description="Domain lens that surfaces domain-specific missing decisions.",
    )

    @field_validator("raw_text")
    @classmethod
    def validate_raw_text(cls, v: str) -> str:
        trimmed = v.strip()
        if len(trimmed) < 15:
            raise ValueError("Please provide at least 15 characters describing a project request.")
        if len(trimmed) > 12000:
            raise ValueError("Project request is too long (maximum 12,000 characters).")
        return trimmed


class VerifyResponse(BaseModel):
    request_id: str
    raw_text: str
    project_lens: ProjectLens = "Auto"
    provider_used: str
    latency_ms: int
    readiness_score: int = Field(..., ge=0, le=100)
    readiness_band: ReadinessBand
    dimension_scores: dict[str, float] = Field(default_factory=dict)
    items: List[VerifiedItem]
    vague_hits: List[VagueTermHit]
    client_questions: List[ClientQuestion]
    compiled_brief: CompiledBriefData


class InlineResolution(BaseModel):
    item_id: str = Field(..., min_length=1)
    resolved_detail: str = Field(..., min_length=1, max_length=1000)


class ResolveRequest(BaseModel):
    previous_analysis: VerifyResponse
    client_reply: Optional[str] = Field(
        default=None,
        description="Optional follow-up reply pasted from the client.",
    )
    inline_resolutions: List[InlineResolution] = Field(
        default_factory=list,
        description="Optional inline user-confirmed resolutions for specific unclear/missing items.",
    )

    @field_validator("client_reply")
    @classmethod
    def validate_client_reply(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        trimmed = v.strip()
        if not trimmed:
            return None
        if len(trimmed) > 6000:
            raise ValueError("Client reply is too long (maximum 6,000 characters).")
        return trimmed
