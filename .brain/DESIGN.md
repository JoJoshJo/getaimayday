# AIMAYDAY · DESIGN SPEC (v2, 2026-11-26; v3 Flat and new palette, 2026-11-29)

> Direction: **Warm and human** (chosen by J, Session 9, from three previews; see `.brain/screens/redesign/`).
> The user is a stressed small-business office manager, not an IT person. v1 ("editorial emergency manual": all caps, mono labels, ruled lines) was "too IT".
> Source of truth for visual decisions. All values live in `src/ui/tokens.ts`; nothing else hard-codes a color, font or size.

---

## 0. Design v3: Flat (Session 16, 2026-11-29). Overrides §2 to §6 where they differ

> J: "All those little colored boxes all over the website (navy, gold, blue, green, brown) don't look professional. The background should be plain and unified. Only use a box when it's really needed. The goal is easy navigation."
> Model: developer.android.com/design. One plain page; sections sit directly on it; each item is a small coloured icon, a title, 2 or 3 lines and an outlined pill with a verb + object label; colour only in icons; generous whitespace; columns that collapse on phones.

**Rules**
1. **One background per theme** for the whole page: Paper `bg` #ffffff, Ink `bg` #191614. No section panels, no tinted cards.
2. **Incident tints only on icons** (`--tone-ink`). `--tone` / `tint.*.bg` is never a fill (still in tokens.ts, unused, contrast-tested).
3. **Boxes only for:**
   - "Avoid" and errors (`.donot`, `.fixit__attack` with the accent left bar, `.pack__retry`)
   - inputs and the exact-text preview (`.input`, `.preview__box`)
   - confirm steps (`.log__confirm`, the `.preview` step before sending)
   - the "New version ready" banner
   - the demo data line (now thin and quiet: `bg2` + muted text, was the brown warn fill)
   - Also: the More menu and the contacts sheet (popovers need an edge).
   - Session 19: the three pinned **How it works** note cards (`.how__card`, `src/ui/howitworks.css`) on Home and /welcome: `noteBg` fill (white; `surface` in dark), 1px `rule` border, 16px radius, no shadow. The **only** place a tilt (±2deg) and a dashed line (the connector path) are allowed (tested).
   - Session 20: the **/welcome breathing bloom** (`src/welcome/bloom.css`) is the **only** place a gradient is allowed: radial gradients on the six petals (`bloom1` → `bloom2` → `bloom3`) and a faint powder-blue halo. Its breathing word sits on a small page-colour patch (`bg`) so it reads over any petal. Never in the app, never behind text (tested).
   - Session 21: the **/welcome hero** is a full-width dark band (`#121416`, in both themes) with the bloom filling it **behind** the text, and one more gradient: the dark fade (`.w-hero__text::before`, the hero colour at 88% → 0) between the bloom and the text. /welcome only (tested).
   - Everything else has no fill and no border box: whitespace, and a single 1px `rule` line where a list needs separation.
4. **Buttons:**
   - The main action is a filled dark pill (`.btn--strong`).
   - "Something's wrong" is the only filled danger button (accent, pill).
   - Secondary actions are outlined pills: 1px `ruleStrong` border, `radius.pill` (999px), transparent, `bg2` on hover.
   - `radius.pill` is the one exception to the 16px rule, allowed only on buttons, pills and toggles (tested).
   - Quiet text buttons stay underlined text.
5. Google Sans Flex, sentence case, AA contrast, 44px targets and 3px focus rings are unchanged.

**Applied**
- **Top bar:** the current page is underlined, not a grey box. The status chip is a coloured dot and words with no fill (ok on bg 6.40, warn on bg 6.71).
- **Home:** "What is happening?" sits on the page. The incident tiles are plain rows: tinted icon, title, one line, a thin divider, the whole row clickable, and the title underlines on hover. The open incident is a plain row between two lines, with "Continue" as an outlined pill. The fix-it tiles are rows in columns.
- **Plan:** no tinted panel. The toolbar (Previous / Next step / Show all steps) ends with a line. The step is plain content; in "Show all steps" a line separates steps. Empty progress segments are now `rule` (they were page white on the tint). "Mark done" is an outlined pill, and green outline + green text when done. "Logged" is green text. "All done" is green text under a line. Contacts and Ask are outlined pills. Avoid is unchanged.
- **Log and Back online:** sections under a line, not cards. The 6 document buttons are outlined pills. Saved documents were already sections with a divider.
- **Get ready, Contacts, Setup, Pack:** rows with dividers. The Get ready state is coloured words in an outlined pill (no green or brown fill). Answers under a step have a thin left line, not a grey panel. Source badges are outlined pills in the info colour (new contrast pair: info on bg).
- **/welcome:**
  - Cards sit on the page: an info-coloured icon above the title, two sentences, and an outlined pill link.
  - The wide items are the screenshot (1px frame, 16px corners) with the text under it.
  - The incident grid is lines with tinted icons. Privacy columns sit under a line.
  - The help button, "Open AIMayday" and EN/FR are pills.
