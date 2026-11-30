# Part 08 · Release Scorecard & Reference Shelf

Treat these checks as hard release gates. Functional reliability and repeatable geometry matter more than adding extra apps.

## Device, Browser & Accessibility Test Matrix

| Test environment | What to exercise | Failure to catch |
| --- | --- | --- |
| `320 × 568` and `390 × 844` phone portrait | Both widgets, Home shortcuts, Notes reader, Search with keyboard, Safari browser bar expanded and collapsed | Dock hiding content, clipped input, targets `< 44px` |
| `844 × 390` landscape phone | Rotate while reading; switch trace sample; close Photos | Lost selection, fixed-height panels blocking controls |
| `820 × 1180` tablet portrait; `1180 × 820` landscape | Resize/rotate during note reading and across the `1000px` 3-column container threshold | Duplicate detail pane, collapsed sidebar stealing focus |
| Tablet narrow split-screen; `1440 × 900` laptop | Resize while Search is open; exercise pointer, keyboard, and touch where supported | Device detection selecting the wrong layout |
| Physical iPhone Safari; iPad Safari (or recorded simulator); Chromium & Firefox desktop; WebKit automation | Keyboard, focus, history, safe areas, copy email, scrolling, PDF, and Photos | Browser-specific bugs hidden by desktop emulation |
| Reduced motion, 200% text zoom, VoiceOver, keyboard only | `Search → trace → Home`, then `Photos → Close`. Test content with JS disabled via Text view (`/overview/`). | Invisible focus, motion dependence, unlabeled icon, or unreachable content |

## Release Gates (What to Measure)

### Usability
- Three first-time uncoached testers should:
  - Find the résumé within **10 seconds**
  - Reach a shareable project within **15 seconds**
  - Reach an email address within **2 taps** from Home
- At least **2 of 3** should identify the slow span (`Model call`) and recall one technical decision Manav made.
- Always record the sample size alongside results (3 testers is a project usability gate, not a population estimate).

### Responsiveness & Core Web Vitals
- **Lab targets (median of 3 cold mobile Lighthouse runs with recorded preset):**
  - `LCP <= 2.5 s`
  - `CLS <= 0.1`
- Inspect actual interaction timing for Search and app launch on a physical phone.
- **Field target (once real traffic exists, 75th percentile):** Good Core Web Vitals including `INP <= 200 ms`. (Lab scores do not establish field INP.)
- Reference: [Web Vitals and thresholds](https://web.dev/articles/vitals)

### Transfer Budget
- Compressed initial JavaScript: **`<= 250 KB`**
- Mobile wallpaper image: **`<= 450 KB`**
- Exclude `resume.pdf`, full-resolution photo album images, and heavy trace illustrations from Home's initial load.
- Always declare intrinsic image dimensions to prevent layout shifts; lazy-load Photos and the search index if they grow large.
- Measure actual network transfers on a cold visit.

### Visual Stability
- Store reference-frame measurements, approved Playwright screenshot baselines, and dated real-device recordings.
- Review `Home → Files → Home` at normal speed and in slow motion, checking specifically for:
  - Flickering dock
  - Stretched typography during transition
  - Wallpaper flashing after close
  - Single-frame jump at safe-area boundaries

### Accessibility
- Name every `<nav>` / landmark region; use native `<a href>` links for navigation and `<button>` for actions.
- Restore focus reliably when closing overlays (Search, Photo viewer, returning Home).
- Minimum contrast: **`4.5:1`** for normal body copy, **`3:1`** for large text, and visible focus rings over both bright and dark wallpaper areas.
- Every swipe/pull gesture must have a single-click/tap alternative.
- Independently verify 200% text zoom, VoiceOver reading order, and `>= 44 × 44px` touch targets.
- References: [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) · [W3C Accessible Modal Dialogs](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)

### Deployment Verification
- Verify via hard refresh on the live hostname:
  - Home (`/`) and all canonical routes
  - Legacy project paths (`/projects/1_project/`, etc.)
  - Legacy `/cv/` and `/assets/resume.pdf` (check `Content-Type` header as well as `200` status)
  - `/feed.xml` RSS validity and advertised URLs
  - Unknown route recovery (`404.html`)
  - Image URLs and Open Graph / social link previews
- Confirm a fresh visitor always lands on Home at `/` and on the exact requested item for any deep link, independent of prior session state.

## First Two-Hour Design/Audit Session Plan

| Time | Action | Expected output |
| --- | --- | --- |
| 0–20 min | Save legacy URL map from `gh-pages`, confirm PDF URL and rollback revision (`8aacde2`). *(Feature branch & scaffold already set up.)* | A reversible starting point with complete URL inventory. |
| 20–45 min | Capture one iPad and one iPhone OS reference; measure the dock and first widget in logical CSS px. | Two dated reference frames with logical measurements. |
| 45–75 min | Mock Home at `1180 × 820` and `390 × 844` using Manav's real name and the trace question. | Two frames that explain the portfolio without a tour. |
| 75–100 min | Sketch the trace at `1.2 s` and `2.0 s`, draft the one-sentence comparison, and label the data synthetic. | A complete technical puzzle a visitor can solve. |
| 100–120 min | Link `Home → trace → note` in a clickable prototype; hand to one person and observe their first tap. | Concrete evidence of what to build or adjust next. |

## Reference Shelf

| When you need to decide... | Open this first |
| --- | --- |
| How the inspiration registers apps and connects search | [bymanOS source and README](https://github.com/byma4n/bymanOS) · [Interactive original (`byman.me`)](https://byman.me/) |
| How to make personal writing feel native | [Alana Goyal's site](https://www.alanagoyal.com/) |
| Which iPad and iPhone conventions to reproduce | [iPad Home (iPadOS 26)](https://support.apple.com/guide/ipad/make-your-ipad-your-own-ipad99d8ff68/26/ipados/26) · [iPhone Home (iOS 26)](https://support.apple.com/guide/iphone/customize-apps-and-widgets-on-the-home-screen-iph385473442/26/ios/26) · [Spotlight gestures](https://support.apple.com/en-us/118232) |
| What to measure and how to handle safe areas | [Apple UI design guidance](https://developer.apple.com/design/tips/) · [WebKit safe areas](https://webkit.org/blog/7929/designing-websites-for-iphone-x/) |
| How launch motion and accessible dialogs work | [Motion layout animations](https://motion.dev/docs/react-layout-animations) · [W3C modal dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) |
| How to generate static pages and publish them | [Next.js static exports](https://nextjs.org/docs/app/guides/static-exports) · [GitHub Pages Next.js workflow](https://github.com/actions/starter-workflows/blob/main/pages/nextjs.yml) |
| How to measure the finished result | [Playwright screenshots](https://playwright.dev/docs/test-snapshots) · [Web Vitals](https://web.dev/articles/vitals) |
| Which material and public links must survive the move | [Current website](https://manav1712.github.io/) · [CV](https://manav1712.github.io/cv/) · [Projects](https://manav1712.github.io/projects/) · [Outside work](https://manav1712.github.io/outside-work/) |
