# Part 03 · Layout, Visual Design & Glass Materials

## Two Home Pages Across Responsive Widths

Distinguish **responsive layouts** from **Home pages**:
- **Responsive layout** adapts grid columns, widget sizing, margins, and app panes to viewport width (CSS media queries and container queries — never user-agent sniffing).
- **Home pages** are two genuinely navigable screens — **Desk (Page 1)** and **Play (Page 2)** — present at **both** phone and tablet widths. Verify Page 1 and Page 2 separately at every target viewport.

### Home Composition (Replaces Old Two-Panel Marketing Layout)
- Replace the earlier two oversized full-width marketing panels (`home-widget--profile`, `home-widget--trace`) with an **icon-aligned grid of small and medium widgets** alongside crisp app/shortcut icons.
- **Desk (Page 1):** Working local clock widget, personal notebook widget, Files, Contact, and easy Résumé access.
- **Play (Page 2):** Launch set (R2/R3) contains Calculator, a Calculation widget powered by the same reducer as the app, and a shortcut opening Notes in compose mode. *(During R1 preview before R2 apps exist, show existing working destinations only — never dead tiles.)*
- **Stationary dock outside the pager:** Place `.home-dock` outside the horizontal pager track so icons stay fixed while swiping or paging between Desk and Play.
- **Page indicators & Search:** Place compact page indicators (`Desk` / `Play`) and the Search trigger cleanly above the stationary dock. Do **not** place a competing `"Text view"` glass pill beside Search; expose `/overview/` via one discoverable ordinary link.

## Starting Dimensions & Breakpoints

| Property | Compact Phone (`< 700px`) | Portrait Tablet (`700–999px`) | Landscape Tablet / Laptop (`>= 1000px`) |
| --- | --- | --- | --- |
| Primary test viewports | `390 × 844`, `320 × 568` | `820 × 1180` | `1180 × 820`, `1440 × 900` |
| Home grid (per page) | 4 icon tracks; `20px` side margin; `12px` gap | 6 icon tracks; `32px` margins; `16px` gap | 6–8 icon tracks; `48px` min margins; `20px` gap; max width `1240px` |
| Small / Medium widgets | Aligned cleanly to 2×2 (small) or 4×2 (medium) icon tracks | Aligned to 2×2 or 4×2 icon tracks | Aligned to 2×2 or 4×2 icon tracks; avoid oversized billboard panels |
| App / shortcut face | `58–62px` square; `12px` label | `64px`; `13px` label | `64–68px`; `13px` label |
| Stationary glass dock | Unlabeled colored icons; `12px` gap & padding; inset from screen edges | Same; wider horizontal padding | Centered, intrinsic width; `16–20px` gaps; modest vertical clearance |
| App chrome | `44–52px` compact toolbar; `17px` body; large title `~32px` | 2-column app layout (list + reader) where applicable | 3-column app layout (`224px` folder rail + `270px` list + flexible reader) at container width `>= 1000px` |
| Document / Note reader | `18–20px` horizontal padding | `28–36px` padding | `40–56px` padding; body measure `~62–72ch` |
| Interaction targets | `>= 44 × 44` CSS px minimum | Same | Same plus visible keyboard focus ring |

- **Shallow viewport heights (`< ~520px`):** Keep Home scrollable without the stationary dock covering interactive widgets or shortcuts; keep app toolbars and inputs reachable.

## Contextual App Controls & Pane Ownership (Fixes `"Folders"` / `"Close folders"` Bug)

- **Known defect to eliminate in R1/R2:** In the current local `src/app/notes.css` (lines 44–52 vs 197–201) and `src/app/globals.css` (`.files-toolbar-nav .nav-link` vs `.files-folders-toggle`/`.files-folders-done`), the two-class selector (`.notes-toolbar-nav .nav-link`, specificity `0,2,0`) overrides `display: none` on `.notes-folders-toggle` and `.notes-folders-done` (`0,1,0`), causing `"Folders"` and `"Close folders"` to render simultaneously at every width.
- **Required design rule:**
  - Never render opposing state buttons (`"Folders"` and `"Close folders"`) simultaneously.
  - Assign actions to the **relevant pane**: folder switching belongs to the folder/list pane header (and collapses cleanly to a single back/folders control on phone `< 700px` and mid-width `700–999px`); note actions (Compose, Copy link) belong to the list or reader pane they act upon.
  - Remove repetitive `"Text view"` buttons from `AppToolbar`, `FilesBrowser`, and `NotesBrowser`.