- **Styleguide:** the tone swatches are a line and the icon in its ink.

**Enforced in `tests/design.test.ts`:**
- no background uses `--tone` or `--tint-*`
- every filled background in styles.css and welcome.css must be on an allow-listed element (a new tinted card or grey panel fails with its selector)
- `--tone-ink` only on icons
- `.plan`, `.tile` and `.openinc__link` have no fill
- `.btn` is an outlined pill
- the pill radius is used only on buttons, pills and toggles
- the Avoid box stays apart from the page (ΔE ≥ 5, accent bar ≥ 3:1, text ≥ 4.5:1), and no icon ink is near the accent

---

## 1. Principles

1. **Readable under stress.** 18px body, sentence case, one main action per screen, high contrast, nothing moving unless the user caused it.
2. **Friendly, not techy.** Soft corners, a calm colour per incident, a line icon next to words, warm neutrals.
3. **One signal.** The red-orange accent means "act now" or "danger": only "Something's wrong" and urgent "Avoid" boxes. **Exception (Session 21): /welcome only**, orange is also a decorative accent (see "/welcome orange accents" in §6). The app never uses it that way (tested).
4. **Honest and calm.** Plain words, no hype, no decoration that doesn't carry information. The source badge always tells the truth.
5. **Works offline, looks the same offline.** Fonts are self-hosted and precached; icons are SVG, never font glyphs; no external requests.

---

## 2. Color

> **Session 18 palette (J, 2026-11-29): Powder Blue `#A8C9C8`, Pure White `#FFFFFF`, Racing Orange `#F45B0B`.** Replaces the warm "coffee" neutrals of v2. Cool neutrals only; the Design v3 Flat structure is unchanged.

Two themes: **Paper** (light, default) and **Ink** (dark). The device setting decides unless the theme switch (Session 17) sets `data-theme` on `<html>`.

- **Brand, light theme:**
  - Powder blue is 1.77:1 on white, too light for text.
  - So light uses a dark teal from the same family (`#2f6b69`, hue 178°, 6.13:1 on white) for text, icons, focus, the current nav underline, pill borders and the main button.
  - Powder blue itself appears only as `brandSoft` (the selected EN/FR, with dark text on it, 10.08:1) and in the logo.
- **Brand, dark theme:** powder blue directly (10.42:1 on `#121416`).
- **Danger = racing orange, only:**
  - on "Something's wrong", the Avoid box and the fix-it attack warning (and the Avoid bar on paper)
  - Text on orange is dark (`#14181b`, 5.40:1); white on orange is 3.31:1 and fails AA.
  - The orange left the logo (now powder blue) and the /welcome hero buoy (now brand).
  - Session 21 exception: on /welcome only, also a decorative accent (§6 "/welcome orange accents").
- **Incident icons:** one colour for all five and the fix-its (`brand`); the icons tell them apart.
- **Success:** green kept (`#2b6b40` light, `#7fcb98` dark); it reads as "done" and passes AA.
- **"Not yet"** (`warn`): a cool slate instead of the old amber-brown, because orange is reserved for danger.

