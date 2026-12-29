# UI/UX Design: CodeReview AI

**Version:** 1.1 | **Updated:** 29 Dec 2026 | Describes the UI as implemented.

## 1. Principles
One clear action per screen; constructive wording; worst issues first; severity shown with text, not colour alone.

## 2. Flow
Paste code → choose language and depth → Review code → review page → fix → Re-submit → compare.

## 3. Screens
**Home (`index.html`)**: header (New review, My patterns); intro "Give your code a second set of eyes."; language select; segmented depth control (Quick scan, Full review, Security; default Full); editor with Use sample, Clear, line and character counts, Ctrl/Cmd+Enter; collapsible dependencies field (shown for all languages); Review code button; inline error; loading spinner; side panel "What you'll get".

**Review (`review.html`)**: score, grade, issue count, AI status; comparison counts on re-scan; finding cards (severity badge, line, title, description, fix, AI explanation, code fix, status select); Download PDF report; Re-submit fixed code (returns to home with the last input filled in).

**My patterns (`history.html`)**: list of pattern ID, language, last seen and count.

**Report (`report.html`)**: empty placeholder.

## 4. States
| State | Behaviour |
|---|---|
| Loading | Spinner, button disabled |
| Empty code | "Paste some code before starting a review." |
| Server error | Shows `detail`, else "Scan failed" |
| Network error | "Network error. Please try again." |
| No history | Friendly empty message |
| No findings | Empty list (no success message yet) |

## 5. Tokens (`css/style.css`)
| Token | Value |
|---|---|
| ink | #17213b |
| subtle-ink | #687188 |
| canvas | #f7f7f5 |
| paper | #ffffff |
| line / line-dark | #e2e4e8 / #cbd0d9 |
| blue / blue-dark / blue-wash | #315ced / #2048cf / #eef2ff |
| green / red / amber | #0f9c76 / #d34e5f / #b97809 |

Severity badges: Critical #c53b50, High #c56d22, Medium #b77d16, Low #16896d.

Fonts: Inter if installed, else system UI; monospace for code. Radius 7-14 px. Light theme only. Plain CSS with a few utility classes; no Tailwind.

## 6. Responsive
780 px and below: single column, two-column summary. 490 px and below: stacked controls and buttons; first nav link hidden.

## 7. Accessibility
Present: labels, `role="alert"` on errors, group label on depth control, focus styles on inputs.
To do: `aria-pressed` on depth buttons, live region for loading, label for status selects, reduced-motion support, contrast audit.

## 8. Open UI items
Status saving; history page under CSP; readable 422 and 429 messages; copy buttons, filters, score ring; report view; fix dark `theme-color` on review and history pages.