# Part 03 · Lay Out and Measure the Two Home Screens

## Reference Capture Procedure

1. Capture one **iPhone portrait** reference and one **iPad landscape** reference from the target OS (iOS 26 / iPadOS 26, dark appearance, default-size colored icons).
2. Capture screens: Home, Search, Files list & preview, Notes list & reader, Photos detail, and a Contact card.
3. Record short launch, close, and back transitions on each device.
4. If using a simulator, log model, OS build, scale, appearance, orientation, and viewport.
5. **Licensing rule:** Keep native Apple reference captures strictly private for measurement (stored under gitignored `/references/`). Build all shipping assets from scratch.
   - [Apple Design Resources](https://developer.apple.com/design/resources/)
   - [Apple Design Resources License](https://developer.apple.com/support/downloads/terms/apple-design-resources/Apple-Design-Resources-License-20230621-English.pdf)
6. **Logical unit normalization:** Divide raw screenshot pixel coordinates by device scale factor before comparing CSS units (e.g., `1170px` wide at `3x` scale = `390` logical CSS px). Align OS content bounds to web content bounds.
7. **Elements to measure and record beside the design file:** first icon center, label baseline, last icon center, dock bounds, widget corners, app toolbar, and list separators (plus margins/gaps for the 9 reference measurements tracked in M0.2).

## Starting Dimensions

Proposed CSS starting values — tune against the captured OS references. "Full width" means the browser's usable viewport; never branch layout on physical device names or user-agent sniffing.

| Property | Compact phone | Portrait tablet | Landscape tablet / laptop |
| --- | --- | --- | --- |
| Reference viewport | `390 × 844`; also test `320 × 568` | `820 × 1180` | `1180 × 820` and `1440 × 900` |
| Home grid | 4 tracks; `20px` side margin; `12px` gap | 6 tracks; `32px` margins; `16px` gap | 8 tracks; `48px` minimum margins; `20px` gap; content max `1240px` |
| Widget composition | Two 4-track cards, ~`132–148px` high | Two 3-track cards, ~`160–180px` high | Intro spans 4 tracks, trace spans 3, 1 track left for air; `180–200px` high |
| App / shortcut face | `58–62px` square; `12px` label | `64px`; `13px` label | `64–68px`; `13px` label |
| Dock | 4 unlabeled icons; `12px` gap and padding; inset from screen sides | Same 4 favorites; wider horizontal padding | Centered, intrinsic width; `16–20px` gaps; modest vertical clearance |
| App chrome | `44–52px` toolbar; `17px` body; large title ~`32–34px` | `220–240px` list/sidebar as space permits | `224px` folder rail + `270px` list + flexible reader when panel budget allows |
| Document reader | `18–20px` horizontal padding | `28–36px` padding | `40–56px` padding; body measure ~`62–72ch` |
| Interaction targets | At least `44 × 44` CSS px (even when glyph is `18px`) | Same | Same plus visible keyboard focus |

## Responsive Breakpoints & Container Queries

- **Phone ↔ Tablet threshold:** `700px` available viewport width.
- **Notes 3-column threshold:** CSS container query on the app content around `1000px`.
  - `>= 1000px`: 3 columns (`224px` folder rail + `270px` list + flexible reader).
  - `700px–999px`: 2 columns (note list + reader), with folders reachable via a button.
  - `< 700px`: Single column — selected level occupies the whole viewport.
- **Shallow viewport heights (`< ~520px`):** Use a compact dock on Home with normal vertical scrolling; keep the app toolbar and content reachable.
- Always test iPad split-screen and a resized laptop window.
- Reference: [Apple interaction design tips](https://developer.apple.com/design/tips/)

## Art Direction and Materials

### Wallpaper
- Create one original landscape composition: two broad cobalt and orchid folds on charcoal meeting toward the lower-right.
- Keep the upper-left subdued behind the Profile widget / name.
- Export two crops:
  - Portrait crop with the fold in the lower third.
  - Wide landscape crop.
- Check for color banding at low screen brightness.
- Saturated wallpaper + restrained dark panels reproduces the visual hierarchy from the reference screenshot.

### Palette

Already seeded as CSS custom properties in `src/app/globals.css`:

| Token / Role | Hex | Usage |
| --- | --- | --- |
| `--color-canvas` | `#101018` | Base canvas / fallback behind wallpaper |
| `--color-surface` | `#1c1c20` | Solid document reading surface |
| `--color-surface-raised` | `#27272b` | Raised cards / panels |
| `--color-text` | `#f5f5f7` | Primary reading text |
| `--color-text-secondary` | `#b5b5be` | Secondary metadata / captions |
| `--color-accent-notes` | `#ffd667` | Notes selection & amber accents |
| `--color-accent-files` | `#64adff` | Files links & focus accent |
| Photos icon | Multicolor | 8-petal aperture motif |

Adjust foreground contrast over the final wallpaper after contrast testing.

### Glass & Blur
- Restrict backdrop blur to the **dock**, **search overlay**, and **compact toolbar materials**.
- Keep reading surfaces solid (`#1c1c20`) so text and screenshots stay crisp.
- **Dark dock starting recipe:**
  - Background: `rgba(33, 33, 43, 0.70)`
  - Border: `1px solid rgba(255, 255, 255, 0.18)`
  - Blur: `backdrop-filter: blur(24px)`
  - Soft downward shadow + opaque fallback for browsers without `backdrop-filter`.
- Test the dock over the brightest section of the wallpaper; tune tint first, blur second.

### Icons
- Draw four original app faces on a `64 × 64` unit square, with an inner optical area of ~`40–44` units:
  - **Files:** Blue folded folder on light cool surface.
  - **Notes:** Amber top bar + ruled sheet on warm off-white surface.
  - **Photos:** 8-petal multicolor aperture on warm white surface.
  - **Contacts:** Warm brown address card with person silhouette and right-edge tabs.
- Two labeled Home shortcuts:
  - **Résumé:** Blue gradient tile with lined document glyph.
  - **GitHub:** Dark slate gradient tile with code-brackets (`</>`) glyph.
- Corner mask: continuous-looking squircle mask, with `~22%` `border-radius` CSS fallback.
- Verify crispness at `1x` and `3x`, and verify all four app silhouettes remain distinguishable in grayscale.
- Dock icons are unlabeled visually — provide accessible names (`aria-label`) and pointer tooltips.

### Typography
- System font stack (never bundle Apple font files or stock Apple icon artwork):
  ```css
  --font-sans: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  ```
- Weights: medium (`500`) for app labels, semibold (`600`) for toolbar titles, regular (`400`) for body text.
- Use `font-variant-numeric: tabular-nums` so trace timings align cleanly.

### Status Bar and Safe Areas
- **Mobile browser tab:** Let the browser and OS own time, status indicators, and hardware cutouts. Never invent a battery percentage or draw a fake notch.
- **Spacious desktop presentation:** An understated local time/date strip (read client-side after hydration, never altering SSR HTML) can establish the iPad silhouette.
- Provide a visible in-app **Home** button in both phone and tablet modes (on tablets, keep the dock pinned to Home and use the common toolbar + Home control inside apps).
- Safe-area implementation:
  - Viewport meta (already configured in `src/app/layout.tsx`): `width: "device-width"`, `initialScale: 1`, `viewportFit: "cover"` (keep user zoom enabled).
  - Height fallback: `min-height: 100vh; min-height: 100dvh;`.
  - Dock lower gap: `max(12px, env(safe-area-inset-bottom))` plus safe top/side padding where needed. Reserve dock space once.
- Reference: [WebKit safe-area guide](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)

## Visual Acceptance Tolerances

Compare implementation screenshots at the exact same logical size against the OS reference at 50% opacity, matching **corresponding elements** (ignoring original copy, wallpaper, and glyph artwork):

| Element | Max tolerance (at primary sizes) |
| --- | --- |
| Icon centers | `≤ 2 CSS px` |
| Toolbar heights | `≤ 2 CSS px` |
| Label baselines | `≤ 2 CSS px` |
| Dock bounds | `≤ 4 CSS px` |
| Widget edges | `≤ 4 CSS px` |

- Use your approved design frame as the baseline for custom surfaces.
- Once accepted, lock deterministic Playwright screenshot baselines (separate baselines per OS/browser due to font rasterization differences) and validate feel/gestures on physical hardware.
- Reference: [Playwright visual comparisons](https://playwright.dev/docs/test-snapshots)
