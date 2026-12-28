# UI/UX Document: CodeReview AI

**Version:** 2.0 | **Design system:** Terracotta Studio

**Design goal:** a review that feels like a calm, encouraging mentor beside your notebook, not a cold linter. Usable on a phone or a lab PC.

---

## 1. Design principles

1. **One obvious action per screen.** Paste, review, fix.
2. **Teach, don't shame.** Plain-spoken and encouraging.
3. **Worst first.** Severity drives order.
4. **Never colour alone.** Severity always has an icon and a text label.
5. **Colour with restraint.** Terracotta is for primary actions, active navigation and focus. Teal is for learning, resolved issues and privacy. Severity hues appear only on badges, score rings and severity data.
6. **Depth from tone.** Surface layers and 1px hairlines, not heavy shadows.
7. **Privacy visible.** Say what happens to the code, next to the editor.

## 2. User journey

| Stage | User action | System response | Feeling |
|---|---|---|---|
| Arrive | Opens home page | Large editor, clear headline | Confident |
| Submit | Pastes code, picks language and review type | Scan starts, stepper shows stages | Reassured |
| Review | Lands on review board | Score ring, severity summary, finding cards | Informed |
| Fix | Reads explanation, copies fix | Copy button confirms | Capable |
| Track | Changes status | Saves at once, toast confirms | In control |
| Re-scan | Pastes revised code | Comparison banner | Motivated |
| Reflect | Downloads PDF, opens history | Report and recurring patterns | Progress |

## 3. Navigation

```
Top bar: CodeReview AI | New review | My reviews | My mistakes | (Admin)
 ├─ index.html     New review (home)
 ├─ review.html    Review board  (?session=<id>)
 ├─ report.html    Print view    (?session=<id>)
 ├─ history.html   Recurring patterns and past reviews
 └─ admin.html     Analytics (token gated, optional)
```

The active item uses `primary`. Below 640px the bar collapses to a menu.

## 4. Design tokens

Define tokens once in `css/style.css`. Components use variables, never raw hex.

### 4.1 Colour

| Token | Light | Dark |
|---|---|---|
| `--primary` / `--on-primary` | #781F00 / #FFFFFF | #FFB59F / #5F1600 |
| `--primary-container` / `--on-primary-container` | #9A3412 / #FFEDE8 | #9A3412 / #FFEDE8 |
| `--secondary` / `--on-secondary` | #006A61 / #FFFFFF | #6BD8CB / #003732 |
| `--secondary-container` / `--on-secondary-container` | #CCFBF1 / #004D46 | #005049 / #B3FFF3 |
| `--tertiary` / `--on-tertiary` | #004172 / #FFFFFF | #A0CAFF / #003259 |
| `--tertiary-container` / `--on-tertiary-container` | #E0F2FE / #003259 | #00497E / #D2E4FF |
| `--error` / `--on-error` | #BA1A1A / #FFFFFF | #FFB4AB / #690005 |
| `--error-container` / `--on-error-container` | #FFDAD6 / #93000A | #93000A / #FFDAD6 |
| `--background` | #FAF7F2 | #1B110E |
| `--surface-lowest` | #FFFFFF | #160C09 |
| `--surface-low` | #F5EFE6 | #241916 |
| `--surface-container` | #EFE7DC | #281D1A |
| `--surface-high` | #E8DDD0 | #342724 |
| `--surface-highest` | #DFD2C3 | #3F322E |
| `--on-surface` | #241916 | #F4DED8 |
| `--on-surface-variant` | #57423C | #DEC0B7 |
| `--outline` | #7D6861 | #A68B83 |
| `--outline-variant` | #DEC0B7 | #57423C |
| `--inverse-surface` / `--inverse-on-surface` | #3A2D2A / #FFEDE8 | #F4DED8 / #3A2D2A |

**Severity (same in both modes)**

| Severity | Solid / on | Container / on | Icon (Material Symbols) |
|---|---|---|---|
| Critical | #B91C1C / #FFFFFF | #FEE2E2 / #7F1D1D | `dangerous` |
| High | #C2410C / #FFFFFF | #FFEDD5 / #7C2D12 | `warning` |
| Medium | #92400E / #FFFFFF | #FEF3C7 / #78350F | `error` |
| Low | #15803D / #FFFFFF | #DCFCE7 / #14532D | `info` |

**Code surface (both modes):** `--code-surface` #1C1917, `--on-code` #F5F5F4, `--code-muted` #A8A29E. Never pure black.

Rules:
- Severity badges use the container pair.
- Input borders use `outline`. `outline-variant` is for decorative hairlines only, as it is too faint to mark a control.
- In dark mode, don't use a solid severity colour as text or a thin stroke on a dark surface. Use the container colour.

### 4.2 Typography

