# Part 02 · Product Scope, Surfaces & Content Rules

> **Canonical release schedule:** [`07-milestones.md`](./07-milestones.md) owns the authoritative **R0–R7** release table, hour estimates, and acceptance criteria. This document defines what each surface does and what belongs on the device at launch (R1–R3) vs in independent post-launch updates (R4–R7).

## Core Rule: Every Visible Tile Does Something Useful

Add icons and widgets **only alongside functional destinations**. Unfinished apps must be hidden from public discovery (Home, dock, Search, `/overview/` Directory) at R3 cutover. During the R1 design preview (before R2 apps ship), populate **Play** with existing working destinations rather than dead stubs.

## Launch Surfaces (R1–R3)

| Surface | Home Page / Entry | Primary Action & Behavior | Completion Bar |
| --- | --- | --- | --- |
| **Desk (Page 1)** | `/` (default page) | Icon-aligned grid of small and medium widgets: **working local clock**, **personal notebook widget**, **Files**, **Contact**, and easy **Résumé** access. | Crisp at phone and tablet widths; no oversized marketing banners. |
| **Play (Page 2)** | `/` (page 2 via swipe, indicator, or keyboard) | At launch (R2/R3): **Calculator** app tile, **Calculation widget** (shared reducer with app), and **New note** shortcut opening Notes in compose mode. *(R1 preview uses existing working destinations until R2 lands.)* | Turning to Play and launching an item returns to Play and the originating tile. |
| **Stationary Glass Dock** | Anchored outside the pager on `/` | Translucent glass dock over the real wallpaper holding core working apps; stays fixed while paging between Desk and Play. | Accessible names (`aria-label`), keyboard focus, contrast over bright/dark wallpaper, opaque fallback. |
| **Notes** (`/notes/`) | Desk notebook widget, Play compose shortcut, Dock, Search | Published notes keep static shareable URLs (`/notes/<slug>/`, readable with JS off). Visitors can compose, edit, and save local drafts persisted on the current device (`localStorage`), with graceful fallback when storage is unavailable. *(Pinning and delete-with-undo are patch scope if launch timing requires it.)* | Write a note, return Home, refresh, and find the saved note again; `"Folders"` and `"Close folders"` never appear together. |
| **Calculator** (`/calculator/`) + Widget | Play page, Search | Shared state reducer for keyboard keys, button taps, and Play widget presets. Clean percentage semantics, decimal formatting, repeated equals, and divide-by-zero recovery. | All worked examples in [`07-milestones.md`](./07-milestones.md) (R2) pass; widget and app agree identically. |
| **Files** (`/projects/`) | Desk, Dock, Search | Reusable folder/list/document browser (`FilesBrowser`) for verified public work and documents (including `#work` anchor for legacy links). | Pane controls stay contextual; no contradictory folder toggle buttons; works with JS off. |
| **Contact** (`/contact/`) | Desk, Dock, Search | Leads with Manav's identity, followed by compact **Email** (`mailto:`) and **Copy** actions (clipboard confirmation + selectable fallback), and labeled **GitHub**, **LinkedIn**, and **Résumé** rows. | Email reachable in two taps; every outbound link verified signed out. |
| **Résumé** (`/cv/` & `/assets/resume.pdf`) | Desk, Contact, Search, Directory | Accessible résumé summary page at `/cv/` and genuine, human-verified PDF bytes at `/assets/resume.pdf`. | Real PDF visually and textually verified (HTTP `200` / `%PDF-` alone is insufficient). |
| **Search** (Modal overlay) | Home Search pill, app toolbar magnifier, `Cmd/Ctrl+K` | Single controller (`ShellController` + `SearchModal` + `src/content/search.ts`) with redesigned empty, typed, no-result, and phone-keyboard-open states. | Focus trap, focus restoration, diacritic normalization, and updated launch queries pass. |
| **Directory** (`/overview/`) | One discoverable ordinary link (not a competing Home pill or repeated toolbar button) | Plain-HTML, JavaScript-off directory linking all live public routes, résumé download, and email. | Readable and fully navigable with JavaScript disabled. |

## Independent Post-Launch Updates (R4–R7 — Never Launch Blockers)

| Update | Destination | Required Capabilities |
| --- | --- | --- |
| **R4 · Camera & Photo Booth** | Play app + widget | Single capture, timed three-shot strip, retake, explicit local save, download matching preview, usable camera-denied path; request video only on explicit tap; stop tracks & timers on exit and handle late permission responses; verify on a real iPhone over HTTPS. |
| **R5 · Books** | Shelf app + Home widget | Personal shelf for books, essays, and papers; author search; shareable static detail pages (`/books/<slug>/`); source links; Home widget opens the exact item currently displayed. |
| **R6 · Neural Lab** | Play app + widget | Modernizes [`Manav1712/Neural-Network-Viz`](https://github.com/Manav1712/Neural-Network-Viz) (verify attribution); seeded presets, add points, train/pause/step/reset, linear vs small hidden-layer comparison; real decision boundary, network, and loss state; stops training on exit; route-split heavy code. |
| **R7 · Arcade** | Play app + widget | Original, finishable ~1-minute 16-bit platformer; tune single-room jump first before expanding; keyboard and touch controls; quick retry; pause on focus loss; Play Again; stops game loop on exit; route-split heavy code; no account or leaderboard. |

## Retired Scope (Do Not Promote)

- **Flagship agent trace & AI-infrastructure marketing:** Do not showcase `home-widget--trace`, `"Where did this request spend 1.2 seconds?"`, `suggestion:trace-demo`, trace timing aliases (`latency`, `waterfall`), or Agent Gateway case-study promotion on Home, Search defaults, or site metadata. Track cleanup in [`05-agent-trace-spec.md`](./05-agent-trace-spec.md) and R1–R2 of [`07-milestones.md`](./07-milestones.md).
- **Pre-launch Photos stub:** The current Milestone 5 `/photos/` placeholder must not be exposed as a public destination at R3 cutover; it is superseded by R4.
- **Unrequested OS chrome:** Do not add fake terminals, system settings, weather widgets, boot sequences, accounts, leaderboards, or multi-window split views.

## Content Integrity & Confidentiality Rules

- **Editorial placeholders:** Use **Lorem ipsum** in local/preview design fixtures for editorial text Manav has not written yet. Never leave Lorem ipsum on public R3 launch pages unless explicitly approved by Manav.
- **Real UI strings:** Keep navigation labels, control names, empty/error states, and accessibility (`aria-*`, alt text) meaningful even when body fixtures use Lorem ipsum.
- **No fabrication:** Never invent Manav's reading history, opinions, biography, dates, photographs, metrics, or project attribution. Verify public repository attribution (e.g., `stellatogrp/lropt`, `Manav1712/Neural-Network-Viz`) before publishing claims.
- **Confidentiality:** For employment/client work, publish only language and outcomes Manav explicitly approves.
