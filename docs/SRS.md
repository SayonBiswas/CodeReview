# Software Requirements Specification: CodeReview AI

**Version:** 1.1 | **Updated:** 29 Dec 2026

Status: **Met**, **Partial**, **Not met** (from reading the code).

## 1. Scope
Accepts pasted Python, JavaScript or HTML and optional `requirements.txt`, analyses statically, adds Gemini explanations, stores findings, and provides status tracking, PDF and history.

## 2. Roles
| Role | Identification | Access |
|---|---|---|
| Student | `X-Client-ID` UUID | Own sessions, issues, PDF, history |
| Admin | Bearer `ADMIN_TOKEN` | Analytics |

## 3. Functional requirements
| ID | Requirement | Status |
|---|---|---|
| FR-01 | `POST /scan` accepts code, language, review_type, requirements, parent_session_id | Met |
| FR-02 | Language is python, javascript or html (else 422) | Met |
| FR-03 | Review type is quick, full or security (else 422) | Met |
| FR-04 | Code is 10 to 50,000 characters | Met |
| FR-05 | Reject whitespace-only code | Met |
| FR-06 | Strip null bytes | Met |
| FR-07 | Requirements up to 10,000 characters | Met |
| FR-08 | Block private/internal URLs with 403 | Partial: matches plain text anywhere in code |
| FR-09 | Syntax error reported as Critical finding | Not met (Pylint may report it as High) |
| FR-10 | Detect secrets, SQL injection, eval/exec, private URLs, HTTP; merge Bandit | Partial: SQL regex is narrow; private URLs are mostly rejected first |
| FR-11 | Pylint, complexity >10, maintainability <20, long functions, docstrings, print, TODO | Partial: complexity and maintainability missing |
| FR-12 | AST bug detection | Partial: only shadowed built-ins use AST; `== None` matched only before `)` or `,` |
| FR-13 | Best practices: wildcard import, globals, magic numbers, main guard | Partial: heuristic, flags constants |
| FR-14 | Safety and pip-audit, deduplicated, with versions and CVE | Not met; only bare unpinned names are flagged |
| FR-15 | Finding has category, severity, line, title, description, fix | Met |
| FR-16 | Concurrent reviewers, timeouts, warnings on failure | Partial: sequential; tool timeouts are silent |
| FR-17 | Never execute submitted code | Met |
| FR-20 | Deduplicate by (category, line, title) | Met |
| FR-21 | Weights 10/7/4/1 | Met |
| FR-22 | Score = max(0, 100 - total) | Met |
| FR-23 | Grades A/B/C/F at 90/70/50 | Met |
| FR-24 | Sort by severity, then line | Met |
| FR-25 | Counts by severity and category | Partial: severity only |
| FR-26 | Return and store all merged findings | Not met when Critical/High exist |
| FR-30 | Explain top N Critical/High findings | Not met: model shut down |
| FR-31 | 3-sentence explanation and code fix | Met in prompt only |
| FR-32 | Parse into explanation and fix_code | Partial: non-JSON reply is cut to 200 characters |
| FR-33 | AI failure sets `ai_status`; scan succeeds | Partial: scan succeeds, status stays `ok` |
| FR-34 | Cache by rule and language | Met (in memory; also caches failures) |
| FR-40 | Store session metadata and SHA-256 hash | Met |
| FR-41 | Do not persist code or requirements | Met for the database (temp files are deleted) |
| FR-42 | Store findings with status `open` | Partial (see FR-26) |
| FR-43 | `GET /session/{id}`: 422 invalid, 404 unknown | Partial: no item id, status or fix_code |
| FR-44 | Owner-only access | Partial: comparison does not check the parent session's owner |
| FR-50 | Statuses open, acknowledged, in_progress, resolved, ignored | Met in API; broken in UI |
| FR-51 | Invalid transitions return 409 | Not met: any valid status accepted |
| FR-53 | Re-scan reports resolved, still open, new by (category, title) | Partial: no status updates on old items |
| FR-60 | Update mistake pattern counts per client | Met (pattern = category_ruleid) |
| FR-61 | `GET /history` sorted by count | Met (top 10) |
| FR-62 | History view with top 5 and tips | Not met |
| FR-70 | PDF with cover, summary, findings, suggestions | Met; long cells may overflow |
| FR-71 | Red, orange, yellow, green severity colours | Met |
| FR-72 | PDF 10/hour/IP | Met |
| FR-80 | Admin analytics | Met |
| FR-81 | Rule toggles | Not met |
| FR-82 | Limits configurable by environment | Met |

## 4. Data
| Entity | Fields |
|---|---|
| ScanSession | id, created_at, language, review_type, overall_score, grade, code_length, code_hash, client_id, parent_session_id |
| ReviewItem | id, session_id, category, severity, line_number, title, description, ai_explanation, fix_suggestion, status, rule_id |
| MistakePattern | id, client_id, language, pattern_type, occurrence_count, last_seen; unique (client_id, language, pattern_type) |

## 5. Security requirements
| ID | Requirement | Status |
|---|---|---|
| SR-01 | Rate limits with 429 | Met |
| SR-02 | nosniff, DENY, Referrer-Policy, CSP | Met; CSP breaks inline script |
| SR-03 | CORS from env, no credentials | Met |
| SR-04 | ORM only; UUID path validation | Met for paths; `parent_session_id` unchecked |
| SR-05 | Secrets from environment | Met |
| SR-06 | Escape rendered text | Not met (`innerHTML`) |
| SR-07 | Argument-list subprocesses, temp cleanup | Met |
| SR-08 | No code in logs | Met (no application logging) |
| SR-09 | No `eval` of tool output | Not met (dependency reviewer) |

## 6. Non-functional (untested)
Quick scan p95 up to 10 s; full up to 30 s (300 lines); 10 concurrent scans; WCAG 2.1 AA; current Chrome, Firefox, Edge, Safari; 70% coverage on reviewers and aggregator. Scans currently block the event loop.

## 7. Errors
422 validation; 403 private address; 400 missing or bad client ID; 429 rate limit; 404 unknown or unowned; reviewer exception appears in `warnings`.

## 8. Acceptance tests
| Test | Input | Expected |
|---|---|---|
| T1 | `eval(input())` | Critical finding |
| T2 | `def f(x=[]):` (Full) | Mutable default (High) |
| T3 | `password = "abcd1234"` | Critical secret |
| T4 | 50,001 characters | 422 |
| T5 | 6 scans in 60 s | 429 |
| T6 | No Gemini key | Scan succeeds; `ai_status` unavailable (fails now) |
| T7 | Set status, refresh | Persists (fails in UI) |
| T8 | Re-submit fixed code | Reported resolved |
| T9 | `<script>` in code | Shown as text |
| T10 | Inspect database | No raw code |