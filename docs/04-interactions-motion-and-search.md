# Part 04 · Make It Feel Like One Device

## Core Navigation & Interaction Spec

| Action | Implementation | Acceptance test |
| --- | --- | --- |
| **Open from Home** | Use a real `<a href="...">` link. On ordinary same-tab activation, capture the tapped tile's bounding box, mount one temporary animation layer above the page, expand its clipped surface into the app panel, then reveal text. | Widget, dock, and keyboard launches open the right destination. `Cmd`-click and "Open in New Tab" still work natively. |
| **Return Home** | Visible Home control links to `/`. On a warm return, animate back toward the originating tile if present in the DOM. On a cold link or changed layout, use a short fade. Restore focus to the initiating tile when possible. | Launch from the trace widget and return to that widget. Launch from a shared URL and return to a usable Home. |
| **Move within an app** | Phone lists push to detail. Tablet selection updates the reader in place. In-app **Back** always points to the logical parent (even on a cold visit). Browser **Back** follows actual browser history. | Opening a deep link never causes the in-app Back button to exit to an unrelated external site. |
| **Open Search** | Home Search pill, toolbar magnifier, and `Cmd/Ctrl+K` all open the same single search modal. A short downward swipe starting on unused Home canvas can also open it. Focus the input immediately. | Search works via mouse, touch, and keyboard with zero gesture knowledge required. |
| **Dismiss Search** | `Escape`, `Cancel`, and backdrop click close the modal. Selecting a result navigates to its concrete destination and closes the overlay. Restore focus to the opener on cancel, or to the destination heading on selection. | `Tab` remains trapped inside the open dialog. Pressing `Escape` once closes only the top overlay. |
| **Rotate / resize** | Derive layout purely from CSS (media & container queries). Preserve selected document, list scroll position, and photo index. Clear stale transition coordinates. | Rotate mid-read or while Search is open: no lost selections, duplicate panels, or invisible focus. |
| **Reduced motion** | Respect `prefers-reduced-motion: reduce` before animating; fall back to an immediate change or brief opacity fade. | Complete user journey works with reduced motion, keyboard only, and 200% text size. |

## Motion Tuning

- **Starting durations:**
  - Press response: `90 ms`
  - App launch: `300–380 ms`
  - Return Home: `220–300 ms`
  - List push (phone): `160–220 ms`
- **Easing curve:** Start with decelerating `cubic-bezier(0.2, 0.8, 0.2, 1)` and refine frame-by-frame against physical device recordings.
- **GPU-only properties:** Animate only `transform` and `opacity`.
- **No stretched typography:** Render document content at its final typesetting dimensions and fade it in late during expansion so letters never warp.
- **Interruptibility:** Cancel/interrupt an in-flight animation immediately if the user chooses another destination.
- **Single animation owner:** Keep one controller responsible for navigation transitions. Link navigation, focus management, and URL updates must still work cleanly if the animation layer is absent or disabled.
- Reference: [Motion shared-layout guidance](https://motion.dev/docs/react-layout-animations)

## Gesture Boundaries

- **Search pull-down (Home only):**
  - Listen only on unused Home canvas background.
  - Starting threshold to test: `>= 60px` vertical drag with horizontal movement `< 50%` of vertical movement.
  - Must begin away from top and side screen edges.
  - Cancel immediately if the gesture starts on a link, button, text input, or scrollable panel, or on `pointercancel`.
- **Photo viewer swipe:**
  - Restrict horizontal swipes strictly to the Photos detail viewer.
  - Always provide visible **Previous** / **Next** buttons and preserve pinch-to-zoom.
- **Browser / OS ownership:**
  - On mobile Safari, never fight browser edge-back or OS bottom-edge home-bar gestures.
- References:
  - [Apple Spotlight gestures](https://support.apple.com/en-us/118232)
  - [WCAG 2.2 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

## Local Search Specification

### Index Schema
Generate a local search array at build time from the unified content manifest (`src/content/`):

```ts
type SearchItem = {
  id: string;
  type: "app" | "project" | "note" | "photo" | "shortcut" | "contact";
  title: string;
  aliases: string[];
  summary: string;
  route: string;
  featuredOrder?: number;
};
```

- Every item opens the exact same canonical URL whether launched from a widget, folder, dock, or Search.

### Normalization & Ranking Order
Normalize query and indexed fields for case, accents/diacritics (e.g., `résumé` ↔ `resume`), and extra whitespace.

Rank matches in strict priority order:
1. Exact `title` or exact `alias` match
2. `title` prefix match
3. All query words found across `title` or `aliases`
4. `summary` hits
5. Tie-breakers: `featuredOrder` ascending, then stable alphabetical `title` order

### Empty Query, No Results & Accessibility
- **Empty query default suggestions:** Trace demo, Résumé, Contact.
- **No-results state:** Intentional empty state offering quick links to **Files** and **Contact**.
- **Keyboard:** Arrow keys + `Enter` select results; ordinary `Tab` navigation also works inside the modal.
- **ARIA:** Properly label the modal dialog (`role="dialog"`, `aria-modal="true"`), announce result count via live region, and keep row order/reading order stable while typing.
- **Mobile software keyboard:** Opening the iOS keyboard must keep both the search input and at least the first result visible using a scrollable results panel (verify on a real iPhone).
- References:
  - [W3C Modal Dialog Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
  - [W3C Combobox Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

### Suggested Aliases
Include at least: `"resume"`, `"cv"`, `"latency"`, `"waterfall"`, `"infra"`, `"terraform"`, `"princeton"`, `"music"`, `"email"`.

### Required Search Acceptance Queries

All seven queries must pass in automated and manual checks:

| Query | Expected top result(s) |
| --- | --- |
| `"cv"` | Résumé first |
| `"latency"` | Trace demo first, engineering note second |
| `"terraform"` | Agent Gateway case study |
| `"princeton"` | Princeton research package (`lropt`) entry |
| `"music"` | Custom Spotify Wrapped note |
| `"email"` | Contact card |
| `"zzzz"` | Intentional empty state offering Files and Contact |
