"""
Agent 5: Statement of Work (SOW) & Internal Engineering Packet Exporter.
Supports both 'client' (Client-Ready SOW View) and 'internal' (Internal Engineering View).
"""

from app.schemas.synthesize import ArchitectureProposal


def export_proposal_markdown(
    proposal: ArchitectureProposal,
    view_mode: str = "client",
) -> str:
    terms = proposal.commercial_terms
    costs = proposal.cost_breakdown
    contract = proposal.scope_contract

    deposit_amount = int(costs.total_development_cost_inr * (terms.deposit_percentage / 100))
    milestone_amount = int(costs.total_development_cost_inr * (terms.milestone_percentage / 100))
    final_amount = costs.total_development_cost_inr - deposit_amount - milestone_amount

    lines = [
        "# BriefToBuild — Technical Solution Architecture & Statement of Work (SOW)",
        f"## Project: {proposal.project_name}",
        f"**Industry:** {proposal.client_industry} | **Lens:** {proposal.project_lens}  ",
        f"**Generation Mode:** `{proposal.generation_mode}` | **Generated:** {proposal.generated_at}  ",
    ]
    if view_mode == "internal" and proposal.readiness_score is not None:
        lines.append(f"**Internal Discovery Readiness Score:** `{proposal.readiness_score}%`  ")

    lines.extend([
        "",
        "---",
        "",
        "## 1. Executive Summary",
        proposal.executive_summary,
        "",
        "## 2. Verified Scope Contract",
        "",
        "### Must Implement (Confirmed Scope)",
    ])
    for m in contract.must_implement:
        lines.append(f"- [x] {m}")

    lines.extend(["", "### Excluded / Out of Scope"])
    for e in contract.excluded_out_of_scope:
        lines.append(f"- ⛔ {e}")

    if contract.open_assumptions:
        lines.extend(["", "### Open Assumptions (Carried Forward Transparently)"])
        for a in contract.open_assumptions:
            lines.append(f"- ⚠️ {a}")

    lines.extend([
        "",
        "---",
        "",
        "## 3. Cloud System Architecture",
        "",
        "```mermaid",
        proposal.mermaid_diagram,
        "```",
        "",
        "### Key Architectural Decisions",
    ])
    for dec in proposal.key_architectural_decisions:
        lines.append(f"- **{dec}**")

    lines.extend([
        "",
        "## 4. Production Technology Stack",
        "",
        "| Category | Technology | Rationale |",
        "| :--- | :--- | :--- |",
    ])
    for item in proposal.tech_stack:
        lines.append(f"| **{item.category}** | `{item.technology_name}` | {item.rationale} |")

    lines.extend(["", "---", "", "## 5. Sprint Engineering Roadmap", ""])
    for sprint in proposal.sprint_plan:
        lines.append(f"### Sprint {sprint.sprint_number}: {sprint.sprint_name} ({sprint.duration_weeks} Weeks)")
        lines.append(f"**Core Focus:** {sprint.core_focus}  ")
        lines.append("**Deliverables:**")
        for d in sprint.deliverables:
            lines.append(f"- [ ] {d}")
        if view_mode == "internal" and sprint.acceptance_criteria:
            lines.append("**Acceptance Criteria:**")
            for ac in sprint.acceptance_criteria:
                lines.append(f"  - ✓ {ac}")
        lines.append("")

    lines.extend([
        "---",
        "",
        "## 6. Commercial Investment & Cloud Burn",
        "",
        f"- **Total Engineering Effort:** `{costs.total_engineering_hours} hours`",
        f"- **Blended Rate:** `₹{costs.blended_hourly_rate_inr:,} / hour`",
        f"- **Total Development Investment:** **`₹{costs.total_development_cost_inr:,} INR`** (`${costs.total_development_cost_usd:,} USD`)",
        f"- **Estimated Monthly Cloud Burn:** **`₹{costs.estimated_cloud_monthly_inr:,} INR/month`**",
        "",
        "### Milestone Payment Schedule",
        "| Gate | Share | Amount (INR) | Trigger |",
        "| :--- | :---: | :---: | :--- |",
        f"| **1. Upfront Deposit** | {terms.deposit_percentage}% | **₹{deposit_amount:,}** | Kickoff & repo provisioning |",
        f"| **2. Mid-Point Milestone** | {terms.milestone_percentage}% | **₹{milestone_amount:,}** | Core API & UI demo |",
        f"| **3. Final Delivery** | {terms.final_percentage}% | **₹{final_amount:,}** | Staging sign-off & production launch |",
        "",
        "### Itemized Cloud Infrastructure Burn",
        "| Cloud Resource | Monthly Estimate (INR) |",
        "| :--- | :--- |",
    ])
    for k, v in costs.cloud_cost_items.items():
        lines.append(f"| {k} | `₹{v:,}` |")

    lines.extend([
        "",
        "---",
        "",
        "## 7. Compliance, Security & Commercial Terms",
        "",
        f"- **IP Ownership:** {terms.intellectual_property_clause}",
        f"- **Warranty:** `{terms.warranty_days} calendar days` post-launch bug-fix warranty.",
        f"- **Change Orders:** {terms.change_order_policy}",
        "",
        "### Security & Compliance Baseline",
    ])
    for c in proposal.compliance_and_security:
        lines.append(f"- 🔒 {c}")

    lines.extend(["", "### Key Risks & Mitigations"])
    for r in proposal.key_risks_and_mitigations:
        lines.append(f"- ⚠️ {r}")

    lines.extend([
        "",
        "---",
        "",
        "## 8. Signatures & Authorization",
        "",
        "```text",
        "Accepted & Agreed for Client:               Accepted for BriefToBuild Solutions:",
        "Signature: ______________________          Signature: ______________________",
        "Name:      ______________________          Name:      Principal Solutions Architect",
        "Date:      ______________________          Date:      ______________________",
        "```",
    ])

    return "\n".join(lines)
