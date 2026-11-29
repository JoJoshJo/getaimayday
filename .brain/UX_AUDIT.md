# AIMayday · UX audit for stressed, non-IT users (Session 15, 2026-11-28)

**Who we checked for:** the office manager of a 6-person dental practice, on a phone or a second computer, during an attack. No IT words, little time, high stress.

**What was checked:** every user-facing page in EN and FR, at 1440 px (desktop) and 390 px (phone, touch), with the demo data loaded and in light theme. The pages: Home, incident plan (one step), Show all steps, Ask, Contacts, Get ready, Offline Pack, Setup, Fix-its (list and one guide), Incident log, Back online, Print, More menu, Past incidents.
- Script: `scratchpad/pw/audit15.mjs`. It produced 56 full-page screenshots plus measurements: targets under 44 px, where Contacts sits, h1 per page, console errors.
- There were no console errors on any page.

**Rules used:**
1. Nielsen's 10 usability heuristics (H1 to H10).
2. Designing for stress (S): one task per screen, the most important action first, small steps with visible progress, safe defaults, mistakes you can undo, no needless navigation.
3. WCAG 2.2 AA, with the new criteria:
   - 2.4.11 Focus Not Obscured
   - 2.5.8 Target Size (house rule: 44 px)
   - 3.2.6 Consistent Help
   - 3.3.7 Redundant Entry
4. Plain language (PL).

**Severity:** blocker / should fix / nice. **Risk of the fix:** low / medium / high.

## Summary

| # | Page | Finding | Rule | Severity | Fix | Risk | Status |
|---|---|---|---|---|---|---|---|
| 1 | Incident log, saved documents | Times in the code font with a leading zero ("03:03 PM") | H8, PL | should fix | Normal font, "3:03 PM" (FR keeps "15:03") | low | **Fixed** |
| 2 | Top bar, every page | "Online · preparing offline" is jargon | H2, PL | should fix | "Getting ready to work offline…", then "Ready to work offline" (FR "Préparation du mode hors ligne…", "Prêt à fonctionner hors ligne"). Amber and green meanings kept | low | **Fixed** |
| 3 | Incident log | "Close incident" acts at once, nothing says it can be undone | H3, H5, S (undo mistakes) | should fix | A confirm step: "Close this incident? It moves to Past incidents. Nothing is deleted, and you can reopen it at any time." with "Yes, close it" / "Keep it open". Reopen already exists (Past incidents, open it, "Reopen incident") | low | **Fixed** |
| 4 | Plan, phone | "Tip: use the left and right arrow keys" shown on touch screens | H8 | nice | Hidden when `(hover: none), (pointer: coarse)` | low | **Fixed** |
| 5 | Every page | Contacts hidden under "More": help is not in the same visible place on every page | WCAG 3.2.6, S (no needless navigation) | should fix | "Contacts" in the top bar on every page, Home included. Still one row on a 320 px phone | low | **Fixed** |
| 6 | Errors | "The AI service could not handle this request. Nothing was changed." gave no next step (also err.other) | H9 | should fix | Adds "Try again, or follow the plan and call your IT contact." (EN + FR). Every err.* message now says what to do next | low | **Fixed** |
| 7 | Plan, fix-it guide | No h1 on the page (the plan title was an h2) | WCAG 1.3.1 / 2.4.6 | should fix | Plan title is h1, step titles h2 (same look) | low | **Fixed** |
| 8 | Back online preview | "Exact text that will be sent" used the browser's typewriter font | H8 | nice | Body font | low | **Fixed** |
| 9 | Status chip; "Past incidents", "Edit contacts", "All IT fix-its" | Tap targets 32 px and 22 px tall | WCAG 2.5.8 (house 44 px) | should fix | Invisible 44 px tap area on the chip (same look); 44 px height on the standalone links | low | **Fixed** |
| 10 | Every page | Focus hidden by a sticky header? | WCAG 2.4.11 | n/a | The top bar is not sticky (it scrolls away), so nothing can cover the focus | n/a | **Passes** |
| 11 | Setup, Contacts, plans, Pack | Information typed twice? | WCAG 3.3.7 | n/a | Business details and contacts are typed once in Setup and reused in the contacts card, plans, answers, print and Pack. Photo triage fills the fields for the user to confirm | n/a | **Passes** |
| 12 | Plan steps | "Source" links are 28 px tall | WCAG 2.5.8 (passes AA 24 px, below the house 44 px) | nice | Give them 44 px height; changes the "Why / Source" rhythm on every step | low | Left for J (visual rhythm call) |
| 13 | Home | Three ways in on one screen: a description box, 5 incident tiles, 6 everyday-IT tiles | S (one task per screen), H8 | should fix | Show the 6 fix-it tiles behind one "Everyday IT problems" link, or below the fold on phones | medium | **For J** |
| 14 | Incident page | Plan, log, photo, Back online (6 document buttons) and close all on one long page; on a phone the log is about 1,500 px below the step | S (one task per screen) | should fix | Split into tabs "Plan / Log / Documents", or move Back online to its own page | high | **For J** |
| 15 | Back online | 6 document buttons all look the same; no suggested first one | H6, S (most important action first) | nice | Make "Incident report" the filled button, or order by what to send first | medium | **For J** |
| 16 | Get ready, Pack, Ask | "Offline Pack", "on-device AI", "cloud AI", "fix-it" are product words a dental office manager may not know | PL, H2 | nice | Short plain hint the first time each appears (e.g. "Offline Pack: answers saved on this device for when the internet is down") | medium (many strings, the demo script and the video) | **For J** |
| 17 | Plan footer | "Version 1.1.0" means little to the user | PL | nice | "Plan updated Nov 2026", or hide it from the screen and keep it on print | low/medium (print and tests use it) | **For J** |
| 18 | /welcome incident cards | No read-only "view this plan" page, so the cards open the Print page (all plans) | H4 | nice | Add a read-only plan route that does not start an incident | medium (new route) | **For J** |
| 19 | Phone top bar | The chip text "Getting ready to work offline…" is long (242 px); it fits at 320 px but fills the row | H8 | nice | Shorter phone-only text ("Preparing offline…") | low | **For J** (the brief named this wording) |
| 20 | Plan step checkbox | The real input is 40 px tall; the visible "Mark done" pill around it is 44 px and the whole pill is the label | 2.5.8 | n/a | none needed | n/a | **Passes** |

