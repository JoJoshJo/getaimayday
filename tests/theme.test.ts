/**
 * Session 17: light / dark switch. Match device (default), Light, Dark; saved on the device;
 * applied before the first paint by public/theme.js (external, CSP unchanged) on every page.
 * The browser side (reload keeps the choice, Match device follows the system, /welcome,
 * phones) is checked in real Chrome by scratchpad/pw/theme17.mjs.
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { runInNewContext } from 'node:vm'
import { afterEach, describe, expect, it } from 'vitest'
import { messages } from '../src/i18n/messages'
import { tokensCss } from '../src/ui/applyTokens'
import { applyTheme, getTheme, setTheme, THEME_KEY, THEMES } from '../src/ui/theme'
import { tokens } from '../src/ui/tokens'

const ROOT = join(__dirname, '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const PAGES = ['app/index.html', 'index.html', 'fr/index.html'] // Session 22: app at /app/, welcome at / and /fr/

/** A tiny <html> element and localStorage, enough for theme.js and theme.ts. */
function fakeDom(stored: Record<string, string> = {}, blocked = false) {
  const attrs: Record<string, string> = {}
  const root = {
    setAttribute: (k: string, v: string) => void (attrs[k] = v),
    removeAttribute: (k: string) => void delete attrs[k],
    getAttribute: (k: string) => attrs[k] ?? null,
  }
  const store = { ...stored }
  const localStorage = {
    getItem: (k: string) => {
      if (blocked) throw new Error('SecurityError')
      return store[k] ?? null
    },
    setItem: (k: string, v: string) => {
      if (blocked) throw new Error('SecurityError')
      store[k] = v
    },
    removeItem: (k: string) => {
      if (blocked) throw new Error('SecurityError')
      delete store[k]
    },
  }
  return { attrs, root, store, localStorage, document: { documentElement: root } }
}

describe('public/theme.js: the saved choice is applied before the first paint', () => {
  const src = read('public/theme.js')
  const run = (stored: Record<string, string>, blocked = false) => {
    const d = fakeDom(stored, blocked)
    runInNewContext(src, { localStorage: d.localStorage, document: d.document })
    return d.attrs['data-theme'] ?? null
  }
  it('Dark and Light saved → data-theme on <html>', () => {
    expect(run({ [THEME_KEY]: 'dark' })).toBe('dark')
    expect(run({ [THEME_KEY]: 'light' })).toBe('light')
  })
  it('nothing saved, or anything else → no data-theme (Match device)', () => {
    expect(run({})).toBeNull()
    expect(run({ [THEME_KEY]: 'purple' })).toBeNull()
  })
  it('storage blocked → no error, follows the device', () => expect(run({}, true)).toBeNull())
  it('same storage key as src/ui/theme.ts', () => {
    expect(THEME_KEY).toBe('aimayday.theme')
    expect(src).toContain(`'${THEME_KEY}'`)
    expect(THEMES).toEqual(['device', 'light', 'dark'])
  })
})

describe('every page loads it first, as an external script (CSP unchanged)', () => {
  for (const p of PAGES)
    it(p, () => {
      const html = read(p)
      const head = html.slice(0, html.indexOf('</head>'))
      expect(head).toContain('<script src="/theme.js"></script>')
      // First script on the page, before the stylesheet and app scripts Vite adds. Session 22: on
      // the front door (/) the tiny old-link forward runs just before it (it may leave the page).
      const first = p === 'index.html' ? '<script src="/forward.js">' : '<script src="/theme.js">'
      expect(html.indexOf('<script')).toBe(html.indexOf(first))
      expect(html.indexOf('<script src="/theme.js">')).toBeLessThan(html.indexOf('<script type="module"'))
      // No inline script anywhere: every <script> has a src.
      expect(html.match(/<script(?![^>]*\ssrc=)[^>]*>/g)).toBeNull()
    })
  it('the CSP still allows only self scripts, no unsafe-inline', () => {
    const fb = JSON.parse(read('firebase.json'))
    const csp = fb.hosting.headers.find((h: { source: string }) => h.source === '**').headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value as string
    const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src'))!
    expect(scriptSrc).toContain("'self'")
    expect(scriptSrc).not.toMatch(/unsafe-inline|unsafe-eval|nonce-|sha256-/)
  })
})

