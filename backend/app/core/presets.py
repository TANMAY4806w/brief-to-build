"""
Built-in Try-Me Presets (4 realistic scenarios) and Project Type Lenses.
"""

from typing import Dict, List
from app.schemas.verify import ProjectLens

LENS_GUIDANCE: Dict[ProjectLens, str] = {
    "Auto": "Infer domain requirements automatically from the client request.",
    "Marketing Website": "Check page count, CMS (WordPress/Webflow/Next.js), copywriting/asset ownership, SEO, and contact forms.",
    "Web / SaaS App": "Check authentication/RBAC, multi-tenancy, billing/Stripe, third-party APIs, hosting, and admin dashboard.",
    "Mobile App": "Check iOS vs Android vs cross-platform, push notifications, offline sync, app store accounts, and backend APIs.",
    "E-Commerce": "Check product catalog size, cart/checkout, payment gateway (Stripe/Razorpay), shipping/tax rules, and inventory sync.",
    "UI/UX Design": "Check Figma screen count, design system/tokens, responsive breakpoints, interactive prototypes, and dev handoff.",
}

TRY_ME_PRESETS: List[Dict[str, str]] = [
    {
        "id": "vague-whatsapp",
        "title": "Vague WhatsApp Request",
        "project_lens": "Web / SaaS App",
        "raw_text": (
            "Hey, we need a modern, clean fitness app built ASAP. "
            "Something like Peloton but simple and user-friendly for our local gym members. "
            "Budget is around 50k. Let us know when you can start!"
        ),
    },
    {
        "id": "discovery-transcript",
        "title": "Discovery Call Transcript",
        "project_lens": "Web / SaaS App",
        "raw_text": (
            "Client: We are launching MedBridge, a HIPAA-compliant patient triage portal on AWS. "
            "We need Next.js for the clinician web dashboard, FastAPI backend, PostgreSQL database, "
            "and AI document summarization for intake PDFs. Target launch is 10 weeks from kickoff. "
            "We will provide our brand logo and clinical PDF templates, and we need role-based access "
            "for doctors and nurses. Acceptance criteria is passing our security checklist and UAT sign-off."
        ),
    },
    {
        "id": "partial-saas",
        "title": "Partial SaaS Scope",
        "project_lens": "Web / SaaS App",
        "raw_text": (
            "Looking to build a B2B invoice automation dashboard in React and Python. "
            "Must support PDF invoice upload, OCR extraction, and CSV export. "
            "We want it scalable for 5k monthly active users. "
            "Not sure yet about Stripe billing or who is writing the onboarding copy."
        ),
    },
    {
        "id": "contradictory-thread",
        "title": "Contradictory / Messy Thread",
        "project_lens": "E-Commerce",
        "raw_text": (
            "Hi! Need an e-commerce store for handmade ceramics. "
            "Wait—actually we only need 3 landing pages, no checkout yet... "
            "Actually my co-founder says we DO need Razorpay checkout and inventory tracking, etc. "
            "Launch must be next Friday, or maybe end of Q3 depending on photography."
        ),
    },
]
