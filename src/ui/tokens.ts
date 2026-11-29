/**
 * AIMayday design tokens — the ONLY place colors, fonts and sizes are defined.
 * Spec: .brain/DESIGN.md (v2, Session 9; v3 Flat, Session 16; palette, Session 18).
 *
 * Pure data (no DOM) so build config (PWA manifest) and tests can import it.
 * src/ui/applyTokens.ts turns these into CSS custom properties:
 *   color.paper.textMuted → --color-text-muted, type.title → --type-title,
 *   tint.paper.ransomware → --tint-ransomware / --tint-ransomware-ink, …
 */

/**
 * Session 18 palette (J): Powder Blue #A8C9C8, Pure White #FFFFFF, Racing Orange #F45B0B.
 * Cool neutrals only (no warm or brown greys). Ratios: .brain/DESIGN.md §2, tested in
 * tests/design.test.ts.
 */
const POWDER = '#A8C9C8'
const ORANGE = '#F45B0B'

/** Paper = light theme (default). White page, cool neutrals, teal brand. */
const paper = {
  bg: '#ffffff',
  bg2: '#eef4f4', // hover states, the demo line, confirm steps (Design v3: no section panels)
  surface: '#f6f9f9', // kept for the styleguide; Design v3 has no cards on the page
  rule: '#e4ecec',
  ruleStrong: '#2f6b69', // outlined pill borders, check circle ring (= brand)
  text: '#14181b',
  textMuted: '#5b6b6b',
  brand: '#2f6b69', // powder blue's dark teal: links, icons, focus ring, current nav, pill borders (6.13:1 on white)
  brandSoft: POWDER, // selected states only (pressed EN/FR, chosen theme), with dark text on it
  onBrandSoft: '#14181b',
  logoBeam: POWDER, // Session 18b: the lighthouse beams (non-text)
  noteBg: '#ffffff', // Session 19: the pinned "How it works" note cards (white in light)
  // Session 20: /welcome breathing bloom petals, outer edge → middle (multiply on white:
  // the bright stop first, the deepest colour inside each petal).
  bloom1: '#ffffff',
  bloom2: POWDER,
  bloom3: '#2f6b69',
  accent: ORANGE, // danger only: "Something's wrong", Avoid and attack warnings
  accentText: '#a33a00', // same hue, darker: the "Avoid" label
  onAccent: '#14181b', // white on orange is 3.31:1, so dark text
  avoidBg: '#feede3', // "Avoid" box and the attack warning
  primary: '#2f6b69', // the main filled button (Next step, Confirm, Search)
  onPrimary: '#ffffff',
  ok: '#2b6b40', // done, ready (green kept: it reads as "done" and passes AA)
  okBg: '#e6f2ea',
  warn: '#40566b', // "not yet" states (getting ready, to do): cool slate, was amber-brown
  warnBg: '#ecf1f5',
  info: '#2f6b69', // source badges, new version (= brand)
  infoBg: '#e8f2f1',
  focus: '#2f6b69',
}

/** Ink = dark theme. Powder blue is the brand directly; same orange. */
const ink: typeof paper = {
  bg: '#121416',
  bg2: '#1e2326',
  surface: '#181c1e',
  rule: '#2c3437',
  ruleStrong: POWDER,
  text: '#f2f4f4',
  textMuted: '#a3b1b1',
  brand: POWDER,
  brandSoft: POWDER,
  onBrandSoft: '#14181b',
  logoBeam: '#e3efee', // lighter than the powder-blue tower so the beams stay apart from it
  noteBg: '#181c1e', // = surface: the note cards sit just above the page in dark
  // Session 20: deep teal → powder blue, lighten on the dark page.
  bloom1: '#0f1a1a',
  bloom2: '#2f6b69',
  bloom3: POWDER,
  accent: ORANGE,
  accentText: '#ff9a63',
  onAccent: '#14181b',
  avoidBg: '#36190b',
  primary: POWDER,
  onPrimary: '#121416',
  ok: '#7fcb98',
  okBg: '#16261c',
  warn: '#a9bed3',
  warnBg: '#1b232c',
  info: POWDER,
  infoBg: '#18292a',
  focus: POWDER,
}

export type ColorToken = keyof typeof paper

/**
 * Incident colour. Session 18: one brand colour for all five incidents and the fix-its
 * (teal in light, powder blue in dark); the icons themselves tell them apart. Only `ink` is
 * used (on icons, Design v3); `bg` is a quiet cool tint kept for the contrast tests.
 */
const tone = (bg: string, ink: string) => ({ ransomware: { bg, ink }, bec: { bg, ink }, phishing: { bg, ink }, 'lost-device': { bg, ink }, outage: { bg, ink }, fixit: { bg, ink } })
const tintPaper = tone(paper.bg2, paper.brand)
const tintInk: typeof tintPaper = tone(ink.bg2, ink.brand)
export type Tone = keyof typeof tintPaper

export const tokens = {
  color: { paper, ink },
  tint: { paper: tintPaper, ink: tintInk },

  font: {
    display: '"Google Sans Flex Variable", sans-serif',
    body: '"Google Sans Flex Variable", sans-serif',
    mono: '"Google Sans Code Variable", monospace', // times, file extensions, technical details only
    rond: '100', // Google Sans Flex roundness axis (0–100): fully round = friendlier
  },

  weight: { light: '300', regular: '400', medium: '500', semibold: '600', bold: '700', heavy: '800' },

  /** Font sizes. Body never below 1rem. */
  type: {
    displayXl: 'clamp(2.25rem, 5.5vw, 3rem)',
    displayMd: '1.25rem',
    h2: '1.375rem',
    title: '1.375rem',
    body: '1.125rem',
    small: '1rem',
    label: '0.9375rem',
    code: '0.9375rem',
  },

  leading: { tight: '1.1', title: '1.3', body: '1.55' },

  tracking: { display: '-0.01em' },

  /** 4px base. */
  space: { 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '24px', 6: '32px', 7: '48px', 8: '64px', 9: '96px' },

  /** Soft corners, max 16px (DESIGN.md §4). Session 16 (Design v3: Flat): `pill` is the one exception, for buttons only. */
  radius: { none: '0', sm: '12px', md: '16px', pill: '999px' },

  border: { hair: '1px', mid: '1.5px', strong: '2px', accent: '4px' },

  size: {
    tap: '44px',
    btn: '48px',
    tapLg: '56px',
    checkbox: '32px',
    icon: '24px',
    iconLg: '36px',
    content: '44rem',
    measure: '66ch',
    page: '72rem',
  },

  motion: {
    fast: '120ms',
    stamp: '200ms',
    hover: '200ms', // Session 19: note cards grow and straighten on hover / focus (ease-out)
    ease: 'cubic-bezier(.2,.8,.2,1)',
  },
} as const