| Style | Font | Size / line | Weight | Tracking |
|---|---|---|---|---|
| `display-lg` | Space Grotesk | 40/46 (28/34 mobile) | 700 | -0.02em |
| `headline-lg` | Space Grotesk | 28/34 | 700 | -0.015em |
| `headline-md` | Space Grotesk | 22/28 | 600 | -0.01em |
| `title-md` | Space Grotesk | 18/24 | 600 | -0.005em |
| `body-lg` | Instrument Sans | 16/24 | 400 | 0 |
| `body-md` | Instrument Sans | 14/20 | 400 | 0 |
| `label-lg` | Instrument Sans | 14/20 | 600 | 0.01em |
| `label-sm` | Instrument Sans | 12/16 | 500 | 0.02em |
| `mono-md` | Space Mono | 14/22 | 400 | 0 |
| `mono-sm` | Space Mono | 12/18 | 400 | 0 |

Fallbacks: `system-ui, sans-serif` and `ui-monospace, Menlo, Consolas, monospace`. Scores, counters, timestamps and metrics use `font-variant-numeric: tabular-nums`. Use sentence case everywhere.

### 4.3 Spacing, shape, elevation

- **Spacing (4px base):** 4, 8, 12, 16, 24, 32. Page margin 24px (16px mobile). Section gap 32px.
- **Radius:** 4, 8, 12, 16px, and `full` (9999px). Buttons, segmented controls and chips are pills. Cards are 12 to 16px. Inputs are 8px.

| Level | Surface | Use |
|---|---|---|
| 0 | `background` | Page canvas |
| 1 | `surface-lowest` + 1px `outline-variant` | Editor, finding cards |
| 2 | `surface-low` | Filter rail, summary strips |
| 3 | `surface-lowest` + one soft shadow | Scan stepper, mobile filter sheet |

No glassmorphism or `backdrop-filter`. In dark mode `surface-lowest` is darker than the canvas, so the hairline border is what separates cards.

### 4.4 Motion

| Token | Timing | Use |
|---|---|---|
| `state-change` | 120ms ease-out | Buttons, filter toggles |
| `surface-enter` | 220ms cubic-bezier(0.2, 0, 0, 1) | Card expand, stepper open |
| `score-ring` | 600ms, 80ms delay, cubic-bezier(0.22, 1, 0.36, 1) | Ring stroke on load |

All motion stops under `prefers-reduced-motion`.

## 5. Layout

Focused editorial column: max width 1024px, centred on a full-width canvas.

| Width | Layout |
|---|---|
| 1024px and up | 24px margins. Review board is 12 columns: 4 for a sticky summary and filter rail, 8 for findings |
| 640 to 1023px | 1 or 2 column header summary, findings full width |
| Below 640px | One column, 16px margins, 44px touch targets, 14px editor font |

```
Review board, desktop
+-------------------------------------------------------+
| Top bar                                               |
+------------------+------------------------------------+
| Score ring       | Actions                            |
| Grade            | Comparison banner (re-scan only)   |
| Severity chips   | Critical                           |
| Filters          |   [finding card]                   |
| Progress         | High                               |
|                  |   [finding card]                   |
+------------------+------------------------------------+
```

## 6. Screens

### 6.1 New review (`index.html`)
1. Headline: "Paste your code. Get a teacher-style review." Sub-line: "No sign-up needed."
2. Language select (Python, JavaScript, HTML) and review type segmented control, with a one-line description of the selection:
   - Quick: security checks only
   - Full (default): all checks, plus dependencies if provided
   - Security-only: security and dependency checks
3. For JavaScript and HTML: "Only pattern-based checks are available for this language."
4. Code editor on `code-surface` in `mono-md`, with line count, `1,240 / 50,000` counter, "Clear" and "Paste from clipboard".
5. Privacy line under the editor: "Your code is analyzed and discarded. We keep only the findings."
6. Collapsible "Add requirements.txt (optional)", Python only.
7. Primary button "Review my code", disabled below 10 characters, full width on mobile.
8. Re-scan mode: banner "Comparing with your review from 12 Oct", language locked.

### 6.2 Scanning
Level 3 card with a vertical stepper: Validating, Checking security, Checking quality and bugs, Writing explanations, Saving. Show "Usually takes 10 to 30 seconds" and a Cancel button. The API returns one response, so don't tick stages as complete unless the server reports them. Use an indeterminate indicator.

### 6.3 Review board (`review.html`)
- **Summary rail:** score ring, grade, severity chips, language, review type, time, "3 of 10 resolved".
- **Actions:** "Re-submit fixed code" (primary), "Download PDF", "New review".
- **Filters:** severity chips, category, status, text search.
- **Findings:** grouped by severity under sticky headings, then by line number.
- **Comparison banner:** "4 resolved, 3 still open, 1 new".
- **AI unavailable:** "AI explanations are unavailable right now. Showing rule-based advice."

**Finding card**
```
(icon Critical)  Use of eval()            Line 12   (Status)
Security, rule SEC003
AI explanation (3 sentences)
Rule description
+---------------------------------------------+
| suggested fix, mono-md          [Copy fix]  |
+---------------------------------------------+
```
- Critical and High open by default; others are collapsed.
- Status: Open, Acknowledged, In progress, Fixed, Ignored. The API value for "Fixed" is `resolved`.
- Fixed cards get a teal check and label. Ignored cards dim their surface (text stays readable) and move to the end of their group.

