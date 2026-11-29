/**
 * Design-system guard rails (.brain/DESIGN.md §8). Fails the build on AI-slop tells
 * and on any color defined outside src/ui/tokens.ts.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LANGUAGES, messages } from '../src/i18n/messages'
import { rawPlans } from '../src/plans'
import { rawFixits } from '../src/fixits'
import { CONTRAST_PAIRS, contrast } from '../src/ui/contrast'
import { tokens } from '../src/ui/tokens'

const SRC = join(__dirname, '..', 'src')
const TOKENS_FILE = 'ui/tokens.ts'

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
}
const code = walk(SRC)
  .filter((p) => /\.(ts|tsx|css)$/.test(p))
  .map((p) => ({ file: relative(SRC, p), text: readFileSync(p, 'utf8') }))

/** Returns "file:line  match" for every hit. */
function scan(re: RegExp, files = code) {
  const hits: string[] = []
  for (const { file, text } of files)
    text.split('\n').forEach((line, i) => {
      const m = line.match(re)
      if (m) hits.push(`${file}:${i + 1}  ${m[0]}`)
    })
  return hits
}

const notTokens = code.filter((f) => f.file !== TOKENS_FILE)

describe('colors live only in tokens.ts', () => {
  it('no hex colors elsewhere', () => expect(scan(/#[0-9a-fA-F]{3,8}(?![\w-])/, notTokens)).toEqual([]))
  it('no rgb()/hsl()/oklch() elsewhere', () => expect(scan(/\b(rgba?|hsla?|oklch|oklab|lab|lch)\(/, notTokens)).toEqual([]))
  it('no named CSS colors in styles', () =>
    expect(scan(/:\s*(white|black|red|orange|purple|violet|indigo|blue|green|gray|grey)\b/, notTokens.filter((f) => f.file.endsWith('.css')))).toEqual([]))
})

describe('banned visual effects', () => {
  // Session 20: the /welcome breathing bloom is the one exception (tested below).
  it('no gradients', () => expect(scan(/gradient\(/i, code.filter((f) => f.file !== 'welcome/bloom.css'))).toEqual([]))
  it('no blur / glassmorphism', () => expect(scan(/backdrop-filter|blur\(/i)).toEqual([]))
  it('no shadows or glows', () => expect(scan(/(box|text)-shadow|drop-shadow/i)).toEqual([]))
  it('no banned fonts', () => expect(scan(/\b(Inter|Roboto|Poppins|Space Grotesk|system-ui|-apple-system|Segoe UI)\b/)).toEqual([]))
})

describe('tokens', () => {
  const tintHexes = Object.values(tokens.tint).flatMap((t) => Object.entries(t).flatMap(([k, v]) => [[`${k}.bg`, v.bg], [`${k}.ink`, v.ink]] as [string, string][]))
  const hexes = [...Object.values(tokens.color).flatMap((p) => Object.entries(p)), ...tintHexes]
  const hue = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min
    if (d === 0) return { h: 0, s: 0 }
    const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    const l = (max + min) / 2
    return { h: (h * 60 + 360) % 360, s: d / (1 - Math.abs(2 * l - 1)) }
  }
  it('no purple / violet / indigo', () => {
    const bad = hexes.filter(([, v]) => {
      const { h, s } = hue(v)
      return s > 0.15 && h >= 230 && h <= 320
    })
    expect(bad).toEqual([])
  })
  // Session 10: red and orange mean danger ("Something's wrong", "Avoid"), so no tint may use them.
  it('no red or orange incident tint (hue 330–45° with colour)', () => {
    const bad = tintHexes.filter(([, v]) => {
      const { h, s } = hue(v)
      return s > 0.2 && (h >= 330 || h <= 45)
    })
    expect(bad).toEqual([])
  })
  // Session 9: soft corners allowed, up to 16px (was 4px in design v1).
  // Session 16 (Design v3: Flat): the pill radius is the one exception, and only on buttons and pills.
  it('radius never above 16px, except the button pill', () => {
    for (const [k, v] of Object.entries(tokens.radius)) if (k !== 'pill') expect(parseFloat(v)).toBeLessThanOrEqual(16)
  })
  for (const [name, palette] of Object.entries(tokens.color))
    for (const p of CONTRAST_PAIRS)
      it(`${name}: ${p.fg} on ${p.bg} ≥ ${p.min}:1`, () => expect(contrast(palette[p.fg], palette[p.bg])).toBeGreaterThanOrEqual(p.min))
})

describe('incident tints (Session 9): text, muted text and icon ink ≥ 4.5:1 on every tint', () => {
  for (const theme of ['paper', 'ink'] as const)
    for (const [k, tint] of Object.entries(tokens.tint[theme]))
      it(`${theme}: ${k}`, () => {
        const c = tokens.color[theme]
        for (const fg of [c.text, c.textMuted, tint.ink]) expect(contrast(fg, tint.bg)).toBeGreaterThanOrEqual(4.5)
      })
})

describe('copy', () => {
  const BUZZ = /\b(seamless(ly)?|unlock|supercharge|revolutioni[sz]e|empower|effortless(ly)?|game-?changer|next-gen|cutting-edge|leverage|synergy)\b/i
  const strings = [
    ...LANGUAGES.flatMap((l) => Object.entries(messages[l]).map(([k, v]) => [`i18n/${l}:${k}`, v])),
    ...Object.entries(rawPlans).flatMap(([l, byId]) => Object.entries(byId).map(([id, p]) => [`plans/${l}/${id}`, JSON.stringify(p)])),
    ...Object.entries(rawFixits).flatMap(([l, byId]) => Object.entries(byId).map(([id, p]) => [`fixits/${l}/${id}`, JSON.stringify(p)])),
  ]
  // UI strings only: plan content may use these words literally ("unlock files").
  it('no buzzwords in UI copy', () =>
    expect(strings.filter(([k, v]) => k.startsWith('i18n/') && BUZZ.test(v)).map(([k]) => k)).toEqual([]))
  it('no em dashes', () => expect(strings.filter(([, v]) => v.includes('—')).map(([k]) => k)).toEqual([]))
  it('no emoji', () => expect(strings.filter(([, v]) => /\p{Extended_Pictographic}/u.test(v)).map(([k]) => k)).toEqual([]))
  it('no exclamation marks', () => expect(strings.filter(([, v]) => v.includes('!')).map(([k]) => k)).toEqual([]))
  // Session 9: arrows as text pull the font's math/symbols subset, which is not precached (offline error).
  it('no arrow characters in copy (use lucide icons)', () =>
    expect(strings.filter(([, v]) => /[←→↗↑↓]/.test(v)).map(([k]) => k)).toEqual([]))
  it('no arrow characters in JSX text (use lucide icons)', () =>
    expect(scan(/>[^<>{}]*[←→↗↑↓][^<>{}]*</, code.filter((f) => f.file.endsWith('.tsx')))).toEqual([]))
})

// ---- Session 11 ----
const css = readFileSync(join(SRC, 'ui', 'styles.css'), 'utf8')
/** The declarations of one CSS rule, by its exact selector (first match). */
function rule(selector: string): string {
  const i = css.indexOf(`\n${selector} {`)
  if (i < 0) throw new Error(`no rule ${selector}`)
  return css.slice(i, css.indexOf('}', i))
}
/** CIE76 ΔE between two hex colours (same formula as Session 10's measurements). */
function deltaE(a: string, b: string): number {
  const lab = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
    const x = f((0.4124 * r + 0.3576 * g + 0.1805 * bl) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * bl), z = f((0.0193 * r + 0.1192 * g + 0.9505 * bl) / 1.08883)
    return [116 * y - 16, 500 * (x - y), 200 * (y - z)]
  }
  const [p, q] = [lab(a), lab(b)]
  return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
}

// ---- Session 16: Design v3, Flat ----
const welcomeCss = readFileSync(join(SRC, 'welcome', 'welcome.css'), 'utf8')
/** Every innermost CSS rule as { sel, body }, comments removed. */
function rules(text: string) {
  return [...text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2] }))
}
// Session 18b/19: the shared logo and How it works styles are checked by the same rules.
const howCss = readFileSync(join(SRC, 'ui', 'howitworks.css'), 'utf8')
const bloomCss = readFileSync(join(SRC, 'welcome', 'bloom.css'), 'utf8')
const allRules = [...rules(css), ...rules(welcomeCss), ...rules(readFileSync(join(SRC, 'ui', 'logo.css'), 'utf8')), ...rules(howCss), ...rules(bloomCss)]
/**
 * The only places a filled background is allowed (Design v3 rule 3). Anything not listed
 * (a tinted card, a grey section panel, a coloured status box) fails.
 */
const FILLS: Record<string, RegExp> = {
  'var(--color-bg)': /./, // the page colour itself: body, inputs, menus, the preview box
  transparent: /./,
  none: /./,
  currentColor: /^\.chip__dot$/,
  'var(--color-primary)': /btn|w-skip/, // filled main buttons
  'var(--color-brand-soft)': /toggle button\[aria-pressed|w-lang a\[aria-current/, // Session 18: selected EN/FR (powder blue)
  'var(--color-accent)': /^\.btn-mayday$|^\.w-help$/, // "Something's wrong", nothing else
  'var(--color-avoid-bg)': /^\.donot$|^\.fixit__attack$/, // Avoid and the attack warning
  'var(--color-bg2)': /:hover|^\.log__confirm$|^\.preview$|^\.demo-banner$|^\.thumb--empty$|^\.lab__pre$/, // hover, confirm steps, the demo line
  'var(--color-info-bg)': /^\.update__inner$/, // New version ready
  'var(--color-warn-bg)': /^\.pack__retry$/, // an error with a retry
  'var(--color-ok)': /^\.progress__seg--done$|input:checked \+ \.check__box$/, // progress and the tick
  'var(--color-rule)': /^\.progress__seg$/,
  'var(--color-text)': /^\.sg__bar$|^\.sheet::backdrop$/,
  'var(--color-note-bg)': /^\.how__card$/, // Session 19: the pinned How it works note cards, the one allowed box
  // Session 20: the /welcome bloom art (petals and a faint halo), the one allowed gradient.
  'radial-gradient(circle at 50% 0%, var(--color-bloom1), var(--color-bloom2), var(--color-bloom3))': /^\.bloom__petal$/,
  'radial-gradient(circle, var(--color-brand-soft), transparent 62%)': /^\.bloom__glow$/,
}

describe('Session 16 (Design v3: Flat): one plain background, tints only on icons', () => {
  it('no background anywhere uses an incident tint (--tone or --tint-*)', () => {
    const bad = allRules.filter((r) => /background[^;]*var\(--(tone|tint-)/.test(r.body)).map((r) => r.sel)
    expect(bad).toEqual([])
  })
  it('a filled background is used only on an allowed element (Avoid, errors, inputs, preview, confirm, banners, buttons)', () => {
    const bad: string[] = []
    for (const r of allRules)
      for (const m of r.body.matchAll(/background(?:-color)?:\s*([^;]+);/g)) {
        const allowed = FILLS[m[1].trim()]
        if (!allowed || !allowed.test(r.sel)) bad.push(`${r.sel} → ${m[1].trim()}`)
      }
    expect(bad).toEqual([])
  })
  it('incident colours are only ever the colour of an icon', () => {
    const bad = allRules.filter((r) => /var\(--(tone-ink|tint-[\w-]+-ink)/.test(r.body) && !/--tone-ink: var/.test(r.body) && !/icon|svg/.test(r.sel)).map((r) => r.sel)
    expect(bad).toEqual([])
    for (const sel of ['.plan__icon', '.tile__icon', '.openinc__icon']) expect(rule(sel)).toMatch(/color: var\(--tone-ink/)
  })
  it('the plan page, the tiles and the open incident row have no fill; the plan still carries its incident through data-tone', () => {
    expect(rule('.plan')).not.toMatch(/background/)
    expect(rule('.tile')).toMatch(/background: transparent/)
    expect(rule('.openinc__link')).not.toMatch(/background|warn/)
    expect(readFileSync(join(SRC, 'features', 'incident', 'IncidentView.tsx'), 'utf8')).toMatch(/tone=\{plan\.incident\}/)
    const open = readFileSync(join(SRC, 'features', 'log', 'OpenIncidents.tsx'), 'utf8')
    expect(open).toMatch(/data-tone=\{r\.incident\}/)
    expect(open).toMatch(/INCIDENT_ICON\[r\.incident\]/)
  })
  it('secondary buttons are outlined pills, the main action is filled', () => {
    expect(rule('.btn')).toMatch(/border: var\(--border-hair\) solid var\(--color-rule-strong\)/)
    expect(rule('.btn')).toMatch(/border-radius: var\(--radius-pill\)/)
    expect(rule('.btn')).toMatch(/background: transparent/)
    expect(rule('.btn--strong:not(:disabled)')).toMatch(/background: var\(--color-primary\)/)
  })
  it('the pill radius is only used on buttons, pills and toggles', () => {
    const bad = allRules.filter((r) => /--radius-pill/.test(r.body) && !/btn|check$|toggle|chip|badge|ready__state|openinc__go|w-help|w-lang|w-link/.test(r.sel)).map((r) => r.sel)
    expect(bad).toEqual([])
  })
  for (const theme of ['paper', 'ink'] as const)
    it(`${theme}: the "Avoid" box is still clearly apart from the page (fill ΔE ≥ 5, accent bar ≥ 3:1, text ≥ 4.5:1)`, () => {
      const c = tokens.color[theme]
      expect(rule('.donot')).toMatch(/background: var\(--color-avoid-bg\)/)
      expect(rule('.donot')).toMatch(/border-left: var\(--border-accent\) solid var\(--color-accent\)/)
      expect(deltaE(c.avoidBg, c.bg)).toBeGreaterThanOrEqual(5)
      expect(contrast(c.accent, c.bg)).toBeGreaterThanOrEqual(3)
      expect(contrast(c.text, c.avoidBg)).toBeGreaterThanOrEqual(4.5)
      // The Avoid colour is still not an incident colour.
      for (const t of Object.values(tokens.tint[theme])) expect(deltaE(t.ink, c.accent)).toBeGreaterThanOrEqual(30)
    })
})

describe('Session 11: progress reads "0 of 16 done", the current step is never filled', () => {
  it('no zero padding, plain "of" / "sur"', () => {
    expect(messages.en['plan.progress']).toBe('{done} of {total} done')
    expect(messages.fr['plan.progress']).toBe('{done} sur {total} faites')
    expect(readFileSync(join(SRC, 'features', 'incident', 'PlanView.tsx'), 'utf8')).not.toMatch(/padStart/)
  })
  it('current segment: outline in text colour on the empty background', () => {
    const cur = rule('.progress__seg--current')
    expect(cur).toMatch(/background: var\(--color-bg\)/)
    expect(cur).toMatch(/outline: .* var\(--color-text\)/)
  })
  it('buttons never underline on hover (text links do)', () => {
    expect(rule('.btn--strong:hover:not(:disabled)')).not.toMatch(/underline/)
    expect(rule('.btn:hover:not(:disabled)')).not.toMatch(/underline/)
  })
})

// ---- Session 18: palette powder blue / white / racing orange ----
const hsl = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2
  if (d === 0) return { h: 0, s: 0, l }
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s: d / (1 - Math.abs(2 * l - 1)), l }
}
const DANGER = ['accent', 'accentText', 'avoidBg'] as const

describe('Session 18: powder blue, white, racing orange', () => {
  it("J's three colours are in the palette", () => {
    for (const theme of ['paper', 'ink'] as const) {
      expect(tokens.color[theme].accent.toLowerCase()).toBe('#f45b0b')
      expect(tokens.color[theme].brandSoft.toLowerCase()).toBe('#a8c9c8')
    }
    expect(tokens.color.paper.bg).toBe('#ffffff')
    expect(tokens.color.ink.brand.toLowerCase()).toBe('#a8c9c8') // powder blue directly on dark
  })
  it('powder blue is never text on white (1.77:1): light uses its dark teal, ≥ 4.5:1', () => {
    expect(contrast(tokens.color.paper.brandSoft, '#ffffff')).toBeLessThan(3)
    expect(contrast(tokens.color.paper.brand, tokens.color.paper.bg)).toBeGreaterThanOrEqual(4.5)
    expect(hsl(tokens.color.paper.brand).h).toBeGreaterThan(170) // same family as #A8C9C8 (hue 178)
    expect(hsl(tokens.color.paper.brand).h).toBeLessThan(186)
  })
  it('white on orange fails AA, so text on orange is dark', () => {
    expect(contrast('#ffffff', tokens.color.paper.accent)).toBeLessThan(4.5)
    for (const theme of ['paper', 'ink'] as const) expect(contrast(tokens.color[theme].onAccent, tokens.color[theme].accent)).toBeGreaterThanOrEqual(4.5)
  })
  for (const theme of ['paper', 'ink'] as const)
    it(`${theme}: no warm or brown colour left outside the danger tokens (hue 0–60° with colour)`, () => {
      const bad = Object.entries(tokens.color[theme]).filter(([k, v]) => {
        if ((DANGER as readonly string[]).includes(k)) return false
        const { h, s } = hsl(v)
        return s > 0.05 && h <= 60
      })
      expect(bad).toEqual([])
    })
  for (const theme of ['paper', 'ink'] as const)
    it(`${theme}: neutrals are cool (grey, or blue-green hue 150–230°)`, () => {
      for (const k of ['bg', 'bg2', 'surface', 'rule', 'text', 'textMuted'] as const) {
        const { h, s } = hsl(tokens.color[theme][k])
        if (s > 0.05) {
          expect(h, k).toBeGreaterThanOrEqual(150)
          expect(h, k).toBeLessThanOrEqual(230)
        }
      }
    })
  it('orange is only on the danger elements ("Something\'s wrong", Avoid, the attack warning)', () => {
    const ALLOWED = /^(\.btn-mayday(:hover)?|\.donot|\.donot__label|\.printplans__donot|\.fixit__attack|\.w-help(:hover)?)$/
    const bad = allRules.filter((r) => /var\(--color-(accent|accent-text|avoid-bg|on-accent)\)/.test(r.body) && !ALLOWED.test(r.sel)).map((r) => r.sel)
    expect(bad).toEqual([])
    // Session 18b: the lighthouse replaced public/logo.svg; no orange in it (tests/brand.test.ts covers every file).
    expect(readFileSync(join(__dirname, '..', 'public', 'favicon.svg'), 'utf8').toLowerCase()).not.toContain('#f45b0b')
  })
  it('one colour for all incident icons: the brand (teal in light, powder blue in dark)', () => {
    for (const theme of ['paper', 'ink'] as const)
      for (const t of Object.values(tokens.tint[theme])) expect(t.ink).toBe(tokens.color[theme].brand)
  })
  it('plain links, focus, the current page and pill borders use the brand', () => {
    expect(rule('a:not([class])')).toMatch(/color: var\(--color-brand\)/)
    expect(rule(".topbar__nav a[aria-current='page']")).toMatch(/text-decoration-color: var\(--color-brand\)/)
    for (const theme of ['paper', 'ink'] as const) {
      expect(tokens.color[theme].focus).toBe(tokens.color[theme].brand)
      expect(tokens.color[theme].ruleStrong).toBe(tokens.color[theme].brand)
    }
  })
})

// ---- Session 19: How it works, pinned note cards ----
describe('Session 19: How it works note cards (the one allowed box, tilt and dashed line)', () => {
  const how = rules(howCss)
  const find = (sel: string) => how.filter((r) => r.sel === sel).map((r) => r.body).join('\n')
  it('white note card (surface in dark), 1px divider border, 16px radius, no shadow', () => {
    const card = find('.how__card')
    expect(card).toMatch(/background: var\(--color-note-bg\)/)
    expect(card).toMatch(/border: var\(--border-hair\) solid var\(--color-rule\)/)
    expect(card).toMatch(/border-radius: var\(--radius-md\)/)
    expect(tokens.radius.md).toBe('16px')
    expect(tokens.color.paper.noteBg).toBe('#ffffff')
    expect(tokens.color.ink.noteBg).toBe(tokens.color.ink.surface)
    expect(howCss.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/shadow|gradient|accent|purple|Comic/i)
  })
  it('pin and number in the brand colour, sentence muted, card at least 44px', () => {
    expect(find('.how__pin')).toMatch(/color: var\(--color-brand\)/)
    expect(find('.how__num')).toMatch(/color: var\(--color-brand\)/)
    expect(find('.how__num')).toMatch(/font-size: 2rem/)
    expect(find('.how__text')).toMatch(/color: var\(--color-text-muted\)/)
    expect(find('.how__card')).toMatch(/min-height: var\(--size-tap\)/)
  })
  it('dashed path in powder blue (light) / powder blue on the dark page; static (no animation)', () => {
    expect(find('.how__path path')).toMatch(/stroke: var\(--color-brand-soft\)/)
    expect(find('.how__path path')).toMatch(/stroke-dasharray/)
    expect(contrast(tokens.color.ink.brandSoft, tokens.color.ink.bg)).toBeGreaterThanOrEqual(3)
    expect(howCss).not.toMatch(/animation|@keyframes/)
  })
  it('a tilt and a dashed line appear nowhere else', () => {
    const others = allRules.filter((r) => !/^\.how/.test(r.sel))
    expect(others.filter((r) => /dashed|stroke-dasharray/.test(r.body)).map((r) => r.sel)).toEqual([])
    // The only other rotate is the check mark drawn at 45deg.
    expect(others.filter((r) => /rotate\((?!45deg)/.test(r.body)).map((r) => r.sel)).toEqual([])
  })
  it('tilt ±2deg only from 641px and only with prefers-reduced-motion: no-preference; hover only where hover exists', () => {
    const tiltBlock = howCss.slice(howCss.indexOf('@media (min-width: 641px) and (prefers-reduced-motion: no-preference) {'))
    expect(tiltBlock).toMatch(/transform: rotate\(-2deg\)/)
    expect(tiltBlock).toMatch(/:nth-child\(even\) \.how__card \{\n    transform: rotate\(2deg\)/)
    const outside = howCss.slice(0, howCss.indexOf('@media (min-width: 641px)'))
    expect(outside).not.toMatch(/transform|scale/)
    expect(howCss).toMatch(/@media \(min-width: 641px\) and \(prefers-reduced-motion: no-preference\) and \(hover: hover\) \{\n  \.how__item \.how__card:hover \{\n    z-index: 2;\n    transform: scale\(1\.05\) rotate\(0deg\);/)
    expect(tiltBlock).toMatch(/\.how__item \.how__card:focus-visible \{\n    z-index: 2;\n    transform: scale\(1\.05\) rotate\(0deg\);/)
    expect(tokens.motion.hover).toBe('200ms')
    expect(howCss).toMatch(/transform var\(--motion-hover\) ease-out/)
  })
  it('reduced motion or touch: only the border turns brand on hover and focus', () => {
    expect(find('.how__card:hover,\n.how__card:focus-visible'.replace(/\n/, ' '))).toMatch(/border-color: var\(--color-brand\)/)
  })
  it('phones: one column, no path, a short dashed line between cards', () => {
    const phone = howCss.slice(howCss.indexOf('@media (max-width: 640px)'))
    expect(phone).toMatch(/\.how__path \{\n    display: none;/)
    expect(phone).toMatch(/\.how__item \{\n    width: 100%;/)
    expect(phone).toMatch(/border-left: var\(--border-strong\) dashed var\(--color-brand-soft\)/)
  })
  it('each card is one link with an h3; the section heading is an h2 on Home and /welcome', () => {
    const c = readFileSync(join(SRC, 'ui', 'HowItWorks.tsx'), 'utf8')
    expect(c).toMatch(/<a className="how__card" href=\{href\[s\]\}/)
    expect(c).toMatch(/<h3 className="how__title">/)
    expect(c).toMatch(/<Pin className="how__pin" aria-hidden="true"/)
    const home = readFileSync(join(SRC, 'features', 'home', 'Home.tsx'), 'utf8')
    expect(home).toMatch(/<h2 id="how-title" className="mono home__tiles-title">\s*\{t\('how\.title'\)\}/)
    expect(home).toMatch(/href=\{\{ ready: '#\/ready', incident: '#\/incidents', online: '#\/incidents' \}\}/)
    // Below the incident list and everyday IT: nothing new above "Something's wrong".
    expect(home.indexOf('<HowItWorks')).toBeGreaterThan(home.indexOf('<FixitTiles small />'))
  })
  it('EN and FR copy', () => {
    expect([1, 2, 3].map((i) => messages.en[`how.${['ready', 'incident', 'online'][i - 1]}.title` as keyof typeof messages.en])).toEqual(['Get ready', 'Something happens', 'Back online'])
    expect(messages.en['how.ready.text']).toBe('Add your contacts and save the offline pack on a calm day.')
    expect(messages.en['how.incident.text']).toBe('Follow the plan step by step, even with no internet.')
    expect(messages.en['how.online.text']).toBe('Get your report and messages for your bank, insurer, staff and customers.')
    expect(messages.fr['how.ready.title']).toBe(messages.fr['nav.ready'])
    expect(messages.fr['how.online.title']).toBe(messages.fr['online.title'])
  })
})

// ---- Session 20: the /welcome breathing bloom ----
describe('Session 20: breathing bloom, /welcome hero only', () => {
  const bloomRules = rules(bloomCss)
  const find = (sel: string) => bloomRules.filter((r) => r.sel === sel).map((r) => r.body).join('\n')
  const welcome = readFileSync(join(SRC, 'welcome', 'Welcome.tsx'), 'utf8')
  const comp = readFileSync(join(SRC, 'welcome', 'BreathBloom.tsx'), 'utf8')
  it('the gradient exception is only the petals and the halo, in palette tokens', () => {
    expect(bloomRules.filter((r) => /gradient\(/.test(r.body)).map((r) => r.sel)).toEqual(['.bloom__glow', '.bloom__petal'])
    expect(allRules.filter((r) => !/^\.bloom/.test(r.sel) && /gradient\(/.test(r.body))).toEqual([])
    expect(bloomCss.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/accent|oklch|#|rgb/)
  })
  it('light: white → powder blue → teal, multiply; dark: deep teal → teal → powder blue, lighten', () => {
    expect([tokens.color.paper.bloom1, tokens.color.paper.bloom2, tokens.color.paper.bloom3].map((x) => x.toLowerCase())).toEqual(['#ffffff', '#a8c9c8', '#2f6b69'])
    expect([tokens.color.ink.bloom1, tokens.color.ink.bloom2, tokens.color.ink.bloom3].map((x) => x.toLowerCase())).toEqual(['#0f1a1a', '#2f6b69', '#a8c9c8'])
    expect(bloomCss).toMatch(/:root,\n\[data-theme='light'\] \{\n  --bloom-blend: multiply;/)
    expect(bloomCss).toMatch(/@media \(prefers-color-scheme: dark\) \{\n  :root:not\(\[data-theme='light'\]\) \{\n    --bloom-blend: lighten;/)
    expect(bloomCss).toMatch(/\[data-theme='dark'\] \{\n  --bloom-blend: lighten;/)
    expect(find('.bloom__petal')).toMatch(/mix-blend-mode: var\(--bloom-blend\)/)
  })
  it('petal colours are teal only: no blue, purple or orange (hue 170–190° where coloured)', () => {
    for (const t of ['paper', 'ink'] as const)
      for (const k of ['bloom1', 'bloom2', 'bloom3'] as const) {
        const { h, s } = hsl(tokens.color[t][k])
        if (s > 0.05) {
          expect(h, `${t}.${k}`).toBeGreaterThanOrEqual(170)
          expect(h, `${t}.${k}`).toBeLessThanOrEqual(190)
        }
      }
  })
  it('glow lowered (0.15, was 0.35)', () => expect(comp).toMatch(/const GLOW = 0\.15/))
  it('words: sentence case, Google Sans Flex, not mono or uppercase; on a page-colour patch; hidden from screen readers', () => {
    const w = find('.bloom__word')
    expect(w).toMatch(/font-family: var\(--font-display\)/)
    expect(w).not.toMatch(/mono|uppercase|letter-spacing/)
    expect(w).toMatch(/background: var\(--color-bg\);\n  color: var\(--color-text\)/)
    expect(contrast(tokens.color.paper.text, tokens.color.paper.bg)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(tokens.color.ink.text, tokens.color.ink.bg)).toBeGreaterThanOrEqual(4.5)
    expect(comp).toMatch(/<div className="bloom__guide" aria-hidden="true">/)
    expect(comp).not.toMatch(/aria-live/)
  })
  it('no hint line, no "Pinned" word, no Tailwind classes', () => {
    expect(comp.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*/g, '')).not.toMatch(/hint|Pinned|tracking-|font-mono|absolute inset/)
  })
  it('reduced motion: a still flower, no loop, no words', () => {
    expect(comp).toMatch(/matchMedia\('\(prefers-reduced-motion: reduce\)'\)/)
    expect(comp).toMatch(/if \(mq\.matches\) \{\n        cancelAnimationFrame\(raf\)/)
    expect(comp).toMatch(/draw\(STILL\)/)
    expect(bloomCss).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\n  \.bloom__word \{\n    display: none;/)
  })
  it('pauses off-screen and in a hidden tab; touch keeps scrolling', () => {
    expect(comp).toMatch(/new IntersectionObserver/)
    expect(comp).toMatch(/if \(onScreen && !document\.hidden && !reducedRef\.current\) raf = requestAnimationFrame\(frame\)/)
    expect(comp).toMatch(/document\.addEventListener\('visibilitychange', wake\)/)
    expect(comp).toMatch(/if \(e\.pointerType === 'touch'/)
    expect(find('.bloom')).toMatch(/touch-action: auto/)
  })
  it('only on /welcome, after the text (never behind it); not in the app', () => {
    expect(welcome.indexOf('<BreathBloom')).toBeGreaterThan(welcome.indexOf('<div className="w-hero__text">'))
    for (const f of walk(join(SRC)).filter((p) => /\.tsx?$/.test(p) && !p.includes(`${join('src', 'welcome')}`))) expect(readFileSync(f, 'utf8'), f).not.toMatch(/BreathBloom|bloom\.css/)
    expect(find('.bloom')).toMatch(/position: relative/)
    expect(find('.bloom')).not.toMatch(/position: absolute|z-index/)
  })
  it('the headline is readable (text on the page ≥ 4.5:1 in both themes)', () => {
    const h1 = rules(welcomeCss).find((r) => r.sel === '.w-hero h1')!.body
    expect(h1).not.toMatch(/color:/) // inherits the body text colour
    expect(rules(welcomeCss).find((r) => r.sel === 'body')!.body).toMatch(/background: var\(--color-bg\);\n  color: var\(--color-text\)/)
    for (const t of ['paper', 'ink'] as const) expect(contrast(tokens.color[t].text, tokens.color[t].bg)).toBeGreaterThanOrEqual(4.5)
  })
})

