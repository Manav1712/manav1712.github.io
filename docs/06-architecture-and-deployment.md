# Part 06 · Architecture, Static Export & GitHub Pages Deployment

## Stack and Code Boundaries

- **Framework & libraries:** Next.js App Router (`16.4.6`), React (`19.3.0`), TypeScript (`5`), plain CSS with custom properties, Motion for React (`motion` `^14.14.0`), Playwright (`@playwright/test` `^1.65.1`), ESLint (`9`).
- **Node version:** `22` (`.nvmrc`, `engines.node: ">=22 <23"`).
- **Output mode:** Pure static HTML export (`output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`) written to `./out` and deployed to GitHub Pages at `https://manav1712.github.io`.
- **No backend:** Content lives in local TypeScript/static files (`src/content/`, `public/`). Visitor state (such as R2 Notes drafts or R4 explicit local Photo Booth saves) lives strictly on the visitor's device (`localStorage` / browser download) with graceful degradation when storage is unavailable. Never add a backend service, database, auth, or leaderboard.
- **Next.js 16 rule:** Per `AGENTS.md`, check `node_modules/next/dist/docs/` before relying on Next.js APIs or conventions that may have changed.

### Repository History & Legacy Preservation
- Legacy Jekyll source files were removed on `master` in `6c63820` (last legacy Jekyll source commit: `d19facd`).
- The live legacy built site remains preserved on `origin/gh-pages` at `8aacde2` for URL auditing and production rollback.
- Next.js, Playwright, `.github/workflows/ci.yml`, and `.github/workflows/deploy-pages.yml` live at the **repository root** (`src/`, `public/`, `out/`, `tests/`).

## Actual Directory Structure (Verified Checkout Audit)

| Path | Current State | Responsibility |
| --- | --- | --- |
| `src/app/layout.tsx` | Committed on `master` (`364dab7`) | Shared metadata (`metadataBase: https://manav1712.github.io`), Open Graph tags, viewport (`viewportFit: "cover"`), CSS imports, and `ShellController`. |
| `src/app/page.tsx` | Committed on `master` (`364dab7`) | Pre-renders the two-page Desk/Play Home via `HomeScreen`. |
| `src/app/[...segments]/page.tsx` | Committed on `master` (`364dab7`) | Catch-all static export (`dynamicParams = false`), runs `validateContentManifest()`, emits per-route `title`, `description`, canonical, and Open Graph metadata. |
| `src/app/sitemap.ts` | Committed on `master` (`364dab7`) | Static `sitemap.xml` for launch routes and non-duplicate retained legacy routes. |
| `src/app/not-found.tsx` | Committed on `master` (`364dab7`) | Exports `out/404.html` with recovery links to Home, Files, Contact, and Directory (`/overview/`). |
| `src/app/globals.css` | Committed on `master` (`364dab7`) | Design tokens, Home/Files/toolbar styles, including the exclusive Folders / Close folders rules. |
| `src/app/{calculator,notes,search,transitions}.css` | Committed on `master` (`364dab7`) | Calculator, Notes columns, Search glass modal, and launch/return veil CSS. |
| `src/content/` | Committed on `master` (`364dab7`) | `profile.ts`, `apps.ts`, `folders.ts`, `documents.ts`, `routes.ts`, `legacy.ts`, `types.ts`, `validate.ts`, `search.ts`, `calculator.ts`, and `noteStorage.ts`. Trace fixtures are deleted. |
| `src/components/shell/` | Committed on `master` (`364dab7`) | Desk/Play pager and widgets, `ShellController`, Search, and the Play `CalculatorWidget`. |
| `src/components/apps/` | Committed on `master` (`364dab7`) | `FilesBrowser`, Notes workspace/editor, `CalculatorApp`, and `ContactCard`. R4–R7 add route-split apps. |
| `src/components/CopyActionButton.tsx` | Committed on `master` (`364dab7`) | Reusable clipboard copy button with `aria-live` confirmation and selectable input fallback. |
| `public/assets/` | Committed on `master` (`364dab7`) | `wallpaper-landscape.webp` (`207 KB`), `wallpaper-portrait.webp` (`105 KB`), app icons including `calculator.png`, and the **901-byte placeholder** `resume.pdf` (**remaining R3 launch blocker**). |
| `public/robots.txt` | Committed on `master` (`364dab7`) | Allows indexing and points crawlers at `https://manav1712.github.io/sitemap.xml`. |
| `tests/` | Committed on `master` (`364dab7`) | `smoke`, `m1`–`m4`, `r2-calculator`, and `r3-legacy-links`. Trace-only `m3-trace.spec.ts` is deleted. |
| `.github/workflows/` | Live (`9062f5e`) | `ci.yml` runs lint, typecheck, build, exported-file checks (including legacy routes and `! test -e out/photos/index.html`), and Playwright against `./out`. `deploy-pages.yml` deploys `./out` on every push to `master`. |

