# Product Requirements Document: CodeReview AI

**Version:** 1.1 | **Updated:** 29 Dec 2026 | **Course:** CS3007

## 1. Summary
A web code reviewer for students using AI coding assistants. Paste code, get scored findings and beginner explanations, without Git or CI.

## 2. Problem
Students ship AI-generated code they may not understand. Enterprise tools need repositories and configuration, linter messages are cryptic, and learners do not see which mistakes they repeat.

## 3. Users
| User | Need |
|---|---|
| CSE lab student (primary) | Fast, understandable feedback |
| Hobbyist | Quick security and quality check |
| Instructor/admin | Aggregate usage statistics |

## 4. Goals
Review in under 30 s; explain high-priority findings; track and re-scan issues; show recurring mistakes; do not store source code.

**Non-goals:** Git/CI integration, multi-file projects, auto-fixing, accounts, teams, billing, mobile app.

## 5. Features and status
| # | Feature | Priority | Status |
|---|---|---|---|
| F1 | Paste, language, review type | Must | Done (false 403s) |
| F2 | Security scanner | Must | Done |
| F3 | Quality analyzer | Must | Partial: no complexity or maintainability results |
| F4 | Bug detector | Must | Partial: mostly regex |
| F5 | Best-practice checks | Should | Done (noisy) |
| F6 | Dependency CVE check | Should | Not working |
| F7 | Score and grade | Must | Done |
| F8 | AI explanations (Gemini) | Must | Not working: model shut down |
| F9 | Review board and status | Must | Board partial; status broken in UI |
| F10 | Re-scan comparison | Should | Done, limited by returned findings |
| F11 | PDF report | Should | Done |
| F12 | Mistake history | Should | API done; page blocked by CSP |
| F13 | Admin | Could | Analytics only |

## 6. User stories
As a student I want to paste code and pick a language; choose review depth; add `requirements.txt`; see a score and severity-ordered findings; get plain explanations and fixes; track status; re-scan; view repeated mistakes; download a PDF.
As an admin I want aggregate statistics. Rule configuration is a future story.

## 7. Success metrics (targets, not yet measured)
At least 90% of seeded issues detected; full scan p95 up to 30 s (300 lines or fewer); 95% explanation success; scans survive AI failure; no source code in the database.

## 8. Acceptance criteria
1. Python Full review returns score, grade and all findings by severity.
2. Top Critical/High findings have explanations, or a clear "AI unavailable" note.
3. Status changes persist after refresh.
4. Re-scan shows resolved and new issues.
5. PDF downloads with cover, summary, findings and suggestions.
6. History shows patterns across two scans.
7. Invalid input is rejected with clear messages.
8. Sixth scan in a minute returns 429.
9. No raw code in the database.
10. Deployed, and local setup works from the README.

Criteria 1, 2, 3 and 6 currently fail. The rest need testing.

## 9. Risks
| Risk | Mitigation |
|---|---|
| Analyzer abuse | Never execute code; 20 s tool timeouts |
| AI model retirement or cost | Configurable model; per-scan cap; cache |
| Wrong AI fixes | Present as suggestions |
| Lost data on free hosting | Hosted Postgres or document it |