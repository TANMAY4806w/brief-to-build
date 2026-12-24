# BriefToBuild — Master Product & Engineering Plan

> **Unified Portfolio SaaS Project**  
> **Path:** `C:\Users\TANMAY\OneDrive\Desktop\Resume\03_Projects\brief-to-build`  
> **Tagline:** Turn messy client messages or voice calls into quote-locked scope, cloud architecture, sprint plans, and client-ready SOWs — with zero silent AI assumptions.

---

## 1. Unified Problem Statement & Value Proposition
Freelancers, agencies, and technical leads lose time and money in the gap between an informal client inquiry (*"Build a modern app ASAP"*) and an executable technical proposal:
1. **Silent AI/Human Assumptions:** Generic AI tools invent missing requirements (pages, auth, hosting, timelines), causing unpaid scope creep and rework.
2. **Slow Presales Engineering:** Solutions architects spend **5–10 hours per lead** turning messy notes or call recordings into architecture diagrams, compliance checks, sprint roadmaps, and Statements of Work (SOWs).

**BriefToBuild** solves both in **one guided 4-step workflow**: it first **verifies and locks** what the client actually said (blocking blind assumptions), and only then **synthesizes** the cloud architecture, dev/cloud cost estimate, sprint roadmap, and commercial SOW.

---

## 2. The 4-Step Guided SaaS Workflow

```mermaid
flowchart LR
    S1["1. Client Intake<br/>(Text / WhatsApp / Voice)"] --> S2["2. Verify & Clarify<br/>(Quote-Lock + Readiness Score)"]
    S2 -->|"< 75% Ready: Clarify First"| Q["P0/P1/P2 Client Questions<br/>+ Paste Client Reply"]
    Q --> S2
    S2 -->|"Verified (or Override)"| S3["3. Architect & Estimate<br/>(Mermaid + Sprints + Cost)"]
    S3 --> S4["4. Export Packet<br/>(Scope + SOW PDF / .md)"]
```

### Step 1: Multi-Modal Client Intake
- Paste raw client text, email, or WhatsApp chat **or** upload an audio/call recording (`.mp3`, `.wav`, `.m4a` transcribed via **AssemblyAI**).
- Select **Project Lens** (`Auto`, `Marketing Website`, `Web / SaaS App`, `Mobile App`, `E-Commerce`, `UI/UX Design`).
- **Instant Try-Me Presets (4 realistic scenarios):**
  1. *Vague WhatsApp Request* (short, full of subjective terms like `modern`, `ASAP`)
  2. *Voice Call Transcript* (simulated discovery call with compliance + scale hints)
  3. *Partial SaaS Scope* (mixed confirmed specs + missing ownership/auth decisions)
  4. *Contradictory / Messy Thread* (tests multi-turn conflict & ambiguity detection)

### Step 2: Zero-Assumption Discovery Gate
- **Split-Pane Provenance:** Immutable original client text + follow-up replies on the left; interactive triage cards on the right. Click any card to highlight its exact source span (`[startOffset, endOffset]`).
- **Deterministic Quote-Locking:** Every `Confirmed` or `Unclear` claim must match an exact substring in the client input. Unverified AI claims are automatically downgraded; missing decisions are locked to `"To be confirmed"`.
- **Scope Readiness Score (0–100%):** Algorithmic score across 6 dimensions (`Goal`, `Deliverables`, `Functional Scope`, `Timeline`, `Constraints/Ownership`, `Definition of Done`).
- **Multi-Turn Resolution Loop:**
  - Prioritised `P0` / `P1` / `P2` client questions with **Tone Selector** (`Concise` / `Friendly` / `Formal`) and 1-click Copy.
  - Inline **Resolve** per card + **Paste Client Reply** drawer to re-score readiness monotonically while preserving manual `User-Confirmed` edits.
- **Gate Control:** Shows `"Clarify First"` when Readiness < 75%, with an explicit **"Proceed with Recorded Assumptions"** override if the user wants to generate a draft SOW anyway.

### Step 3: Autonomous Architecture, Roadmap & Cost Synthesis
Once scope is verified (or explicitly overridden), a **multi-agent backend pipeline** synthesizes:
- **Verified Scope Contract:** `Must Implement`, `Excluded / Out of Scope`, and `Open Assumptions` (so neither human devs nor AI coding tools guess).
- **Cloud Architecture Diagram:** High-contrast interactive **Mermaid** flowchart + component tech-stack matrix + compliance checks (`GDPR`, `HIPAA`, `SOC2`, `PCI-DSS`).
- **Sprint Engineering Roadmap:** Phased sprint milestones, role breakdown, and acceptance criteria.
- **Commercial Cost & Cloud Burn:** Estimated engineering hours, milestone payment gates (`30% / 40% / 30%`), and itemized monthly cloud cost.

### Step 4: Client-Ready Export Packet
- **Live Document Preview** with toggle between **Internal Engineering View** and **Client-Ready SOW View**.
- **1-Click Exports:** Copy Markdown, download `.md`, and clean multi-page **Print / PDF** (`BriefToBuild_<Project>_SOW.pdf`).

---