| Token | Paper | Ink | Use |
|---|---|---|---|
| `bg` | `#ffffff` | `#121416` | page (one background, Design v3) |
| `bg2` | `#eef4f4` | `#1e2326` | hover, demo line, confirm steps |
| `surface` | `#f6f9f9` | `#181c1e` | styleguide only |
| `rule` | `#e4ecec` | `#2c3437` | dividers |
| `ruleStrong` | `#2f6b69` | `#a8c9c8` | outlined pill borders, check ring (= brand) |
| `text` | `#14181b` | `#f2f4f4` | body, headings |
| `textMuted` | `#5b6b6b` | `#a3b1b1` | meta, hints |
| `brand` | `#2f6b69` | `#a8c9c8` | links, all incident + card icons, focus ring, current nav underline (= primary) |
| `brandSoft` | `#a8c9c8` | `#a8c9c8` | selected EN/FR only, with dark text on it |
| `onBrandSoft` | `#14181b` | `#14181b` | text on brandSoft |
| `accent` | `#f45b0b` | `#f45b0b` | **danger only**: Something's wrong, Avoid / attack left bar |
| `accentText` | `#a33a00` | `#ff9a63` | the "Avoid" label |
| `onAccent` | `#14181b` | `#14181b` | text on orange (white fails: 3.31) |
| `avoidBg` | `#feede3` | `#36190b` | Avoid box, attack warning |
| `primary` | `#2f6b69` | `#a8c9c8` | main filled button (Next step, Confirm, Search) |
| `onPrimary` | `#ffffff` | `#121416` | text on primary |
| `ok` | `#2b6b40` | `#7fcb98` | done check, Logged, progress, "Ready to work offline" |
| `okBg` | `#e6f2ea` | `#16261c` | contrast pair only |
| `warn` | `#40566b` | `#a9bed3` | not-yet states: "Getting ready…", To do (cool slate, was amber-brown) |
| `warnBg` | `#ecf1f5` | `#1b232c` | Pack retry note |
| `info` | `#2f6b69` | `#a8c9c8` | source badges, New version (= brand) |
| `infoBg` | `#e8f2f1` | `#18292a` | New version banner |
| `focus` | `#2f6b69` | `#a8c9c8` | 3px focus ring (= brand) |

### Contrast (WCAG 2.2 AA), every pair asserted in `tests/design.test.ts`

| Pair | Paper | Ink | Min |
|---|---|---|---|
| text on bg | 17.85 | 16.72 | 4.5 |
| text on bg2 | 16.05 | 14.37 | 4.5 |
| text on surface | 16.86 | 15.54 | 4.5 |
| text on avoidBg | 15.67 | 14.62 | 4.5 |
| textMuted on bg | 5.58 | 8.34 | 4.5 |
| textMuted on bg2 | 5.02 | 7.16 | 4.5 |
| textMuted on surface | 5.28 | 7.75 | 4.5 |
| accentText on bg | 6.64 | 8.84 | 4.5 |
| accentText on avoidBg | 5.83 | 7.73 | 4.5 |
| accent on bg | 3.31 | 5.58 | 3 |
| onAccent on accent | 5.40 | 5.40 | 4.5 |
| onPrimary on primary | 6.13 | 10.42 | 4.5 |
| ok on bg | 6.40 | 9.58 | 4.5 |
| ok on okBg | 5.57 | 8.21 | 4.5 |
| warn on bg | 7.60 | 9.67 | 4.5 |
| warn on warnBg | 6.69 | 8.31 | 4.5 |
| info on infoBg | 5.37 | 8.53 | 4.5 |
| info on bg | 6.13 | 10.42 | 4.5 |
| ruleStrong on bg | 6.13 | 10.42 | 3 |
| brand on bg | 6.13 | 10.42 | 4.5 |
| brand on bg2 | 5.51 | 8.96 | 4.5 |
| brand on surface | 5.79 | 9.69 | 4.5 |
| onBrandSoft on brandSoft | 10.08 | 10.08 | 4.5 |
| warn on bg2 | 6.84 | 8.31 | 4.5 |
| text on infoBg | 15.65 | 13.69 | 4.5 |
| focus on bg | 6.13 | 10.42 | 3 |

**Also tested:**
- no colour outside the danger tokens has a warm hue (0–60° with saturation > 5%)
- the neutrals are grey or blue-green (150–230°)
- orange appears only in the allow-listed danger rules
- every incident icon equals `brand`
- the Avoid fill stays apart from the page (ΔE ≥ 5)

## 3. Typography

Self-hosted via Fontsource (verified on npm 2026-11-26, 5.3.2, OFL), bundled by Vite, precached by the service worker.

| Role | Family (package, file) | Settings |
|---|---|---|
| **Everything** | Google Sans Flex Variable (`@fontsource-variable/google-sans-flex/rond.css`: weight 1–1000 + roundness `ROND`; latin 71 KB) | `font-variation-settings: 'ROND' 100` (fully round), 400 body, 500 labels, 600 headings and step titles, 700 wordmark and "Something's wrong" |
| **Code** | Google Sans Code Variable (`@fontsource-variable/google-sans-code/wght.css`, latin 35 KB) | only times in the log, file extensions, technical error details (`.code`, `.log__time`) |

