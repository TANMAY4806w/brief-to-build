# BriefToBuild — REST API Reference

Interactive OpenAPI documentation is served automatically by FastAPI:
- **Swagger UI:** `GET /docs`
- **ReDoc:** `GET /redoc`

---

## Endpoints

| Method | Path | Purpose | Rate Limit |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service health & active provider flags | — |
| `GET` | `/api/presets` | 4 Try-Me scenarios & 6 Project Type Lenses | — |
| `POST` | `/api/intake/transcribe` | Transcribe `.mp3/.wav/.m4a/.webm` (≤ 25 MB) via AssemblyAI | — |
| `POST` | `/api/verify` | Extract claims, lock `[start_offset, end_offset]` quotes & score readiness | 30 req / 60s |
| `POST` | `/api/resolve` | Merge inline `User-Confirmed` edits and/or pasted client replies | 30 req / 60s |
| `POST` | `/api/synthesize` | Run 5-agent pipeline (enforces 75% Scope Gate unless overridden) | 20 req / 60s |
| `POST` | `/api/export-sow` | Export `ArchitectureProposal` as `client` or `internal` Markdown | — |

---

## Error Codes

- `400 Bad Request` — Invalid/empty audio file or missing resolution payload in `/api/resolve`.
- `413 Payload Too Large` — Audio upload exceeds `25 MB`.
- `422 Unprocessable Entity` — Pydantic validation failure (`raw_text` < 15 or > 12,000 chars) or Scope Gate block (`readiness_score < 75` and `proceed_with_assumptions=false`).
- `429 Too Many Requests` — Sliding-window rate limit exceeded.
