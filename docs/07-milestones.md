# Part 07 · Canonical Roadmap, Release Tickets & Agent Handoff

This file is the **single authoritative roadmap** for ManavOS (`https://manav1712.github.io`). It supersedes the earlier M0–M7 milestone schedule.

- **Product direction:** ManavOS is a personal, explorable iPad/iPhone-inspired website where visitors discover things they can do — turn a Home page, write a note, calculate something, browse a shelf, experiment with a neural network, play a game, and take a photo strip home.
- **Flagship change:** The agent trace demo is **retired** as the flagship. Future agents must not promote agentic AI, infrastructure marketing, trace timings, or gateway case studies across the public experience. Reusable routing, Search, copy actions, launch motion, and Files infrastructure carry forward.
- **Launch strategy:** **R1** is the first shareable design preview. **R3** is the public production cutover at `https://manav1712.github.io` (**16–28 focused hours** across R0–R3, subject to obtaining the real résumé PDF and verifying legacy assets). **R4–R7** ship as independent public updates and must never block R3.
- **Editorial integrity:** Use Lorem ipsum in design fixtures for unwritten editorial content. Keep navigation labels, control names, error messages, and accessibility text meaningful. Never invent Manav's reading history, opinions, biography, photographs, or project attribution.

---

## 1. Current Repository State (Verified Checkout Audit)

