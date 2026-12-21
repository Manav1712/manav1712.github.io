# Part 01 · Product Vision & References

ManavOS (`https://manav1712.github.io`) is a personal, explorable iPad/iPhone-inspired website for Manav Jairam. Instead of a static résumé billboard, it invites visitors to discover things they can actually do: turn a Home page, write and keep a note, calculate something, browse a shelf, experiment with a neural network, play a short game, and take a photo strip home.

> **Retired direction:** An earlier draft framed ManavOS around a flagship "Inside an agent trace" observability demo and AI-infrastructure marketing panels on Home. That direction is **retired**. Do not build or promote agentic-AI marketing copy, trace timings, or gateway case studies on the public Home Screen or Search defaults. See [`05-agent-trace-spec.md`](./05-agent-trace-spec.md) for the retirement record and [`07-milestones.md`](./07-milestones.md) for the canonical **R0–R7** plan.

## What Visitors Discover

1. **Explore the Home Screen (R1):** Two genuinely navigable pages — **Desk** and **Play** — over the illustrated landscape wallpaper, anchored by a stationary translucent glass dock. No tour or hidden gesture is required.
2. **Do something real at launch (R2–R3):**
   - **Desk:** Check a working local clock, glance at a personal notebook widget, open **Files**, reach **Contact**, or download the **Résumé** PDF.
   - **Play:** Calculate directly in a working **Calculation widget** or open the full **Calculator** app, or jump straight into **Notes** in compose mode to write and save a local note that survives refresh.
   - **Search & Directory:** Open a calm glass Search modal (`Cmd/Ctrl+K`, Home pill, or toolbar magnifier) or reach the JavaScript-off **Directory** (`/overview/`) via an ordinary link.
3. **Grow over time without blocking launch (R4–R7):** Independent public updates add **Camera & Photo Booth**, **Books**, **Neural Lab**, and **Arcade**, each bringing a functional destination (and optional Home widget) only when it works end to end.

## Design Priority: Fidelity of Interaction

Visual polish serves interaction craft, not oversized marketing banners:

- **Stationary glass dock** anchored outside the horizontal Home pager.
- **Two real Home pages** (`Desk` and `Play`) verified separately at both phone and tablet widths (responsive layout ≠ Home paging).
- **Contextual app controls** assigned to the pane they control — never repetitive toolbars or contradictory buttons like `"Folders"` and `"Close folders"` side by side.
- **Touch and keyboard parity** across paging, Search, Notes, Calculator, and all later interactive apps.
- **Origin-aware launch and return:** Apps open from the tapped tile and return to the originating Home page and tile, while cold deep links still offer a clean route Home.
- **Convincing glass over real wallpaper:** Start with glass on the dock, Search, and compact toolbars; verify readability over bright and dark wallpaper regions, reduced motion, and an opaque fallback.
- **Original ManavOS artwork and styling:** Own all icons, illustrations, wallpapers, and UI chrome.

## Editorial Integrity & Fixtures

- For editorial copy Manav has not yet written, use **Lorem ipsum** in design fixtures rather than invented prose.
- Always keep navigation labels, control names, error messages, and accessibility text meaningful and real.
- **Never invent** Manav's reading history, opinions, biography, photographs, or project attribution.

## Inspiration & Reference Hierarchy

- **Alana Goyal → Interaction depth in personal writing.** Take inspiration from the craft and interactivity of [Alana Goyal's site](https://www.alanagoyal.com/) — especially the ability for a visitor to write, edit, pin, and navigate notes effortlessly across desktop and phone widths.
- **Apple iPadOS / iOS conventions → Interaction geometry and materials.** Use iPadOS 26 / iOS 26 dark appearance, colored icons, full-screen apps, stationary dock, and translucent glass as measurement references (kept privately in gitignored `/references/`). Build all shipping assets from scratch.
  - [iPad Home customization (iPadOS 26)](https://support.apple.com/guide/ipad/make-your-ipad-your-own-ipad99d8ff68/26/ipados/26)
  - [iPhone Home customization (iOS 26)](https://support.apple.com/guide/iphone/customize-apps-and-widgets-on-the-home-screen-iph385473442/26/ios/26)
- **bymanOS → App registry & instant search premise.** Reuse first-tap-into-app, unified app registry, deep links, and instant keyboard Search while maintaining an iPad/iPhone identity (full-screen apps, no Mac window manager).
  - [bymanOS live site](https://byman.me/) · [bymanOS source](https://github.com/byma4n/bymanOS)

## Browser-Owned Boundaries

- **In scope:** Geometry, relative scale, glass materials, two-page paging, contextual app chrome, and launch/return motion across supported web viewports.
- **Out of scope / browser-owned:** Browser chrome, system software keyboard, hardware cutouts, and OS-reserved edge gestures belong to the visitor's device. Never draw fake notches or fake battery indicators.
