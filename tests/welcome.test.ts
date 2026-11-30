/**
 * Session 15: the /welcome landing page and the UX audit fixes.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { messages } from '../src/i18n/messages'
import { fmtTime } from '../src/features/log/format'
import { copy } from '../src/welcome/copy'
import { pwaOptions } from '../src/sw/pwa.config'
import { INCIDENTS } from '../src/plans/schema'
import { WELCOME_INCIDENTS } from '../src/welcome/copy'

const ROOT = join(__dirname, '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const strings = (o: unknown): string[] => (typeof o === 'string' ? [o] : Array.isArray(o) ? o.flatMap(strings) : o && typeof o === 'object' ? Object.values(o).flatMap(strings) : [])

describe('/welcome copy follows the anti-slop rules (EN + FR)', () => {
  const all = { en: strings(copy.en), fr: strings(copy.fr) }
  const BUZZ = /\b(seamless(ly)?|unlock|supercharge|revolutioni[sz]e|empower|effortless(ly)?|game-?changer|next-gen|cutting-edge|leverage|synergy|world-class|state-of-the-art)\b/i
  for (const lang of ['en', 'fr'] as const) {
    it(`${lang}: no em dash, no "!", no emoji, no buzzwords, no arrows`, () => {
      for (const s of all[lang]) {
        expect(s).not.toMatch(/—/)
        expect(s).not.toMatch(/!/)
        expect(s).not.toMatch(/\p{Extended_Pictographic}/u)
        expect(s).not.toMatch(BUZZ)
        expect(s).not.toMatch(/[←→↗↑↓]/)
      }
    })
    it(`${lang}: no invented numbers (no %, no "x times", no counts of users)`, () => {
      for (const s of all[lang]) expect(s).not.toMatch(/\d+\s?%|\d+x\b|\b\d{2,}\s+(users|businesses|clients|entreprises)/i)
    })
  }
  it('EN and FR have the same structure', () => {
    expect(copy.fr.privacy.map((p) => p.items.length)).toEqual(copy.en.privacy.map((p) => p.items.length))
    expect(copy.fr.ai).toHaveLength(copy.en.ai.length)
  })
  it('Session 19: "How it works" is the shared pinned-card component (the three icon cards are gone)', () => {
    const w = read('src/welcome/Welcome.tsx')
    expect(w).toMatch(/<HowItWorks text=\{\(k\) => m\[k\]\} href=\{\{ ready: '\/app\/#\/ready', incident: '\/app\/#\/incidents', online: '#documents' \}\} onOpen=\{toApp\} \/>/)
    expect(w).toMatch(/<h2 id="how-title">\{c\.howTitle\}<\/h2>/)
    expect('cards' in copy.en).toBe(false)
  })
  it('honest about on-device limits and the cloud exception', () => {
    expect(copy.en.ai.join(' ')).toMatch(/needs a desktop version of Chrome/)
    expect(copy.en.privacy[2].items.join(' ')).toMatch(/may be answered by cloud AI/)
    expect(copy.en.privacy[1].items.join(' ')).toMatch(/never for the customer notice/)
  })
})

describe('/welcome pages', () => {
  it('lists the same five incidents as the app, without importing zod', () => {
    expect([...WELCOME_INCIDENTS]).toEqual([...INCIDENTS])
    const src = read('src/welcome/Welcome.tsx') + read('src/welcome/copy.ts') + read('src/welcome/entry.tsx')
    expect(src).not.toMatch(/from 'zod'/)
    expect(src).not.toMatch(/^import \{[^}]*\} from '\.\.\/plans/m) // type-only imports are fine
  })
  for (const [file, lang] of [['index.html', 'en'], ['fr/index.html', 'fr']] as const)
    it(`${file}: lang, title, description, canonical, hreflang, Open Graph`, () => {
      const h = read(file)
      expect(h).toContain(`<html lang="${lang}">`)
      expect(h).toMatch(/<title>AIMayday[^<]+<\/title>/)
      expect(h).toMatch(/<meta name="description" content="[^"]{50,}"/)
      expect(h).toContain(`rel="canonical" href="https://getaimayday.web.app/${lang === 'fr' ? 'fr/' : ''}"`)
      for (const p of ['og:title', 'og:description', 'og:url', 'og:image', 'og:locale']) expect(h).toContain(`property="${p}"`)
      expect(h).toContain('hreflang="fr"')
      expect(h).not.toMatch(/https:\/\/fonts\.|<style|style="/) // CSP: no external fonts, no inline styles
    })
  it('Session 22: the service worker precaches the welcome page and falls back to the app (now /app/)', () => {
    const wb = pwaOptions.workbox!
    expect(wb.navigateFallback).toBe('/app/index.html')
    expect(wb.navigateFallbackDenylist).toBeUndefined()
    expect(wb.globIgnores).not.toContain('**/welcome/**') // the welcome screenshots are precached
    expect(wb.globPatterns).toContain('welcome/shots/*.jpg')
    expect(read('src/welcome/entry.tsx')).toMatch(/registerSW\(\{ immediate: true \}\)/)
  })
  it('Session 22: the installed app opens /app/, and stays the same app as before (id /)', () => {
    const m = pwaOptions.manifest as { id: string; start_url: string; scope: string }
    expect([m.id, m.start_url, m.scope]).toEqual(['/', '/app/', '/app/'])
  })
  it('Session 22: pages: welcome at / and /fr/, the app at /app/', () => {
    const v = read('vite.config.ts')
    expect(v).toMatch(/input: \{ welcome: 'index\.html', welcomeFr: 'fr\/index\.html', app: 'app\/index\.html' \}/)
    expect(read('index.html')).toContain('src="/src/welcome/entry.tsx"')
    expect(read('fr/index.html')).toContain('src="/src/welcome/entry.tsx"')
    expect(read('app/index.html')).toContain('src="/src/main.tsx"')
    expect(read('app/index.html')).not.toMatch(/welcome/)
  })
  it('Session 22: old links /#/… forward to /app/#/… (before paint, on load and on hash change)', () => {
    const h = read('index.html')
    expect(h.indexOf('<script src="/forward.js"></script>')).toBeGreaterThan(0)
    expect(h.indexOf('<script src="/forward.js"></script>')).toBeLessThan(h.indexOf('<script src="/theme.js"></script>'))
    const f = read('public/forward.js')
    expect(f).toMatch(/if \(location\.hash\.indexOf\('#\/'\) === 0\) location\.replace\('\/app\/' \+ location\.hash\)/)
    expect(f).toMatch(/addEventListener\('hashchange', aimaydayForward\)/)
    // The page's own anchors never start with "#/", so they are never forwarded.
    for (const m of read('src/welcome/Welcome.tsx').matchAll(/href="(#[^"]*)"/g)) expect(m[1]).not.toMatch(/^#\//)
  })
  it('Session 22: every way into the app from the welcome page goes to /app/', () => {
    const w = read('src/welcome/Welcome.tsx').replace(/\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\}/g, '')
    expect(w).not.toMatch(/href="\/#|'\/#|\/welcome\/(?!shots\/)/)
    expect(w).toMatch(/<a className="w-help" href="\/app\/#\/" aria-label=\{c\.helpLabel\} onClick=\{toApp\}>/) // straight to the incident start
    expect(w).toMatch(/<a className="w-btn" href="\/app\/" onClick=\{toApp\}>/)
    expect(w).toMatch(/const pageFor = \(lang: WLang\) => \(lang === 'fr' \? '\/fr\/' : '\/'\)/)
  })
  it('Session 22: the logo goes to the welcome page everywhere; Home stays the app Home', () => {
    const app = read('src/App.tsx')
    expect(app).toMatch(/<a className="topbar__home" href=\{welcomeHref\(lang\)\}>/)
    expect(app).toMatch(/<a href="#\/" aria-current=\{cur\('\/'\)\}>\s*\{t\('nav\.home'\)\}/)
    expect(app).toMatch(/<a href=\{welcomeHref\(lang\)\}>\{t\('nav\.about'\)\}<\/a>/)
    expect(read('src/app/router.ts')).toMatch(/export const welcomeHref = \(lang: string\) => \(lang === 'fr' \? '\/fr\/' : '\/'\)/)
    expect(read('src/welcome/Welcome.tsx').match(/<a className="w-logo" href=\{pageFor\(lang\)\}>/g)).toHaveLength(2)
  })
  it('Session 22: open incident line reads the app database without ever creating it', () => {
    const o = read('src/welcome/openIncident.ts')
    expect(o).toMatch(/if \(!\(await Dexie\.exists\(db\.name\)\)\) return null/)
    expect(o).toMatch(/db\.incidents\.where\('status'\)\.equals\('open'\)\.reverse\(\)\.sortBy\('started_at'\)/)
    expect(read('src/features/log/OpenIncidents.tsx')).toMatch(/db\.incidents\.where\('status'\)\.equals\('open'\)\.reverse\(\)\.sortBy\('started_at'\)/)
    const w = read('src/welcome/Welcome.tsx')
    expect(w).toMatch(/import\('\.\/openIncident'\)/) // lazy: Dexie is not in the first download
    expect(w).toMatch(/href=\{`\/app\/#\/incident\/\$\{openId\}`\}/)
    expect(copy.en.openIncident).toEqual({ text: 'You have an open incident', go: 'Continue' })
    expect(copy.fr.openIncident).toEqual({ text: 'Vous avez un incident en cours', go: 'Continuer' })
  })
  it('Session 22: phone header: the section links behind a Menu button', () => {
    const w = read('src/welcome/Welcome.tsx')
    expect(w).toMatch(/<button type="button" className="w-menu" aria-expanded=\{menu\} aria-controls="w-nav"/)
    expect(w).toMatch(/<nav id="w-nav" className="w-nav" data-open=\{menu \|\| undefined\}/)
  })
  it('orange on /welcome: the header help button, plus the Session 21 decorative accents only', () => {
    const css = read('src/welcome/welcome.css').replace(/\/\*[\s\S]*?\*\//g, '')
    const users = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => /var\(--color-accent\)/.test(m[2])).map((m) => m[1].trim())
    expect(users).toEqual(['.w-help', '.w-accent', '.w-section > h2::before', '.w-section .how__num'])
  })
  it('Session 21: the orange headline phrase is part of the headline, in both languages', () => {
    for (const lang of ['en', 'fr'] as const) expect(copy[lang].heroTitle).toContain(copy[lang].heroAccent)
    expect(copy.en.heroAccent).toBe('bad day')
    expect(copy.fr.heroAccent).toBe('mauvaise journée')
    expect(read('src/welcome/Welcome.tsx')).toMatch(/<span className="w-accent">\{c\.heroAccent\}<\/span>/)
  })
})

describe('Session 15 audit fixes', () => {
  it('log times: no leading zero, normal font', () => {
    const t = Date.UTC(2026, 10, 26, 20, 3)
    expect(fmtTime('en', t)).not.toMatch(/^0/)
    expect(fmtTime('en', t)).toMatch(/^\d{1,2}:03\s?[AP]M$/)
    expect(read('src/features/log/IncidentLog.tsx')).toContain('<span className="log__time">')
    expect(read('src/ui/styles.css')).not.toMatch(/\.log__time,\n\.stamp__time/)
  })
  it('status chip in plain words', () => {
    expect(messages.en['status.preparing']).toBe('Getting ready to work offline…')
    expect(messages.en['status.offlineReady']).toBe('Ready to work offline')
    expect(messages.fr['status.preparing']).not.toMatch(/·/)
  })
  it('closing an incident asks first and says it can be reopened', () => {
    const log = read('src/features/log/IncidentLog.tsx')
    expect(log).toMatch(/onClick=\{\(\) => setConfirmClose\(true\)\}/)
    expect(messages.en['log.closeConfirm']).toMatch(/reopen/)
    expect(messages.fr['log.closeConfirm']).toMatch(/rouvrir/)
  })
  it('Contacts in the top bar on every page (consistent help), not hidden under More', () => {
    const app = read('src/App.tsx')
    const nav = app.slice(app.indexOf('<nav className="topbar__nav"'), app.indexOf('<details className="navmore"'))
    expect(nav).toContain('href="#/contacts"')
  })
  it('arrow-key tip hidden on touch screens', () => {
    expect(read('src/ui/styles.css')).toMatch(/@media \(hover: none\), \(pointer: coarse\) \{\n  \.hint--keys \{\n    display: none;/)
  })
  it('error messages say what to do next', () => {
    for (const l of ['en', 'fr'] as const) for (const k of ['err.busy', 'err.offline', 'err.access', 'err.rejected', 'err.other'] as const)
      expect(messages[l][k]).toMatch(/Try again|Check|Reload|Réessayez|Vérifiez|Rechargez|call your IT|appelez/)
  })
})