## Content Modeling, Client Storage & Route-Level Code Splitting

- **Single source of truth in `src/content/`:** Keep React components out of content records. Validate unique canonical routes, valid `parentPath` / `relatedIds`, required assets, and search integrity at build time via `validateContentManifest()`.
- **Static HTML + progressive enhancement:** Pre-render real headings, content, and `<a href>` links in static HTML so published notes, Files, Contact, `/cv/`, and `/overview/` remain readable with JavaScript disabled.
- **Client-side storage (R2 Notes drafts, R4 explicit Photo Booth saves):**
  - Read `localStorage` / `sessionStorage` strictly after hydration (`useEffect` / `useSyncExternalStore`) so static HTML never mismatches client render.
  - Wrap all storage reads/writes in `try/catch` and render a clear non-crashing fallback when storage is blocked or full (e.g., private browsing or quota errors).
- **Route-level code splitting for heavy apps (R4, R6, R7):**
  - Load Camera/canvas processing (R4), Neural Lab training/canvas engine (R6), and Arcade game loop/renderer (R7) **only on their own routes** (dedicated route page or `next/dynamic` on the app route) so Home's initial compressed JS stays small.
  - Every stateful loop or hardware handle (`MediaStreamTrack` & countdown timers in R4, training loop in R6, `requestAnimationFrame` game loop in R7) must tear down completely on unmount, route exit, and visibility/focus loss.

## Static Export & Catch-All Routing Pattern

`next.config.ts`:
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
```

- `src/app/[...segments]/page.tsx` sets `export const dynamicParams = false;` and emits static HTML for `allPagePaths` (excluding `/` handled by `src/app/page.tsx` and physical assets in `public/`).
- Every canonical and retained legacy HTML route must emit a physical `index.html` inside its directory because GitHub Pages does not execute Next.js middleware or server redirects.

## State, Hydration & Safe-Area Rules

- **URL state:** Keep app and document identity in the pathname; use query parameters only for explicit shareable or entry states (e.g., `/notes/?compose=1` for Play's compose shortcut) with allowlist validation.
- **Shell memory:** Keep Search open state, active transition veil, originating `launchId`, and originating Home page (`desk` | `play`) in `ShellController` (with `sessionStorage` handoff across static navigation where needed so Page 2 → app → Home restores Page 2 reliably).
- **Hydration safety:** Local clocks (`DesktopStatusBar`, Desk clock widget), `localStorage` drafts, `sessionStorage` scroll memory, and `navigator.clipboard` must read only client-side after mount.
- **CSS-first layout & safe areas:**
  - Viewport: `width: "device-width", initialScale: 1, viewportFit: "cover"` (never disable zoom).
  - Height: `min-height: 100vh; min-height: 100dvh;`.
  - Dock offset: `max(12px, env(safe-area-inset-bottom))`; reserve dock space once.
  - Search mobile keyboard: size modal against `window.visualViewport.height`.

## Legacy Links & URL Migration Map (`origin/gh-pages` `8aacde2`)

Verified directly against `origin/gh-pages` (`8aacde2`) `sitemap.xml` and file tree. Audit and resolve every row before **R3** public cutover:

| Legacy URL on `gh-pages` (`8aacde2`) | R3 Post-Cutover Contract |
| --- | --- |
| `/` | New ManavOS two-page Home Screen (`Desk` & `Play`, stationary glass dock). |
| `/cv/` and `/assets/resume.pdf` | Accessible résumé page at `/cv/` + **genuine, human-verified PDF** served at `/assets/resume.pdf`. *(Note: legacy `/cv/` already links to `/assets/resume.pdf`, even though `8aacde2` itself omitted that file.)* |
| `/experience/` | Retain readable static page or mapped route with dated verified roles and links. |
| `/projects/` and `/projects/#work` | Files browser keeping `id="work"` so existing `#work` deep links land cleanly. |
| `/projects/1_project/` (*Interactive Neural Network Visualization*) | Retain physical HTML route (canonical/archive entry; links forward to R6 Neural Lab once shipped). |
| `/projects/2_project/` (*Mushroom Analysis*) | Retain physical HTML route mapped to archive record or preserved summary. |
| `/projects/3_project/` (*Learning for Optimization for Uncertainty*) | **Previously missed in old docs — present on `gh-pages`!** Retain physical HTML route mapped to Princeton research entry (`/projects/princeton/`). |
| `/projects/5_project/` (*Exploring League of Legends*) | Retain physical HTML route mapped to archive record. |
| `/projects/6_project/` (*Video Summarization*) | Retain physical HTML route mapped to archive record. |
| `/projects/7_project/` (*Amazon Game Review Predictions*) | Retain physical HTML route mapped to archive record. |
| `/projects/8_project/` (*Custom Spotify Wrapped*) | Retain physical HTML route mapped to Custom Spotify Wrapped entry. |
| `/outside-work/` (`#reading`, `#listening`, `#photos`) | Retain readable page preserving `#reading`, `#listening`, and `#photos` fragment IDs. |
| `/news/` + `announcement_1..5/` | **Retained (`fb3900602518`)** — physical archive index and 5 dated announcement pages in `./out`. |
| `/blog/...` and `/feed.xml` | **Intentionally retired (`fb3900602518`)** — untouched Jekyll `al-folio` sample posts and feed fall cleanly to `/404.html` with recovery links. |
| `/robots.txt`, `/sitemap.xml`, `/404.html`, `/assets/html/relativity.html` | **Resolved (`fb3900602518`)** — `public/robots.txt`, static `src/app/sitemap.ts`, and `/404.html` recovery page exported; untouched `al-folio` sample files (`relativity.html`, `example_pdf.pdf`) intentionally retired to `404`. |
| **New canonical launch routes (R1–R3)** | `/`, `/notes/`, `/notes/<slug>/`, `/calculator/`, `/projects/`, `/contact/`, `/cv/`, `/overview/`. *(Unfinished `/photos/` hidden from Home, dock, Search, `/overview/`, `sitemap.xml`, and `./out` until R4.)* |

