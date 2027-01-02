# Part 08 · Release Scorecard & Verification Matrix

Treat these checks as per-release gates across **R1–R3** (initial public launch), **R4–R7** (independent post-launch updates), and the **V0–V4** redesign. Reliability of interaction, accessibility, and clean static export matter more than adding extra apps. R0–R7 remain history. V0–V4 are `implemented locally` as of 2027-01-01 and are not `shipped publicly`.

> **Verification honesty rule:** A test file proves a test exists; only report a test as passing when you ran it or cite an identifiable passing CI run. Never report `implemented locally` as `shipped publicly`.

## Device, Browser & Accessibility Test Matrix

| Test Environment | What to Exercise | Failure to Catch |
| --- | --- | --- |
| `320 × 568` and `390 × 844` phone portrait | Home **Page 1** and **Page 2** separately; stationary dock; swipe + indicator + keyboard paging; Notes compose/edit; Calculator; Search with short/keyboard viewport | Dock covering content, horizontal page leak, clipped search input, targets `< 44px`, `"Folders"` + `"Close folders"` showing together |
| `844 × 390` phone landscape | Rotate mid-note, mid-calculation, or with Search open | Lost note draft or calculation state, stuck transition veil, fixed-height panel clipping controls |
| `820 × 1180` tablet portrait; `1180 × 820` & `1440 × 900` landscape | Desk & Play separately; Page 2 → app → Home origin return; Notes/Files resize across `700px` and `1000px` container thresholds | Duplicate detail pane, lost Page 2 origin on return, sidebar stealing focus |
| Desktop Chromium, Firefox, WebKit + Mobile WebKit (`npm run test:e2e`) | Full static export served from `./out` | Browser-specific CSS `:has()`, `backdrop-filter`, focus, or clipboard regressions |
| Physical iPhone Safari (mandatory for R3 smoke test & **mandatory over HTTPS for R4 Photo Booth**) | Safe areas, swipe paging, software keyboard in Search/Notes, clipboard copy, PDF open, camera permission/teardown (R4), touch controls (R7) | Real-hardware Safari bugs hidden by desktop emulation |
| Reduced motion, `backdrop-filter` disabled, 200% text zoom, keyboard-only, JS-off | Full Home → app → Home flow, Search modal, Calculator keyboard, Notes editing, `/overview/` Directory with JS disabled | Invisible focus, illegible glass over bright wallpaper, motion dependence, unreachable content |

## Launch Gates (R1–R3)

## V0–V4 verification record (2027-01-01)

These results are from the local static export, not from production.

- Chromium `--workers=1`: `107 passed`, `2 skipped`, `0 failed`. Firefox: `105 passed`, `4 skipped`, `0 failed`.
- WebKit and mobile-webkit: page setup failed with `Protocol error (Page.overrideSetting): Unknown setting: PushAPIEnabled`. Direct `webkit.launch()` succeeded (`27.2`).
- Simulated hardware only: desktop Chromium/Firefox, Chromium fake camera, no physical iPhone or iPad.
- Screenshots: `/tmp/manavos-v4/integrated/`. Before images: `/tmp/manavos-v0/screenshots/live/`.
- Remaining: placeholder PDF, physical camera/Safari checks, WebKit environment, production deploy by Manav.

### Interaction & Functional Reliability
- **Two-page Home (R1 history / V1 revision):** Page 1 and Page 2 are distinct unlabeled pages at phone and tablet widths; dock remains stationary outside the pager; launching from Page 2 and returning Home restores Page 2 and focuses the originating tile; cold app URLs return predictably to Page 1.
- **Glass readability (R1):** Dock, Search modal, and compact toolbars maintain `>= 4.5:1` body text contrast (`>= 3:1` large text/controls) over bright and dark wallpaper regions, under `prefers-reduced-motion: reduce`, and with opaque `@supports not (backdrop-filter: ...)` fallback.
- **Contextual pane controls (R1–R2):** `"Folders"` and `"Close folders"` never appear simultaneously at any viewport width in Notes or Files. `"Text view"` is removed from competing Home pills and repetitive app toolbars while `/overview/` remains discoverable via an ordinary link and works with JS off.
- **Notes persistence (R2):** Visitor writes and edits a note, returns Home, refreshes, and finds the note intact; published notes retain static shareable URLs; blocked `localStorage` degrades gracefully without crashing.
- **Calculator parity (R2):** Single shared reducer drives app taps, keyboard input, and Play widget presets; all five worked-example classes in [`07-milestones.md`](./07-milestones.md) (percentage, decimal formatting `0.1 + 0.2`, repeated equals, divide-by-zero recovery, keyboard behavior) pass automated tests.
- **Contact & Search (R2):** Contact leads with identity, compact Email + Copy actions (with selectable fallback), and labeled GitHub, LinkedIn, and Résumé rows. Updated launch Search queries pass; zero obsolete trace defaults or aliases remain.

