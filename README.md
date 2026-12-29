# CodeReview AI

**Code review for AI-generated code, built for students.** Paste code, get a score, a grade, findings by severity and AI explanations (Google Gemini). No Git or CI.

> Software Engineering Lab, CS3007 | 2026-27 Odd Semester | Docs updated 29 Dec 2026

## Features

- Paste Python, JavaScript or HTML; choose Quick, Full or Security
- Security: regex rules for all languages, plus Bandit for Python
- Python only (Full): Pylint, pattern-based bug checks, best-practice checks
- Gemini explanations for up to 10 Critical/High findings
- Score and grade, re-scan comparison, PDF download, mistake history API
- Submitted code is not saved in the database

See [Known issues](#known-issues) before relying on or demoing these.

## Tech stack

Python 3.11+, FastAPI, Uvicorn, SQLAlchemy + SQLite, Pydantic, SlowAPI, Bandit, Pylint, Radon, Safety, pip-audit, google-generativeai, ReportLab, HTML/CSS/vanilla JavaScript.

## Structure

```
backend/
  main.py  config.py  database.py  models.py  schemas.py  auth.py
  aggregator.py  explainer.py  report.py
  reviewers/  __init__.py (Finding, Reviewer)  security_  quality_  bug_  practices_  dep_reviewer.py
frontend/
  index.html  review.html  history.html  report.html (empty placeholder)
  css/style.css  js/app.js  js/review.js
docs/
  PRD.md  SRS.md  ARCHITECTURE.md  DESIGN.md  DEVELOPMENT.md  FR_EXAMPLES.md
requirements.txt
```

## Setup

```bash
git clone <your-repo-url> && cd <repo>
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create `.env` in the project root:

```
GEMINI_API_KEY=your_key_here
DATABASE_URL=sqlite:///./codereview.db
ADMIN_TOKEN=
ALLOWED_ORIGINS=["http://localhost:8000"]
```

| Variable | Purpose | Default |
|---|---|---|
| `GEMINI_API_KEY` | AI explanations (optional) | empty |
| `ADMIN_TOKEN` | Enables `/admin/analytics` | empty (disabled) |
| `DATABASE_URL` | SQLAlchemy URL | `sqlite:///./codereview.db` |
| `ALLOWED_ORIGINS` | JSON list for CORS | `["http://localhost:8000"]` |
| `RATE_LIMIT_PER_MINUTE` | Scans per minute per IP | 5 |
| `MAX_AI_EXPLANATIONS_PER_SCAN` | Explanation cap | 10 |
| `SECRET_KEY` | Declared but unused | placeholder |

Do not add other keys (such as `ANTHROPIC_API_KEY`) to `.env`: startup fails with "Extra inputs are not permitted".

Run from the project root, then open <http://localhost:8000>:

```bash
uvicorn backend.main:app --reload
```

## Review types

| Type | Runs |
|---|---|
| Quick | Security (regex + Bandit) |
| Full | Security, Quality, Bug, Practices; Dependency if requirements given |
| Security | Security; Dependency if requirements given |

## Scoring

Critical 10, High 7, Medium 4, Low 1. `score = max(0, 100 - total)`. A 90+, B 70-89, C 50-69, F below 50.

## API

Endpoints marked * need an `X-Client-ID` header containing a UUID.

| Method | Path | Purpose |
|---|---|---|
| POST | `/scan` * | Run a review |
| GET | `/session/{id}` * | Stored review |
| GET | `/sessions` * | Last 20 reviews |
| PATCH | `/issue/{id}` * | Set status |
| GET | `/report/{id}/pdf` * | PDF (10/hour/IP) |
| GET | `/history` * | Top 10 patterns |
| GET | `/admin/analytics` | Stats (`Authorization: Bearer <token>`) |
| GET | `/health` | Health check |

## Known issues

1. The private-address check searches the whole code as text. Code containing `10.`, `127.`, `192.168.`, `::1` (including `a[::1]`) or `localhost` is rejected with 403.
2. When any Critical/High finding exists, only those (max 10) are returned and saved. Lower findings are dropped, though score and counts include them.
3. Status changes fail in the UI because the API returns no item IDs.
4. The CSP `default-src 'self'` blocks the inline script in `history.html`, the inline `onchange` handlers on the review page, and Swagger UI at `/docs`.
5. The configured model, `gemini-1.5-flash`, has been shut down by Google, so explanations come back empty while `ai_status` still says `ok`.
6. Dependency CVE results are not parsed correctly (Safety uses `eval`; pip-audit keys are wrong).
7. The Radon complexity check never fires; the maintainability index is not implemented.
8. The review page inserts text with `innerHTML` (HTML injection risk).

## Limitations

Single snippet only; JavaScript/HTML get security regex checks only; free hosting may wipe SQLite on redeploy.