**Counts:**
- 9 fixed (all low risk, visual or wording only)
- 3 checks pass (focus not obscured, redundant entry, checkbox target)
- 8 left for J: 2 should fix with medium or high risk, 6 nice

## Per page notes (EN + FR, desktop + phone)

| Page | Heuristics / stress | WCAG 2.2 | Plain language |
|---|---|---|---|
| Home | Most important action first: "Something's wrong" is the one danger-coloured button; the "Avoid" box comes first. Too many choices on one screen (#13). | 44 px targets after #9; the description box has a label | "Describe what you see (optional)" is good. FR fits. |
| Plan (one step) | One step at a time with visible progress ("2 of 16 done"), reversible ticks, Previous/Next. Contacts on the step and in the top bar. | h1 fixed (#7); tip hidden on touch (#4); source links 28 px (#12) | Steps are short and concrete. "Why" and "Source" are clear. |
| Show all steps | Good for printing or scanning; the long list is fine as an opt-in. | Headings in order after #7 | ok |
| Ask | The answer sits under the step and shows its source; contact buttons under the answer. | Input labelled; answer has role="status" | The cloud notice is plain. |
| Contacts | One-tap call buttons; "Edit contacts" now 44 px. | Consistent place (#5) | ok |
| Get ready | Checklist with a count; the chip links to it. | ok | "Offline Pack" and "on-device AI" are explained here, but not where else they appear (#16). |
| Offline Pack | Preview before sending; build progress per part; "Retry failed parts". | ok | Error lines say what to do (#6). |
| Fix-its | Same plan pattern; the cloud notice is under the question box. | h1 fixed (#7) | "IT fix-its" is a product word (#16). |
| Incident log | A note and a photo are one tap each; times now readable (#1); close asks first (#3). | ok | ok |
| Back online | Exact preview; notes off by default; latest version only (Session 14). | Folded versions use native `<details>` | "Before anything is sent" is good. Equal-weight buttons (#15). |
| Print | Contacts as plain text, all plans, then fix-its. | Print styles tested | ok |
| More menu | Now Offline Pack, Setup, About AIMayday. Closes on Escape, outside click and page change. | `<details>` with focus return | ok |
| Past incidents | Open and closed incidents, each opens with Reopen. | ok | ok |

## How the fixes were checked

- **Unit tests:** `tests/welcome.test.ts` covers the times, chip words, close confirm, Contacts in the top bar, the touch tip and the error next steps.
- **Browser runs:**
  - `audit15.mjs` (before and after)
  - `navchk.mjs`: nav on one row at 320, 360 and 390 px, EN and FR, with no horizontal scroll
  - `tipchk.mjs`: tip hidden on touch, shown on desktop
  - `s4.mjs`: 62 pass; close incident now goes through "Yes, close it"
- **Lighthouse:** accessibility 100 on all pages.
