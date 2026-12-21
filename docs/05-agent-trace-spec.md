# Part 05 · [RETIRED] Historical Specification: "Inside an Agent Trace"

> **Status: RETIRED (Historical Archive Only).**
>
> The agent trace demo is **no longer the flagship** of ManavOS. Future agents must **not** implement new trace features, showcase trace timing bars on Home, promote agentic AI / infrastructure marketing copy across public surfaces, or treat trace timings / gateway case studies as release gates.
>
> See [`07-milestones.md`](./07-milestones.md) for the canonical **R0–R7** roadmap.

## Cleanup & Preservation Record (R1–R2)

Because the earlier M3 implementation was committed on `master` (and extended locally), clean up trace-specific public promotion during **R1–R2** without breaking reusable shell/Files infrastructure:

### What to Clean Up / Retire
- **Home widget:** Remove `home-widget--trace` and its mini span bars from `src/components/shell/HomeScreen.tsx` (R1).
- **Site metadata & share previews:** Replace AI-infrastructure / trace-oriented `<meta name="description">` in `src/app/layout.tsx` and any social preview copy (R1/R3).
- **Search suggestions & aliases:** Remove `suggestion:trace-demo` from `defaultSearchSuggestions` in `src/content/search.ts` (R1) and remove required trace/gateway aliases (`latency`, `waterfall`, `terraform`, `infra`) and assertions from `src/content/validate.ts` and `tests/m4-search.spec.ts` (R2).
- **Related content & fixtures:** Retire `src/content/trace.ts`, `src/components/trace/` (`TraceTimeline.tsx`, `geometry.ts`, `query.ts`), `validateAgentTrace()` in `src/content/validate.ts`, and `tests/m3-trace.spec.ts` once no public page depends on them (R2). Remove trace/gateway routes from `.github/workflows/ci.yml` export checks when retired (R2/R3).

### What to Preserve (Reusable Infrastructure)
- `src/components/apps/FilesBrowser.tsx` and `src/components/DocumentBody.tsx` (reusable folder/document viewer)
- `src/components/CopyActionButton.tsx` (reusable clipboard copy with selectable fallback)
- `src/components/shell/ShellController.tsx`, `SearchModal.tsx`, and `src/content/search.ts` (reusable motion + search engine)
- `src/content/routes.ts` and `src/app/[...segments]/page.tsx` (static export catch-all routing)

---

## Historical Summary (For Context Only — Do Not Build From)

The retired M3 specimen rendered a synthetic two-sample request timeline (`1,200 ms` base vs `2,000 ms` slower request on a shared axis with `Retrieve context`, `Model call`, and `Format response` spans, `?sample=...&span=...` query syncing, and a `Copy link` button) inside `/projects/agent-observability/`. It was originally built in commits `4e07eb4` / `e56d4d3` (#13) and extended in the local working tree (`src/components/trace/query.ts`). It is kept documented here solely as historical context for safe removal.
