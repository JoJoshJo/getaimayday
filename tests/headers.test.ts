/** Security headers in firebase.json (Session 5). Every allowed origin is documented in SESSION_HANDOFF.md. */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const fb = JSON.parse(readFileSync(join(__dirname, '..', 'firebase.json'), 'utf8'))
const all = fb.hosting.headers.find((h: { source: string }) => h.source === '**').headers as { key: string; value: string }[]
const get = (k: string) => all.find((h) => h.key === k)?.value ?? ''
const csp = Object.fromEntries(
  get('Content-Security-Policy')
    .split(';')
    .map((d) => d.trim().split(/\s+/))
    .map(([name, ...v]) => [name, v]),
) as Record<string, string[]>

describe('Content-Security-Policy', () => {
  it('no inline scripts or styles, no eval', () => {
    for (const v of Object.values(csp)) for (const bad of ["'unsafe-inline'", "'unsafe-eval'", '*', 'http:', 'https:']) expect(v).not.toContain(bad)
  })
  it('locks down the basics', () => {
    expect(csp['default-src']).toEqual(["'self'"])
    expect(csp['object-src']).toEqual(["'none'"])
    expect(csp['frame-ancestors']).toEqual(["'none'"])
    expect(csp['style-src']).toEqual(["'self'"])
    expect(csp['font-src']).toEqual(["'self'"])
  })
  it('allows exactly the documented origins', () => {
    expect(csp['script-src']).toEqual(["'self'", 'https://www.google.com/recaptcha/', 'https://www.gstatic.com/recaptcha/'])
    expect(csp['frame-src']).toEqual(['https://www.google.com/recaptcha/', 'https://recaptcha.google.com/recaptcha/'])
    expect(csp['connect-src']).toEqual([
      "'self'",
      'data:',
      'https://firebasevertexai.googleapis.com',
      'https://content-firebaseappcheck.googleapis.com',
      'https://firebaseinstallations.googleapis.com',
      'https://firebaseremoteconfig.googleapis.com',
      'https://www.google.com/recaptcha/',
    ])
    expect(csp['img-src']).toEqual(["'self'", 'blob:'])
  })
})

describe('other headers', () => {
  it('nosniff, referrer, permissions, framing', () => {
    expect(get('X-Content-Type-Options')).toBe('nosniff')
    expect(get('Referrer-Policy')).toBe('strict-origin-when-cross-origin')
    expect(get('Permissions-Policy')).toMatch(/camera=\(\)/)
    expect(get('X-Frame-Options')).toBe('DENY')
  })
  it('service worker is never cached', () => {
    const sw = fb.hosting.headers.find((h: { source: string }) => h.source === '/sw.js')
    expect(sw.headers.find((h: { key: string }) => h.key === 'Cache-Control').value).toMatch(/no-cache/)
  })
})

/**
 * Session 15b: a redirect "/welcome" → "/welcome/" looped on the live site, because Hosting
 * matches a source with or without its trailing slash, so "/welcome/" redirected to itself.
 * /welcome/ is served by Hosting's own directory handling (welcome/index.html); no custom
 * redirects. The real URLs are checked against the emulator by scripts/check-hosting.mjs.
 */
describe('hosting URLs (Session 15b)', () => {
  const strip = (s: string) => s.replace(/\/+$/, '') || '/'
  it('no redirect can send a URL to itself (Hosting ignores the trailing slash when matching)', () => {
    for (const r of fb.hosting.redirects ?? []) expect(strip(r.destination)).not.toBe(strip(r.source))
  })
  it('Session 22: old /welcome paths redirect once to the new front door; trailingSlash is left unset', () => {
    expect(fb.hosting.redirects).toEqual([
      { source: '/welcome/fr', destination: '/fr/', type: 301 },
      { source: '/welcome', destination: '/', type: 301 },
    ])
    // No destination is itself a redirect source (no chains, no loops).
    const sources = fb.hosting.redirects.map((r: { source: string }) => strip(r.source))
    for (const r of fb.hosting.redirects) expect(sources).not.toContain(strip(r.destination))
    expect(fb.hosting.trailingSlash).toBeUndefined()
  })
  it('Session 22: any other path opens the app (now at /app/)', () => {
    expect(fb.hosting.rewrites).toEqual([{ source: '**', destination: '/app/index.html' }])
  })
  it('the hosting check script covers the front door, the app and the old paths', () => {
    const s = readFileSync(join(__dirname, '..', 'scripts', 'check-hosting.mjs'), 'utf8')
    for (const p of ["'/'", "'/fr'", "'/fr/'", "'/app'", "'/app/'", "'/welcome'", "'/welcome/'", "'/welcome/fr'", "'/welcome/fr/'", "'/pack'", "'/forward.js'"]) expect(s).toContain(`path: ${p}`)
    expect(readFileSync(join(__dirname, '..', 'package.json'), 'utf8')).toMatch(/"check:hosting": "node scripts\/check-hosting\.mjs"/)
  })
})
