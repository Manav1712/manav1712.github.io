# Part 04 · Interactions, Two-Page Navigation, Motion & Local Search

## Core Navigation & Two-Page Home Spec

| Action | Implementation | Acceptance Check |
| --- | --- | --- |
| **Page between Desk & Play** | Horizontal pager on `/` housing Page 1 (**Desk**) and Page 2 (**Play**) while keeping `.home-dock` stationary outside the pager. Support pointer/touch swipe, interactive page indicator buttons (`Desk` / `Play`), and keyboard navigation (Left/Right arrow or page controls). | Both pages work independently at phone (`390 × 844`, `320 × 568`) and tablet (`820 × 1180`, `1180 × 820`, `1440 × 900`) widths; dock never scrolls horizontally. |
| **Open app from Home** | Use real `<a href="...">` links (`next/link`) carrying `data-launch-id` (and originating page `desk` \| `play`). `ShellController` captures the tile rect and page without calling `preventDefault`, preserving native `Cmd/Ctrl`-click and Open in New Tab. | Widget, tile, dock, and keyboard launches open the right destination; modifier-clicks still open new tabs natively. |
| **Origin-aware Return Home** | Visible in-app **Home** link points to `/`. On a warm return, restore the originating Home page (`Desk` or `Play`) before measuring `[data-launch-id]` so the shrink animation targets the exact tile on that page, then restore keyboard focus to that tile. On a cold visit or resized viewport, open Page 1 (`Desk`) with a short opacity fade and no stuck veil. | Launch an app from Page 2 (`Play`) → tap Home → lands back on Page 2 with focus on the originating tile. Cold-open `/notes/` → tap Home → lands predictably on Page 1 (`Desk`). |
| **Move within an app** | Phone lists navigate to detail; tablet updates reader in place. In-app **Back** always points to the logical parent (never `history.back()` to an external referrer). Browser **Back** follows browser history. | Cold deep links keep logical parent navigation intact. |
| **Open Search** | Home Search pill, app toolbar magnifier, `Cmd/Ctrl+K`, and downward swipe on unused Home canvas open the single `SearchModal` owned by `ShellController`. Focus input immediately. | Mouse, touch, and keyboard all open Search with zero gesture knowledge required. |
| **Dismiss Search** | `Escape`, `Cancel`, and backdrop click close `SearchModal` and restore focus to the opener. Selecting a result closes the overlay, navigates to its canonical URL, and focuses the destination `<h1>`. | `Tab` / `Shift+Tab` stay trapped inside the open dialog; `Escape` closes only the top overlay. |
| **Rotate / resize** | Derive layout purely from CSS (media & container queries). Preserve active Home page where practical, active document, and list scroll position; clear stale transition coordinates in `ShellController`. | Resizing or rotating mid-read or while Search is open leaves no stuck veil, duplicate pane, or lost focus. |
| **Reduced motion** | Respect `prefers-reduced-motion: reduce` before animating; skip scaling veils and horizontal spring slides in favor of immediate state switches or brief opacity fades. | Full journey (paging, launch, return, Search, Notes, Calculator) works cleanly with reduced motion and keyboard only. |

## Motion Tuning (Preserving `ShellController.tsx`)

Keep the existing single-owner architecture in `src/components/shell/ShellController.tsx` and `src/app/transitions.css`:

- **Durations:** Press response `90 ms`, app launch `300–380 ms` (`340 ms` current), return Home `220–300 ms` (`260 ms` current), cold fade `180 ms`.
- **Easing:** `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- **GPU-only properties:** Animate only `transform` and `opacity`. Never stretch typography during expansion.
- **Interruptibility:** Rapid taps or double dock clicks increment the sequence counter and stop any active `motion` animation immediately so `.shell-transition-veil` can never remain stuck.
- **Graceful absence:** Native `<a href>` navigation, URL updates, and focus management must continue working even if animations are disabled.
- Reference: [Motion layout guidance](https://motion.dev/docs/react-layout-animations)

## Gesture Boundaries

- **Home horizontal paging (Desk ↔ Play):**
  - Distinguish horizontal page swipe (`|dx| > |dy|`) from vertical pull-down Search (`dy >= 60px`, `|dx| < 0.5 * dy`) and vertical page scroll on shallow viewports.
  - Always provide single-tap page indicator buttons and keyboard controls ([WCAG 2.2 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)).
- **Home pull-down Search (`[data-home-canvas]`):**
  - Start away from top and side screen edges (`>= 32px` inset), ignore touches starting on `a, button, input, textarea, [data-scrollable]`, and cancel cleanly on `pointercancel`.
- **Browser / OS ownership:** Never intercept mobile Safari's left/right edge-back or bottom home-bar gestures.

## Local Search Specification (Preserve Engine, Redesign States)

### What to Preserve (Existing Local Implementation)
Keep the working foundations already in `src/content/search.ts`, `src/components/shell/SearchModal.tsx`, and `src/components/shell/ShellController.tsx`:
- Build-time `SearchItem` generation from the unified content manifest (`src/content/`).
- Normalization for case, accents/diacritics (`résumé` ↔ `resume`), and collapsed whitespace (`normalizeSearchText`).
- Deterministic priority ranking:
  1. Exact `title` or exact `alias` match
  2. `title` prefix match
  3. All query words found across `title` or `aliases`
  4. `summary` hits
  5. Tie-breakers: `featuredOrder` ascending, then alphabetical `title`
- Route deduplication so one canonical URL does not appear twice.
- Keyboard handling (`Cmd/Ctrl+K`, `ArrowDown`/`ArrowUp`, `Enter`, `Tab` focus trap, `Escape` focus restore), ARIA modal semantics (`role="dialog"`, `aria-modal="true"`, live count announcement), and `window.visualViewport` height syncing (`--search-viewport-height`).

### What to Redesign & Clean Up (R1 & R2)
- **Visual states (R1):** Redesign the four modal states for glass clarity and ergonomics over real wallpaper:
  1. **Empty state:** Clean default suggestions pointing to real launch destinations (e.g., **Notes**, **Calculator** once R2 ships, **Files**, **Résumé**, **Contact** — remove `suggestion:trace-demo`).
  2. **Typed state:** Clear visual hierarchy for item kind/icon, title, summary, and active keyboard highlight.
  3. **No-result state:** Calm empty state with quick links to live destinations (e.g., **Notes**, **Files**, **Contact**).
  4. **Phone keyboard-open state:** Input and at least the first result remain comfortably visible and scrollable within `visualViewport.height` on a short/keyboard-open mobile viewport.
- **Retire obsolete trace queries & aliases (R1–R2):**
  - Remove `suggestion:trace-demo` and retire trace/gateway marketing aliases (`latency`, `waterfall`, `terraform`, `infra`) from required Search validation in `src/content/validate.ts` and `tests/m4-search.spec.ts`.
  - Hide unfinished apps (e.g., `/photos/` placeholder stub) from `searchItems` before R3 cutover.

### Updated Search Acceptance Queries (Target for R2/R3)

*(In R1, before Calculator ships in R2, keep acceptance queries aligned with existing working destinations such as `"notes"`, `"files"`, `"cv"`, `"résumé"`, `"email"`, `"zzzz"`.)*

| Query | Expected Result (R2/R3 Launch) |
| --- | --- |
| `"calculator"` | Calculator (`/calculator/`) first |
| `"notes"` | Notes (`/notes/`) first |
| `"cv"` and `"  résumé  "` | Résumé (`/cv/`) first (verifies alias + diacritic/whitespace normalization) |
| `"files"` | Files (`/projects/`) first |
| `"email"` | Contact (`/contact/`) first |
| `"princeton"` *(if retained in Files)* | Princeton research entry (`/projects/princeton/`) |
| `"zzzz"` | Intentional no-results state with quick links to live apps |

- References: [W3C Modal Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) · [W3C Combobox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)