## Art Direction, Wallpaper & Palette

### Wallpaper
- Keep the existing original illustrated landscape crops (`public/assets/wallpaper-landscape.webp`, `207 KB`, and `public/assets/wallpaper-portrait.webp`, `105 KB`) as the initial wallpaper candidate.
- Check contrast and banding at low brightness across both Desk and Play.

### Palette (Seeded in `src/app/globals.css`)

| Token | Hex | Role |
| --- | --- | --- |
| `--color-canvas` | `#101018` | Base canvas / fallback behind wallpaper |
| `--color-surface` | `#1c1c20` | Solid reading & editing surface (keeps text crisp) |
| `--color-surface-raised` | `#27272b` | Raised cards / grouped rows |
| `--color-text` | `#f5f5f7` | Primary text |
| `--color-text-secondary` | `#b5b5be` | Secondary metadata / captions |
| `--color-accent-notes` | `#ffd667` | Notes selection & amber accents |
| `--color-accent-files` | `#64adff` | Links & focus accent |

### Glass & Blur Materials
- **Introduce glass first on:** the **stationary dock**, **Search modal**, and **compact app toolbars**.
- Keep long-form reading and editing surfaces solid (`--color-surface`) so copy remains crisp.
- **Starting dark glass recipe:**
  - Background: `rgba(26, 28, 38, 0.72)` (dock) / `rgba(33, 33, 43, 0.70)` (Search)
  - Border: `1px solid rgba(255, 255, 255, 0.18–0.22)`
  - Blur: `backdrop-filter: blur(20–24px)` (`-webkit-backdrop-filter` included)
  - Soft shadow + explicit `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))` opaque fallback.
- **Mandatory glass checks:** Verify icon/label contrast (`>= 4.5:1` body text, `>= 3:1` large text/UI controls) over **both bright and dark** sections of the wallpaper, with `prefers-reduced-motion: reduce`, and with `backdrop-filter` disabled.

### Icons & Typography
- Existing original PNG icon faces live in `public/assets/icons/` (`files.png`, `notes.png`, `contacts.png`, `resume.png`, `github.png`, plus `photos.png` reserved for later). Create original icons for Calculator (R2) and later R4–R7 apps on matching `64 × 64` proportions with `~22%` squircle/corner rounding.
- Dock icons are unlabeled visually — always provide `aria-label` and pointer tooltips.
- System font stack (never bundle Apple font files or stock Apple icons):
  ```css
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  ```
- Use `font-variant-numeric: tabular-nums` on the Desk clock, Calculator display, and note dates.

### Status Bar & Safe Areas
- **Mobile browser tab:** Let the browser/OS own time, status icons, and hardware cutouts. Never invent battery percentages or draw a fake notch.
- **Desktop/tablet presentation:** `DesktopStatusBar.tsx` renders an understated local time/date strip client-side after hydration (never altering SSR/static HTML).
- **Safe-area rules (already seeded in `src/app/layout.tsx` and `src/app/globals.css`):**
  - Viewport meta: `width: "device-width"`, `initialScale: 1`, `viewportFit: "cover"` (keep user zoom enabled).
  - Height fallback: `min-height: 100vh; min-height: 100dvh;`.
  - Dock lower offset: `max(12px, env(safe-area-inset-bottom))`; reserve dock clearance once so content never collides with the dock.

### Reference Licensing
- Keep any private iOS/iPadOS reference captures under gitignored `/references/` strictly for local measurement; ship only original ManavOS artwork.
- References: [Apple interaction design tips](https://developer.apple.com/design/tips/) · [WebKit safe-area guide](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)