Re-audited on 2026-12-29 after R7 Arcade merged as `5fcaed2` (PR #22) and Neural Lab plus Arcade were live-verified on https://manav1712.github.io. `master` is `5fcaed2`. https://manav1712.github.io serves the GitHub Actions deployment.

| Area | Status | Evidence in This Checkout | Notes & Action |
| --- | --- | --- | --- |
| **Core scaffold & static export** | Committed (`bf9eb35`, `d292a1f`) | Repo-root Next.js `16.4.6` (`output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`), React `19.3.0`, TypeScript `5`, plain CSS, `motion` `^14.14.0`, Playwright `^1.65.1`, Node `22` (`.nvmrc`). Exports to `./out`. | Carry forward. |
| **Static routing, Files & Two-page Home (R1)** | Merged on `master` (`50d8786`, `17fa8fd`) | `src/app/page.tsx`, `src/app/[...segments]/page.tsx`, `src/app/not-found.tsx`, `src/components/PortfolioPage.tsx`, `src/components/shell/{HomeScreen,HomePager,HomePages,CalculatorWidget,AppToolbar,DesktopStatusBar,SearchModal,ShellController}.tsx`, `src/components/apps/FilesBrowser.tsx`, `public/assets/wallpaper-{landscape,portrait}.webp`, `public/assets/icons/*.png` (including `calculator.png`). | Home initial JS referenced by `out/index.html` is `213.1 KB` gzipped (`<= 250 KB`). |
| **Notes local drafts, Calculator, Contact & Search (R2)** | Merged on `master` (`17fa8fd`) | `src/content/{noteStorage,calculator,search,validate}.ts`, `src/components/apps/{NotesWorkspace,NotesEditor,CalculatorApp,ContactCard}.tsx`, `src/components/shell/CalculatorWidget.tsx`, `src/app/calculator.css`, `tests/r2-calculator.spec.ts`. Published notes stay static and JS-off readable; local drafts persist under `manavos:notes:drafts:v1` with non-crashing storage fallback. | Carry forward. |
| **Agent trace & gateway marketing copy** | **Retired** (`17fa8fd`) | Deleted `src/content/trace.ts`, `src/components/trace/`, `tests/m3-trace.spec.ts`, and all four trace/gateway documents (`agent-observability`, `agent-gateway`, `why-averages-hid-the-slow-turn`, `how-we-chose-an-agent-gateway`) plus their routes, search aliases, and CI assertions. | Files (`princeton`), Notes (`start-here`, `custom-spotify-wrapped`), `DocumentBody`, `CopyActionButton`, and `ShellController` remain intact. |
| **R3 Cutover (legacy routes, `/photos/` hidden, SEO/hygiene)** | `shipped publicly` (`9062f5e`) | Staging from `364dab7` (PR #17) is what went live: `/photos/` hidden, 15 personal legacy pages, `robots.txt`, `sitemap.xml`, Open Graph metadata, and `tests/r3-legacy-links.spec.ts`. Untouched Jekyll `al-folio` defaults (`/blog/...`, `/feed.xml`, `/assets/html/relativity.html`, `/assets/pdf/example_pdf.pdf`) return `404.html`. Deploy [run 50927496972](https://github.com/Manav1712/manav1712.github.io/actions/runs/50927496972) succeeded. | Live. The résumé PDF is still the placeholder, deferred on purpose. |
| **Résumé PDF (`/assets/resume.pdf`)** | **Placeholder, deferred** (`d292a1f`) | `public/assets/resume.pdf` is `901` bytes and contains `"Placeholder PDF for Milestone 1 static export verification."` No real résumé PDF exists in Git history or `origin/gh-pages`. | Manav deferred replacement on 2026-12-21. Live URL returns `200` and `application/pdf`. Replace the file when the real PDF is ready. |
| **Photos (`/photos/`)** | **Placeholder URL stays hidden** | `/photos/` is absent from Home, Directory, `sitemap.xml`, and `./out` (`404`). `public/assets/icons/photos.png` is now the Photo Booth icon. | Search for `photos` opens `/photo-booth/`. The old album stub is not coming back. |
| **Photo Booth (`/photo-booth/`)** | `committed on master` (`ca157da`, PR #19) | Dedicated `src/app/photo-booth/page.tsx`, Play widget, and shortcut. Covered by `tests/r4-photo-booth.spec.ts`. | Live on `https://manav1712.github.io/photo-booth/`. A physical iPhone over HTTPS is still required before `shipped publicly`. |
| **Books (`/books/`)** | `committed on master` (`75eaecb`, PR #20) | Catch-all `/books/` shelf, Desk widget and tile, Search, Directory, and `/outside-work/#reading` → `/books/`. Dock stays 4 apps. `src/content/books.ts` is empty because no verified shelf list was supplied. Covered by `tests/r5-books.spec.ts`. | Live empty shelf. Real titles, authors, kinds, and HTTPS source URLs are still required before the shelf can show items or a featured Home widget target. |
| **Neural Lab (`/neural-lab/`)** | `shipped publicly` (`010fe3f`, PR #21) | Dedicated `src/app/neural-lab/page.tsx`, Play widget and shortcut, Search, Directory, and `/projects/1_project/` link. Pure TypeScript linear vs 4-unit hidden-layer engine. Covered by `tests/r6-neural-lab.spec.ts`. | Live on `https://manav1712.github.io/neural-lab/` after the `5fcaed2` deploy. Hard-refresh and Play walk on 2026-12-29 confirmed Step, Train/Pause, and return to Play. Credits Daniel Gitelman, Vishwak Pabba, and Manav Jairam. |
| **Arcade (`/arcade/`)** | `shipped publicly` (`5fcaed2`, PR #22) | Dedicated `src/app/arcade/page.tsx`, Play widget and shortcut, Search, and Directory. Ridge Run is an original three-room platformer with keyboard and touch controls. Covered by `tests/r7-arcade.spec.ts`. Home scripts gzip to `213.1 KB` (`218,206` bytes) and do not contain `arcade-engine`. | Live on `https://manav1712.github.io/arcade/`. Hard-refresh and Play walk on 2026-12-29 confirmed Start, move/jump, Pause, Retry, and return to Play. Dock stays 4 apps. |
| **Legacy site & rollback target** | Preserved on `origin/gh-pages` | `origin/gh-pages` HEAD is `8aacde2` (built from last legacy Jekyll source `d19facd`; Jekyll source removed on `master` in `6c63820`). No `CNAME` file. | Rollback candidate confirmed (`8aacde2`). Legacy `/cv/` links to `/assets/resume.pdf` even though `8aacde2` omits that file. |
| **Pages publisher setting** | GitHub Actions | On 2026-12-21 the Pages API returned `build_type: workflow`, `https_enforced: true`, `cname: null`. `.github/workflows/deploy-pages.yml` runs on `push` to `master` and `workflow_dispatch`. | Rollback: set Settings → Pages → Source back to branch `gh-pages` at `8aacde2`. Not rehearsed on production. |
| **Automated test status** | `shipped publicly` (`5fcaed2`) | GitHub Actions [CI / verify](https://github.com/Manav1712/manav1712.github.io/actions/runs/52596248984) passed on merge commit `5fcaed2`: `369 passed`, `14 skipped`, `1 flaky` (mobile-webkit calculator keyboard assertion retried and passed). Deploy [run 52596249100](https://github.com/Manav1712/manav1712.github.io/actions/runs/52596249100) published that commit. The R7 preview session recorded Home JS `213.1 KB` (`218,206` bytes) gzipped. | This live-handoff session did not re-run `npm run verify`. Re-run `npm run verify` + PDF human verification when installing real `resume.pdf`. |

---

## 2. Canonical Release Sequence (R0–R7)

This is the **only authoritative release table** in the repository. Retain `R0`–`R7` as stable identifiers.

| Release | Estimate | Role | Required Outcome |
| --- | ---: | --- | --- |
| **R0 · Rebaseline the project** | 1–2 h | Baseline & checkpoint | Record actual implementation status, identify local-only work, create a recoverable checkpoint of local work, retire obsolete requirements, and verify the current Pages publisher and rollback candidate. *(Docs portion completed in this session; verification & Git checkpoint remain for the next session.)* |
| **R1 · Two-page Home and navigation** | 5–8 h | **First shareable design preview** | Desk and Play pages on both phone and tablet; stationary glass dock; working swipe, page indicators, and keyboard access; origin-aware return; redesigned Search and Directory entry points. |
| **R2 · Finish the launch apps** | 7–12 h | Launch functionality | Notes with local compose/edit/save, working Calculator and widget, polished Contact, and useful Search results. A visitor can write a note, calculate, return, refresh, and find the note again. |
| **R3 · Public cutover** | 3–6 h | **Production switch** | Publish ManavOS at the existing root (`https://manav1712.github.io`) after verifying the real résumé, legacy public routes and assets, static-export behavior, and rollback. Hide unfinished apps from public discovery. |
| **R4 · Camera and Photo Booth** | 8–14 h | Independent public update | Single capture, timed three-shot strip, retake, explicit local save, download, and a usable camera-denied path. Verify on an actual iPhone over HTTPS. |
| **R5 · Books** | 4–7 h | Independent public update | A personal shelf for books, essays, and papers, with author search, shareable detail pages, source links, and a Home widget that opens the exact item displayed. |
| **R6 · Neural Lab** | 8–14 h | Independent public update | Modernize the idea in [`Manav1712/Neural-Network-Viz`](https://github.com/Manav1712/Neural-Network-Viz). Visitors add points, train/pause/step/reset, and compare a linear model with a small hidden layer. The boundary, network, and loss reflect real training state. Verify attribution. |
| **R7 · Arcade** | 10–18 h | Independent public update | An original, finishable, approximately one-minute 16-bit platformer. Start with one room and tune the jump before expanding. Support keyboard and touch, quick retry, pause on focus loss, and Play Again. No account or leaderboard. |

**Launch estimate (R0–R3):** **16–28 focused hours**, subject to the state of the résumé PDF and legacy assets. **R4–R7** are independent post-launch updates and must not delay R3.

---

## 3. Migration Table: Old M0–M7 → Canonical R0–R7

| Old Milestone | Disposition | Maps To | What Changes |
| --- | --- | --- | --- |
| **M0 · Reference and content** | **Partially retired / split** | R0, R3 | Legacy `gh-pages` URL audit moves to R0/R3; recruiting 30-second trace walkthrough and marketing-widget copy are retired. Real résumé collection remains an R3 gate. |
| **M1 · Export and navigation** | **Carried forward** | Baseline (complete) | Static export, catch-all routing, canonical URLs, `404.html`, and `/overview/` JS-off Directory remain intact. |
| **M2 · Home on two screens** | **Reopened** | R1 | Existing single-page Home with two oversized marketing panels is replaced by a two-page (`Desk` / `Play`) icon-aligned widget grid, stationary glass dock outside the pager, and updated Search/Directory entry points. Illustrated landscape wallpaper carries forward as initial candidate. |
| **M3 · Files and the trace** | **Split: carry forward & retire** | R1–R2 (cleanup), Baseline (Files/copy) | Reusable `FilesBrowser`, `DocumentBody`, `CopyActionButton`, and Contact/Résumé actions carry forward. The flagship agent trace widget, trace-first marketing framing, gateway case-study prominence, and trace-only tests retire. |
| **M4 · Notes and Search** | **Carried forward & extended** | R0 (checkpoint), R1 (motion/Search chrome), R2 (Notes compose/edit & Search queries) | Existing local-only `NotesBrowser`, `NotesScrollMemory`, `SearchModal`, `search.ts`, and `ShellController` are preserved and checkpointed in R0. R1 fixes origin-aware two-page return and Search visual states; R2 adds local draft compose/edit/save, fixes the `"Folders"` / `"Close folders"` toolbar bug, and replaces obsolete trace queries. |
| **M5 · Photos and personal content** | **Split & moved** | R2 (Contact polish), R3 (hide unfinished Photos), R4 (Photo Booth) | Contact card polish moves to R2; unfinished Photos stub is hidden from public discovery at R3; personal photography evolves into R4 Camera & Photo Booth rather than blocking public launch. |
| **M6 · Accessibility and fidelity** | **Folded into each release** | R1–R3, R4–R7 | Accessibility, keyboard parity, reduced motion, glass fallbacks, and real-device checks become per-release gates instead of a late monolithic pass. |
| **M7 · Migration and release** | **Moved earlier** | **R3** | Public cutover happens right after R2 (working Desk/Play Home, Notes, Calculator, Files, Contact, Résumé, Search, Directory) instead of waiting for Photos or later interactive apps. |

---

## 4. Release Tickets (R0–R7)

### R0 · Rebaseline the Project (1–2 h)
- **User outcome:** The repository has an honest baseline, a recoverable Git checkpoint of all local Notes/Search/motion work, verified local test results, and a confirmed rollback/publisher record before R1 edits begin.
- **Dependencies:** None. *(Docs rewrite completed in this session.)*
- **Likely repo touchpoints:**
  - `docs/07-milestones.md` (status & evidence update after checkpoint)
  - Existing local uncommitted files (15 modified tracked, 17 untracked — see Section 1)
  - `.github/workflows/ci.yml`, `.github/workflows/deploy-pages.yml` (read-only audit in R0; do not enable auto-deploy yet)
- **Ordered tasks:**
  1. Inspect `git status` and review the 15 modified + 17 untracked local files to confirm no accidental edits or broken imports.
  2. Run `npm run verify` (`lint`, `typecheck`, `build`, `test:e2e`) against `./out` and record the exact pass/fail result and browser coverage.
  3. Create a recoverable checkpoint (e.g., a dedicated local checkpoint branch or commit per Manav's preference) preserving all local M3/M4 work before starting R1 modifications.
  4. Verify in GitHub repository settings (`Settings -> Pages -> Source`) which publisher is currently active for `manav1712.github.io` and record it in Section 1 / R3 checklist alongside rollback target `origin/gh-pages` (`8aacde2`).
  5. Confirm whether Manav has a real résumé PDF ready locally for R3; if not, keep `public/assets/resume.pdf` flagged as an open R3 launch blocker.
- **Acceptance checks:**
  - `npm run verify` result is recorded with date and commit/checkpoint ref.
  - Local Notes, Search, copy-action, and motion work is safely checkpointed and recoverable.
  - Current Pages publisher and rollback ref (`8aacde2`) are verified and recorded.
- **Stop condition:** Checkpoint created, verification result recorded, docs updated per Section 6 handoff convention. Do not mix R1 UI rewrites into the R0 checkpoint commit.

---

### R1 · Two-Page Home and Navigation (5–8 h) — *First Shareable Design Preview*
- **User outcome:** A visitor on phone or tablet sees a calm, convincing two-page Home Screen (**Desk** and **Play**) over the illustrated wallpaper with a stationary glass dock, can swipe/tap indicators/use keyboard to switch pages, launches apps from any tile, returns to the exact originating page and tile, and opens a redesigned glass Search overlay without competing pills.
- **Dependencies:** R0 checkpoint complete.
- **Likely repo touchpoints:**
  - `src/components/shell/HomeScreen.tsx`
  - `src/components/shell/HomePager.tsx` *(proposed)*
  - `src/components/shell/HomeClockWidget.tsx` *(proposed)*
  - `src/components/shell/HomeNotebookWidget.tsx` *(proposed)*
  - `src/components/shell/ShellController.tsx`, `src/components/shell/ShellContext.tsx`
  - `src/components/shell/SearchModal.tsx`, `src/components/shell/SearchTriggerButton.tsx`
  - `src/components/shell/AppToolbar.tsx`
  - `src/app/globals.css`, `src/app/search.css`, `src/app/transitions.css`, `src/app/layout.tsx`
  - `src/content/apps.ts`, `src/content/search.ts`, `src/content/validate.ts`
  - `tests/m2-home.spec.ts`, `tests/m4-motion.spec.ts`, `tests/m4-search.spec.ts`
- **Ordered tasks:**
  1. **Remove flagship trace from Home & metadata:** Remove the oversized `home-widget--profile` and `home-widget--trace` marketing panels from `HomeScreen.tsx` and update the default site `<meta name="description">` in `src/app/layout.tsx` so it reflects ManavOS rather than AI-infrastructure marketing.
  2. **Build the two-page Home pager (`Desk` and `Play`):**
     - Place `Desk` (Page 1) and `Play` (Page 2) inside an icon-aligned grid of small and medium widgets over the existing `wallpaper-landscape.webp` / `wallpaper-portrait.webp` candidate.
     - **Desk:** Working local clock widget (client-hydrated, hydration-safe), personal notebook widget (links to `/notes/`), plus Files, Contact, and easy Résumé access (icon/tile or compact widget).
     - **Play (R1 preview scope):** Populate with **existing working destinations** until R2 ships Calculator and Notes compose (e.g., a Notes quick-entry tile, a Files/archive tile, or a clearly working preview tile — **no dead icons or non-functional widgets**). Reserve grid slots cleanly for R2's Calculator app, Calculation widget, and Notes-compose shortcut.
     - Support horizontal touch/pointer swipe, clickable/tappable page indicator dots (`Desk` / `Play`), and keyboard navigation (arrow keys or accessible page controls) with `aria-current` / live announcement.
  3. **Stationary glass dock outside the pager:** Keep `.home-dock` outside the horizontal pager container so it stays anchored while turning pages. Keep dock icons functional (do not expose dead placeholders; remove unfinished Photos from the dock or route cleanly once decided — by R3 unfinished apps must be hidden from public discovery).
  4. **Origin-aware launch & return:** Extend `ShellController.tsx` so launching an app records both `launchId` and originating Home page (`desk` | `play`, persisted in `sessionStorage` or shell memory). Returning Home restores that originating page **before** measuring the tile rect for the return animation and restores focus to the originating tile. On a cold app link (no prior Home origin), Home opens cleanly on Page 1 (`Desk`) with a brief fade and no stuck veil.
  5. **Glass materials & fallbacks:** Apply translucent glass first to the **dock**, **Search overlay**, and **compact app toolbars**. Verify text/icon contrast over bright and dark wallpaper regions, `prefers-reduced-motion: reduce`, and `@supports not (backdrop-filter: blur(1px))` opaque fallback.
  6. **Redesign Search & Directory entry points:**
     - Remove `"Text view"` from `.home-pill-row` (so it stops competing with Search) and remove repetitive `"Text view"` buttons from every app toolbar (`AppToolbar.tsx`, `FilesBrowser.tsx`, `NotesBrowser.tsx`). Keep `/overview/` reachable via one discoverable ordinary link (e.g., subtle Directory link on Home or Contact/404).
     - Redesign `SearchModal` chrome for empty, typed, no-result, and phone-keyboard-open (`visualViewport`) states while preserving `ShellController` keyboard shortcuts (`Cmd/Ctrl+K`, `Escape`), focus trap, focus restoration, and ranking logic. Remove `suggestion:trace-demo` from default empty-query suggestions (replace with launch-useful suggestions such as Notes, Files, Résumé, Contact).
  7. **Fix toolbar `"Folders"` / `"Close folders"` specificity bug early if touching toolbars** (or verify handoff cleanly into R2).
  8. **Update/add Playwright tests & capture preview screenshots** for Page 1 (`Desk`) and Page 2 (`Play`) separately at phone (`390 × 844`, `320 × 568`) and tablet (`820 × 1180`, `1180 × 820`, `1440 × 900`).
- **Acceptance checks:**
  - Page 1 (`Desk`) and Page 2 (`Play`) are independently navigable via swipe, page indicator tap, and keyboard at both phone (`390 × 844`) and tablet (`1180 × 820`) widths, with zero horizontal page overflow.
  - Dock stays stationary while paging between `Desk` and `Play`.
  - Launching an app from Page 2 (`Play`) and clicking Home restores Page 2 and focuses the originating tile; cold-opening `/notes/` and clicking Home lands cleanly on Page 1 (`Desk`).
  - Glass dock, Search, and toolbars pass contrast over bright/dark wallpaper regions and remain legible with `backdrop-filter` disabled and with `prefers-reduced-motion: reduce`.
  - `"Text view"` / Directory is no longer a competing Home pill or repeated in every app toolbar, yet `/overview/` remains discoverable and works with JS disabled.
  - `npm run verify` passes on all configured Playwright projects.
- **Stop condition:** R1 tests pass and visual screenshots of Desk, Play, and Search (empty/typed/no-result) at phone and tablet widths are captured. Stop before building Calculator or Notes draft editing (R2).

---

### R2 · Finish the Launch Apps (7–12 h)
- **User outcome:** A visitor can write, edit, and save a local note, perform calculations in Calculator or from the Play widget, view a clean Contact card, search usefully across real launch destinations, return Home, refresh the browser, and find their written note intact.
- **Dependencies:** R1 complete.
- **Likely repo touchpoints:**
  - **Notes:** `src/components/apps/NotesBrowser.tsx`, `src/components/apps/NotesWorkspace.tsx` *(proposed)*, `src/components/apps/NotesEditor.tsx` *(proposed)*, `src/content/noteStorage.ts` *(proposed)*, `src/app/notes.css`, `tests/m4-notes.spec.ts`
  - **Calculator:** `src/components/apps/CalculatorApp.tsx` *(proposed)*, `src/components/shell/CalculatorWidget.tsx` *(proposed)*, `src/content/calculator.ts` *(proposed shared reducer)*, `src/app/calculator.css` *(proposed)*, `tests/r2-calculator.spec.ts` *(proposed)*
  - **Contact:** `src/components/apps/ContactCard.tsx` *(proposed)* or `src/components/PortfolioPage.tsx`, `src/components/CopyActionButton.tsx`, `tests/m3-actions.spec.ts`
  - **Search & Content cleanup:** `src/content/search.ts`, `src/content/documents.ts`, `src/content/routes.ts`, `src/content/apps.ts`, `src/content/validate.ts`, `src/components/apps/FilesBrowser.tsx`, `src/app/globals.css`, `tests/m4-search.spec.ts`, `tests/m3-files.spec.ts`
  - **Trace retirement:** `src/content/trace.ts`, `src/components/trace/`, `tests/m3-trace.spec.ts` (retire/remove trace-only assertions and public marketing promotion)
- **Ordered tasks:**
  1. **Fix Notes & Files pane controls (eliminate simultaneous `"Folders"` + `"Close folders"`):**
     - Root cause verified in `src/app/notes.css` (`.notes-toolbar-nav .nav-link` specificity `(0,2,0)` overrides `.notes-folders-toggle`/`.notes-folders-done` `(0,1,0)`) and mirrored in `src/app/globals.css` (`.files-toolbar-nav .nav-link`).
     - Assign actions to the relevant pane (e.g., folder toggle lives with the list/sidebar pane, compose/copy lives in the relevant list/reader pane) and collapse cleanly on phone (`< 700px`) and mid-width (`700–999px`) so `"Folders"` and `"Close folders"` can never appear together.
  2. **Notes local compose, edit, and save:**
     - Published notes retain static shareable URLs (`/notes/<slug>/`) and remain readable with JavaScript disabled. Use Lorem ipsum only for unwritten editorial placeholders; never invent biography or opinions.
     - Add client-side visitor drafts persisted in `localStorage` under a versioned key (e.g., `manavos:notes:drafts:v1`), hydrated safely after mount.
     - Support **New note** (including a `/notes/?compose=1` or equivalent query entry point used by the Play shortcut), live title/body editing, explicit/autosave with clear saved status, reopening a saved draft after full reload, and graceful read-only/in-memory fallback banner when `localStorage` throws (private mode / quota exceeded).
     - *Optional patch scope (defer if launch timing is tight):* pinning visitor drafts and delete-with-undo.
  3. **Calculator app (`/calculator/`) and Play Calculation widget:**
     - Implement one pure state reducer (`src/content/calculator.ts`) shared by keyboard input, Calculator app buttons, and the Play page calculation widget (including any quick presets).
     - **Required reducer semantics & worked examples (must be covered by automated tests):**
       - **Percentage (`%`):**
         - In additive/subtractive binary context (`A + B %` or `A - B %`), `B %` evaluates to `A * (B / 100)`. *Worked example:* `200`, `+`, `10`, `%`, `=` → `200 + 20 = 220`; `80`, `-`, `25`, `%`, `=` → `80 - 20 = 60`.
         - In multiplicative/divisive or standalone context (`A * B %`, `A / B %`, or `B %`), `B %` evaluates to `B / 100`. *Worked example:* `50`, `%` → `0.5`; `200`, `*`, `15`, `%`, `=` → `30`.
       - **Decimal formatting:** Avoid floating-point noise (`0.1 + 0.2 = 0.3`, not `0.30000000000000004`); ignore duplicate decimal points (`1`, `.`, `.`, `5` → `1.5`); leading `.` enters `0.`; cap display precision cleanly (e.g., up to 10–12 significant digits, compact scientific notation only when overflowing display width) with `tabular-nums`.
       - **Repeated equals (`=`):** Pressing `=` again repeats the last operator and right-hand operand against the current result. *Worked example:* `5`, `+`, `3`, `=`, `=`, `=` → `8`, `11`, `14`; `100`, `/`, `2`, `=`, `=` → `50`, `25`.
       - **Divide-by-zero recovery:** `8`, `/`, `0`, `=` displays a clear `"Cannot divide by zero"` (or `"Error"`) state without `Infinity`/`NaN`. Pressing any digit (`5`) starts a fresh entry (`5`); pressing `AC`/`Escape` resets cleanly to `0`.
       - **Keyboard behavior:** `0–9`, `.`, `+`, `-`, `*`, `/`, `%`, `Enter`/`=` (evaluate), `Backspace` (delete last character or reset to `0`), `Escape`/`c` (clear/all-clear), and `+/-` toggle button. Ignore global shortcuts while typing elsewhere; do not hijack `Cmd/Ctrl+K` (Search).
     - Wire Play page tiles: Calculator app icon, working Calculation widget using the shared reducer, and `"New note"` shortcut that opens Notes directly in compose mode.
  4. **Polish Contact (`/contact/`):**
     - Lead with Manav's identity (`Manav Jairam`, role/location — verified real fields only), followed by compact **Email** (`mailto:`) and **Copy** (`CopyActionButton` with success announcement + selectable fallback) actions, and clean labeled **GitHub**, **LinkedIn**, and **Résumé** rows.
  5. **Retire trace flagship & update Search:**
     - Remove trace-focused search aliases (`latency`, `waterfall`, `terraform`, `infra`) and obsolete trace acceptance assertions from `src/content/search.ts`, `src/content/validate.ts`, and `tests/m4-search.spec.ts`.
     - Replace with launch-relevant Search acceptance queries covering: `"calculator"` (Calculator), `"notes"` / `"new note"` (Notes), `"files"` (Files), `"cv"` / `"résumé"` (Résumé), `"email"` / `"contact"` (Contact), `"princeton"` (research entry, if retained in Files), and `"zzzz"` (no-results state offering clear navigation links).
     - Clean up retired trace-only tests (`tests/m3-trace.spec.ts`), unused trace components/fixtures (`src/content/trace.ts`, `src/components/trace/`), and gateway-marketing copy where no longer part of the public experience, while keeping `FilesBrowser`, `DocumentBody`, `CopyActionButton`, and `ShellController` intact.
- **Acceptance checks:**
  - Visitor can open Notes (including via Play's compose shortcut), write a note, edit it, return Home, hard-refresh `/notes/`, and see the saved note; with `localStorage` mocked to throw, Notes still opens and shows a clear fallback without crashing.
  - `"Folders"` and `"Close folders"` never appear simultaneously at `390px`, `820px`, `1000px`, or `1180px` in Notes or Files.
  - Calculator passes automated tests for all 5 worked-example groups (percentage, `0.1 + 0.2`, repeated equals, divide-by-zero recovery, keyboard parity) and the Play widget matches the app's math.
  - Contact leads with identity, compact Email + Copy actions, and labeled GitHub, LinkedIn, and Résumé rows.
  - Updated Search queries pass, including diacritic normalization (`"  résumé  "`) and empty/no-result states.
  - `npm run verify` passes cleanly.
- **Stop condition:** Launch apps (Desk/Play Home, Notes with drafts, Calculator + widget, Files, Contact, Résumé page, Search, Directory) pass all tests. Stop before enabling production GitHub Pages deployment (R3).

---

### R3 · Public Cutover (3–6 h) — *Production Switch*
- **User outcome:** `https://manav1712.github.io` serves ManavOS with a genuine human-verified résumé PDF, intact legacy public links and assets, hidden unfinished apps, clean static export, and a tested rollback path to `origin/gh-pages` (`8aacde2`).
- **Dependencies:** R2 complete + Manav provides the genuine résumé PDF.
- **Likely repo touchpoints:**
  - `public/assets/resume.pdf` (replace placeholder with genuine PDF)
  - `src/content/routes.ts`, `src/content/apps.ts`, `src/content/legacy.ts` *(proposed)*
  - `public/feed.xml` *(proposed preserved legacy feed if retained)*, `public/robots.txt` *(proposed)*
  - `.github/workflows/ci.yml` (update exported-file assertions for R3 routes & remove retired trace route assertions if removed)
  - `.github/workflows/deploy-pages.yml` (enable `push: branches: [master]` at cutover only)
  - `tests/r3-legacy-links.spec.ts` *(proposed)*
- **Ordered tasks:**
  1. **Verify and install the real résumé PDF:** Replace the 901-byte placeholder `public/assets/resume.pdf` with Manav's real current résumé PDF. Human-inspect rendered pages and extracted text (see Launch Checklist in Section 5).
  2. **Hide unfinished apps from public discovery:** Ensure `/photos/` (placeholder stub) and any unbuilt R4–R7 apps do not appear in the Home grid, dock, Search index, or `/overview/` Directory until their respective releases ship.
  3. **Audit & implement legacy route and asset preservation against `origin/gh-pages` (`8aacde2`):**
     - Verify every URL in `origin/gh-pages:sitemap.xml` and `feed.xml`: `/cv/`, `/experience/`, `/projects/` (`id="work"`), `/projects/1_project/` through `/projects/8_project/` (including `3_project` — *Learning for Optimization for Uncertainty*, which the old docs missed), `/outside-work/` (`#reading`, `#listening`, `#photos`), `/news/` + `announcement_1..5/`, `/blog/...`, `/feed.xml`, `/robots.txt`, `/404.html`, and any externally linked static assets (`/assets/html/relativity.html`, etc.).
     - Emit physical `index.html` files in `./out` for every retained HTML route (with appropriate canonical URLs or preserved archive content) so GitHub Pages serves HTTP `200` on hard refresh.
  4. **Verify static export, SEO/share previews, and single Pages publisher:**
     - Clean build (`npm ci && npm run verify`) and crawl `./out` locally via `npm run serve:out`.
     - Verify no obsolete agent-trace or placeholder copy leaks into `<title>`, `<meta name="description">`, Open Graph metadata, or `out/index.html`.
     - Confirm GitHub `Settings -> Pages -> Source` is switched to **GitHub Actions** and `.github/workflows/deploy-pages.yml` is the **sole** publisher (no concurrent `gh-pages` branch workflow).
  5. **Execute cutover & live smoke test:** Trigger deployment, verify `https://manav1712.github.io` on desktop and mobile cellular, and document rollback instructions (`Settings -> Pages -> Source` back to `gh-pages` branch at `8aacde2`).
- **Acceptance checks:**
  - Every item in Section 5 (R3 Launch Checklist) is checked off with dated evidence.
  - Hard refresh on `/`, `/notes/`, `/calculator/`, `/projects/`, `/contact/`, `/cv/`, `/overview/`, retained legacy URLs, and `/404.html` succeeds on `https://manav1712.github.io`.
  - `/assets/resume.pdf` serves `200`, `Content-Type: application/pdf`, and visually displays Manav's real résumé.
- **Stop condition:** Production site live and verified; Section 1 and Section 6 handoff log updated to record `shipped publicly` with live commit SHA.

---

### R4 · Camera and Photo Booth (8–14 h) — *Independent Public Update*
- **Status (2026-12-21):** `preview verified` on the branch. Not `shipped publicly`. The physical iPhone HTTPS check is still open.
- **User outcome:** A visitor opens Camera / Photo Booth from Play (or dock), grants camera permission after an explicit tap, takes a single photo or timed three-shot photo strip, retakes if desired, explicitly saves locally or downloads a strip matching the preview, or uses a clear camera-denied fallback.
- **Dependencies:** R3 live (needs HTTPS for real iPhone `getUserMedia` verification).
- **Likely repo touchpoints:**
  - `src/app/photo-booth/page.tsx` or catch-all route `/photo-booth/` *(proposed, route-split heavy code)*
  - `src/components/apps/PhotoBoothApp.tsx` *(proposed)*
  - `src/components/apps/photoBoothCanvas.ts` *(proposed)*
  - `src/components/shell/PhotoBoothWidget.tsx` *(proposed Play widget — add only alongside working app)*
  - `src/content/apps.ts`, `src/content/routes.ts`, `src/content/search.ts`
  - `tests/r4-photo-booth.spec.ts` *(proposed)*
- **Ordered tasks:**
  1. Load camera/canvas code exclusively on the Photo Booth route (keep Home initial JS small).
  2. Build permission gate: never call `navigator.mediaDevices.getUserMedia` on mount — request video only after an explicit tap (`"Start camera"`).
  3. Handle lifecycle safely: stop all `MediaStreamTrack`s and countdown timers on unmount/navigation/visibility change; if the user exits before a pending `getUserMedia` promise resolves, immediately call `track.stop()` on arrival.
  4. Implement single capture, timed three-shot strip with visible countdown, retake, explicit local save (clear storage limits/failure handling), and client-side PNG/JPEG download whose rendered framing/aspect matches the live preview.
  5. Build a usable camera-denied / unsupported-device path (clear explanation, retry instructions, or optional local image upload/strip composition if helpful — never a dead blank screen).
  6. Add the Play icon/widget and Search entry alongside the working destination.
  7. Verify on a **physical iPhone over HTTPS** (Safari camera permission, portrait/landscape orientation, track teardown on tab switch/Home return, download/save behavior).
- **Acceptance checks:**
  - No camera prompt fires before explicit tap; exiting mid-capture or mid-permission-prompt leaves zero active camera indicators/tracks.
  - Downloaded strip matches the preview framing; camera-denied state is tested and usable.
  - Physical iPhone HTTPS test recorded with iOS/Safari version and date.
- **Stop condition:** Automated tests + physical iPhone HTTPS verification pass and are logged in handoff notes.

---

### R5 · Books (4–7 h) — *Independent Public Update*
- **User outcome:** A visitor browses Manav's personal shelf of books, essays, and papers, searches by author or title, opens shareable detail pages with source links, and can tap a Home widget that opens the exact item currently displayed.
- **Dependencies:** R3 live; Manav supplies real items (use Lorem ipsum in dev fixtures only if prototyping layout before real list is provided — never ship invented reading history or opinions).
- **Likely repo touchpoints:**
  - `src/content/books.ts` *(proposed manifest: books, essays, papers with title, author, kind, source URL, optional Manav-authored note)*
  - `src/components/apps/BooksShelf.tsx` *(proposed)*
  - `src/components/shell/BooksWidget.tsx` *(proposed)*
  - `src/content/routes.ts`, `src/content/search.ts`, `src/content/validate.ts`
  - `tests/r5-books.spec.ts` *(proposed)*
- **Ordered tasks:**
  1. Model shelf entries (`book` | `essay` | `paper`) in `src/content/books.ts` with build-time validation (unique slugs, valid HTTPS source links, non-empty author/title).
  2. Export static shareable detail pages (`/books/<slug>/`) with readable JS-off HTML and source links.
  3. Build shelf UI with filtering and author/title search (and index items into global Search).
  4. Build Home widget displaying a specific item whose link navigates directly to that exact item's canonical detail page (`/books/<slug>/`).
- **Acceptance checks:**
  - Searching by author returns matching items in both the Books app and global Search.
  - Tapping the Books Home widget opens the exact item displayed on the widget; detail URL survives hard refresh and JS-off reading.
  - Zero fabricated reading history or opinions shipped publicly.
- **Stop condition:** Verified with `npm run verify` and Manav sign-off on real shelf entries.

---

### R6 · Neural Lab (8–14 h) — *Independent Public Update*
- **Status (2026-12-29):** `shipped publicly` (`010fe3f`, PR #21). Live at `https://manav1712.github.io/neural-lab/` after hard refresh.
- **User outcome:** A visitor explores an interactive modernized version of [`Manav1712/Neural-Network-Viz`](https://github.com/Manav1712/Neural-Network-Viz): adds labeled 2D points, trains/pauses/steps/resets, and compares a linear model against a small hidden-layer network while watching the decision boundary, network weights, and loss curve update from real training state.
- **Dependencies:** R3 live; verify exact attribution and license/source details from `github.com/Manav1712/Neural-Network-Viz` before claiming lineage.
- **Likely repo touchpoints:**
  - `src/content/neuralPresets.ts` *(proposed seeded deterministic datasets)*
  - `src/components/apps/neural/engine.ts` *(proposed pure TS forward/backprop engine)*
  - `src/components/apps/neural/NeuralLabApp.tsx` *(proposed, route-split)*
  - `src/components/shell/NeuralLabWidget.tsx` *(proposed Play widget — add alongside working app)*
  - `src/content/routes.ts`, `src/content/search.ts`
  - `tests/r6-neural-lab.spec.ts` *(proposed)*
- **Ordered tasks:**
  1. Verify attribution against `github.com/Manav1712/Neural-Network-Viz` (and link legacy `/projects/1_project/` cleanly).
  2. Implement a deterministic, seeded pure-TypeScript training engine supporting a linear classifier (`0` hidden layers) vs a small hidden-layer MLP on seeded presets (e.g., linearly separable vs XOR/circle) plus user-added points.
  3. Build interactive controls (`Add point` by class, `Train` / `Pause`, `Step`, `Reset`, model toggle, preset selector) and live visualizations (decision boundary canvas, network weight diagram, loss readout/chart) all derived from the same real training state.
  4. Guarantee loop teardown: stop `requestAnimationFrame` / training intervals on unmount, route exit, and hidden tab (`visibilitychange`). Load heavy canvas/training code on the Neural Lab route only.
  5. Add Play entry and Search registration alongside the working app.
- **Acceptance checks:**
  - Linear model cannot solve a non-linear seeded preset (e.g., XOR/ring) while the hidden-layer model reduces loss and reshapes the decision boundary deterministically over steps.
  - Adding points, stepping, pausing, and resetting update boundary, weights, and loss consistently; exiting the route stops all training timers/frames.
  - Attribution verified and accurate; `npm run verify` passes.
- **Stop condition:** Automated engine + UI tests pass and Home bundle size remains unaffected.

---

### R7 · Arcade (10–18 h) — *Independent Public Update*
- **Status (2026-12-29):** `shipped publicly` (`5fcaed2`, PR #22). Live at `https://manav1712.github.io/arcade/` after hard refresh.
- **User outcome:** A visitor plays an original, finishable ~1-minute 16-bit-inspired platformer with responsive jump feel, keyboard and touch controls, quick retry, automatic pause on focus loss, and Play Again — with no account or leaderboard.
- **Dependencies:** R3 live.
- **Likely repo touchpoints:**
  - `src/components/apps/arcade/` *(proposed route-split game loop, physics, level data, canvas renderer, touch controls)*
  - `src/components/apps/ArcadeApp.tsx` *(proposed)*
  - `src/components/shell/ArcadeWidget.tsx` *(proposed Play widget — add alongside working app)*
  - `src/content/routes.ts`, `src/content/search.ts`
  - `tests/r7-arcade.spec.ts` *(proposed)*
- **Ordered tasks:**
  1. **One-room vertical slice first:** Build a single playable room and tune jump arc, coyote time, jump buffering, gravity, and collision feel before designing additional rooms.
  2. Expand to a cohesive, finishable ~60-second course with clear goal and end screen (`Play Again`, quick retry without full reload).
  3. Support full keyboard controls (Arrow/WASD + Space/Jump + Retry + Pause) and dedicated on-screen touch controls on phone/tablet (`>= 44 × 44px` targets, no accidental scroll/zoom interference).
  4. Pause automatically on window blur / `visibilitychange`, and stop the `requestAnimationFrame` loop and audio/timers completely on unmount or navigation Home. Load all game code on its own route.
  5. Keep strictly local — no accounts, backend, or leaderboard. Use original artwork/tiles.
- **Acceptance checks:**
  - Course is playable start-to-finish on desktop keyboard and mobile touch; retry and Play Again reset cleanly.
  - Focus loss pauses the game; navigating Home halts the game loop with zero lingering RAF callbacks.
  - `npm run verify` passes and Home initial JS stays within budget.
- **Stop condition:** Playable ~1-minute run verified on keyboard and touch; handoff notes updated.

---

## 5. R3 Launch Checklist (Public Cutover Gate)

Complete every check before switching `https://manav1712.github.io` to ManavOS.

### Genuine Résumé PDF (`/assets/resume.pdf`)
> **Critical rule:** An HTTP `200` status or `%PDF-` magic bytes **cannot** prove a résumé is genuine (the current 901-byte M1 stub passes both!).
- [ ] Replace `public/assets/resume.pdf` with Manav's real, up-to-date résumé PDF. Deferred on 2026-12-21 so cutover would not wait on it. The live file is still the 901-byte placeholder.
- [ ] Open the exported `out/assets/resume.pdf` in a PDF viewer and visually verify all pages, layout, dates, and links.
- [ ] Extract selectable text (e.g., copy/paste or `pdftotext` / viewer search) and confirm it contains Manav's real experience and **does not** contain `"Placeholder PDF"` or `"Milestone 1"`.
- [ ] Verify `/cv/` links to `/assets/resume.pdf` and that live production serves `Content-Type: application/pdf`.

### Legacy Public Routes & Assets (Verified Against `origin/gh-pages` `8aacde2`)
- [x] Audit every path in `origin/gh-pages:sitemap.xml` and `origin/gh-pages:feed.xml` (2026-12-21, `fb3900602518`):
  - `/` (new ManavOS Home) — **retained**
  - `/cv/` and `/assets/resume.pdf` — **retained** (real PDF still open above)
  - `/experience/` — **retained** (physical `out/experience/index.html`)
  - `/projects/` with `id="work"` anchor — **retained**
  - `/projects/1_project/` (Neural Network Viz), `2_project/` (Mushroom Analysis), `3_project/` (Learning for Optimization for Uncertainty → canonical `/projects/princeton/`), `5_project/` (Exploring League of Legends), `6_project/` (Video Summarization), `7_project/` (Amazon Game Review Predictions), `8_project/` (Custom Spotify Wrapped → canonical `/notes/custom-spotify-wrapped/`) — **retained** (physical `index.html` each)
  - `/outside-work/` with `#reading`, `#listening`, and `#photos` anchors — **retained** (physical `out/outside-work/index.html`)
  - `/news/` and `/news/announcement_1/`–`announcement_5/` — **retained** (physical `index.html` each)
  - `/blog/` routes and `/feed.xml` (untouched Jekyll `al-folio` sample posts) — **intentionally retired** (returns `404` / `/404.html`)
  - `/robots.txt`, `/sitemap.xml`, and `/404.html` — **retained** (ManavOS crawl metadata + recovery page)
  - Untouched template assets (`/assets/html/relativity.html`, `/assets/pdf/example_pdf.pdf`) — **intentionally retired** (returns `404`)
- [x] Classify each legacy URL as **retained/mapped** (physical `index.html` in `./out`) or **intentionally retired** (falls cleanly to `404.html` with recovery links), and test all retained URLs with hard refresh (`tests/r3-legacy-links.spec.ts`, `240 passed`, `4 skipped`, `0 failed`).

### Unfinished Apps & Editorial Hygiene
- [x] Hide unfinished apps (`/photos/` placeholder stub, unbuilt R4–R7 apps) from Home, dock, Search, `/overview/` Directory, and `sitemap.xml` (`fb3900602518`, verified via `tests/r3-legacy-links.spec.ts` and `validateContentManifest()`).
- [x] Confirm zero obsolete agent-trace marketing widgets, trace-demo search defaults, or Lorem ipsum fixtures remain in public production pages (`0` violations across all `28` exported HTML files in `./out`).
- [x] Confirm zero invented biography, opinions, reading history, photos, or unverified attribution.

### Static Export Smoke Tests
- [x] Run clean `npm ci && npm run verify` against `./out` (`fb3900602518`: `240 passed`, `4 skipped`, `0 failed` across `chromium`, `firefox`, `webkit`, `mobile-webkit`).
- [x] Serve `./out` (`npm run serve:out`) and verify HTTP `200`, canonical `<link rel="canonical">`, unique `<title>`, and JS-off readability on `/`, `/notes/`, `/calculator/`, `/projects/`, `/contact/`, `/cv/`, `/overview/`, and all 15 retained legacy routes.
- [x] Verify `/404.html` recovery links work (`tests/m1-navigation.spec.ts`, `tests/smoke.spec.ts`).
- [x] Verify Notes draft persistence across reload and graceful behavior when `localStorage` is blocked (`tests/m4-notes.spec.ts`).

### Single Pages Publisher & Rollback
- [x] Confirm `origin/gh-pages` commit `8aacde2` (built from `d19facd`) is intact as the rollback target and confirm whether a `CNAME` is needed (none present on `8aacde2`; Pages API `cname: null`).
- [x] Confirm **exactly one** GitHub Pages publisher is configured: `deploy-pages.yml` has `push: branches: [master]` (`9062f5e`) and the Pages API `build_type` is `workflow` (2026-12-21). Deploy [run 50927496972](https://github.com/Manav1712/manav1712.github.io/actions/runs/50927496972) succeeded.
- [x] After deploy, smoke-test `https://manav1712.github.io` on desktop (2026-12-21): hard refresh of `/`, `/calculator/`, `/notes/`, `/projects/`, `/contact/`, `/cv/`, `/overview/`, `/experience/`, `/outside-work/`, `/projects/1_project/`, `/projects/3_project/`, `/news/`, and `/404.html` returned `200`. `/photos/`, `/blog/2020/twitter/`, and `/feed.xml` returned the app `404`. `/assets/resume.pdf` returned `200`, `Content-Type: application/pdf`, 901 bytes. Browser walk opened Home, Calculator, Directory, and Experience. Cellular and clipboard-copy checks were not run from this machine.
- [x] Rollback is documented: if production breaks, switch `Settings -> Pages -> Source` back to branch `gh-pages` (`8aacde2`), re-run live URL checks, fix on a branch, and re-verify before re-deploying. The switch back was not executed against the live site.

---

## 6. Next Coding-Agent Prompt (Ready to Paste — remaining release gates)

R3 is live at `9062f5e`. R4 Photo Booth, R5 Books, R6 Neural Lab, and R7 Arcade are on `master` (`5fcaed2`) and publicly reachable. R6 and R7 are `shipped publicly` after the 2026-12-29 live hard-refresh. Do not mark R4 `shipped publicly` until a physical iPhone over HTTPS records the Safari version and the date for camera permission, rotation, track teardown, and download. Do not invent R5 shelf items. The résumé PDF is still the 901-byte placeholder; replace it only when Manav supplies the real file.

> R0–R7 implementation tickets are complete or waiting on an external gate. Do not invent Books shelf items, a résumé PDF, or an iPhone camera log. Keep unfinished gates explicit in the handoff log: R4 physical iPhone HTTPS, empty R5 shelf, and placeholder résumé PDF.

---

## 7. Release Handoff Convention

After completing each release (`R0`–`R7`), the finishing agent **must** update this file (`docs/07-milestones.md`) before ending the session:

1. **Status label:** Use one of four explicit states — never conflate them:
   - `implemented locally` (uncommitted or local branch only — **never** report as shipped)
   - `committed on master` (merged/committed, not yet live on `manav1712.github.io`)
   - `preview verified` (static export & visual/device checks verified)
   - `shipped publicly` (verified live on `https://manav1712.github.io` after hard refresh)
2. **Evidence:** Record commit SHA, exact commands run (e.g., `npm run verify`), Playwright projects passed, and any device/browser screenshots or physical-device checks performed. Only report a test as passing if you ran it in that session or cite an identifiable CI run.
3. **Remaining gaps & blockers:** List known defects, placeholder assets, or external dependencies still open.
4. **Next executable ticket:** Update Section 6 ("Next Coding-Agent Prompt") to point to the next unfinished release slice.

### Handoff Log

| Date | Release | Status | Evidence | Remaining Gaps / Next Ticket |
| --- | --- | --- | --- | --- |
| 2026-12-20 | **R0 (docs portion)** | `implemented locally` (docs only) | Audited checkout at `e835461` (`15` modified tracked, `17` untracked local files), `origin/gh-pages` (`8aacde2`), `public/assets/resume.pdf` (901-byte M1 placeholder). Rewrote `docs/` to canonical `R0–R7` plan. No tests run in this docs-only session. | Complete R0 verification (`npm run verify`) + Git checkpoint + Pages publisher check, then execute **R1**. Concrete R3 blocker: no real `resume.pdf` exists in repo or Git history. |
| 2026-12-21 | **R0 checkpoint** | `committed` on `cursor/cloud-agent-1797833801085-c003e`, not on `master` and not live | Checkpoint `670ba12`, then `bbb570d` merging `origin/master` (`3cb89b1`). Pre-change `npm run verify`: lint, typecheck, and build passed; Playwright `221 passed`, `4 skipped`, `3 failed` on WebKit (`m3-trace` deep link; `m4-notes` column layout) from Next RSC prefetch console noise (`access control checks`). Pages API: legacy publisher, source `gh-pages` `/`, HTTPS enforced, no CNAME. Rollback `origin/gh-pages` `8aacde27d07f`. `deploy-pages.yml` left manual. | R3 blocker remains the 901-byte placeholder `public/assets/resume.pdf`. |
| 2026-12-21 | **R1 · Two-page Home** | `committed on master` (`50d8786`, PR #15), not live | Commit `a8a57283a866` merged in `50d8786`. Post-change `npm run verify`: lint, typecheck, build, Playwright `244 passed`, `4 skipped`, `0 failed` on `chromium`, `firefox`, `webkit`, `mobile-webkit`. Home scripts in `out/index.html` gzip to `213.8 KB`. Visual check of Desk, Play, and Search (empty, typed, no-result) at `390×844` and `1180×820`, plus an opaque glass fallback. Browser walkthrough confirmed Play return, Directory, Files without Text view, and exclusive Folders / Close folders at `820px`. | Proceeded to R2. Résumé PDF is still the placeholder. |
| 2026-12-21 | **R2 · Finish the launch apps** | `committed on master` (`17fa8fd`, PR #16), not live | Commit `8e239382e9ca` merged in `17fa8fd`. Pre-change baseline on `50d8786`: `npm run verify` passed (`244 passed`, `4 skipped`, `0 failed`; Home JS `214.6 KB` gzipped). Post-change `npm run verify`: lint, typecheck, build (14 static pages), Playwright `220 passed`, `4 skipped`, `0 failed` across `chromium`, `firefox`, `webkit`, `mobile-webkit`. Home scripts in `out/index.html` gzip to `213.3 KB` (`<= 250 KB`). | Proceeded to R3 staging. |
| 2026-12-21 | **R3 · Public cutover (staging)** | `committed on master` (`364dab7`, PR #17), not live | Commits `fb3900602518` and `7ee1a75` merged in `364dab7` at 3:09 PM PT. Pre-change baseline on `17fa8fd`: `npm run verify` passed (`220 passed`, `4 skipped`, `0 failed`; Home JS `213.3 KB` gzipped). Post-change `npm run verify`: lint, typecheck, build (`28` exported HTML files + `robots.txt` + `sitemap.xml`, `! test -e out/photos/index.html`), Playwright `240 passed`, `4 skipped`, `0 failed` across `chromium`, `firefox`, `webkit`, `mobile-webkit` (including `tests/r3-legacy-links.spec.ts`). Home scripts in `out/index.html` gzip to `213.1 KB` (`<= 250 KB`). Static HTML hygiene scan: `0` Lorem ipsum or trace violations. GitHub Actions [CI / verify](https://github.com/Manav1712/manav1712.github.io/actions/runs/50921937205) passed on `364dab7`. `.github/workflows/deploy-pages.yml` kept on `workflow_dispatch`. Pages API still `build_type: legacy`, source `gh-pages`. | Remaining R3 live-cutover items: replace 901-byte placeholder `public/assets/resume.pdf` with human-verified genuine résumé PDF, enable `push: branches: [master]` in `.github/workflows/deploy-pages.yml`, switch GitHub `Settings -> Pages -> Source` to **GitHub Actions** (rollback target `origin/gh-pages` `8aacde2`), and run live desktop + cellular smoke tests. |
| 2026-12-21 | **R3 · Public cutover** | `shipped publicly` (`9062f5e`) | Enabled `push` on `master` in `deploy-pages.yml`. Pages API `build_type` switched from `legacy` to `workflow`. Deploy [run 50927496972](https://github.com/Manav1712/manav1712.github.io/actions/runs/50927496972) succeeded. Desktop curl plus a browser walk of Home, Calculator, Directory, and Experience. `/assets/resume.pdf` is still 901 bytes, `application/pdf`. CI for the staged tree remains [run 50921937205](https://github.com/Manav1712/manav1712.github.io/actions/runs/50921937205) (`240 passed`). This session did not re-run `npm run verify`. | Résumé PDF still the placeholder, by request. Cellular smoke and a live rollback rehearsal were not done. Next ticket is **R4 · Camera and Photo Booth**. |
| 2026-12-21 | **R4 · Camera and Photo Booth** | `preview verified` (`c06026c`) | Before, on `d4a40b3`: `npm run verify` passed (`240 passed`, `4 skipped`, `0 failed`; Home JS `212.6 KB` gzipped). After: `npm run verify` passed (`266 passed`, `10 skipped`, `0 failed` across `chromium`, `firefox`, `webkit`, and `mobile-webkit`). The six new skips are the pixel compare on Firefox and WebKit, where `captureStream` cannot feed a video; Chromium compared the downloaded JPEG to the preview for one frame and for a three-frame strip. Home scripts in `out/index.html` gzip to `213.2 KB` (`218,272` bytes) and do not contain `getUserMedia` or `manavos:photo-booth`. Browser walk at `1180×820` and `390×844`: Play widget and shortcut, Start camera, single shot, retake, countdown strip, save, JPEG download, and the denied path with Retry plus a photo upload. | Not `shipped publicly`. Open gate: a physical iPhone over HTTPS (Safari version and date) for camera permission, rotation, teardown, and download. Résumé PDF is still the 901-byte placeholder. Next ticket is **R5 · Books**. |
| 2026-12-22 | **R5 · Books** | `implemented locally` | Before, on `ca157da`: lint, typecheck, and build passed; `out/photo-booth/index.html` present; `out/books/` and `out/photos/` absent; Home JS `217,466` bytes (`212.4 KB`). Playwright on `127.0.0.1:4176` against that export: `137 passed`, `4 skipped`, `135 failed`. Chromium `67 passed`, `1 failed` (`m4-notes` `ERR_SOCKET_NOT_CONNECTED`; isolated rerun passed), `1 skipped`. Firefox `66 passed`, `0 failed`, `3 skipped`. WebKit and mobile-webkit failed to launch (`PushAPIEnabled`). After: lint, typecheck, and build passed (`31` static pages, `30` HTML files); `out/books/index.html` present; `out/photos/` absent; Home JS `218,034` bytes (`212.9 KB`). Playwright on `4176` against this export: Chromium+Firefox `144 passed`, `6 skipped`, `0 failed`. Full suite `148 passed`, `6 skipped`, `146 failed`; WebKit projects still fail at launch with `PushAPIEnabled`. The extra skips are the empty-shelf detail-page test on Chromium and Firefox. Browser walk at `390×844` and `1180×820`: Desk Books widget → `/books/` → Home restored to Desk; kind filters and author/title search; Search `books`; Directory; `/outside-work/#reading` → Open Books. Dock remains 4 apps. | Not committed and not `shipped publicly`. Shelf is empty: no verified Manav reading list was supplied, and `https://www.manavslab.com/` is a different person. Stop condition still needs real entries and Manav sign-off. R4 iPhone HTTPS gate and placeholder résumé remain open. |
| 2026-12-27 | **R6 · Neural Lab** | `preview verified` (`5db2cd4`) | `npm run verify` passed: lint, typecheck, build (`32` static pages), Playwright `314 passed`, `14 skipped`, `0 failed` across `chromium`, `firefox`, `webkit`, and `mobile-webkit`. Home scripts in `out/index.html` gzip to `213.0 KB` (`218,133` bytes) and do not contain `neural-lab-engine`. Browser walk at `1180×820` and `390×844`: Play widget and shortcut, Step, Train/Pause, Linear vs Hidden layer, Circle preset, add point, Reset, and Home return to Play. XOR and circle presets: hidden-layer accuracy `> 95%` while the linear model stays below `85%`. | Not merged and not `shipped publicly`. Dock remains 4 apps. R4 iPhone HTTPS gate, empty R5 shelf, and placeholder résumé remain open. Next ticket is **R7 · Arcade**. |
| 2026-12-29 | **R7 · Arcade** | `preview verified` (`8458e15`) | Before, on `010fe3f`: lint, typecheck, and build passed. First `npm run verify` Playwright run: `311 passed`, `14 skipped`, `3 failed` on WebKit calculator tests; isolated rerun of `tests/r2-calculator.spec.ts` on `webkit` and `mobile-webkit` passed (`8 passed`). After: `npm run verify` passed: lint, typecheck, build (`33` static pages), Playwright `370 passed`, `14 skipped`, `0 failed` across `chromium`, `firefox`, `webkit`, and `mobile-webkit`. Home scripts in `out/index.html` gzip to `213.1 KB` (`218,206` bytes) and do not contain `arcade-engine`. Browser walk at `1180×820` and `390×844`: Play widget and shortcut, Start, keyboard move/jump, touch Left/Right/Jump, Pause, Retry, a full three-room clear, Play Again, Home return to Play, Search `platformer`, and Directory. | Not merged and not `shipped publicly`. Dock remains 4 apps. R4 iPhone HTTPS gate, empty R5 shelf, and placeholder résumé remain open. |
| 2026-12-29 | **R6 · Neural Lab + R7 · Arcade live handoff** | `shipped publicly` (`5fcaed2`, PR #22) | Hard-refresh of live `/`, `/neural-lab/`, `/arcade/`, `/overview/`, and `/sitemap.xml` returned `200`. `/arcade/` served Ridge Run; `/neural-lab/` served the attributed lab. Browser walk at `1180×820` and `390×844`: Play widgets, Neural Lab Step/Train/Pause, Arcade Start/move/jump/Pause/Retry, Home return to Play, Search `neural lab` and `platformer`, and Directory links. Deploy [run 52596249100](https://github.com/Manav1712/manav1712.github.io/actions/runs/52596249100) and CI [run 52596248984](https://github.com/Manav1712/manav1712.github.io/actions/runs/52596248984) succeeded on `5fcaed2` (`369 passed`, `14 skipped`, `1 flaky` mobile-webkit calculator retry). This session did not re-run `npm run verify`. `/books/` still says no shelf items are published. `/photo-booth/` loads. `/assets/resume.pdf` is still 901 bytes and contains the placeholder text. | R4 iPhone HTTPS gate, empty R5 shelf, and placeholder résumé remain open. Next ticket is those remaining external gates. |
