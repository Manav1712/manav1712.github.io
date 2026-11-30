# Part 06 · Architecture, Static Export & GitHub Pages Deployment

## Stack and Code Boundaries

- **Framework & libraries:** Next.js App Router (`16.4.6`), React (`19.3.0`), TypeScript (`5`), plain CSS with custom properties, Motion for React (`motion`), and Playwright (`@playwright/test`) for static-export E2E tests.
- **Output mode:** Pure static HTML export (`output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`) deployed to GitHub Pages at the root domain `https://manav1712.github.io`.
- **Content source:** Local TypeScript/static files only. Do **not** introduce a backend service (e.g., FastAPI), database, or authentication.
- **No template fork:** Study [`byma4n/bymanOS`](https://github.com/byma4n/bymanOS) for app-registry and search patterns only; build the iPadOS/iOS shells fresh. If any MIT-licensed code is copied from `bymanOS`, include the upstream copyright and license notice alongside it and audit any assets separately.

### Reconciliation with Current Repo Setup

The original guide assumed keeping the legacy Jekyll site on `master` and scaffolding Next.js in a `site/` subdirectory on `feat/manavos`. In this repository, setup is already complete at the **repository root**:

- Legacy Jekyll source files were removed in `6c63820` (last legacy Jekyll source commit: `d19facd`).
- The live legacy built site remains preserved on the `gh-pages` branch (`8aacde2`) for URL auditing and rollback.
- Next.js, Playwright, `.nvmrc` (`22`), `next.config.ts`, `.github/workflows/ci.yml`, and manual-only `.github/workflows/deploy-pages.yml` were scaffolded at the repo root in `bf9eb35`.
- M1 (`d292a1f`, #7) added `src/content/`, `src/components/PortfolioPage.tsx`, `src/app/[...segments]/page.tsx`, the semantic slice pages, `tests/m1-navigation.spec.ts`, and a placeholder `public/assets/resume.pdf`.
- Therefore, all paths below live at repo root (`src/`, `public/`, `out/`, `tests/`), not under `site/`.

## Planned Directory Structure

| Path | Status | Responsibility |
| --- | --- | --- |
| `src/app/layout.tsx` | Scaffolded | Shared metadata (`metadataBase: https://manav1712.github.io`), viewport (`viewportFit: "cover"`), semantic navigation, persistent client shell, and motion preference. |
| `src/app/page.tsx` | M1 | Pre-renders Home with links to the featured work record, apps, résumé, PDF, and Text view (`/overview/`). |
| `src/app/[...segments]/page.tsx` | M1 slice | Emits the M1 routes with per-route metadata and canonical URLs. Retained legacy HTML routes remain M7. |
| `src/app/not-found.tsx` | M1 | Recovery links to Home, Files (`/projects/`), Contact, and Text view. Exports `out/404.html`. |
| `src/content/` | M1 slice | Profile, app registry, one project, one note, route map, and `validateContentManifest()`. Photos, redirects/aliases, and the interactive trace fixture remain later milestones. |
| `src/components/PortfolioPage.tsx` | M1 | Shared semantic renderer for the catch-all routes. |
| `src/components/shell/` | Planned | Home grid, dock, launch overlay, search dialog, and compact toolbar. Single search controller. |
| `src/components/apps/` | Planned | Files browser, Notes reader, Photos grid/viewer, and Contacts card. Share semantic content across widths. |
| `src/components/trace/` | Planned | Timeline axis, selectable span rows, and slower-request comparison reading from the shared fixture. M1 renders the same timings as static text inside the work record. |
| `src/styles/` | M1 reading styles in `src/app/globals.css` | Base tokens, focus-visible, reduced-motion, and the semantic page shell. Visual system, glass, and responsive Home layout remain M2. |
| `public/` | M1 partial | `public/assets/resume.pdf` is a placeholder PDF. Wallpaper, icons, media, social cards, and preserved legacy asset paths remain later milestones. |
| `tests/` | M1 partial | `tests/smoke.spec.ts` and `tests/m1-navigation.spec.ts` run against `./out`. Search, motion, screenshot, and legacy-link checks remain later milestones. |
| `.github/workflows/` | M1 | `ci.yml` verifies the M1 export files and résumé PDF. `deploy-pages.yml` stays manual until M7 cutover. |

## Content Modeling & Build-Time Validation

Model all content once in `src/content/` — keep React/view components **out** of content records:

- **App record:** `id`, `label`, `icon`, `route`, `dockOrder`.
- **Document record (projects & notes):** stable `id`, `kind`, `title`, `summary`, `canonicalPath`, `aliases`, `body`, optional `relatedIds`.
- **Photo record:** `id`, local thumbnail & detail image sources, intrinsic `width` / `height`, `alt`, `caption`.
- **Trace span record:** `id`, `label`, `startMs`, `endMs`, `explanation` (plus compare-mode timings/copy).
- **Build-time checks:** Validate unique routes, valid `relatedIds` references, non-zero photo dimensions, valid trace fixture boundaries (`0 <= start < end <= total`), and presence of `public/assets/resume.pdf`.
- **Single search source:** Generate the local search index from these same records so `"Résumé"` in the dock and `"cv"` in Search always resolve to the exact same destination.

## Static Export & Dynamic Routing Pattern

`next.config.ts` (already configured):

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

Catch-all static route pattern for `src/app/[...segments]/page.tsx`:

```tsx
import { allPagePaths, lookupRoute } from "@/content/routes";
import { PortfolioPage } from "@/components/PortfolioPage";

export const dynamicParams = false;

export function generateStaticParams() {
  return allPagePaths.map((path) => ({
    segments: path.split("/").filter(Boolean),
  }));
}

export default async function Page({
  params,
}: {
  params: Promise<{ segments: string[] }>;
}) {
  const { segments } = await params;
  const record = lookupRoute("/" + segments.join("/") + "/");
  return <PortfolioPage record={record} />;
}
```

- `lookupRoute` calls `notFound()` for missing records.
- M1 `allPagePaths` emits `/projects/`, `/projects/agent-observability/`, `/notes/`, `/notes/why-averages-hid-the-slow-turn/`, `/contact/`, `/cv/`, and `/overview/`. It excludes `/` (handled by `src/app/page.tsx`) and physical files such as `/assets/resume.pdf`. Retained legacy HTML routes are added in M7.
- The shipped page also calls `validateContentManifest()` from `generateStaticParams()` and exports `generateMetadata` for the title, description, and canonical URL.
- Pre-render real headings, body text, and `<a href>` links in static HTML; mount interactive controls as small client components.

## State, Hydration & Safe-Area Rules

- **URL state:** Keep app identity and document identity in the real pathname; use query params only for meaningful shareable selections (e.g., `?sample=slow&span=model`).
- **In-memory / session state:** Keep open overlays, focused icon, originating tile rect, and temporary transitions in React memory. Store per-list scroll offsets in `sessionStorage` keyed by route.
- **Hydration safety:** Read browser-only values (local clock, `sessionStorage`, clipboard support) strictly after hydration. Never let a clock or stored preference alter initial SSR/static HTML markup.
- **CSS-first layout:** CSS media queries and container queries determine layout before JavaScript loads.
- **Safe areas:**
  - Viewport: `width: "device-width", initialScale: 1, viewportFit: "cover"` (never disable user zoom).
  - Viewport height: `min-height: 100vh; min-height: 100dvh;`.
  - Dock bottom offset: `max(12px, env(safe-area-inset-bottom))`; reserve dock clearance once.
  - Test software keyboard inside a separate scrollable overlay.

## Legacy Links & URL Migration Map

Treat launch as a migration from the live `gh-pages` site (`8aacde2`). Before cutover (M0.1 / M7.1), crawl `gh-pages` (which also contains `blog/`, `robots.txt`, and `sitemap.xml`) so no incoming link, PDF, anchor, or feed breaks.

| Existing / Target URL | Post-launch destination & contract |
| --- | --- |
| `/` | New Home screen. Name, specialty, trace widget, résumé shortcut, and dock visible immediately. |
| `/cv/` and `/assets/resume.pdf` | Accessible résumé page at `/cv/`, and the actual current PDF bytes served at `/assets/resume.pdf`. |
| `/experience/` | Readable experience page with dated roles and links into related work. |
| `/projects/` and `/projects/#work` | Files project browser with a real `id="work"` anchor so existing deep links land cleanly. |
| `/projects/1_project/`, `/projects/2_project/`, `/projects/5_project/`, `/projects/6_project/`, `/projects/7_project/`, `/projects/8_project/` | Retain every legacy path (in order: neural-network visualization, mushroom analysis, League of Legends, video summarization, Amazon game reviews, Custom Spotify Wrapped). Render each from its mapped record with a `<link rel="canonical">` to the canonical page. |
| `/outside-work/` plus `#reading`, `#listening`, `#photos` | Index linking Notes, music, and Photos. Keep all three fragment IDs visible and meaningful. |
| `/news/` and `/feed.xml` | Preserve the news archive and RSS feed contract (at minimum preserve the last valid RSS XML document and its advertised article links). |
| New canonical paths | `/projects/agent-observability/`, `/projects/agent-gateway/`, `/projects/princeton/`, `/notes/`, `/notes/start-here/`, `/photos/`, `/contact/`, `/overview/`. |

### Static SEO & Shareability Rules
- Every canonical and retained legacy HTML route must emit a physical `index.html` inside its directory (GitHub Pages does not run Next.js server redirects or middleware).
- Maintain a crawlable `/overview/` text view with plain links, résumé download, and email; expose a `"Text view"` link in the shell.
- Include an absolute canonical URL, unique `<title>`, meta description, and static Open Graph / social preview card image for featured case studies so shared outreach links preview *that specific project*.

## CI Verification, Rehearsal, Cutover & Rollback

### Local & PR Verification
`.github/workflows/ci.yml` already runs on PRs and pushes to `master`:
1. `npm ci` (Node `22` from `.nvmrc`)
2. `npm run lint` (`eslint .`)
3. `npm run typecheck` (`next typegen && tsc --noEmit`)
4. `npm run build` (static export to `./out`)
5. Verify `out/index.html`, `out/404.html`, `out/projects/index.html`, `out/projects/agent-observability/index.html`, `out/notes/why-averages-hid-the-slow-turn/index.html`, `out/contact/index.html`, `out/cv/index.html`, `out/overview/index.html`, and `out/assets/resume.pdf` exist
6. `npm run test:e2e` (Playwright starts `python3 -m http.server 4173 --directory out --bind 127.0.0.1` and tests the exported static build — never rely solely on `next dev`)

Manual smoke checks against `./out`:

```bash
# Terminal 1
npm run serve:out

# Terminal 2
curl -fsSI http://127.0.0.1:4173/projects/agent-observability/
curl -fsSI http://127.0.0.1:4173/cv/
curl -fsSI http://127.0.0.1:4173/assets/resume.pdf
```

### GitHub Pages Deployment
- `.github/workflows/deploy-pages.yml` is currently `workflow_dispatch` (manual-only) until M7 cutover.
- Permissions: `contents: read`, `pages: write`, `id-token: write`; concurrency group `pages` with `cancel-in-progress: false`; uploads `./out` via `actions/upload-pages-artifact@v3` and deploys via `actions/deploy-pages@v4` to environment `github-pages`.

### Rehearsal, Cutover & Rollback
- **Rehearsal:** Download the exact Pages artifact or serve `./out` at a root-mounted HTTPS preview (never rely on a repo subpath preview for launch equivalence without its own `basePath`). Hard-refresh featured URLs, test in a private window, inspect exported HTML social-card metadata, and test Clipboard API over HTTPS.
- **Cutover (M7):**
  1. Confirm the known-good legacy rollback revision (`gh-pages` commit `8aacde2`, source commit `d19facd`).
  2. Switch GitHub repository `Settings -> Pages -> Source` to **GitHub Actions** and add `push: branches: [master]` to `.github/workflows/deploy-pages.yml` so exactly one workflow publishes Pages.
  3. Preserve any `CNAME` if present.
  4. Smoke-test on the live public hostname (desktop + cellular): Home, `/cv/`, `/assets/resume.pdf` (verify `Content-Type: application/pdf`), all featured deep links, `/feed.xml`, and `/404.html`.
- **Rollback:** If assets or legacy routes break in production, switch GitHub Pages source back to the legacy `gh-pages` branch (`8aacde2`) or redeploy the last known-good artifact, rerun the URL smoke tests, fix on a feature branch, and re-verify before re-releasing.

### References
- [Next.js static exports guide](https://nextjs.org/docs/app/guides/static-exports)
- [GitHub Pages site types](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Actions Next.js Pages starter workflow](https://github.com/actions/starter-workflows/blob/main/pages/nextjs.yml)
