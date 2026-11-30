# Part 02 · Decide What Belongs on the Device

Build **four apps, two widgets, and two shortcuts**. Each app has a distinct job and a clear reason to return. Both tablet/laptop and phone layouts share the exact same content and URLs.

## Launch Surfaces

| Surface | First screen and primary action | Phone behavior | Completion test |
| --- | --- | --- | --- |
| **Files** | Browse shows **Featured Work**, **Research**, and **Archive**. Tap a project to open a document preview with your contribution, evidence, and related note. Résumé opens in one tap from Home. | Folder → item list → preview. Back labels name the parent. A cold link opens the document immediately. | Someone can open the trace, find a public project, and download the actual PDF. |
| **Notes** | A pinned **"Start here"** note, plus **Engineering** and **Outside Work** collections. Each row has title, preview, and a real date. The reader contains actual text and links. | Start at list from the dock. A widget or search result can go straight to a specific note. Preserve the prior list position on Back. | Open two notes with the keyboard, copy a link to the second, and reload it. |
| **Photos** | One small album, **"Outside work,"** containing 6–9 of your own photographs. Add one sentence to each explaining why you kept it. Prioritize a run, concert, or place with a story. | Two or three columns according to width. Tap a photo for a contain-fit view, caption, Previous, Next, and Close. Horizontal swipe is an enhancement. | View first and last, rotate the phone, close, and land at the same thumbnail. |
| **Contacts** | One card for Manav Jairam. Show role, Bay Area, email, copy email, GitHub, LinkedIn, and résumé. A small portrait or original monogram is sufficient. | Full-width grouped rows. Email opens the device's composer. Copy shows success only after the clipboard call succeeds. On failure, show selectable text. | Reach your email in two taps from Home. Verify destinations signed out on a phone. |
| **Profile widget** | `"Manav Jairam"` / `"I build AI infrastructure and tools for the engineers who run it."` Opens the pinned Note. | First full-width card. Make the entire card one link. | Visitor can identify you before opening anything. |
| **Trace widget** | Three miniature timing bars plus the 1.2-second question (`"Inside an agent trace"` / `"Where did this request spend 1.2 seconds?"`). Opens the actual example in Files. | Second full-width card. Use the same diagram colors as the reader. | One tap starts the investigation. A copied link reopens it. |
| **Résumé and GitHub shortcuts** | One document icon and one repository shortcut, both labeled. Keep all four core apps in the dock. | Both visible on a typical `390px`-wide portrait screen. On shallow screens allow scroll to reach them. | Résumé serves a PDF. GitHub opens the correct public profile. |

## Content to Write and Collect Before Styling

1. **Files / Agent observability.** Explain the debugging question, alternatives prototyped, why the session view mattered, and what changed for users. If publishable, state that four teams used the dashboard, with date and scope. Embed the synthetic trace specified in [`05-agent-trace-spec.md`](./05-agent-trace-spec.md). Show the actual decisions Manav owned.
2. **Files / Agent Gateway.** Outline the shared routing problem, evaluation of a managed gateway against Apigee, what the Terraform prototype established, and how teams adopted it. Distinguish Manav's implementation and tests from the security team's review and app teams' migrations. Note: `"About ten agents"` is a dated measure for this project, distinct from the observability dashboard's team count.
3. **Files / Princeton research software.** Preserve the public link to the lab's optimization package ([`stellatogrp/lropt`](https://github.com/stellatogrp/lropt)). Write three sentences covering the problem, Manav's contribution, and where a reader can inspect it. Claim particular commits only after verifying them.
4. **Notes / Start here.** Draft 100–150 words. Lead with what Manav builds today, then UCSD and Princeton, then a line about a run or favorite show. End with links to the trace and Contact card. **Important:** Update the chronology before launch (the legacy homepage still described MathGPT as current employment).
5. **Notes / Two engineering decisions.** Suggested titles:
   - *"Why averages hid the slow turn"*
   - *"How we chose an agent gateway"*
   For each, write the situation, the two options, the observation that changed your mind, and the outcome. Target 350–500 words; use a short diagram where it replaces a paragraph.
6. **Notes / Custom Spotify Wrapped.** Carry forward the project from the existing site ([legacy projects page](https://manav1712.github.io/projects/)). Show one publishable output and one surprising detail from making it. Optionally include one outbound link to a public playlist. Do **not** add a playback engine, login, or third-party embed on first load.
7. **Photos and contacts.** Select and export 6–9 photos, strip location metadata where needed, write alt text, verify the current résumé PDF, and verify every public link (replace any old LinkedIn template fragment with the confirmed canonical profile URL). If the photo album is unfinished at launch time, ship the other three apps first and move Photos to the next milestone.

## Confidentiality and Public Framing

- For client work, use only language and outcomes Manav is comfortable making public.
- Recreate diagrams and use invented identifiers, timings, and inputs for the interactive demo.
- When client names or exact metrics cannot be published, lead with the architectural decision and the interactive example.
- Keep public artifacts (Princeton `lropt`, Custom Spotify Wrapped, personal photos) prominent so visitors always have concrete work to inspect.

## Explicitly Deferred (Do Not Build for Launch)

- **Two-app split view (`Files + Notes`):** Add later only if users actually bounce between the trace and decision note.
- **Novelty OS apps:** Do **not** build a terminal, system settings, weather widget, boot sequence, or app store — each adds maintenance overhead without serving the portfolio's jobs.
