# BriefToBuild — Zero-Assumption Client Discovery, Cloud Architecture & SOW Platform

Turn messy client messages, WhatsApp threads, or voice call recordings into **quote-locked scope**, **high-contrast Mermaid cloud architectures**, **sprint roadmaps**, and **client-ready Statements of Work (SOWs)** — with **zero silent AI assumptions**.

---

## Architecture Overview

BriefToBuild uses a **decoupled two-tier architecture** inside a monorepo:
- **Frontend (`frontend/`):** Next.js 15 (App Router), TypeScript, Tailwind CSS, Motion (`motion/react`), Mermaid.js, Vitest.
- **Backend (`backend/`):** Modular Monolith in FastAPI, Python 3.11+, Pydantic v2, AssemblyAI, 4-tier LLM fallback (`Gemini 2.5 Flash` → `Groq Llama-3.3-70B` → `OpenRouter` → `Offline Heuristic`), Pytest.
- **Adversarial Evals (`evals/`):** 16-case Golden Dataset runner verifying `0` fabricated confirmed quotes and `100%` `"To be confirmed"` enforcement.

```mermaid
flowchart LR
    S1["1. Client Intake<br/>(Text / Audio / Presets / Lens)"] --> S2["2. Zero-Assumption Discovery Gate<br/>(Quote-Lock [start, end] + Readiness Score)"]
    S2 -->|"< 75%: Clarify First"| Q["P0/P1/P2 Client Questions<br/>+ Resolve / Paste Reply"]
    Q --> S2
    S2 -->|"Verified or Override"| S3["3. 5-Agent Synthesis<br/>(Scope Contract + Mermaid + Sprints + Cost)"]
    S3 --> S4["4. Client-Ready Export<br/>(Client / Internal SOW .md & Print PDF)"]
```

---

## Core Engineering Guarantees

1. **Deterministic Quote-Locking (`backend/app/core/matcher.py` & `gate.py`):** Every `Confirmed` or `Unclear` claim is verified against exact `[start_offset, end_offset]` character spans in the immutable client input. Unverified AI claims are auto-downgraded; missing items are locked to `"To be confirmed"`.
2. **6-Dimension Scope Readiness Score (`backend/app/core/readiness.py`):** Weighted scoring across `Deliverables`, `Features`, `Timeline`, `Budget & Constraints`, `Content Ownership`, and `Definition of Done` (`Ready to Quote` ≥ 75%, `Clarify First` 45–74%, `High Risk` < 45%).
3. **4-Tier AI Fallback + Offline Mode (`backend/app/services/llm_chain.py`):** `Gemini 2.5 Flash` → `Groq` → `OpenRouter` → **100% Deterministic Offline Heuristic Engine** so the platform never crashes on rate limits or missing keys.
4. **5-Agent SOW Pipeline (`backend/app/agents/`):** Discovery Scope Contract (`Must / Excluded / Open Assumptions`) → Cloud Architect → High-Contrast Mermaid Diagrammer → Sprint & INR/USD Cost Estimator → Dual-View SOW Exporter.

---

## Local Development

### 1. Backend (FastAPI — Port `8000`)
```powershell
cd backend
pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
- Interactive Swagger UI: `http://localhost:8000/docs`
- ReDoc API Reference: `http://localhost:8000/redoc`

### 2. Frontend (Next.js 15 — Port `3000`)
```powershell
cd frontend
npm install
npm run dev
```
- App URL: `http://localhost:3000`
- Workspace: `http://localhost:3000/workspace`

---

## Verification & Testing

| Suite | Command | Coverage |
| :--- | :--- | :--- |
| **Backend (`pytest`)** | `cd backend && python -m pytest -v` | 15 unit & FastAPI integration tests |
| **Frontend (`vitest`)** | `cd frontend && npx vitest run` | 4 unit tests for provenance slicing & tone formatting |
| **Golden Eval (`evals/`)** | `python evals/run_evals.py` | 16 adversarial & edge-case checks (prompt injection, XSS, Hinglish, contradictions) |

---

## Documentation

- [Product Requirements (PRD.md)](./PRD.md)
- [Master Engineering Plan (MASTER_PLAN.md)](./MASTER_PLAN.md)
- [System Architecture (docs/ARCHITECTURE.md)](./docs/ARCHITECTURE.md)
- [REST API Reference (docs/API.md)](./docs/API.md)

---

## Project Status

- **Phase 1 (FastAPI Backend + `pytest`):** Complete (`15/15` passing)
- **Phase 2 (Next.js 15 Intake + Split-Pane Discovery Gate):** Complete (`4/4` `vitest` passing)
- **Phase 3 (Mermaid Architecture, Scope Contract, Cost & Print/PDF SOW):** Complete
- **Phase 4 (16-Case Golden Dataset `evals/`, Docker, Docs):** Complete (`16/16` passing)
- **Backend Deployment (AWS EC2 `ap-south-1`):** **Live** (`https://13-203-212-70.sslip.io/docs`)
- **Frontend Deployment (Vercel):** **Live** (`https://brief-to-build-liart.vercel.app`)

---

## Live Deployment

- **Live Web App (Vercel):** https://brief-to-build-liart.vercel.app
- **Workspace (4-Step SaaS Pipeline):** https://brief-to-build-liart.vercel.app/workspace
- **Product Demo Video (1080p MP4 — GitHub Release):** https://github.com/TANMAY4806w/brief-to-build/releases/tag/v1.0.0
- **Backend API (AWS EC2 + Docker + Caddy HTTPS):** https://13-203-212-70.sslip.io
- **Swagger UI:** https://13-203-212-70.sslip.io/docs
- **ReDoc API Reference:** https://13-203-212-70.sslip.io/redoc
- **Health Endpoint:** https://13-203-212-70.sslip.io/api/health

---

## Screenshots

### 1. SaaS Overview & Interactive 4-Step Pipeline
![BriefToBuild Homepage](./docs/screenshots/01-homepage.png)

### 2. Zero-Assumption Discovery Gate (Split-Pane Quote-Lock & Readiness Gauge)
![BriefToBuild Discovery Gate](./docs/screenshots/02-discovery-gate.png)

### 3. Client-Ready SOW Export (Scope Contract, Mermaid Topology & Payment Schedule)
![BriefToBuild SOW Export](./docs/screenshots/03-sow-export.png)

---

## Deployment Guide (GitHub → Vercel + Free AWS EC2)

1. **Backend on Free AWS EC2 (`t3.micro`, `ap-south-1`):**
   - Runs `backend/Dockerfile` (`python:3.12-slim` + Uvicorn on port `8000`) via `docker compose up -d --build`.
   - **Caddy** reverse proxy (`sslip.io`) terminates automatic Let's Encrypt HTTPS on port `443` → `127.0.0.1:8000`.
   - Configured with a 1 GB swapfile (`/swapfile`) for `t3.micro` memory stability.
2. **Frontend on Vercel:**
   - Import `TANMAY4806w/brief-to-build`, set **Root Directory** to `frontend`, and set `NEXT_PUBLIC_API_URL=https://13-203-212-70.sslip.io`.
