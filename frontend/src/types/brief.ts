export type TriageStatus = "confirmed" | "unclear" | "missing";

export type BriefDimension =
  | "deliverables"
  | "features"
  | "timeline"
  | "constraints_budget"
  | "content_ownership"
  | "definition_of_done";

export type QuestionPriority = "P0" | "P1" | "P2";

export type ReadinessBand = "Ready to Quote" | "Clarify First" | "High Risk";

export type ProjectLens =
  | "Auto"
  | "Marketing Website"
  | "Web / SaaS App"
  | "Mobile App"
  | "E-Commerce"
  | "UI/UX Design";

export type ToneStyle = "concise" | "friendly" | "formal";

export interface VerifiedItem {
  id: string;
  dimension: BriefDimension;
  label: string;
  detail: string;
  status: TriageStatus;
  verbatim_quote: string | null;
  reason?: string | null;
  start_offset: number | null;
  end_offset: number | null;
  unverified_citation: boolean;
  vague_terms: string[];
  user_confirmed: boolean;
}

export interface VagueTermHit {
  term: string;
  start_offset: number;
  end_offset: number;
  reason: string;
}

export interface ClientQuestion {
  id: string;
  priority: QuestionPriority;
  dimension: BriefDimension;
  question: string;
  reason: string;
}

export interface DeliverableChecklistItem {
  id: string;
  item: string;
  status: TriageStatus;
  user_confirmed: boolean;
}

export interface CompiledBriefData {
  project_goal: string;
  deliverables_checklist: DeliverableChecklistItem[];
  functional_requirements: string[];
  timeline_milestones: string;
  constraints_ownership: string;
  definition_of_done: string;
}

export interface VerifyResponse {
  request_id: string;
  raw_text: string;
  project_lens: ProjectLens;
  provider_used: string;
  latency_ms: number;
  readiness_score: number;
  readiness_band: ReadinessBand;
  dimension_scores: Record<string, number>;
  items: VerifiedItem[];
  vague_hits: VagueTermHit[];
  client_questions: ClientQuestion[];
  compiled_brief: CompiledBriefData;
}

export interface PresetScenario {
  id: string;
  title: string;
  project_lens: ProjectLens;
  raw_text: string;
}

export interface ScopeContract {
  must_implement: string[];
  excluded_out_of_scope: string[];
  open_assumptions: string[];
}

export interface TechStackItem {
  category: string;
  technology_name: string;
  rationale: string;
}

export interface ArchitectureLayer {
  layer_name: string;
  components: string[];
  description: string;
}

export interface SprintMilestone {
  sprint_number: number;
  sprint_name: string;
  duration_weeks: number;
  deliverables: string[];
  acceptance_criteria: string[];
  core_focus: string;
}

export interface CostBreakdown {
  total_engineering_hours: number;
  currency: string;
  currency_symbol: string;
  blended_hourly_rate_inr: number;
  total_development_cost_inr: number;
  estimated_cloud_monthly_inr: number;
  cloud_cost_items: Record<string, number>;
  blended_hourly_rate_usd: number;
  total_development_cost_usd: number;
  estimated_cloud_monthly_usd: number;
}

export interface CommercialTerms {
  deposit_percentage: number;
  milestone_percentage: number;
  final_percentage: number;
  warranty_days: number;
  intellectual_property_clause: string;
  change_order_policy: string;
}

export interface ArchitectureProposal {
  project_name: string;
  client_industry: string;
  project_lens: ProjectLens;
  readiness_score: number | null;
  scope_contract: ScopeContract;
  executive_summary: string;
  key_architectural_decisions: string[];
  architecture_layers: ArchitectureLayer[];
  tech_stack: TechStackItem[];
  mermaid_diagram: string;
  sprint_plan: SprintMilestone[];
  cost_breakdown: CostBreakdown;
  commercial_terms: CommercialTerms;
  compliance_and_security: string[];
  key_risks_and_mitigations: string[];
  generation_mode: string;
  generated_at: string;
}
