# ManavOS Documentation

ManavOS (`https://manav1712.github.io`) is a personal, explorable iPad/iPhone-inspired website for Manav Jairam where visitors discover things they can do — turn a Home page, write a note, calculate something, browse a shelf, experiment with a neural network, play a game, and take a photo strip home.

- **Canonical roadmap & handoff:** [`07-milestones.md`](./07-milestones.md) (single authoritative **R0–R7** release sequence, current-state audit, tickets, launch checklist, and next coding-agent prompt).
- **Launch strategy:** **R1** is the first shareable design preview. **R3** is the early public cutover (**16–28 focused hours** across R0–R3, subject to the real résumé PDF and legacy asset verification). **R4–R7** (Photo Booth, Books, Neural Lab, Arcade) ship as independent public updates after R3.
- **Target layouts:** Phone (`390 × 844`, `320 × 568`) and tablet/laptop (`820 × 1180`, `1180 × 820`, `1440 × 900`), with two genuinely navigable Home pages (**Desk** and **Play**) at every supported width and a stationary glass dock.
- **Retired direction:** The earlier flagship agent-trace / AI-infrastructure marketing direction is **retired**. Reusable routing, Search, copy actions, launch motion, and Files behavior carry forward.

## Current Repository State (Snapshot — See `07-milestones.md` for Full Audit)

- **Stack:** Repo-root Next.js `16.4.6` (App Router, `output: "export"`, `trailingSlash: true`, `images: { unoptimized: true }`), React `19.3.0`, TypeScript `5`, plain CSS with custom properties, `motion` `^14.14.0`, Playwright `^1.65.1`, ESLint `9`, Node `22` (`.nvmrc`). Static export writes to `./out`.
- **Committed on `master` (`e835461`):** Static routing, `/overview/` Directory, `404.html`, Files browser, first single-page Home layout (to be replaced in R1), wallpaper/icon assets, and the now-retired agent trace timeline.
- **Local working tree only (uncommitted — preserve & checkpoint in R0):** Notes browser (`NotesBrowser.tsx`, `NotesScrollMemory.tsx`, `CopyNoteLinkButton.tsx`, `notes.css`), Local Search (`SearchModal.tsx`, `SearchTriggerButton.tsx`, `src/content/search.ts`, `search.css`), launch motion (`ShellController.tsx`, `ShellContext.tsx`, `transitions.css`), reusable `CopyActionButton.tsx`, and `tests/m3-actions.spec.ts` + `tests/m4-*.spec.ts`.
- **Placeholders & blockers:** `public/assets/resume.pdf` is a 901-byte placeholder (no real résumé PDF exists in Git history or `origin/gh-pages`). `/photos/` is an unfinished stub (hide from public discovery by R3).
- **Live legacy site & rollback:** Preserved on `origin/gh-pages` at `8aacde2` (built from last legacy Jekyll source `d19facd`). `.github/workflows/deploy-pages.yml` remains manual-only (`workflow_dispatch`) until R3 cutover.
- **Note on root README:** This checkout keeps its documentation index here in `docs/README.md` (there is no root `README.md`).
- **Private design references:** `/references/` is gitignored so local OS captures are never committed.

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

| File | Status | Covers | Read when working on... |
| --- | --- | --- | --- |
| [`07-milestones.md`](./07-milestones.md) | **Canonical Roadmap** | Current-state audit, authoritative **R0–R7** release table, M0–M7 → R0–R7 migration, release tickets, R3 launch checklist, next coding-agent prompt, handoff log | Planning work, picking the next ticket, verifying launch gates, or recording release handoffs |
| [`01-vision-and-references.md`](./01-vision-and-references.md) | Active | Product direction (explorable personal OS), interaction priorities, inspiration hierarchy, editorial & Lorem ipsum rules | Understanding product goals, user flows, or visual/UX trade-offs |
| [`02-product-scope-and-content.md`](./02-product-scope-and-content.md) | Active | Launch surfaces (Desk, Play, Notes, Calculator, Files, Contact, Résumé, Search, Directory), R4–R7 post-launch apps, content integrity rules | App IA, checking launch vs post-launch scope, or content authoring |
| [`03-layout-and-visual-design.md`](./03-layout-and-visual-design.md) | Active | Two-page Home grid, small/medium widgets, stationary glass dock, responsive breakpoints, pane controls, wallpaper, palette, typography, safe areas | Styling, CSS tokens, responsive layouts, glass fallbacks, or icons |
| [`04-interactions-motion-and-search.md`](./04-interactions-motion-and-search.md) | Active | Two-page swipe/keyboard paging, origin-aware launch & return motion, gesture boundaries, redesigned local Search spec & acceptance queries | Shell navigation, Motion transitions, gestures, or Spotlight-style Search |
| [`05-agent-trace-spec.md`](./05-agent-trace-spec.md) | **Retired (Archive)** | Historical specification of the retired flagship agent trace specimen, plus cleanup checklist | Checking what trace code/tests/aliases to remove vs preserve |
| [`06-architecture-and-deployment.md`](./06-architecture-and-deployment.md) | Active | Stack boundaries, current file tree, content & client-storage boundaries, route-split heavy apps, legacy `gh-pages` URL map, CI/R3 cutover/rollback | Routing, content manifests, static export, legacy URL migration, or Pages cutover |
| [`08-release-scorecard.md`](./08-release-scorecard.md) | Active | Device/browser/a11y test matrix, R1–R3 launch gates, R4–R7 update gates, performance & transfer budgets, deployment verification | QA, Playwright tests, visual checks, accessibility audits, or release sign-off |
