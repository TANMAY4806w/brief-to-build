"""
BriefToBuild — Unified FastAPI Backend
Combines Zero-Assumption Discovery Gate with 5-Agent Architecture & SOW Synthesis.
"""

import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.health import router as health_router
from app.api.intake import router as intake_router
from app.api.resolve import router as resolve_router
from app.api.synthesize import router as synthesize_router
from app.api.verify import router as verify_router

load_dotenv()

app = FastAPI(
    title="BriefToBuild API",
    description=(
        "Zero-Assumption Client Discovery, Quote-Locked Scope Verification, "
        "Cloud Architecture & Statement of Work (SOW) Engine"
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

allowed_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in allowed_origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(intake_router)
app.include_router(verify_router)
app.include_router(resolve_router)
app.include_router(synthesize_router)
