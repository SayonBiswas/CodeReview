# Development Plan: CodeReview AI

**Version:** 1.1 | **Updated:** 29 Dec 2026

## 1. Status
- [x] FastAPI app, config, database, models, schemas
- [x] Client ID, admin token, rate limits, headers, CORS
- [x] Security, quality, bug, practices, dependency reviewers (see gaps)
- [x] Aggregator, explainer, PDF
- [x] Home, review and history pages
- [x] Re-scan comparison, admin analytics
- [ ] Report view, rule toggles, application logging
- [ ] Tests (not verified in this review), deployment

## 2. Fix order
**P0 (before any demo)**
- [ ] Stop dropping non-explained findings (`main.py`)
- [ ] Narrow the private-address check (`auth.py`)
- [ ] Return item id, status, fix_code (`schemas.py`, `main.py`, `models.py`)
- [ ] Remove inline script and handlers (`history.html`, `review.js`)
- [ ] Replace the Gemini model and SDK; report real `ai_status`

**P1**
- [ ] Remove `eval`; fix Safety and pip-audit parsing
- [ ] Escape all rendered text
- [ ] Fix Radon (`radon cc -s` or the Python API); add maintainability index
- [ ] Check parent session ownership
- [ ] Run reviewers in threads; add timeout warnings

**P2**
- [ ] AST-based bug checks, less noisy practice rules
- [ ] Status transition rules, rule toggles
- [ ] History tips, report view

## 3. Testing
Add `pytest` to requirements (it is not listed). Cover: each reviewer with seeded and clean samples; score boundaries 49/50, 69/70, 89/90; `a[::1]` and `10.5` must not be blocked; all findings survive explanation; owner checks; XSS input.

Before release: `bandit -r backend/`, `pip-audit`, `safety check`.

## 4. Definition of done
Acceptance tests T1-T10 (SRS) pass locally and deployed; no raw code stored; README setup works; docs match code.