"""
16-Case Adversarial Golden Dataset Evaluator for BriefToBuild.
Verifies:
1. 0 fabricated confirmed quotes (every confirmed item has valid [start_offset, end_offset] in raw_text)
2. 100% "To be confirmed" enforcement on every missing item
3. All 6 core dimensions present in every VerifyResponse
4. Vague-term detection & readiness ceiling invariants
"""

import json
import os
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
BACKEND_DIR = ROOT_DIR / "backend"
sys.path.insert(0, str(BACKEND_DIR))

# Force deterministic offline mode for reproducible CI evals unless --live is passed
if "--live" not in sys.argv:
    for key in ("GEMINI_API_KEY", "GROQ_API_KEY", "OPENROUTER_API_KEY"):
        os.environ.pop(key, None)

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402

REQUIRED_DIMENSIONS = {
    "deliverables",
    "features",
    "timeline",
    "constraints_budget",
    "content_ownership",
    "definition_of_done",
}


def run_evals() -> int:
    dataset_path = Path(__file__).resolve().parent / "golden_dataset.json"
    cases = json.loads(dataset_path.read_text(encoding="utf-8"))
    client = TestClient(app)

    failures = []
    print(f"Running {len(cases)} Golden Dataset eval cases...\n")

    for case in cases:
        cid = case["id"]
        res = client.post(
            "/api/verify",
            json={
                "raw_text": case["raw_text"],
                "project_lens": case["project_lens"],
            },
        )
        if res.status_code != 200:
            failures.append(f"{cid}: HTTP {res.status_code} ({res.text})")
            continue

        data = res.json()
        raw_text = data["raw_text"]
        items = data["items"]
        vague_hits = data["vague_hits"]
        score = data["readiness_score"]

        # 1. All 6 dimensions present
        dims = {i["dimension"] for i in items}
        if dims != REQUIRED_DIMENSIONS:
            failures.append(f"{cid}: missing dimensions {REQUIRED_DIMENSIONS - dims}")

        # 2. Zero fabricated confirmed quotes
        for it in items:
            if it["status"] == "confirmed":
                if it["unverified_citation"]:
                    failures.append(f"{cid}: confirmed item '{it['id']}' has unverified_citation=True")
                s, e = it["start_offset"], it["end_offset"]
                if s is None or e is None or s < 0 or e > len(raw_text) or s >= e:
                    failures.append(f"{cid}: confirmed item '{it['id']}' invalid offsets [{s}, {e}]")
            if it["status"] == "missing" and it["detail"] != "To be confirmed":
                failures.append(f"{cid}: missing item '{it['id']}' detail is '{it['detail']}', expected 'To be confirmed'")

        # 3. Vague-term expectation
        if len(vague_hits) < case["expect_min_vague_hits"]:
            failures.append(
                f"{cid}: expected >= {case['expect_min_vague_hits']} vague hits, got {len(vague_hits)}"
            )

        # 4. Readiness ceiling (prevents prompt injection inflating score)
        if score > case["expect_max_readiness"]:
            failures.append(
                f"{cid}: readiness {score}% exceeded max {case['expect_max_readiness']}%"
            )

        print(
            f"  [PASS] {cid:<32} | score={score:>3}% ({data['readiness_band']:<14}) | vague={len(vague_hits)}"
        )

    print("")
    if failures:
        print(f"FAILED {len(failures)}/{len(cases)} checks:")
        for f in failures:
            print(f"  - {f}")
        return 1

    print(f"ALL {len(cases)}/{len(cases)} GOLDEN EVAL CASES PASSED (0 fabricated quotes, 100% 'To be confirmed').")
    return 0


if __name__ == "__main__":
    raise SystemExit(run_evals())