describe('src/ui/theme.ts: choose, save, apply', () => {
  const g = globalThis as unknown as { localStorage?: unknown; document?: unknown }
  afterEach(() => {
    delete g.localStorage
    delete g.document
  })
  const install = (stored: Record<string, string> = {}, blocked = false) => {
    const d = fakeDom(stored, blocked)
    g.localStorage = d.localStorage
    g.document = d.document
    return d
  }
  it('default is Match device', () => {
    install()
    expect(getTheme()).toBe('device')
  })
  it('Light / Dark are saved and put on <html>; Match device removes both', () => {
    const d = install()
    setTheme('dark')
    expect(d.store[THEME_KEY]).toBe('dark')
    expect(d.attrs['data-theme']).toBe('dark')
    expect(getTheme()).toBe('dark')
    setTheme('light')
    expect(d.attrs['data-theme']).toBe('light')
    setTheme('device')
    expect(d.store[THEME_KEY]).toBeUndefined()
    expect(d.attrs['data-theme']).toBeUndefined()
  })
  it('storage blocked: no error, the choice still applies to the page', () => {
    const d = install({}, true)
    expect(getTheme()).toBe('device')
    expect(() => setTheme('dark')).not.toThrow()
    expect(d.attrs['data-theme']).toBe('dark')
  })
  it('applyTheme on a given root', () => {
    const d = fakeDom()
    applyTheme('light', d.root as unknown as HTMLElement)
    expect(d.attrs['data-theme']).toBe('light')
    applyTheme('device', d.root as unknown as HTMLElement)
    expect(d.attrs['data-theme']).toBeUndefined()
  })
})

describe('tokens: data-theme forces a theme, Match device follows prefers-color-scheme', () => {
  const css = tokensCss()
  it('the device setting is the fallback when no data-theme is set', () =>
    expect(css).toContain('@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {'))
  it('data-theme="dark" and "light" each carry their full palette', () => {
    const block = (sel: string) => css.slice(css.indexOf(`${sel} {`), css.indexOf('}', css.indexOf(`${sel} {`)))
    expect(block('[data-theme="dark"]')).toContain(`--color-bg: ${tokens.color.ink.bg};`)
    expect(block('[data-theme="dark"]')).toContain('color-scheme: dark')
    expect(block('\n[data-theme="light"]')).toContain(`--color-bg: ${tokens.color.paper.bg};`)
  })
  // A fingerprint of every colour and tint in both themes. Changing a colour must be a deliberate
  // edit here. Session 17: taken before the switch (no value changed). Session 18: new palette
  // (powder blue / white / racing orange), deliberately updated. Session 18b: + logoBeam (lighthouse beams). Session 19: + noteBg (How it works cards). Session 20: + bloom1-3 (/welcome bloom).
  it('no colour token value changed by accident', () =>
    expect(createHash('sha256').update(JSON.stringify({ c: tokens.color, t: tokens.tint })).digest('hex')).toBe('8b0a7cdb2e66b138709798e0e4c0be2b60a59a106df3c2b5858c1742540e64f6'))
})

describe('the control', () => {
  it('top bar icon from 641px, the same options inside More on phones', () => {
    const app = read('src/App.tsx')
    expect(app).toMatch(/<LangToggle \/>\n\s*<ThemeSwitch \/>/)
    expect(app).toMatch(/<ThemeList \/>\n\s*<\/ul>/)
    const css = read('src/ui/styles.css')
    expect(css).toMatch(/@media \(max-width: 640px\) \{\n  \.thememenu \{\n    display: none;\n  \}\n  \.navmore__theme \{\n    display: block;/)
    expect(css).toMatch(/\.thememenu__btn \{[^}]*width: var\(--size-tap\);[^}]*height: var\(--size-tap\);/)
    expect(css).toMatch(/\.thememenu__opt \{[^}]*min-height: var\(--size-tap\);/)
  })
  it('screen-reader labels and option names in EN and FR', () => {
    expect(messages.en['theme.label.device']).toBe('Theme: Match device')
    expect(messages.fr['theme.label.device']).toBe('Thème : comme l’appareil')
    expect([messages.en['theme.device'], messages.en['theme.light'], messages.en['theme.dark']]).toEqual(['Match device', 'Light', 'Dark'])
    expect([messages.fr['theme.device'], messages.fr['theme.light'], messages.fr['theme.dark']]).toEqual(['Comme l’appareil', 'Clair', 'Sombre'])
    const sw = read('src/ui/ThemeSwitch.tsx')
    expect(sw).toMatch(/aria-label=\{t\(`theme\.label\.\$\{theme\}`\)\}/)
    expect(sw).toMatch(/aria-pressed=\{theme === x\}/)
  })
})
