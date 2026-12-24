"""Health check & presets endpoints."""

import os
from fastapi import APIRouter
from app.core.presets import LENS_GUIDANCE, TRY_ME_PRESETS

router = APIRouter(prefix="/api", tags=["System"])


@router.get("/health")
def health_check():
    """Returns service health and active AI provider readiness."""
    return {
        "status": "healthy",
        "service": "BriefToBuild",
        "version": "1.0.0",
        "integrations": {
            "gemini": bool(os.getenv("GEMINI_API_KEY")),
            "groq": bool(os.getenv("GROQ_API_KEY")),
            "openrouter": bool(os.getenv("OPENROUTER_API_KEY")),
            "assemblyai": bool(os.getenv("ASSEMBLYAI_API_KEY")),
            "deterministic_offline_engine": True,
        },
    }


@router.get("/presets")
def get_presets():
    """Returns built-in Try-Me scenarios and Project Type Lens guidance."""
    return {
        "presets": TRY_ME_PRESETS,
        "lenses": LENS_GUIDANCE,
    }
