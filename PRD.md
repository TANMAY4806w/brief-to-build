# BriefToBuild — Product Requirements Document (PRD)

> **Version:** 1.0 (Portfolio Flagship Edition)  
> **Project Root:** `C:\Users\TANMAY\OneDrive\Desktop\Resume\03_Projects\brief-to-build`  
> **Reference Source Repos (for reusing proven logic):**  
> - `C:\Users\TANMAY\OneDrive\Desktop\Resume\03_Projects\briefready-opencv` (Zero-assumption quote-locking, readiness scoring, multi-turn resolution, Golden Dataset eval)  
> - `C:\Users\TANMAY\OneDrive\Desktop\Resume\03_Projects\cynbit-autoscope-ai` (FastAPI 5-agent architecture & SOW pipeline, AssemblyAI voice transcription, Mermaid synthesis, deterministic offline fallback)

---

## 1. Executive Summary & Problem Statement
Freelancers, boutique agencies, and solutions architects lose time and margin between receiving a messy client inquiry and sending an accurate technical proposal:
- **Pre-Quote Scope Creep:** Clients send informal WhatsApp messages, emails, or voice notes (*"Build a modern fitness app ASAP"*). Standard AI tools silently invent missing pages, auth, hosting, and timelines, leading to unpaid rework.
- **Slow Presales Engineering:** Solutions architects spend **5–10 hours per lead** manually translating requirements into cloud architectures, compliance checklists, sprint plans, and Statements of Work (SOWs).

**BriefToBuild** unifies both stages into **one guided 4-step SaaS workflow**:
1. **Client Intake** (Text, WhatsApp chat, or Voice/Zoom recording)
2. **Zero-Assumption Discovery Gate** (Exact quote-locking, vague-term flagging, Scope Readiness Score, and multi-turn client Q&A)
3. **Verified Scope Contract & Architecture Synthesis** (Must/Excluded/Assumptions contract, Mermaid cloud diagram, tech stack, sprint roadmap, and dev + cloud cost estimate)
4. **Client-Ready Export Packet** (Copy Markdown, `.md` download, and multi-page Print/PDF SOW)

---

## 2. Target Users
1. **Solo Freelance Developers / Designers:** Need to audit vague requests fast, send clear clarification questions, and lock scope before quoting.
2. **Boutique Agencies & Solutions Architects:** Need to turn discovery calls (audio/text) into vetted technical architectures, sprint timelines, and commercial SOWs in minutes instead of days.

---

## 3. Functional Requirements

### Step 1: Multi-Modal Client Intake
- **FR-1.1 Text Input:** 15–12,000 character textarea with live character counter and validation.
- **FR-1.2 Audio / Voice Intake:** Drag-and-drop audio upload (`.mp3`, `.wav`, `.m4a`, `.webm`, max size enforced) transcribed into structured text via **AssemblyAI** (`POST /api/intake/transcribe`), with clear error handling for invalid/empty/oversized files.
- **FR-1.3 Project Type Lens:** Selectable domain lens (`Auto`, `Marketing Website`, `Web / SaaS App`, `Mobile App`, `E-Commerce`, `UI/UX Design`) that surfaces domain-specific missing decisions (e.g., CMS/copywriting vs. auth/payments vs. Figma screen count).
- **FR-1.4 Realistic Try-Me Presets (4 built-in):**
  1. *Vague WhatsApp Request* (short, full of subjective qualifiers)
  2. *Discovery Call Transcript* (simulated voice transcript with compliance & scale requirements)
  3. *Partial SaaS Scope* (mixed confirmed features + missing ownership/timeline)
  4. *Contradictory / Messy Thread* (tests conflict & ambiguity surfacing)

