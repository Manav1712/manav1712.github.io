# Part 01 · The First Thirty Seconds

A visitor following Manav's résumé link must immediately see his name, what he builds, and one thing worth opening before touching the screen. Provide two equally clear paths in:

1. **Engineer path:** Open the agent trace and investigate a slow request.
2. **Recruiter path:** Open the résumé or contact card.
3. **Longer-stay path:** Explore writing, music, and life outside work.

## The Opening Frame

- A deep indigo wallpaper fills the viewport.
- **Left widget (Profile / Pinned Note):** Broad Notes-style widget introducing **Manav Jairam** — *"I build AI infrastructure and tools for the engineers who run it."*
- **Right widget (Trace / Files):** Second widget showing three colored timing bars and the title **Inside an agent trace**, with subheading **Where did this request spend 1.2 seconds?**
- **Below widgets:** Two Home Screen shortcuts — **Résumé** (document icon) and **GitHub** (code-brackets icon).
- **Bottom:** Search pill (`Search`) above a glass dock containing four colored, unlabeled app icons (**Files**, **Notes**, **Photos**, **Contacts**).
- Empty wallpaper space is intentional.
- **Phone layout:** Widgets stack vertically, the trace question remains readable, shortcuts stay visible below, and the dock sits above Safari's lower controls.

## The First Tap

1. Visitor taps the Trace widget.
2. It opens directly to a **Files** document preview.
3. Three horizontal bars align against the same time axis.
4. Visitor selects the longest bar (`Model call`) and learns what the model was waiting for.
5. One link opens the Notes piece explaining why a session-level trace mattered.
6. The visible **Home** control returns them to the violet wallpaper.
7. No tour or hidden gesture is required to understand or navigate the portfolio.

## First-30-Seconds Usability Timeline

| Time | What the visitor sees | What you learn in a usability test |
| --- | --- | --- |
| 0–5 seconds | Name, engineering focus, trace, Résumé | Can a stranger identify the owner and what they build? |
| 5–15 seconds | Trace preview or readable résumé | Can they reach either without instructions? |
| 15–30 seconds | One technical choice, one outcome, and contact | Can they explain something you personally contributed? |
| After 30 seconds | Notes, photos, Princeton work, music | Do they choose an additional destination on their own? |

## Which Reference Decides What

- **Reference screenshot → Art direction.** Carry across the saturated blue-violet wallpaper, warm color in the foreground, dark reading surface, and low floating dock. The screenshot is a small macOS thumbnail and cannot establish tablet measurements, gesture thresholds, or animation timings.
- **Live bymanOS → Interaction premise.** Desktop launches an About Me window over a dark photographic background; Search focuses an input and returns launchable app results (e.g., typing `"notes"` returns Notes); repository documents an app registry, deep links, and a separate mobile layout. Reuse first-tap-into-app, instant search, and common navigation, while giving the wide layout an iPad identity instead of a Mac window manager.
  - [bymanOS live site](https://byman.me/)
  - [bymanOS source and implementation map](https://github.com/byma4n/bymanOS)
- **Apple → Visual target for selected surfaces.** Freeze **iPadOS 26 and iOS 26, default-size colored icons, dark appearance, full-screen apps**. This versioned choice fixes one family of toolbars, icons, and materials for measurement. Windowed mode is out of scope for launch and may inform a later experiment.
  - [iPad customization (iPadOS 26)](https://support.apple.com/guide/ipad/make-your-ipad-your-own-ipad99d8ff68/26/ipados/26)
  - [iPhone customization (iOS 26)](https://support.apple.com/guide/iphone/customize-apps-and-widgets-on-the-home-screen-iph385473442/26/ios/26)
  - [iPad multitasking](https://support.apple.com/en-us/125309)
- **Alana Goyal → Reading experience.** Test with a keyboard, select a note, and inspect at phone width. Match the clarity of note titles, sidebar density, short previews, and speed of moving between pieces. Case studies deserve the same craft as the launcher.
  - [Alana Goyal's website](https://www.alanagoyal.com/)

## What "1:1" Means for This Build

- **In scope:** Match visible geometry, relative scale, material, navigation behavior, and launch/return motion for a fixed list of screens and viewports (measured via the procedure in [`03-layout-and-visual-design.md`](./03-layout-and-visual-design.md)).
- **Original assets:** Content, wallpaper, illustrations, and icons belong to Manav.
- **Out of scope / browser-owned:** Browser chrome, system keyboard, hardware cutouts, and OS-reserved edge gestures belong to the visitor's device and cannot be reproduced consistently in a browser tab. A literal whole-OS pixel match is outside the target.
