# ManavOS Documentation

ManavOS is a personal portfolio for Manav Jairam (`https://manav1712.github.io`) that opens like an iPad / iPhone Home Screen and reads like a notebook.

- **Launch scope:** 4 core apps (`Files`, `Notes`, `Photos`, `Contacts`), 2 Home widgets (`Profile`, `Trace`), 2 Home shortcuts (`Résumé`, `GitHub`), and 1 modal Search controller.
- **Target layouts:** 2 primary compositions — landscape tablet/laptop (`1180 × 820`, `1440 × 900`) and compact phone (`390 × 844`, `320 × 568`), plus portrait tablet (`820 × 1180`).
- **Visual target:** iPadOS 26 / iOS 26 dark appearance, default-size colored icons, full-screen apps.
- **Estimated solo build:** 42–60 focused hours across milestones M0–M7.

## Current Repository State (M1 Complete)

The app lives at the repository root (not in a `site/` subdirectory). The legacy Jekyll source was removed in `6c63820`; the live legacy output remains on the `gh-pages` branch at `8aacde2`. Milestone 1 (`d292a1f`, #7) added the first navigable slice on top of the `bf9eb35` scaffold.

- **Stack:** Next.js `16.4.6` (App Router, static export), React `19.3.0`, TypeScript `5`, plain CSS with custom properties, `motion` `^14.14.0`, Playwright `^1.65.1`, ESLint `9`.
- **Node version:** `22` (`.nvmrc`, `engines.node`: `>=22 <23`).
- **Static export config:** `next.config.ts` sets `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`.
- **M1 slice:** Home (`/`), Files (`/projects/`), work record (`/projects/agent-observability/`), Notes (`/notes/`), related note (`/notes/why-averages-hid-the-slow-turn/`), Contact (`/contact/`), résumé page (`/cv/`), Text view (`/overview/`), and `404.html` recovery links. Content records live in `src/content/`; `src/components/PortfolioPage.tsx` renders the catch-all routes.
- **M3 slice:** Gateway case study (`/projects/agent-gateway/`) and Princeton research (`/projects/princeton/`, link to `stellatogrp/lropt`). The trace at `/projects/agent-observability/` syncs `?sample=` and `?span=` and can copy that link. The M3.4 peer read is still open.
- **Résumé PDF:** `public/assets/resume.pdf` is a valid placeholder with selectable text. Replace it with the real résumé before M3/M5.
- **Tests:** `tests/smoke.spec.ts` and `tests/m1-navigation.spec.ts` run against `./out`.
- **CI & Deploy workflows:** `.github/workflows/ci.yml` (lint, typecheck, build, M1 export-file checks, and Playwright across `chromium`, `firefox`, `webkit`, and `mobile-webkit`) and `.github/workflows/deploy-pages.yml` (manual `workflow_dispatch` until M7 cutover).
- **Private design references:** `/references/` is gitignored so OS reference captures stay local and are never committed.

### Common Commands

```bash
npm run dev        # Local Next.js dev server
npm run dev:lan    # Dev server bound to 0.0.0.0 for physical phone/tablet testing
npm run lint       # ESLint
npm run typecheck  # next typegen && tsc --noEmit
npm run build      # Static export to ./out
npm run serve:out  # Serve ./out on http://127.0.0.1:4173
npm run test:e2e   # Run Playwright suite against ./out
npm run verify     # Full check: lint + typecheck + build + test:e2e
```

> **Next.js 16 note:** Per `AGENTS.md`, check `node_modules/next/dist/docs/` before relying on Next.js APIs that may have changed.

## Document Map

Read only the files relevant to your current task:

| File | Covers | Read when working on... |
| --- | --- | --- |
| [`01-vision-and-references.md`](./01-vision-and-references.md) | First 30 seconds, opening frame, first tap, reference hierarchy, "1:1" definition | Understanding product goals, user flows, or visual/UX trade-offs |
| [`02-product-scope-and-content.md`](./02-product-scope-and-content.md) | Launch surfaces (4 apps, 2 widgets, 2 shortcuts), content checklist, privacy rules, deferred scope | Content authoring, app IA, or checking whether a feature is in scope |
| [`03-layout-and-visual-design.md`](./03-layout-and-visual-design.md) | Reference capture, grid/dimension tokens, breakpoints & container queries, wallpaper/palette/glass/icons/typography, visual tolerances | Styling, CSS tokens, responsive layouts, icons, wallpaper, or safe areas |
| [`04-interactions-motion-and-search.md`](./04-interactions-motion-and-search.md) | Launch/return motion, in-app navigation, gestures, reduced motion, local search schema, ranking, aliases, acceptance queries | Shell navigation, Motion transitions, gestures, or Spotlight-style Search |
| [`05-agent-trace-spec.md`](./05-agent-trace-spec.md) | Flagship "Inside an agent trace" specimen: synthetic fixtures, axis math, comparison mode, exact copy, URL state | Building or testing the interactive agent trace demo |
| [`06-architecture-and-deployment.md`](./06-architecture-and-deployment.md) | Stack boundaries, planned file tree, content schemas & build validation, static routing, legacy URL migration map, CI/deploy/rollback | Routing, content manifests, static export, legacy redirects/aliases, or CI/Pages cutover |
| [`07-milestones.md`](./07-milestones.md) | M0–M7 schedule, deliverables, pass gates, task checklists (M0.1–M7.4), M3 recruiting checkpoint | Planning work, picking the next task, or checking milestone exit criteria |
| [`08-release-scorecard.md`](./08-release-scorecard.md) | Device/browser/a11y test matrix, usability/Core Web Vitals/transfer/a11y gates, first 2-hour session, external reference links | QA, Playwright tests, performance budgets, accessibility audits, or launch sign-off |