### 6.4 Report (`report.html`)
Print view matching the PDF: cover summary, counts table, findings by severity, improvement suggestions. Always light mode. Severity in the PDF uses the severity hexes above, with text labels.

### 6.5 My mistakes (`history.html`)
- Bar chart of the top 5 recurring patterns, in teal, with counts.
- Each pattern has a readable name (not `security_SEC001`), a tip, and "Seen N times, last on date".
- Past reviews table: date, language, type, score, grade, open issues.

### 6.6 Admin (optional)
Token prompt, then scans per day, grade distribution, top categories and rule toggles.

## 7. Components

| Component | Specification |
|---|---|
| Primary button | Pill, `primary` fill, `label-lg`; hover, focus, loading, disabled |
| Secondary button | Pill, 1px `outline`, transparent |
| Icon button | Pill, 44px on touch, needs `aria-label` |
| Segmented control | Pill track; arrow-key navigation |
| Text field / select | 8px radius, 1px `outline`, visible label |
| Severity badge | Pill, icon + label, container colours |
| Numeric and dot badges | Counts and status markers; a dot is never the only cue |
| Card | Flat (Level 1) and interactive (hover shifts border and surface) |
| Code block | `code-surface`, "Copy fix", horizontal scroll, focusable |
| Score ring | SVG, grade letter beside number |
| Toast | `aria-live="polite"`, 4s |
| Banner | Info, warning, success |
| Skeleton | Loading placeholders |

**Score ring colour:** A uses low (green), B `secondary`, C medium, F critical. In dark mode use the matching container colour for severity-based grades.

Terracotta Studio refers to sticker sheets in `components/` (badge, button, card, input field). Once they are in the repo, their markup is the reference for those components; reconcile this table with them.

## 8. Forms and validation

| Field | Rule | Message |
|---|---|---|
| Code | 10 to 50,000 characters, not only whitespace | "Paste at least a few lines of code." / "That's over 50,000 characters. Try a smaller file." |
| Language | One of three | Preselected |
| Review type | One of three | Preselected: Full |
| Requirements | Up to 10,000 characters | "requirements.txt is too long." |

Show errors under the field, link them with `aria-describedby`, and move focus to the first one.

## 9. States

| Situation | What the user sees |
|---|---|
| Loading review | Skeleton ring and 4 skeleton cards |
| No findings | "Clean scan! Score 100, grade A." |
| Scan failed | "The review didn't finish. Try again." with Retry |
| Private URL blocked | "Remove private or localhost addresses, then try again." |
| Rate limited | "You're going a bit fast. Try again in {n} seconds." with countdown |
| Review not found | "This review doesn't exist or belongs to another browser." |
| No history | "Run your first review to start tracking your habits." |
| Status save failed | Revert the value; "Couldn't save. Try again." |
| PDF limit reached | "PDF limit reached. Try again later." |

## 10. Voice

- Mentor-like and plain: "Use a `with` block so Python closes the file automatically", not "R1732: Consider using with".
- Buttons start with a verb: "Review my code", "Copy fix", "Re-submit fixed code", "Download PDF".
- Errors say what happened and what to do next.

## 11. Accessibility (WCAG 2.1 AA)

- Contrast at least 4.5:1 for text and 3:1 for controls, checked in both modes.
- One `h1` per page, landmarks and a skip link.
- Everything keyboard operable with a 2px `primary` focus ring.
- Cards use `<details>` or `aria-expanded`.
- Score ring: `role="img"`, `aria-label="Score 62 out of 100, grade C"`.
- Scan progress uses `role="status"`.
- Support `prefers-color-scheme` and `prefers-reduced-motion`.

## 12. Implementation notes

- **CSP is `default-src 'self'`.** Self-host the three fonts and Material Symbols (or inline SVG icons). Google Fonts and CDN scripts would be blocked.
- **No inline code.** No `<script>` blocks, `onclick`/`onchange` attributes or `style=""`. Use external files and `addEventListener`.
- **Plain CSS variables** are enough. If Tailwind is used, compile it and self-host the output.
- **Escape all finding data** with `textContent`, never `innerHTML`.
- Keep the existing `localStorage` key `clientId`, so users don't lose history. Store theme choice in `theme`.

```css
:root { --background:#FAF7F2; --primary:#781F00; /* ... */ }
@media (prefers-color-scheme: dark) {
  :root { --background:#1B110E; --primary:#FFB59F; /* ... */ }
}
```

## 13. Migration from the current frontend

| File | Change needed |
|---|---|
| `css/style.css` | Replace blue/slate tokens and Inter with section 4; add dark mode |
| `js/review.js` | Replace inline `onchange` (blocked by CSP) and `innerHTML` (XSS risk) |
| `history.html` | Move inline script to `js/history.js` (blocked by CSP); remove inline `style` |
| `index.html` | New copy and privacy line; counter limit; disable button under 10 characters |
| `review.html` | Two-column layout, filters, progress, read `?session=` instead of only `sessionStorage` |
| `report.html` | Currently empty; build the print view |
| `report.py` | Use the severity hexes and terracotta headings |