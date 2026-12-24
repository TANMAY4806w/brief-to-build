"""
Agent 3: High-Contrast Mermaid Diagram Generator.
Generates clean `flowchart TD` diagrams with zero `fill:#` styling so they render
with crisp contrast in both light and dark UI themes.
"""

from app.schemas.synthesize import SynthesizeRequest


def build_mermaid_flowchart(req: SynthesizeRequest) -> str:
    """
    Builds a high-contrast Mermaid flowchart (flowchart TD) across Client, Compute,
    AI/External, Persistence, and Cloud Security tiers.
    """
    tags_lower = [t.lower() for t in req.compliance_tags]
    has_hipaa = any("hipaa" in t for t in tags_lower)
    has_gdpr = any("gdpr" in t for t in tags_lower)
    has_pci = any("pci" in t for t in tags_lower)
    cloud = req.preferred_cloud or "AWS"

    lines = [
        "flowchart TD",
        '    subgraph Ingress ["1. Client & Ingress Tier"]',
        '        WebClient["Web Client (Next.js / React)"]',
        '        MobileClient["Mobile / Responsive Client"]',
        '        APIGateway["API Gateway & WAF (TLS 1.3)"]',
        "        WebClient --> APIGateway",
        "        MobileClient --> APIGateway",
        "    end",
        "",
        '    subgraph CoreServices ["2. Application & Compute Tier"]',
        '        AuthService["Auth & RBAC Service (OAuth2 / JWT)"]',
        '        BusinessAPI["Core Application API (FastAPI / Python)"]',
        '        WorkerQueue["Async Worker Queue (Celery / Redis)"]',
        "        APIGateway --> AuthService",
        "        APIGateway --> BusinessAPI",
        "        BusinessAPI --> WorkerQueue",
        "    end",
        "",
        '    subgraph AIService ["3. AI & Integration Tier"]',
        '        LLMOrchestrator["AI Orchestrator & Quote Gate"]',
        '        VectorDB["Vector Store (pgvector / Qdrant)"]',
        '        ModelInference["LLM Fallback Chain (Gemini / Groq / OpenRouter)"]',
        "        BusinessAPI --> LLMOrchestrator",
        "        LLMOrchestrator --> VectorDB",
        "        LLMOrchestrator --> ModelInference",
        "    end",
        "",
        '    subgraph Persistence ["4. Storage & Persistence Tier"]',
        '        PrimaryDB[("Primary DB (PostgreSQL 16)")]',
        '        CacheTier[("Cache Layer (Redis 7.2)")]',
        '        BlobStorage[("Object Storage (S3 / Cloud Storage)")]',
        "        BusinessAPI --> PrimaryDB",
        "        BusinessAPI --> CacheTier",
        "        WorkerQueue --> BlobStorage",
        "    end",
        "",
        f'    subgraph Infra ["5. Cloud & Observability ({cloud})"]',
        '        Observability["Monitoring & Audit Logs (Prometheus / Grafana)"]',
        '        CICD["CI/CD Pipeline (GitHub Actions & Docker)"]',
        "    end",
        "",
        "    BusinessAPI -.-> Observability",
        "    APIGateway -.-> CICD",
    ]

    if has_hipaa:
        lines.append('    PrimaryDB -.-> HIPAA["HIPAA At-Rest AES-256 & BAA Isolation"]')
    if has_gdpr:
        lines.append('    PrimaryDB -.-> GDPR["GDPR Consent & Right-to-Forget Worker"]')
    if has_pci:
        lines.append('    APIGateway -.-> PCI["PCI-DSS Tokenized Payment Boundary"]')

    return "\n".join(lines)
