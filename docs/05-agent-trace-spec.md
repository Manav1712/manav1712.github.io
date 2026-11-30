# Part 05 · Flagship Interaction: "Inside an Agent Trace"

**Inside an agent trace** is a miniature, working version of a real observability problem Manav solved, powered by a tiny local synthetic fixture so it loads and responds instantaneously.

- **Required disclaimer:** Display a clear `"Illustrative trace · synthetic data"` label next to the specimen.
- **Keep real work separate from synthetic data:** Pair the interactive chart with a one-paragraph factual account of Manav's real observability work below it, clearly distinguishing real outcomes from the invented fixture timings.

## Synthetic Fixture Data

### Request Totals & Shared Axis
- **Base sample (`1.2 s request`):** Total wall-clock time = `1,200 ms` (`0 → 1200 ms`). Axis spans `0 ms` to `1,200 ms`.
- **Compare sample (`Compare slower request`):** Total wall-clock time = `2,000 ms` (`0 → 2000 ms`). In comparison mode, **both** requests share a single `0 ms` to `2,000 ms` axis so the `800 ms` slowdown is visually honest (never auto-rescale each request independently).
- **Default state on load:** Base mode (`1.2 s request`), with **Model call** selected by default.

### Span Table

| Span | ID (suggested) | Specimen Color | Base (`1,200 ms` total) | Slower (`2,000 ms` total) | Role |
| --- | --- | --- | --- | --- | --- |
| **Request** (parent) | `request` | — (axis scale) | `0 → 1200 ms` (`1200 ms`) | `0 → 2000 ms` (`2000 ms`) | Total wall-clock time; defines the common axis scale. Never sum parent + child durations. |
| **Retrieve context** | `retrieve` | `#78cbbf` (widget mini bar: `#6ec9bd`) | `40 → 240 ms` (`200 ms`) | `40 → 240 ms` (`200 ms`) | Context fetch before the main model call. |
| **Model call** | `model` | `#a19af4` (widget mini bar: `#a69af7`) | `260 → 1060 ms` (`800 ms`, ~67%) | `260 → 1860 ms` (`1600 ms`) | Largest child span; accounts for 100% of the `+800 ms` slowdown in comparison mode. |
| **Format response** | `format` | `#f3b36b` (widget mini bar: `#e4b074`) | `1080 → 1180 ms` (`100 ms`) | `1880 → 1980 ms` (`100 ms`) | Post-generation formatting; uninstrumented gaps (`0–40`, `240–260`, `1060–1080`, `1180–1200`) remain visible. |

### Reference Explanatory Copy (from Guide Specimen)

- **Comparison legend (visible only in compare mode):**
  `"Upper bar = original request. Lower bar = slower request. Both share a 2,000 ms axis."`
- **Detail region copy (`aria-live="polite"`):**
  - `Retrieve context`
    - Base: `"Retrieve context. 200 ms fetching context before the model call."`
    - Compare: `"Retrieval stays at 200 ms in both requests. It adds none of the 800 ms difference."`
  - `Model call` (default selected)
    - Base: `"Model call. 800 ms, about two-thirds of the 1.2-second request."`
    - Compare: `"The model call grows from 800 to 1,600 ms. It accounts for all 800 ms of extra wall time in this example."`
  - `Format response`
    - Base: `"Format response. 100 ms preparing the result after generation."`
    - Compare: `"Formatting starts later but still takes 100 ms in each request. The delay came earlier."`

## Implementation Requirements

1. **Question & bar math:**
   - Place the question (`"Where did this request spend 1.2 seconds?"`) above the chart.
   - Render one `0–1.2 s` axis and three child rows.
   - Compute bar geometry strictly from parent wall time (`totalMs`):
     - `left = (startMs / totalMs) * 100%`
     - `width = ((endMs - startMs) / totalMs) * 100%`
   - Do not sum parent and child durations. Keep uninstrumented gaps visible.
2. **Accessible interactive rows:**
   - Each row is a full-width `<button type="button">` with `aria-pressed`.
   - Clicking or pressing `Enter` / `Space` selects the row, outlines/highlights it, updates `aria-pressed`, and updates the adjacent detail region (`aria-live="polite"`).
   - On phone, place the detail region immediately below the rows.
   - Always communicate timing and meaning in text — never rely solely on color or hover.
   - Use `font-variant-numeric: tabular-nums` on durations and axis labels.
3. **Comparison mode (`Compare a slower request`):**
   - Segmented toggle switches between `1.2 s request` and `Compare slower request` (`aria-pressed`).
   - In comparison mode, render upper bar (original `1.2 s` request) and lower bar (slower `2.0 s` request) on the same `0–2,000 ms` axis.
   - State the `+800 ms` delta in plain language.
4. **Real-world narrative & cross-links:**
   - Beneath the interactive chart, write a concise one-paragraph account of Manav's actual observability work: why aggregate latency charts showed a slowdown while the session view let engineers inspect individual steps.
   - Link to the companion **Notes** piece explaining the dashboard decision and to the **Files** case study.
5. **Progressive enhancement & shareable URL state:**
   - Render the core numbers and default explanation in static HTML so the page is immediately readable before hydration (and with JavaScript disabled).
   - Sync meaningful selections into URL search parameters only when worth sharing — e.g. `?sample=slow&span=model`.
   - Validate allowed query values against an explicit allowlist and silently fall back to defaults for unknown input.
   - Provide one **Copy link** action that copies the URL including the current selection (with clipboard success confirmation and selectable fallback on failure).
6. **Usability bar & scope boundary:**
   - Test both datasets with keyboard and touch. A first-time visitor must locate the slow span, explain the `800 ms` delta, and reach the companion note without coaching.
   - **Stop adding features once this works:** Do **not** add replay animation, live backend data, or extra charts — they add complexity without improving the core question.