## 3. UI/UX Direction (SaaS Polish)
Designed to feel like a clean B2B SaaS product (Linear / Stripe aesthetic), avoiding single-page utility clutter:
- **Top 4-Step Progress Stepper:** `1. Intake → 2. Verify & Clarify → 3. Architect & Cost → 4. Export SOW`
- **Restrained Palette:** Crisp off-white canvas (`#F8FAFC`), deep slate/navy ink (`#0F172A`), cobalt primary (`#2563EB`), emerald (`Confirmed`), amber (`Unclear`), and rose (`Missing / Blocked`).
- **Responsive Layout:** Full split-pane on desktop; clean stacked drawers/tabs on tablet and mobile (`390px+`).

---

## 4. Technical Architecture (Monorepo)

```text
brief-to-build/
├── frontend/                 # Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
│   ├── src/app/              # 4-step SaaS workspace + API proxy/BFF if needed
│   ├── src/components/       # Stepper, SplitPaneProvenance, ReadinessGauge, MermaidViewer, SOWPreview
│   └── tests/                # Vitest component & UI state tests
├── backend/                  # FastAPI, Python 3.11+, Pydantic v2
│   ├── app/
│   │   ├── api/              # Route handlers (/health, /transcribe, /verify, /resolve, /synthesize)
│   │   ├── core/             # Deterministic quote-matcher, vague-term lexicon, readiness scorer
│   │   ├── agents/           # 5-stage synthesis (Discovery, Architect, Diagrammer, Estimator, SOW)
│   │   ├── services/         # LLM fallback chain (Gemini -> Groq -> OpenRouter) + AssemblyAI + Offline Fallback
│   │   └── schemas/          # Strict Pydantic v2 contracts
│   └── tests/                # Pytest unit, integration, & contract tests
├── evals/                    # 16+ case Golden Dataset (adversarial prompt injection, messy WhatsApp, Hinglish)
├── docs/                     # Architecture diagram, screenshots, API docs
└── README.md                 # Portfolio-grade documentation + live links
```

### Core API Endpoints
| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Service & provider readiness check |
| `/api/intake/transcribe` | `POST` | Transcribe `.mp3/.wav/.m4a` client calls via AssemblyAI |
| `/api/verify` | `POST` | Extract claims + run deterministic `[startOffset, endOffset]` quote-lock & readiness score |
| `/api/resolve` | `POST` | Merge client reply / inline resolution + monotonically update brief & score |
| `/api/synthesize` | `POST` | Generate Mermaid architecture, tech stack, sprint roadmap, cost estimate & SOW from verified scope |

---

## 5. Reliability, Guardrails & Testing
1. **Zero-Hallucination Provenance:** Every confirmed claim is code-checked against exact offsets in the source text; no silent filling of missing fields.
2. **Multi-Provider LLM Fallback + Offline Mode:** `Gemini 2.5 Flash` → `Groq (Llama-3.3-70B)` → `OpenRouter` → **100% Deterministic Offline Templates** (zero downtime even if keys hit rate limits).
3. **Security & Validation:** Strict Pydantic v2 + Zod input limits (15–12,000 chars), audio file size/type validation, prompt-injection resilience, and rate limiting.
4. **Automated Verification:**
   - **Backend (`pytest`):** Schema validation, substring provenance, readiness scoring math, audio error handling, SOW synthesis, and API endpoints.
   - **Frontend (`vitest`):** Stepper state transitions, monotonic resolution merge, and export formatting.
   - **AI Evals (`evals/`):** 16-case adversarial & edge-case Golden Dataset verifying `0` fabricated quote leaks and `100%` `"To be confirmed"` enforcement.

---

## 6. Phased Build Plan

| Phase | Focus | Deliverables |
| :--- | :--- | :--- |
| **Phase 1** | **Monorepo & Unified Backend** | Create `frontend/` + `backend/`, port BriefReady's deterministic verifier to Python, unify with AutoScope's 5-agent SOW pipeline + AssemblyAI + offline fallback, pass `pytest`. |
| **Phase 2** | **4-Step SaaS Frontend** | Build Next.js 15 stepper shell (`Intake → Verify → Architect → Export`), split-pane quote highlighter, Readiness Gauge, `Resolve` / `Paste Reply` loop, and 4 preset scenarios. |
| **Phase 3** | **Architecture, Diagrams & PDF** | Integrate interactive Mermaid renderer, Scope Contract (`Must / Excluded / Assumptions`), cost & sprint tables, and multi-page Print/PDF SOW export. |
| **Phase 4** | **Evals, Deploy & Portfolio** | Run `pytest` + `vitest` + Golden Eval, deploy frontend (Vercel) & backend (Render), capture screenshots, and write portfolio `README.md`. |

---

## 7. GitHub & Resume Strategy
- **New GitHub Repo:** `TANMAY4806w/brief-to-build` (clean history, public, portfolio-ready).
- **Old Repos:**
  - Keep `TANMAY4806w/briefready-opencv` **public** (referenced by CodeAstra India 2026 Top 50 submission & PDF).
  - Archive or make `cynbit-autoscope-ai` private once `brief-to-build` is live.
- **Resume Positioning (1 Flagship Slot):**
  > **BriefToBuild — Zero-Assumption Client Discovery, Cloud Architecture & SOW Platform** *(Next.js 15, TypeScript, FastAPI, Python, Pydantic v2, AssemblyAI)*  
  > Built a 4-step AI SaaS pipeline converting text/voice client inquiries into quote-locked scope (`[startOffset, endOffset]` provenance), Mermaid cloud architectures, sprint roadmaps, and SOWs—verified via Pytest, Vitest, and a 16-case adversarial Golden Dataset.
