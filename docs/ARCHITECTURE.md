# Architecture: CodeReview AI

**Version:** 1.1 | **Updated:** 29 Dec 2026

A modular monolith: one FastAPI process, one SQLite file, static frontend served at `/static`.

## 1. Overview
```
Browser --JSON + X-Client-ID--> FastAPI (backend/main.py)
  Middleware: SlowAPI, CORS, security headers
  Reviewers (sequential): security, quality, bug, practices, dependency
  Aggregator --> Explainer --> Google Gemini
  SQLAlchemy --> SQLite        ReportLab --> PDF
```

## 2. Components
| File | Responsibility |
|---|---|
| main.py | Routes, middleware, scan orchestration |
| config.py | Settings from `.env` |
| database.py, models.py | Engine, session, ORM |
| schemas.py | Pydantic request/response models |
| auth.py | Client ID, admin token, limiter, `is_private_ip` |
| reviewers/__init__.py | `Finding` dataclass, `Reviewer` base (reviewers do not inherit it) |
| reviewers/*.py | Analysis |
| aggregator.py | Merge, sort, score, grade, AI selection, comparison |
| explainer.py | Gemini calls and in-memory cache |
| report.py | PDF |

## 3. Finding contract
```json
{"rule_id":"SEC003","category":"security","severity":"Critical","line_no":12,
 "title":"Use of eval() or exec()","description":"...","fix":"...",
 "ai_explanation":"","fix_code":""}
```

## 4. API
| Method | Path | Notes |
|---|---|---|
| GET | `/` | Redirects to `/static/index.html` |
| POST | `/scan` | 5/min/IP |
| GET | `/session/{id}` | Owner only |
| GET | `/sessions` | Last 20 |
| PATCH | `/issue/{item_id}` | `{"status": "..."}` |
| GET | `/report/{id}/pdf` | 10/hour/IP |
| GET | `/history` | Top 10 |
| GET | `/admin/analytics` | Bearer token |
| GET | `/health` | No auth |

Scan response: `session_id, overall_score, grade, summary_counts, findings, warnings, ai_status, comparison`.

## 5. Scan flow
1. Rate limit, client ID check, Pydantic validation (strips null bytes).
2. Text-based private-address check.
3. SHA-256 of code.
4. Run reviewers for the review type; exceptions become warnings.
5. Deduplicate, sort, score, grade, count.
6. Select up to N Critical/High findings and explain them one by one. **The explained list replaces the full list**, dropping other findings.
7. Save session and items; update mistake patterns.
8. Compare with parent session if given.

## 6. Data model
`ScanSession 1--N ReviewItem`; `MistakePattern` is linked by `client_id`. Tables are created with `create_all()`; no migrations. SQLite foreign keys are not enforced.

## 7. Identity
Students have no login: the browser stores a UUID in `localStorage` (`clientId`). This identifies, not authenticates. Admin uses a static token compared with `hmac.compare_digest`. Current results and last submitted code are kept in the browser's `sessionStorage`.

## 8. Security
| Concern | Control | Gap |
|---|---|---|
| Code execution | Static analysis only | `eval` on Safety output |
| Abuse | Rate limits, AI cap | Limiter is in memory |
| XSS | CSP | `innerHTML` rendering; CSP also blocks our inline code |
| SSRF | Text check; server fetches no URLs | False positives |
| Privacy | No code in database | Finding text goes to Gemini and may include identifiers |
| Secrets | `.env` | None known |

## 9. Deployment
Single Uvicorn worker on Render: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`. Free-tier disk is ephemeral. `requirements.txt` includes the analyzers.

## 10. Next changes
1. Keep the full finding list and merge explanations into it.
2. Return item IDs, status and fix_code.
3. Move inline script and handlers into JS files; escape output.
4. Check only real URLs for private addresses.
5. Move to the `google-genai` SDK and a current model (for example `gemini-3.8-flash`).
6. Parse Safety/pip-audit with `json` and correct keys.
7. Run blocking work in threads.