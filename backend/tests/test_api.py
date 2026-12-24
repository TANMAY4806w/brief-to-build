"""
FastAPI Integration Tests for BriefToBuild endpoints.
"""

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_and_presets():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["service"] == "BriefToBuild"
    assert data["integrations"]["deterministic_offline_engine"] is True

    presets_res = client.get("/api/presets")
    assert presets_res.status_code == 200
    presets_data = presets_res.json()
    assert len(presets_data["presets"]) == 4
    assert "Web / SaaS App" in presets_data["lenses"]


def test_verify_validation_and_offline_flow(monkeypatch):
    for key in ("GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY"):
        monkeypatch.delenv(key, raising=False)

    # Too short (<15 chars) -> 422
    bad_res = client.post("/api/verify", json={"raw_text": "Too short"})
    assert bad_res.status_code == 422

    # Valid vague WhatsApp request
    res = client.post(
        "/api/verify",
        json={
            "raw_text": "Hey, we need a modern, clean fitness app built ASAP. Budget is around 50k.",
            "project_lens": "Web / SaaS App",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["provider_used"] == "offline-heuristic"
    assert 0 <= data["readiness_score"] <= 100
    assert data["readiness_band"] in ("Ready to Quote", "Clarify First", "High Risk")
    assert len(data["items"]) >= 6
    assert len(data["vague_hits"]) >= 3


def test_resolve_endpoint(monkeypatch):
    for key in ("GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY"):
        monkeypatch.delenv(key, raising=False)

    verify_res = client.post(
        "/api/verify",
        json={"raw_text": "Need a simple web app built ASAP for our clinic."},
    ).json()

    first_item_id = verify_res["items"][0]["id"]
    resolve_res = client.post(
        "/api/resolve",
        json={
            "previous_analysis": verify_res,
            "inline_resolutions": [
                {"item_id": first_item_id, "resolved_detail": "Next.js patient portal"}
            ],
            "client_reply": "Timeline is 8 weeks and budget is $15,000.",
        },
    )
    assert resolve_res.status_code == 200
    updated = resolve_res.json()
    assert updated["readiness_score"] >= verify_res["readiness_score"]
    assert "--- Client Reply ---" in updated["raw_text"]


def test_synthesize_scope_gate_and_export(monkeypatch):
    for key in ("GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY"):
        monkeypatch.delenv(key, raising=False)

    verify_res = client.post(
        "/api/verify",
        json={"raw_text": "Build a modern fitness app ASAP."},
    ).json()
    assert verify_res["readiness_score"] < 75

    # Blocked by Scope Gate when proceed_with_assumptions is False
    blocked = client.post(
        "/api/synthesize",
        json={
            "project_name": "FitPulse",
            "client_industry": "SaaS",
            "vision_description": "Build a modern fitness app ASAP.",
            "verified_analysis": verify_res,
            "proceed_with_assumptions": False,
        },
    )
    assert blocked.status_code == 422

    # Allowed when proceed_with_assumptions is True
    allowed = client.post(
        "/api/synthesize",
        json={
            "project_name": "FitPulse",
            "client_industry": "SaaS",
            "vision_description": "Build a modern fitness app ASAP.",
            "verified_analysis": verify_res,
            "proceed_with_assumptions": True,
        },
    )
    assert allowed.status_code == 200
    proposal = allowed.json()
    assert proposal["project_name"] == "FitPulse"

    export_res = client.post(
        "/api/export-sow",
        json={"proposal": proposal, "view_mode": "client"},
    )
    assert export_res.status_code == 200
    assert "Statement of Work (SOW)" in export_res.json()["markdown"]


def test_transcribe_validation():
    # Invalid file extension
    res_bad_ext = client.post(
        "/api/intake/transcribe",
        files={"file": ("notes.txt", b"hello", "text/plain")},
    )
    assert res_bad_ext.status_code == 400

    # Empty file
    res_empty = client.post(
        "/api/intake/transcribe",
        files={"file": ("call.mp3", b"", "audio/mpeg")},
    )
    assert res_empty.status_code == 400
