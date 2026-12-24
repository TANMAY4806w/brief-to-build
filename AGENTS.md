# AGENTS.md — Handoff & Workspace Guide for BriefToBuild

> **Read this first in a new chat.** This file gives any AI coding agent full context to start building **BriefToBuild** immediately without re-asking settled product questions.

## 1. Project Identity
- **Name:** `BriefToBuild` (`brief-to-build`)
- **Goal:** A portfolio-grade, full-stack B2B SaaS combining the best of two prior projects into **one cohesive 4-step workflow**:
  `1. Client Intake (Text/Voice)` → `2. Zero-Assumption Discovery Gate` → `3. Verified Scope + Cloud Architecture & Cost` → `4. Client-Ready SOW Export`
- **Workspace Root:** `C:\Users\TANMAY\OneDrive\Desktop\Resume\03_Projects\brief-to-build`
- **Key Docs:**
  - `PRD.md` — Complete Product Requirements Document
  - `MASTER_PLAN.md` — Phased engineering & architecture plan

## 2. Reference Source Projects (Read-Only Inspiration / Code Reuse)
Both prior projects sit alongside this folder in `C:\Users\TANMAY\OneDrive\Desktop\Resume\03_Projects\`:
1. **`../briefready-opencv`** (Next.js 15 + TypeScript + Vitest):
   - Reuse concepts/logic for: deterministic 2-pass substring quote-matcher (`[startOffset, endOffset]`), vague-term lexicon, 6-dimension Readiness Score, Project Archetype Lenses, multi-turn `resolveMerge`, tone-adjusted `P0/P1/P2` questions, and the 16-case Golden Dataset eval.
2. **`../cynbit-autoscope-ai`** (FastAPI + Python + Pydantic v2 + React 19 + Pytest):
   - Reuse concepts/logic for: AssemblyAI audio transcription, 5-agent architecture/sprint/cost/SOW synthesis, high-contrast Mermaid diagram generation, 100% deterministic offline fallback templates, and `pytest` patterns.

**Important:** Do **not** modify `../briefready-opencv` or `../cynbit-autoscope-ai`. Only read from them when porting or improving logic into `brief-to-build`.

## 3. Target Monorepo Layout
- `frontend/` — Next.js 15 (App Router), TypeScript, Tailwind CSS, `shadcn/ui`, `mermaid`, `vitest`
- `backend/` — FastAPI, Python 3.11+, Pydantic v2, `pytest`
- `evals/` — 16+ case adversarial Golden Dataset runner
- `docs/` — Architecture diagrams, screenshots, API docs

## 4. Environment Variables (`.env` / `.env.local` — never commit)
- `GEMINI_API_KEY`
- `GROQ_API_KEY`
- `OPENROUTER_API_KEY`
- `ASSEMBLYAI_API_KEY`

## 5. Build Execution Order
1. **Phase 1:** Scaffold `backend/` (FastAPI + Pydantic v2 + deterministic quote-verifier + 5-agent SOW synthesizer + AssemblyAI + offline fallback + `pytest`).
2. **Phase 2:** Scaffold `frontend/` (Next.js 15 + Tailwind + shadcn/ui + 4-step SaaS stepper + split-pane provenance + Readiness Gauge + Resolve/Reply loop).
3. **Phase 3:** Add interactive Mermaid viewer, Scope Contract (`Must / Excluded / Assumptions`), sprint & cost tables, and multi-page Print/PDF SOW export.
4. **Phase 4:** Run `pytest` + `vitest` + Golden Eval, deploy live (Vercel + Render), capture screenshots, and write portfolio `README.md`.
