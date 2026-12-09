# Part 07 · Milestones and Task Checklists

**Solo build estimate:** **42–60 focused hours** total (~9–12 weeks at 5 h/week, or ~5–6 weeks at 10 h/week). Largest uncertainties are content authoring, physical Safari testing, and auditing legacy archived pages/assets. Keep each milestone scoped so every session ends with a demonstrable artifact.

> **Setup already completed on `master` (`bf9eb35`):** Next.js 16 static-export app scaffolded at repository root, dependencies locked (`package-lock.json`, `.nvmrc` = `22`), base tokens/layout/404 in `src/app/`, Playwright smoke tests running against `./out`, PR CI workflow (`.github/workflows/ci.yml`), and manual Pages deploy workflow (`.github/workflows/deploy-pages.yml`). Legacy live site is preserved on `gh-pages` (`8aacde2`; last legacy source `d19facd`).

> **M1 complete on `master` (`d292a1f`, #7):** Home, Files, one work record, a related note, Contact, the résumé page, and Text view export as static HTML. Deep links, browser Back, and JavaScript-off reading are covered by `tests/m1-navigation.spec.ts`. `public/assets/resume.pdf` is a valid placeholder; the real résumé PDF is still collected in M0.3 and checked in M5.4.

> **M2 complete on `master` (`b029361`, #9):** Phone and laptop Home screens ship with the valley wallpaper, Profile and Trace widgets, Résumé and GitHub shortcuts, and a four-icon dock. Manual phone and laptop checks passed (name, trace, and résumé). Geometry was measured in `tests/m2-home.spec.ts`. Icons are stock macOS-style PNGs by choice, and there was no private OS overlay.

## Milestone Summary

| Milestone | Est. Hours | Deliverable to keep | Pass gate before moving on |
| --- | ---: | --- | --- |
| **M0 · Reference and content** | 3–4 | Two reference frames, measurements, route inventory, copy outline | Current site and résumé mapped; four app jobs and first-tap journey agreed |
| **M1 · Export and navigation** (done, `d292a1f`) | 5–7 | Working Home → Files → document on a static server | Deep links and browser Back work with JS enabled; document content is readable with JS off |
| **M2 · Home on two screens** (done, `b029361`) | 6–8 | Two polished Home screens with functional links | Physical phone and laptop show name, trace, and résumé; overlay comparison meets geometry targets |
| **M3 · Files and the trace** | 8–11 | Shareable trace, two work stories, research link, résumé, basic contact | User finds the `800 ms` difference and shares the current selection |
| **M4 · Notes and Search** | 6–9 | Pinned note, decision notes, search, and entry/return motion | All seven example queries pass; keyboard and cold-link journeys work |
| **M5 · Photos and personal content** | 5–7 | Curated album, Wrapped note, finished contact card | All assets are yours or cleared, captions are real, and contact links are verified |
| **M6 · Accessibility and fidelity** | 6–9 | Device checks, visual baselines, performance measurements, fixed defects | No blocking issue on touch, keyboard, or reduced-motion paths |
| **M7 · Migration and release** | 3–5 | Production artifact, legacy map, rollback recipe, verified public URLs | Legacy résumé/PDF and featured links survive refresh at `manav1712.github.io` |

---

## Detailed Checklists

### M0 · Make the reference pack
- [ ] **M0.1** Inventory the deployed site from `gh-pages` (`8aacde2`) / sitemap. Record old HTML paths, anchors, redirects, PDFs, media, and feed entry links. Classify each as carry forward, alias, or archive.
- [ ] **M0.2** Capture the two primary device references (iPhone portrait, iPad landscape), selected app states, and short transition recordings into gitignored `/references/`. Measure the nine elements from Part 03. Freeze a single appearance (`iPadOS 26 / iOS 26, dark, default colored icons`) above the reference frames.
- [ ] **M0.3** Write the 30-second walkthrough. Put real words into the two widget designs. Collect the résumé PDF, public repo links, project notes, and candidate photos.
- [ ] **M0.4** Create one Home frame per device width and one master-detail Notes frame. Show one person the designs for five seconds and ask: *"What does Manav do?"* and *"Where would you tap to see his work?"* Revise hierarchy if either answer is unclear.

### M1 · Deliver one navigable slice
- [x] **M1.1** *(Setup done in `bf9eb35`)* Known-good legacy deployment recorded (`gh-pages` `8aacde2` / source `d19facd`); Next.js static-export app scaffolded at repo root with locked dependencies and `./out` served over HTTP in Playwright tests.
- [x] **M1.2** *(Done in `d292a1f`, #7)* Route and app manifests live in `src/content/` (`types`, `profile`, `apps`, `documents`, `routes`, `validate`). Semantic HTML covers Home, Files (`/projects/`, including `#work`), the work record `/projects/agent-observability/`, the related note `/notes/why-averages-hid-the-slow-turn/`, Notes (`/notes/`), Contact (`/contact/`), the résumé page (`/cv/`), and Text view (`/overview/`). `public/assets/resume.pdf` is a valid one-page placeholder with selectable text. No real résumé PDF exists in git history; replace the placeholder before M3/M5 (M0.3 collects it, M5.4 verifies it).
- [x] **M1.3** *(Done in `d292a1f`, #7)* `src/app/[...segments]/page.tsx` sets `dynamicParams = false`, generates the M1 routes, and emits a title, description, and canonical URL per route. `generateStaticParams` runs `validateContentManifest()`. Every nested page has a visible Home link and a logical parent link (`Back to Files` or `Back to Notes`). `not-found.tsx` recovery links go to Home, Files, Contact, and Text view.
- [x] **M1.4** *(Done in `d292a1f`, #7)* `tests/m1-navigation.spec.ts` opens the nested work URL, reloads it, follows the related note, and uses browser Back. It also checks titles, canonical URLs, keyboard activation, JavaScript-off reading, PDF `Content-Type` plus `%PDF-` bytes, and the 404 recovery links. `.github/workflows/ci.yml` asserts the exported M1 HTML files and `out/assets/resume.pdf`. `npm run verify` passed on `chromium`, `firefox`, `webkit`, and `mobile-webkit`.

### M2 · Finish the first screen
- [x] **M2.1** *(Done in `b029361`, #9)* Wallpaper crops: `public/assets/wallpaper-landscape.webp` (`2560 × 1440`) and `wallpaper-portrait.webp` (`1170 × 1996`). Six `256 × 256` icons in `public/assets/icons/`. The wallpaper is the supplied valley illustration. Icons are stock macOS-style PNGs, chosen instead of original faces.
- [x] **M2.2** *(Done in `b029361`, #9)* Design tokens and the responsive Home grid live in `src/app/globals.css` and `src/components/shell/HomeScreen.tsx`. Profile and Trace widgets, Résumé and GitHub shortcuts, and the four-icon dock each link somewhere. Dock icons have `aria-label`s, pointer tooltips, and visible focus rings.
- [x] **M2.3** *(Done in `b029361`, #9)* Safe-area spacing, `>= 44 × 44px` targets, tab order, responsive type, and short-height scrolling are in the Home CSS and `tests/m2-home.spec.ts`. The dock stays on Home. Inside apps, `AppToolbar` provides Home and parent links.
- [x] **M2.4** *(Done in `b029361`, #9; manual check accepted)* Geometry recorded for `390 × 844` and `1180 × 820` in the #9 description and Playwright tests. Phone and laptop manual checks passed. No private OS reference frames were available for an overlay compare.

### M3 · Ship the flagship as a standalone link
- [ ] **M3.1** Build Files sidebar, item list, and document preview using one shared content renderer across widths. Present role, constraint, decision, and outcome above the long narrative.
- [ ] **M3.2** Implement synthetic traces and timeline (`src/components/trace/`): bar selection, `Compare slower request` mode on shared `2,000 ms` axis, text equivalents, and keyboard controls. Add the real-work explanation beneath the demo.
- [ ] **M3.3** Write the Agent Observability and Agent Gateway case studies (one diagram per story where helpful) and the Princeton `lropt` research entry with verified public attribution.
- [ ] **M3.4** Validate deep-linking (`?sample=...&span=...`), copy-link, and hard-refresh behavior. Wire minimal Contact and Résumé actions. Have a peer interpret both traces and fix anything that causes hesitation.

> **Recruiting checkpoint (after M3):** The flagship trace + case studies are ready for private review or a standalone preview link. Replacing the public homepage at `manav1712.github.io` still requires completing migration and release checks (M7).

### M4 · Finish navigation and the reader
- [ ] **M4.1** Implement pinned Notes ("Start here"), folders, row previews, and reader (2 columns at `700–999px`, 3 columns only when container width `>= 1000px`). Publish Start Here and the two architecture decision notes.
- [ ] **M4.2** Build the local search index, ranking algorithm, and empty state. Wire Home Search pill, toolbar magnifier, and `Cmd/Ctrl+K` to one modal. Pass all 7 acceptance queries (`"cv"`, `"latency"`, `"terraform"`, `"princeton"`, `"music"`, `"email"`, `"zzzz"`). Land a short real Wrapped note entry here ahead of final polish in M5.
- [ ] **M4.3** Implement the single-owner icon-to-app launch/return transition and cold-link fade. Handle double taps, interrupted animations, overlay dismissal, and focus restoration.
- [ ] **M4.4** Verify tablet reading, phone back navigation, keyboard-only search, and iOS software keyboard clearance. Copy a deep link from Notes and open it in a fresh browser profile.

### M5 · Make the portfolio personal
- [ ] **M5.1** Select 6–9 personal photos and write captions in Manav's voice. Export small thumbnails and larger viewer versions with explicit width/height, strip sensitive EXIF/location metadata, and keep raw originals outside `public/` and the deploy artifact.
- [ ] **M5.2** Build Photos grid, contain-fit detail viewer, Previous/Next buttons (disabled at ends), Close, and focus restoration to the originating thumbnail. Lazy-load only the active large image (and optionally the next one).
- [ ] **M5.3** Finish the Custom Spotify Wrapped note with a publishable artifact or concrete detail. Add `/outside-work/` with `#reading`, `#listening`, and `#photos` anchors and clear headings.
- [ ] **M5.4** Finalize Contact card details, links, clipboard copy confirmation, and selectable fallback. Confirm `public/assets/resume.pdf` has updated work and selectable text. Verify email, GitHub, and LinkedIn signed out on a phone.

### M6 · Prove it feels right on real hardware
- [ ] **M6.1** Execute the full device/browser matrix in [`08-release-scorecard.md`](./08-release-scorecard.md). Log browser/OS versions and failures. Test on a physical iPhone (and physical iPad if available; note simulator-only coverage if not).
- [ ] **M6.2** Lock deterministic Playwright screenshot baselines for Home, Search, Files, Notes, and Photos (freeze clock, wait for image decoding and settled animations). Test motion in separate checks so static snapshots do not mask animation bugs.
- [ ] **M6.3** Profile cold load, warm launch, and rapid app switching. Trim heavy blur layers, oversized images, and eager JS. Audit keyboard focus, VoiceOver, 200% text zoom, and color contrast.
- [ ] **M6.4** Run uncoached usability tests with three people on the recruiter and engineer tasks. Record first click and elapsed time, fix the two biggest delays, rerun, and keep before/after notes.

### M7 · Publish and verify
- [ ] **M7.1** Finalize the legacy route and asset map against `gh-pages` (`8aacde2`). Verify incoming résumé, social, and old project links plus `/feed.xml` and every URL it advertises against `./out`.
- [ ] **M7.2** Build the final artifact from a clean checkout with `npm ci && npm run verify`. Crawl `./out` from `/` and all legacy routes; verify Open Graph social cards, favicons, metadata, portrait crops, and `404.html` recovery.
- [ ] **M7.3** Rehearse rollback to `gh-pages` (`8aacde2`). At cutover, switch GitHub Pages source to GitHub Actions, enable `push` on `master` in `deploy-pages.yml`, and smoke-test `https://manav1712.github.io` on cellular and desktop.
- [ ] **M7.4** Record a 15–20 second silent walkthrough video for sharing (`Home → trace → select slow span → Notes → Home`). Keep a direct flagship URL alongside the homepage for outreach.