- **Sentence case everywhere.** No uppercase labels, no letter-spacing, except the tiny EN/FR language tags.
- Fallback stacks are generic only (`sans-serif`, `monospace`).
- **Precache: latin + latin-ext only.** Every other subset is in `globIgnores` (`src/sw/pwa.config.ts`). Fonts are never inlined as `data:` (CSP `font-src 'self'`; `vite.config.ts` `assetsInlineLimit`).
- **Arrows and the external-link mark are lucide icons, not characters.** ← → ↗ live in the font's math/symbols subsets, which are not precached: as text they triggered a font download that failed offline (Session 9).

### Scale (rem, base 16px)
| Token | Size | Use |
|---|---|---|
| `displayXl` | clamp(2.25rem, 5.5vw, 3rem) / 1.1 | page titles ("What is happening?", "Ransomware") |
| `h2` / `title` | 1.375rem / 1.3 | section headings |
| step title | 1.5rem / 1.3 | the action of the current step |
| `body` | 1.125rem / 1.55 | step detail, answers |
| `small` | 1rem | buttons, hints, footnotes |
| `label` | 0.9375rem | small labels, badges, chips |
| `code` | 0.9375rem | times, file extensions |

Body never below 16px. Line length capped at ~66ch.

---

## 4. Space, shape, motion

- **Space** (4px base): 4, 8, 12, 16, 24, 32, 48, 64, 96.
- **Radius**: `sm` 12px (buttons, inputs, boxes, chips), `md` 16px (cards, panels, tiles, the plan). **Max 16px** (tested). Circles (`50%`) only for the step check and status dots.
- **Borders**: hairline 1px `rule`; inputs 1.5px `textMuted`; check ring 2px; "Avoid" bar 4px accent.
- **Shadows**: none. Depth comes from tints and `surface` vs `bg`.
- **Tap targets**: min 44px; buttons 48px; "Something's wrong" 56px.
- **Motion**: 120ms colour changes; the "Logged" mark fades and scales in (200ms). `prefers-reduced-motion` → 0ms.

---

## 5. Layout

