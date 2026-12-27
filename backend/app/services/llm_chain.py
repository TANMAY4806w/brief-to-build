"""
Multi-Provider LLM Fallback Chain + Deterministic Offline Engine.
Order: Gemini 2.5 Flash -> Groq (Llama-3.3-70B) -> OpenRouter -> Deterministic Offline Fallback.
"""

import json
import logging
import os
import re
import time
from typing import Any, Dict, Optional, Tuple

from app.schemas.verify import ProjectLens, RawLLMExtraction
from .offline_verifier import run_offline_verification
from .prompts import VERIFY_SYSTEM_PROMPT, build_verify_user_prompt

logger = logging.getLogger("brieftobuild.llm")


def _extract_json_object(raw: str) -> str:
    cleaned = raw.strip()
    cleaned = re.sub(r"^```json\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"^```\s*", "", cleaned)
    cleaned = re.sub(r"```\s*$", "", cleaned).strip()
    first_brace = cleaned.find("{")
    last_brace = cleaned.rfind("}")
    if first_brace != -1 and last_brace > first_brace:
        return cleaned[first_brace : last_brace + 1]
    return cleaned


def _call_gemini(system_prompt: str, user_prompt: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise RuntimeError("Missing GEMINI_API_KEY")
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=f"{system_prompt}\n\n{user_prompt}",
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.1,
        ),
    )
    return response.text or ""


def _call_groq(system_prompt: str, user_prompt: str) -> str:
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise RuntimeError("Missing GROQ_API_KEY")
    from groq import Groq

    client = Groq(api_key=api_key, timeout=20.0)
    completion = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.1,
        max_tokens=2500,
    )
    return completion.choices[0].message.content or ""


def _call_openrouter(system_prompt: str, user_prompt: str) -> str:
    api_key = os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        raise RuntimeError("Missing OPENROUTER_API_KEY")
    from openai import OpenAI

    client = OpenAI(
        api_key=api_key,
        base_url="https://openrouter.ai/api/v1",
        timeout=25.0,
    )
    completion = client.chat.completions.create(
        model="meta-llama/llama-3.3-70b-instruct",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.1,
        max_tokens=2500,
    )
    return completion.choices[0].message.content or ""


_PROVIDERS = [
    ("gemini", "GEMINI_API_KEY", _call_gemini),
    ("groq", "GROQ_API_KEY", _call_groq),
    ("openrouter", "OPENROUTER_API_KEY", _call_openrouter),
]


def extract_brief_with_fallback(
    raw_text: str,
    project_lens: ProjectLens = "Auto",
) -> Tuple[RawLLMExtraction, str, int]:
    """
    Attempts Gemini -> Groq -> OpenRouter with 1 schema-repair retry per provider,
    then falls back seamlessly to the 100% deterministic offline verifier.
    Returns (RawLLMExtraction, provider_used, latency_ms).
    """
    start = time.perf_counter()

    for name, env_key, caller in _PROVIDERS:
        if not os.getenv(env_key):
            continue
        try:
            prompt = build_verify_user_prompt(raw_text, project_lens)
            raw_json = caller(VERIFY_SYSTEM_PROMPT, prompt)
            try:
                parsed = json.loads(_extract_json_object(raw_json))
                extraction = RawLLMExtraction.model_validate(parsed)
                latency_ms = int((time.perf_counter() - start) * 1000)
                return extraction, name, latency_ms
            except Exception as schema_err:
                hint = str(schema_err)[:120]
                retry_prompt = build_verify_user_prompt(raw_text, project_lens, repair_hint=hint)
                retry_raw = caller(VERIFY_SYSTEM_PROMPT, retry_prompt)
                parsed = json.loads(_extract_json_object(retry_raw))
                extraction = RawLLMExtraction.model_validate(parsed)
                latency_ms = int((time.perf_counter() - start) * 1000)
                return extraction, name, latency_ms
        except Exception as err:
            logger.warning("Provider %s failed for /verify: %s", name, err)

    extraction = run_offline_verification(raw_text, project_lens)
    latency_ms = int((time.perf_counter() - start) * 1000)
    return extraction, "offline-heuristic", latency_ms


def synthesize_json_with_fallback(
    system_prompt: str,
    user_prompt: str,
) -> Optional[Dict[str, Any]]:
    """
    Attempts Gemini -> Groq -> OpenRouter for JSON architecture synthesis.
    Returns None if no API keys are configured or all providers fail.
    """
    for name, env_key, caller in _PROVIDERS:
        if not os.getenv(env_key):
            continue
        try:
            raw_json = caller(system_prompt, user_prompt)
            data = json.loads(_extract_json_object(raw_json))
            if isinstance(data, dict):
                data["_provider"] = name
                return data
        except Exception as err:
            logger.warning("Provider %s failed for /synthesize: %s", name, err)
    return None