### Performance & Transfer Budgets
- **Lab targets (median of 3 cold mobile Lighthouse runs on static export):**
  - `LCP <= 2.5 s`
  - `CLS <= 0.1`
- **Field target (once real traffic exists, 75th percentile):** Good Core Web Vitals including `INP <= 200 ms`.
- **Transfer budget:**
  - Compressed initial JavaScript on Home (`/`): **`<= 250 KB`**
  - Mobile wallpaper (`public/assets/wallpaper-portrait.webp`): **`<= 450 KB`** (currently `105 KB`; landscape `207 KB`)
  - Keep `resume.pdf` and heavy post-launch app code (R4 Photo Booth, R6 Neural Lab, R7 Arcade) out of Home's initial bundle.
- Reference: [Web Vitals and thresholds](https://web.dev/articles/vitals)

### Accessibility
- Name every `<nav>` / landmark region; use native `<a href>` for navigation and `<button>` for actions.
- Restore focus reliably when dismissing Search or returning Home from a tile.
- Every swipe gesture (Desk ↔ Play paging, Home pull-down Search) has a single-click/tap and keyboard equivalent ([WCAG 2.2 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)).
- Minimum target size: `>= 44 × 44` CSS px; 200% text zoom readable without overlap.
- References: [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) · [W3C Accessible Modal Dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### R3 Public Cutover Verification
- **Genuine résumé PDF:** Visually inspect rendered pages and extracted text of `out/assets/resume.pdf` — HTTP `200` and `%PDF-` bytes alone are **not** sufficient.
- **Unfinished apps hidden:** No placeholder Photos stub or unbuilt R4–R7 icons appear in Home, dock, Search, or `/overview/`.
- **Legacy links & rollback:** Hard-refresh live `https://manav1712.github.io` across canonical routes, retained `origin/gh-pages` (`8aacde2`) legacy URLs (including `/projects/1_project/`–`/projects/8_project/` and `3_project`), `/cv/`, `/assets/resume.pdf` (`Content-Type: application/pdf`), and `/404.html`. Confirm single GitHub Actions publisher and documented rollback to `gh-pages` (`8aacde2`).

## Per-Update Verification Gates (R4–R7)

| Release | Extra Gate Required Before Shipping Publicly |
| --- | --- |
| **R4 · Photo Booth** | Tested on a **physical iPhone over HTTPS**: camera permission, rotation, tracks & timers stop cleanly on exit/late permission, downloaded strip matches preview, camera-denied path works. V3 opens the camera on intentional entry; Home and Search must not request it. |
| **R5 · Books** | Real Manav-approved shelf items only (zero invented reading history/opinions), author search works, 34 local covers, static detail URLs survive refresh & JS-off. |
| **R6 · Neural Lab** | Attribution to [`Manav1712/Neural-Network-Viz`](https://github.com/Manav1712/Neural-Network-Viz) verified, deterministic seeded presets show linear vs hidden-layer difference, training stops on route exit, heavy code loaded only on route. |
| **R7 · Arcade** | Single-room jump tuned before expansion, finishable ~1-minute course verified on keyboard and touch, pauses on focus loss, game loop stops on exit, heavy code loaded only on route, no account/leaderboard. |

## Reference Shelf

| When you need to decide... | Open this first |
| --- | --- |
| Canonical release sequence, tickets & handoff | [`07-milestones.md`](./07-milestones.md) |
| Personal notebook interaction depth | [Alana Goyal's site](https://www.alanagoyal.com/) |
| App registry & instant Search patterns | [bymanOS source](https://github.com/byma4n/bymanOS) · [bymanOS live](https://byman.me/) |
| iPad & iPhone Home conventions & safe areas | [iPad Home (iPadOS 26)](https://support.apple.com/guide/ipad/make-your-ipad-your-own-ipad99d8ff68/26/ipados/26) · [iPhone Home (iOS 26)](https://support.apple.com/guide/iphone/customize-apps-and-widgets-on-the-home-screen-iph385473442/26/ios/26) · [WebKit safe areas](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) |
| Launch motion & accessible modal dialogs | [Motion layout guidance](https://motion.dev/docs/react-layout-animations) · [W3C modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) |
| Static exports & GitHub Pages deployment | [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports) · [GitHub Pages Next.js workflow](https://github.com/actions/starter-workflows/blob/main/pages/nextjs.yml) |
| Visual snapshots & Web Vitals | [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots) · [Web Vitals](https://web.dev/articles/vitals) |
