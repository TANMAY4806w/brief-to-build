# BriefToBuild — System Architecture

BriefToBuild follows a **Decoupled Two-Tier Architecture inside a Monorepo**:
- **Frontend (`frontend/`):** Next.js 15 (App Router) + TypeScript + Tailwind CSS + Motion + Mermaid.js (Deployed on Vercel: https://brief-to-build-liart.vercel.app)
- **Backend (`backend/`):** Modular Monolith in FastAPI + Python 3.11+ + Pydantic v2 (Deployed on AWS EC2: https://13-203-212-70.sslip.io)

---

## End-to-End Data Flow

```mermaid
flowchart TD
    UI["Next.js 15 Frontend<br/>(/, /about, /workspace)"] -->|REST / JSON| API["FastAPI Modular Monolith"]

    API -->|/api/intake/transcribe| AAI["AssemblyAI SDK"]
    API -->|/api/verify & /api/resolve| LLM["4-Tier LLM Chain<br/>Gemini 2.5 -> Groq -> OpenRouter -> Offline"]
    LLM --> Gate["Provenance Gate<br/>[start_offset, end_offset] + Vague Lexicon + 6-Dim Score"]
    API -->|/api/synthesize| Agents["5-Agent Pipeline<br/>1. Discovery Scope Contract<br/>2. Cloud Architect<br/>3. Mermaid Diagrammer<br/>4. Sprint & Cost Estimator<br/>5. Dual-View SOW Exporter"]
```

---

## Why Modular Monolith for the Backend?
- **Zero network hops:** Passing validated Pydantic v2 contracts between the Provenance Gate and the 5 synthesis agents happens in-memory in milliseconds.
- **Simple free-tier deployment:** Deployed as a single Docker container (`backend/Dockerfile`) on **AWS EC2 Free Tier (`t3.micro`, `ap-south-1`)** behind **Caddy** automatic HTTPS (`https://13-203-212-70.sslip.io`).
- **Clean boundaries:** `api/`, `core/`, `agents/`, `services/`, and `schemas/` are strictly decoupled for independent unit testing (`pytest`).