### Step 2: Zero-Assumption Discovery Gate
- **FR-2.1 Split-Pane Provenance:** Immutable original client request (plus appended follow-up replies) on the left; interactive triage cards (`Confirmed`, `Unclear`, `Missing`) on the right. Clicking any card highlights its exact span in the source text.
- **FR-2.2 Deterministic Verbatim Quote-Locking:** Every `Confirmed` or `Unclear` item must match an exact substring (`[startOffset, endOffset]`) in the client text. Any unverified AI claim is automatically downgraded; missing items are locked to `"To be confirmed"`.
- **FR-2.3 Vague-Term Lexicon:** Deterministic detection of subjective qualifiers (`modern`, `clean`, `simple`, `ASAP`, `quickly`, `affordable`, `scalable`, `user-friendly`, etc.).
- **FR-2.4 Algorithmic Scope Readiness Score (0–100%):** Weighted 6-dimension score (`Project Goal`, `Deliverables`, `Functional Scope`, `Timeline`, `Constraints & Ownership`, `Definition of Done`) with status badge (`Ready to Quote` ≥ 75%, `Clarify First` 45–74%, `High Risk` < 45%).
- **FR-2.5 Prioritised Client Questions & Tone Preview:** `P0` (Blocker), `P1` (Scope/Cost), `P2` (Polish) questions with `"Why it matters"`, live **Tone Selector** (`Concise` / `Friendly` / `Formal`), and 1-click Copy message.
- **FR-2.6 Multi-Turn Resolution Loop:**
  - Inline **Resolve** action on any `Unclear` or `Missing` item (`User-Confirmed` tag).
  - **Paste Client Reply** drawer (`POST /api/resolve`) that extracts newly answered items, appends the reply to the immutable left-pane log, preserves existing manual `User-Confirmed` edits and unanswered Turn-0 questions, and monotonically updates the Readiness Score.
- **FR-2.7 Scope Gate:** When Readiness < 75%, warn the user before Step 3 (`"Clarify First"`), while providing an explicit **"Proceed with Recorded Assumptions"** toggle so users are never blocked.

### Step 3: Autonomous Architecture, Roadmap & Cost Synthesis
- **FR-3.1 Verified Scope Contract:** Explicitly separates `Must Implement` (confirmed), `Excluded / Out of Scope`, and `Open Assumptions` (unresolved items carried forward transparently).
- **FR-3.2 Multi-Agent Synthesis (`POST /api/synthesize`):**
  - **Cloud Architecture Diagram:** High-contrast **Mermaid** flowchart (rendered interactively in the browser with zoom/copy) across client, API, compute, data, and AI/external tiers.
  - **Tech Stack & Compliance Matrix:** Recommended stack + compliance considerations (`GDPR`, `HIPAA`, `SOC2`, `PCI-DSS` when applicable).
  - **Sprint Engineering Roadmap:** Sequenced sprint milestones, deliverables, and acceptance criteria.
  - **Commercial Cost & Cloud Burn:** Role-based effort estimate, milestone payment schedule (`30% / 40% / 30%`), and estimated monthly cloud infrastructure burn.
- **FR-3.3 Editable Outputs:** Users can edit brief/SOW fields inline before exporting.

### Step 4: Client-Ready Export Packet
- **FR-4.1 Dual Preview Mode:** Toggle between **Internal Engineering View** (full provenance + assumptions + architecture) and **Client-Ready SOW View**.
- **FR-4.2 Exports:** 1-click Copy Markdown, Download `.md`, and clean multi-page **Print / PDF** (`BriefToBuild_<Project>_SOW.pdf`).

---

## 4. Non-Functional Requirements & Guardrails
- **NFR-1 Multi-Provider AI Fallback + Offline Mode:** `Gemini 2.5 Flash` → `Groq (llama-3.3-70b-versatile)` → `OpenRouter` → **100% Deterministic Offline Heuristic/Template Fallback** so the live demo never crashes on rate limits or missing keys.
- **NFR-2 Security & Input Safety:** Strict Pydantic v2 + TypeScript/Zod schema validation, prompt-injection resilience (client text treated strictly as untrusted data), XSS-safe rendering, and API rate limiting.
- **NFR-3 Persistence:** Auto-save active workspace session in `localStorage` with `New Project` reset.
- **NFR-4 Responsive SaaS UI:** Linear/Stripe-inspired light editorial theme (`#F8FAFC` background, `#0F172A` slate ink, `#2563EB` cobalt primary, semantic emerald/amber/rose badges). Full split-pane on desktop; clean stacked tabs on mobile (`390px+`).

---

## 5. Testing & Evaluation Requirements
1. **Backend (`pytest`):** Unit & integration tests for `/api/health`, `/api/intake/transcribe`, `/api/verify`, `/api/resolve`, `/api/synthesize`, substring quote-locking, readiness math, offline fallback, and Mermaid syntax validity.
2. **Frontend (`vitest`):** Stepper navigation, state merge invariants, and Markdown/export formatting.
3. **Adversarial Golden Dataset (`evals/`):** 16+ test cases (vague inputs, prompt injection, XSS payloads, Hinglish/messy chats, contradictory threads) asserting `0` fabricated confirmed quotes and `100%` `"To be confirmed"` enforcement.