## CI Verification, R3 Cutover & Rollback

### Local & PR Verification
`.github/workflows/ci.yml` runs on PRs and pushes to `master`:
1. `npm ci` (Node `22`)
2. `npm run lint` (`eslint .`)
3. `npm run typecheck` (`next typegen && tsc --noEmit`)
4. `npm run build` (static export to `./out`)
5. Exported file checks on `./out` for launch routes, the 15 retained legacy pages, `robots.txt`, `sitemap.xml`, and the absence of `out/photos/index.html`
6. `npm run test:e2e` (Playwright serves `./out` via `python3 -m http.server 4173 --directory out --bind 127.0.0.1`)

### GitHub Pages Deployment & R3 Cutover
- `.github/workflows/deploy-pages.yml` publishes `./out` on pushes to `master`. Roll back by pointing Pages at the `gh-pages` branch (`8aacde2`).
- **R3 Cutover sequence:**
  1. Complete every item in the R3 Launch Checklist ([`07-milestones.md`](./07-milestones.md#5-r3-launch-checklist-public-cutover-gate)), including human verification of the real `public/assets/resume.pdf`.
  2. Confirm `origin/gh-pages` commit `8aacde2` (built from `d19facd`) is intact and note whether any `CNAME` exists (none on `8aacde2`).
  3. Switch repository `Settings -> Pages -> Source` to **GitHub Actions** and add `push: branches: [master]` to `.github/workflows/deploy-pages.yml` so **exactly one publisher** is active.
  4. Smoke-test `https://manav1712.github.io` on desktop and mobile cellular: hard-refresh `/`, `/notes/`, `/calculator/`, `/projects/`, `/contact/`, `/cv/`, `/assets/resume.pdf` (`Content-Type: application/pdf` + visual check), `/overview/`, retained legacy links, and `/404.html`.
- **Rollback:** If production breaks, switch `Settings -> Pages -> Source` back to branch `gh-pages` (`8aacde2`), re-run live URL checks, fix on a feature branch, and re-verify before re-deploying.

### References
- [Next.js static exports guide](https://nextjs.org/docs/app/guides/static-exports)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Actions Next.js Pages starter workflow](https://github.com/actions/starter-workflows/blob/main/pages/nextjs.yml)