- Max width 72rem, left aligned. 16px side gutter on phones, 32px from 640px. No horizontal scroll.
- **Home**: a soft `bg2` hero card (title, clean-device warning, description, "Something's wrong"), then incident tiles in a responsive grid (min 17rem), then the IT fix-its as small tiles (icon + title). The empty status line under the button takes no space (`position: absolute` while `:empty`), so there is no gap under "Something's wrong". Below 600px the button is full width.
- **Home from 1024px (Session 11, Nielsen #6 recognition rather than recall)**: two columns, 7fr / 5fr. Left: the hero card. Right: "Or choose what happened" + the 5 incident tiles as a compact one-column list (icon beside title, description under it) + Past incidents. The open incident banner and the fix-its span both columns. Pure CSS grid on the unchanged DOM order (description, then tiles), so keyboard and screen reader order are the same; at 1440×900 the panel and all 5 tiles are visible without scrolling. Below 1024px: stacked, as before.
- **Plan**: one panel in the incident's tint holding the header (icon, kicker, title, progress), the toolbar, and the current step as a white card. The incident log and back-online jobs follow in a `surface` card.
- **Phones (≤640px)**: top bar: wordmark, then status + language (one row from 390px, two rows at 320–360px because of the long status text, UX_AUDIT #19), then the nav on one row; the theme options are inside More; tiles show the icon beside the title.

---

## 6. Components

**Top bar**: wordmark (Session 18b: lighthouse mark + "AIMayday", "AI" in the brand colour; see Logo below), nav **Home · Get ready · Incidents · Contacts · More** (Session 15: Contacts visible on every page for WCAG 3.2.6; Offline Pack, Setup, About AIMayday in a `<details>` menu that closes on page change, Escape and outside click), status chip, EN/FR toggle, theme switch (Session 17). The current page is underlined (Design v3; `aria-current="page"`).

**Theme switch (Session 17)**: Match device (default) / Light / Dark, saved on the device (`localStorage` `aimayday.theme`, absent = Match device). `public/theme.js`, an external script loaded first in every page's `<head>` (app and /welcome), sets `data-theme` on `<html>` before the first paint; the token sheet already treats `data-theme` as an override with `prefers-color-scheme` as the fallback, so no colour value changed. From 641px: a 44px round icon button after EN/FR (half circle = Match device, sun = Light, moon = Dark; label "Theme: Match device" / "Thème : comme l’appareil") opening a three-option menu (closes on pick, Escape, outside click). Up to 640px: the same options as a "Theme" group at the bottom of **More**. Below 400px the nav uses label-size text, 2px side padding and no chevron on More, and below 360px the page gutter is 12px, so all five nav items fit one row at 320px in EN and FR.

**Status chip**: soft pill, `ok` on `okBg` (Offline ready / Offline) or `warn` on `warnBg` (Preparing, Get ready · 3/5). Links to Get ready.

**Buttons**: `.btn` soft (`bg2` fill, border on hover); `.btn--strong` primary (`primary` fill: Next step, Confirm, Search); `.btn--quiet` underlined text (it is a text link by design). **No button underlines on hover or focus** (Session 11); hover = border, focus = the 3px ring. **Disabled** ("Previous" on step 1, "Next step" on the last): same shape, no fill, no border, muted text, `cursor: not-allowed`, native `disabled`. **`.btn-mayday`** only for "Something's wrong" (accent fill, ink text, 700, 56px).

**Tiles**: tinted card, icon (36px, tone ink), title (600), description. Fix-it tiles on Home: small (icon beside title).

**Open incident card (Session 11)**: on Home, one card per open incident in **that incident's tint** (`data-tone`, same mapping as its tile and plan) with its icon; the section itself has no fill (it was one warn-coloured box, which read as the invoice fraud gold).

**Plan header**: icon (48px, tone ink), kicker ("Incident plan" / "IT fix-it", no version), title, progress. The version is a small muted line under the steps ("Version 1.1.0") and in the print view.

**Progress (Session 11)**: text "0 of 16 done" / "0 sur 16 faites", no zero padding; it is the accessible source (the bar is `role=progressbar` labelled with it; segments are not exposed). Segments: **filled only for completed steps** (green); the current step is an empty segment with a 2px outline in `text` colour, so it never looks done; todo = empty `bg`.

**Step**: white card in the tinted plan panel. "Step 2 of 16", the title (1.5rem, 600), then the **Mark done** control on its own line: a 44px soft pill with the round check (32px) and the words "Mark done" / "Marquer comme fait"; checked = green circle with check + "Done" / "Fait" on `okBg`, with the "Logged 14:02" mark beside it. Its accessible name is the visible words then the step title (WCAG 2.5.3). Then detail, "Avoid" box, step buttons (Contacts, Ask), Why / Source footnotes. The v1 giant step number is hidden (the number is in "Step n of total").

**"Avoid" box**: `avoidBg`, 4px accent left bar, "Avoid" / "À éviter" label in `accentText` 700.

**"Logged" mark**: green soft pill "Logged 14:02" next to a checked step.

**Source badge**: soft `info` pill with an icon: On-device AI (laptop), Cloud AI (cloud), Offline Pack (book), Checklist (list, muted grey). Real `inferenceSource` only.

**Found on screen · please confirm**: `bg2` panel, white inputs, one labelled row per field, the "Avoid" note, Confirm (primary) and Discard. Behaviour unchanged from v1 (spec in the v1 decisions below).

**New version ready (Session 12)**: when a new service worker is waiting, a soft `info` on `infoBg` line under the top bar: refresh icon, "New version ready" / "Nouvelle version prête", and a primary "Reload" / "Recharger" button. `role="status"` (polite). Never the accent, never automatic: the new version only takes over when the person presses Reload. Hidden on paper.

**Empty states**: a soft `bg2` line with an icon and plain words (no incidents yet, no contacts yet).

**Icons** (`src/ui/icons.ts`): lucide-react, stroke 1.75, always `aria-hidden` next to words. Incidents: ransomware Lock, invoice fraud Receipt, phishing MailWarning, lost device Smartphone, outage WifiOff. Fix-its: Wifi, Mail, Monitor, Printer, KeyRound, Zap. No icon containers, no sparkles.

**Answer contacts** (Session 10): under every Pack answer and every Ask answer (plans and fix-its, on-device or cloud), one soft button per contact the answer names, in the order it names them: "Call IT contact · 555-0142". Email only → "Email …"; not saved → quiet "Add this contact: …" link to Setup. Detection: `src/features/contacts/mentions.ts` (EN + FR, tested).

**Print**: plain ink on paper; round check boxes; the accent only on the "Avoid" bar. Contacts print as one line each, "IT contact: Riverdale IT Services, Sam · 555-0142 · help@riverdale-it.example" (notes under it); no Call, Email or Copy buttons. Links that hold a phone number print as plain text; buttons and in-app links are dropped.

---

**Logo (Session 18b)**: the lighthouse, a light that keeps guiding you when everything else is dark (the app works when the internet is down). Flat shapes: tapered tower and base in `brand`, roof and gallery in `text`, one band in the page colour, lamp and two short beams in `logoBeam` (light `#a8c9c8`, dark `#e3efee`). Never orange. Drawn by `src/ui/Logo.tsx` + `src/ui/logo.css` (top bar 36 px, 32 px on phones; /welcome header and footer; Print on paper only). Wordmark: Google Sans Flex bold, "AI" in `brand`, "Mayday" in `text`. Small mark (no band) for 17 to 32 px and a pixel mark for 16 px. Source files, colours, minimum size: `/brand/README.md`. Icons from `npm run brand`. The /welcome illustration has a line lighthouse in `brand` (was a buoy).

**How it works (Session 19)**: `src/ui/HowItWorks.tsx`, after the 21st.dev "How It Works" look, rebuilt in our React + CSS (no Tailwind, shadcn or motion). Three numbered note cards: **01 Get ready**, **02 Something happens**, **03 Back online** (`how.*` keys, EN + FR).
- Each card is one link (whole card, ≥ 44px, focus ring) with an `h3`, under the section `h2`.
  - Home: "How AIMayday works", below the incident list and everyday IT; links Get ready, Incidents, Incidents (no standalone Back online page).
  - /welcome: replaces the three icon cards under "How it works"; links /#/ready, /#/incidents, #documents.
- A lucide `Pin` in `brand` centred at the top, the number "01" in `brand` (Google Sans Flex 2rem), the title, one muted sentence.
- **Desktop (≥ 641px):** zig-zag (left, right, left), each card 46% wide, alternate tilt −2 / 2 / −2deg. A static dashed S-path in `brandSoft` (powder blue, both themes) runs behind the cards between their centres; no animation.
- **Hover** (only with `hover: hover`) and **focus-visible**: scale 1.05, 0deg, in front (z-index 2), `brand` border, 200ms ease-out (`motion.hover`). No shadow.
- **Phones (≤ 640px):** one column, no tilt, path hidden, a short vertical dashed line between cards.
- **prefers-reduced-motion: reduce:** no tilt, no scaling; only the border turns `brand` on hover and focus.

**Breathing bloom (Session 20, /welcome hero only)**: the 21st.dev "Breath Bloom" ported to `src/welcome/BreathBloom.tsx` + `bloom.css` + `bloomMath.ts` (no Tailwind, no packages). Six petals breathe in, hold, out (4 s each way, cubic-bezier(.8,0,.2,1)).
- **Light:** white → `#a8c9c8` → `#2f6b69`, `multiply`. **Dark:** `#0f1a1a` → `#2f6b69` → `#a8c9c8`, `lighten`. Halo opacity 0.15 (source 0.35). *Since Session 21 the hero is always dark, so only the dark petals and `lighten` show; halo 0.3.*
- **Layout (Session 20, replaced by Session 21):** text left, bloom right (26rem tall); on phones below the text, 15rem. Not on the app Home: the crisis screens stay still.
- **Words:** "Breathe in / Hold / Breathe out" (FR "Inspirez / Retenez / Expirez") in the centre, Google Sans Flex, sentence case, on a small `bg` patch. They are `aria-hidden`: a live region announcing every two seconds forever is too chatty. The bloom is a focusable region named "Breathing animation", with a screen-reader-only line about the keys.
- **Pointer** (mouse/pen only, gentler ranges than the source): x spreads, y sizes; a click pins. **Keys:** arrows shape, Enter pins, Escape releases. No visible instructions. Touch just scrolls the page.
- **Reduced motion:** one still full flower, no loop, no words. The loop stops off-screen and in a hidden tab.

**Big bloom hero (Session 21, /welcome only)**: the header and the hero are one full-width dark band (`data-theme="dark"` on `.w-band`, so the ink tokens apply inside it in both themes; the rest of /welcome keeps the normal page background).
- **Header:** inside the dark band (light logo and links, the orange "Something's wrong right now?" button, EN/FR), no rule under it, so the band reads as one piece.
- **Hero:** at least 85vh on desktop, 80vh at 1200px and below. The bloom fills `.w-hero__art` behind the text: on desktop its box starts 30% in, so its centre sits about 65% across ("slightly right"); the text column is at most 34rem. At 1200px and below (tablets, small laptops, phones) the bloom is centred in the top 70% and the text sits at the bottom-left, starting at least 30vh down. Petals are 15% of the box's short side (36 to 200px). Halo 0.3. The breathing words stay in the bloom's centre, clear of the text.
- **Fade:** the text block's `::before` (z-index -1 inside `.w-hero__inner`, so above the bloom and below the text), sized from the text itself so it always covers the whole column: desktop, the hero colour at 88% from the left edge to 1rem past the text, then nothing 14rem past it; at 1200px and below, from nothing 10rem above the text to 88% from 1rem above it down. 88% rather than the brief's ~70%: a first version with a hero-wide 70%-ish fade measured the orange phrase at 1.2 to 2.3:1 and the intro at 1.25 to 2.4:1 at the worst frame.
- **Text:** `#f2f4f4` headline, `textMuted` intro, the filled powder "Open AIMayday" button (dark text), "See how it works" in powder blue. Worst-frame contrast is checked by hiding the text, sampling the brightest pixel behind each text box over a full breath and at the largest pose the keyboard or mouse can pin (numbers in SESSION_HANDOFF Session 21).
- **Pointer:** the text layer lets the pointer through around the text, so the mouse bonus still works on the bloom; the text and buttons stay clickable.

**Front door and centred bloom (Session 22)**: the welcome page is the first thing people see, at `/` (French `/fr/`); the app is at `/app/`. "/welcome" in this file now means that page.
- **Logo** links to the welcome page everywhere (welcome header and footer, the app top bar, Print); **Home** in the app nav stays the app Home. "Open AIMayday" → `/app/`; "Something's wrong right now? Get help" → `/app/#/` (the incident start).
- **Open incident:** when this device has one, a calm line at the top of the hero on its own dark patch (`bg`, 1px `rule`, `radius-md`, small text): "You have an open incident · Continue" / "Vous avez un incident en cours · Continuer", "Continue" in powder blue, linking straight to it.
- **Hero, above 1024px:** the bloom fills the whole hero, so it sits in its **exact centre**. The text is in the lower-left corner, and its width is capped at `min(34rem, 50vw − 5.5rem − the page's left edge)`, so it always ends 5.5rem left of the centre and never meets the breathing words. The fade is the text's `::before` as in Session 21, plus a mask that fades it out upward (nothing 10rem above the text, full from 1rem above). Only the corner behind the text darkens, not half the flower.
- **Hero, 1024px and below:** the bloom is centred in the space **above** the text (the text is too wide here to step around the centre words), and its petals still spill behind the text over the bottom-up fade.
- **Phone header (≤ 760px):** row 1 is the logo, EN/FR and a **Menu** button (44px, `aria-expanded`, `aria-controls`); row 2 is the orange help button, full width. The section links open under it as 44px rows and close when one is picked. At 390 × 844 the header is 140px and "Open AIMayday" ends at 759px, so it is visible without scrolling.

**/welcome orange accents (Session 21, /welcome only)**: racing orange `#f45b0b` as decoration on the landing page, never in the app (the app keeps it for danger only; tested).
- One phrase in the hero headline: "bad day" / "mauvaise journée" (`.w-accent`; on the dark hero, any size).
- The 01 / 02 / 03 numbers in the pinned cards (`.w-section .how__num`, 2rem: large text, 3.31:1 on white).
- A short bar (2.5rem × 4px) above each section title (`.w-section > h2::before`, a shape).
- On white, orange only for large text or shapes, never small body text.

## 7. Copy voice

Plain, short, calm, imperative, sentence case. No buzzwords, no "!", no emoji, no em dashes in UI copy.

---

## 8. Banned (AI-slop tells) and how it's enforced

**Allowed since v2:** Google Sans Flex and Google Sans Code; radius up to 16px; soft section tints.
**Still banned:** purple/violet/indigo (hue 230–320° on any token or tint); gradients; glassmorphism / `backdrop-filter` / blur; glows and shadows (`box-shadow`, `text-shadow`, `drop-shadow`); emoji as icons; 3D blobs, stock images; buzzwords; em dashes; "!"; Inter/Roboto/Poppins/Space Grotesk/system-ui as a font.

**Enforcement:** `tests/design.test.ts` scans `src/` (no color outside tokens.ts, no gradients/blur/shadows/banned fonts), checks every token and tint for purple, radius ≤ 16px, WCAG AA for every pair above and every tint, and the copy rules on all i18n, plan and fix-it strings.

---

## 9. Styleguide page

`/#/styleguide`: Paper and Ink side by side: every color token with its value and contrast, type, space and radius, top bar parts, buttons, progress, "Avoid" box and "Logged" mark, incident tints with icons, source badges, and a step in each state inside a tinted plan.

---

## 10. Decisions

- ✅ 2026-11-24 (J): `accent-text #c22a10` for small red text in Paper mode.
- ✅ 2026-11-24 (J): do-not label "AVOID" / "À ÉVITER"; plan text unchanged.
- ✅ 2026-11-29 (Session 18b): logo = the lighthouse (§6 Logo, `/brand/README.md`). `public/logo.svg` placeholder removed.
- ✅ 2026-11-24 (architect, Session 3b): triage results are always shown as "FOUND ON SCREEN · PLEASE CONFIRM", every field editable before saving to the incident log (spec in §6; build with the incident log).
- ✅ 2026-11-24 (architect, Session 3c): optional "Double-check with cloud AI" button on the found-on-screen panel (online only, preview first, PREFER_IN_CLOUD only after a tap). Spec in §6; SHOULD.
- ✅ 2026-11-25 (Session 4, built): found-on-screen panel as specced, plus: "Type it in myself" while the AI reads (the user never waits); without on-device AI the same panel opens empty with a Checklist badge; the log shows each confirmed field with its status ("edited", "added by you", "removed by you"); after confirm, if the type maps to another plan, a "Start that plan" button (src/plans/route.ts).
- ✅ 2026-11-25 (Session 4, SHOULD #14): "Double-check with cloud AI" built as specced in §6 (online only, image preview first, PREFER_IN_CLOUD after the tap, suggestions with "Use this" only on fields the user did not edit, one calm failure line, log notes "checked with cloud AI"). An answer that did not really come from the cloud is treated as a failure.
- ✅ 2026-11-26 (J, Session 9): **direction C "Warm and human"** chosen from three previews (A calm helper, B Google-ish, C warm and human). Applied app-wide in Session 9 step 2; v1 spec replaced by this file. Previews and screenshots: `.brain/screens/redesign/`.
- ✅ 2026-11-26 (Session 9): the "Avoid" label is now sentence case ("Avoid" / "À éviter"); accent no longer marks the current step or the "Logged" stamp (now green).
- ✅ 2026-11-26 (Session 10): incident tints moved away from the danger colour: ransomware coral → navy, bec amber → gold, phishing blue → cyan blue. Test added.
- ✅ 2026-11-26 (Session 10): answers that name a contact (IT contact, bank, insurer, lawyer, police, staff lead) show that contact's call button under them; not saved → "Add this contact". On paper, contacts are one plain line each ("IT contact: name · phone · email") and buttons lose their boxes.
- ✅ 2026-11-26 (Session 11, J's live review): progress "0 of 16 done" with the current step outlined, never filled; visible "Mark done" label; disabled buttons look unavailable, not outlined; no underline on button hover; no version in the plan header; Home: no gap under "Something's wrong", full-width button on phones, two columns from 1024px; open incident card in its incident's tint. The "pink ransomware" seen live was a cached Session 9 build (see SESSION_HANDOFF Session 11), not the tokens.
- ✅ 2026-11-26 (Session 12): "New version ready" banner (prompt, never auto-reload); French plurals through `Intl.PluralRules` with a `{n|one|other}` token in messages.
- ✅ 2026-11-26 (Session 14): back-online documents show only the latest version of each type at full size, with Copy and Print; older versions fold under it in a closed `<details>` "Earlier versions (n)" / "Versions précédentes (n)", each with its date and time, muted small text, no buttons, hidden on paper. The customer notice shows a short line instead of the "Include my notes" box.
- ✅ 2026-11-28 (Session 15, UX audit, see .brain/UX_AUDIT.md): log times in the body font without a leading zero; status chip in plain words ("Getting ready to work offline…", "Ready to work offline"); "Close incident" asks first and says it can be reopened; arrow-key tip hidden on touch; Contacts in the top bar (phones: the five items share one row as a grid); plan title is the page h1; preview text in the body font; 44 px tap areas on the chip and standalone text links.
- ✅ 2026-11-28 (Session 15): /welcome landing page (EN /welcome/, FR /welcome/fr/), separate from the app. Structure after developer.android.com/design, our look: header links + one danger button "Something's wrong right now?" (the only accent use on the page), a line illustration (SVG, currentColor, the buoy in accentText), three cards, two wide cards with real 16:9 app screenshots (demo data), incident grid in the incident tints, two guide cards, link-column footer. 3 → 2 → 1 columns at 1024 / 760 px. Not precached, never served the app shell. *(Session 22: now the front door at `/` and `/fr/`, precached, the app moved to `/app/`.)*

