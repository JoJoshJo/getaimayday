/**
 * Session 18b: the lighthouse logo. Source SVGs in /brand/, icons in public/ (npm run brand),
 * the mark in the UI from src/ui/Logo.tsx. The look at 16 px on light and dark tab bars and
 * the share images are checked in real Chrome (handoff, .brain/screens/session18b/).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { pwaOptions } from '../src/sw/pwa.config'
import { contrast } from '../src/ui/contrast'
import { tokens } from '../src/ui/tokens'

const ROOT = join(__dirname, '..')
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8')
const bytes = (p: string) => readFileSync(join(ROOT, p))
const BRAND_SVGS = readdirSync(join(ROOT, 'brand')).filter((f) => f.endsWith('.svg'))
const ALL_SVGS = [...BRAND_SVGS.map((f) => `brand/${f}`), 'public/favicon.svg']
// Session 22: the welcome page is the front door (index.html at /, fr/index.html at /fr/); the app is app/index.html.
const PAGES = ['app/index.html', 'index.html', 'fr/index.html']
const { paper, ink } = tokens.color

/** Width and height from a PNG header. */
const pngSize = (p: string) => {
  const b = bytes(p)
  expect(b.subarray(1, 4).toString()).toBe('PNG')
  return [b.readUInt32BE(16), b.readUInt32BE(20)]
}
/** RGBA of one pixel, decoded with sharp (shipped with @vite-pwa/assets-generator). */
async function pixel(p: string, x: number, y: number) {
  const sharp = (await import('sharp')).default
  const { data, info } = await sharp(bytes(p)).raw().toBuffer({ resolveWithObject: true })
  const i = (y * info.width + x) * info.channels
  return [...data.subarray(i, i + info.channels)]
}

describe('source files in /brand/', () => {
  it('full mark, small (32 px), pixel (16 px), each light and dark, plus favicon.svg and a README', () => {
    expect(BRAND_SVGS.sort()).toEqual(['favicon.svg', 'lighthouse-16-dark.svg', 'lighthouse-16.svg', 'lighthouse-dark.svg', 'lighthouse-small-dark.svg', 'lighthouse-small.svg', 'lighthouse.svg'])
    const readme = read('brand/README.md')
    for (const w of ['#2f6b69', '#a8c9c8', '#14181b', 'Minimum size', 'orange']) expect(readme.toLowerCase()).toContain(w.toLowerCase())
  })
  for (const f of ALL_SVGS)
    it(`${f}: flat shapes only, never orange, no strokes`, () => {
      const s = read(f).toLowerCase()
      expect(s).not.toMatch(/gradient|filter|<image|opacity|stroke/)
      expect(s).not.toContain('#f45b0b')
      // Every colour is from the palette (no warm hue sneaks in).
      for (const hex of s.match(/#[0-9a-f]{6}/g) ?? []) expect(['#2f6b69', '#a8c9c8', '#14181b', '#ffffff', '#f2f4f4', '#121416', '#e3efee']).toContain(hex)
    })
  it('light mark: teal tower, near-black roof, white band, powder-blue beams; dark: powder tower, light roof, lighter beams', () => {
    const light = read('brand/lighthouse.svg')
    const dark = read('brand/lighthouse-dark.svg')
    expect(light).toMatch(/fill="#2f6b69" d="M25 24h14l1\.76 12H23\.24zM22\.35 42h19\.3L44 58H20z/)
    expect(light).toMatch(/fill="#14181b" d="M23 12/)
    expect(light).toMatch(/fill="#ffffff" d="M23\.24 36/)
    expect(light).toMatch(/fill="#a8c9c8" d="M26 15/)
    expect(dark).toMatch(/fill="#a8c9c8" d="M25 24h14l1\.76 12H23\.24zM22\.35 42h19\.3L44 58H20z/)
    expect(dark).toMatch(/fill="#f2f4f4" d="M23 12/)
    expect(dark).toMatch(/fill="#e3efee" d="M26 15/)
  })
  it('small versions drop the band (tower, lamp, roof, beams only)', () => {
    for (const f of ['lighthouse-small.svg', 'lighthouse-small-dark.svg', 'lighthouse-16.svg', 'lighthouse-16-dark.svg', 'favicon.svg']) expect(read(`brand/${f}`).match(/<path/g)).toHaveLength(3)
  })
  it('the UI mark has the same shapes as brand/lighthouse.svg', () => {
    const ui = read('src/ui/Logo.tsx')
    for (const d of read('brand/lighthouse.svg').match(/ d="[^"]+"/g)!) expect(ui).toContain(d)
  })
  it('favicon.svg switches to the dark colours with prefers-color-scheme', () => {
    const f = read('public/favicon.svg')
    expect(f).toBe(read('brand/favicon.svg'))
    expect(f).toMatch(/@media \(prefers-color-scheme: dark\) \{ \.t \{ fill: #a8c9c8 \}/)
  })
})

describe('the mark in the interface follows the theme through tokens', () => {
  const css = read('src/ui/logo.css')
  it('tower = brand, roof = text, band = page background, beams = logo beam, "AI" = brand', () => {
    expect(css).toMatch(/\.logo__tower \{\n  fill: var\(--color-brand\);/)
    expect(css).toMatch(/\.logo__roof \{\n  fill: var\(--color-text\);/)
    expect(css).toMatch(/\.logo__band \{\n  fill: var\(--color-bg\);/)
    expect(css).toMatch(/\.logo__beam \{\n  fill: var\(--color-logo-beam\);/)
    expect(css).toMatch(/\.logo__ai \{\n  color: var\(--color-brand\);/)
    expect(css).toMatch(/\.logo__name \{\n  color: var\(--color-text\);/)
  })
  it('token values match the brand files', () => {
    expect([paper.brand, paper.text, paper.bg, paper.logoBeam].map((x) => x.toLowerCase())).toEqual(['#2f6b69', '#14181b', '#ffffff', '#a8c9c8'])
    expect([ink.brand, ink.text, ink.bg, ink.logoBeam].map((x) => x.toLowerCase())).toEqual(['#a8c9c8', '#f2f4f4', '#121416', '#e3efee'])
  })
  it('each part stands apart from the page (non-text 3:1 for tower and roof), beams visible on dark', () => {
    for (const t of [paper, ink]) {
      expect(contrast(t.brand, t.bg)).toBeGreaterThanOrEqual(3)
      expect(contrast(t.text, t.bg)).toBeGreaterThanOrEqual(3)
    }
    expect(contrast(ink.logoBeam, ink.bg)).toBeGreaterThanOrEqual(3)
  })
  it('"AI" in the brand colour passes as text (4.5:1) in both themes', () => {
    for (const t of [paper, ink]) expect(contrast(t.brand, t.bg)).toBeGreaterThanOrEqual(4.5)
  })
  it('no lifebuoy left: the top bar, /welcome header + footer and Print use the lighthouse', () => {
    for (const f of ['src/ui/components.tsx', 'src/welcome/Welcome.tsx', 'src/features/print/PrintPlans.tsx', 'src/App.tsx']) expect(read(f)).not.toMatch(/LifeBuoy/)
    expect(read('src/ui/components.tsx')).toMatch(/<LogoWordmark className="wordmark" \/>/)
    expect(read('src/welcome/Welcome.tsx').match(/<LogoWordmark \/>/g)).toHaveLength(2)
    expect(read('src/features/print/PrintPlans.tsx')).toMatch(/<p className="printonly printplans__brand">[\s\S]*?<a href=\{welcomeHref\(lang\)\}>\s*<Wordmark \/>/)
  })
})

describe('icons, manifest and share images', () => {
  it('icon files have the right sizes', () => {
    expect(pngSize('public/favicon-32x32.png')).toEqual([32, 32])
    expect(pngSize('public/apple-touch-icon-180x180.png')).toEqual([180, 180])
    expect(pngSize('public/pwa-192x192.png')).toEqual([192, 192])
    expect(pngSize('public/pwa-512x512.png')).toEqual([512, 512])
    expect(pngSize('public/maskable-icon-512x512.png')).toEqual([512, 512])
    const ico = bytes('public/favicon.ico')
    expect([ico.readUInt16LE(2), ico.readUInt16LE(4), ico[6], ico[22]]).toEqual([1, 2, 16, 32])
  })
  it('maskable icon: solid white to the corners, mark inside the 80% safe zone', async () => {
    for (const [x, y] of [[0, 0], [511, 0], [0, 511], [511, 511], [256, 50], [50, 256], [462, 256], [256, 462]]) expect(await pixel('public/maskable-icon-512x512.png', x, y)).toEqual([255, 255, 255, 255])
    // The tower centre is teal.
    expect((await pixel('public/maskable-icon-512x512.png', 256, 330)).slice(0, 3)).toEqual([0x2f, 0x6b, 0x69])
  })
  it('apple-touch icon: no transparency (iOS fills it black otherwise)', async () => {
    expect((await pixel('public/apple-touch-icon-180x180.png', 0, 0))[3]).toBe(255)
  })
  it('manifest: the three icons and the new palette colours', () => {
    const m = pwaOptions.manifest as { icons: { src: string; sizes: string; purpose?: string }[]; theme_color: string; background_color: string }
    expect(m.icons.map((i) => `${i.src} ${i.sizes} ${i.purpose ?? 'any'}`)).toEqual(['pwa-192x192.png 192x192 any', 'pwa-512x512.png 512x512 any', 'maskable-icon-512x512.png 512x512 maskable'])
    expect([m.theme_color, m.background_color]).toEqual([paper.bg, paper.bg])
    expect(pwaOptions.pwaAssets).toBeUndefined()
  })
  it('offline precache: icons still precached, share images never (Session 22: + the welcome screenshots)', () => {
    const wb = pwaOptions.workbox!
    expect(wb.globPatterns).toEqual(['**/*.{js,css,html,svg,png,ico,json,woff2}', 'welcome/shots/*.jpg'])
    expect(wb.globIgnores).toContain('**/og/**')
  })
  it('the built service worker never lists one file with two revisions (that breaks the offline cache)', () => {
    let sw: string
    try {
      sw = read('dist/sw.js')
    } catch {
      return // not built yet; the build runs before Lighthouse and the offline checks
    }
    // The manifest icons appear twice (manifest + glob) with the same revision, as before this
    // session: Workbox accepts that. Two different revisions for one URL make it throw.
    const entries = [...sw.matchAll(/\{url:"([^"]+)",revision:("[^"]*"|null)\}/g)].map((m) => [m[1], m[2]])
    expect(entries.length).toBeGreaterThan(10)
    const rev = new Map<string, string>()
    for (const [u, r] of entries) {
      if (rev.has(u)) expect(r, u).toBe(rev.get(u))
      rev.set(u, r)
    }
    for (const f of ['favicon.svg', 'favicon.ico', 'favicon-32x32.png', 'apple-touch-icon-180x180.png', 'pwa-192x192.png', 'pwa-512x512.png', 'maskable-icon-512x512.png']) expect(rev.has(f), f).toBe(true)
    expect([...rev.keys()].filter((u) => u.startsWith('og/') || u.includes('logo.svg'))).toEqual([])
  })
  for (const p of PAGES)
    it(`${p}: icon links and a theme colour per scheme`, () => {
      const h = read(p)
      for (const l of ['<link rel="icon" href="/favicon.ico" sizes="16x16 32x32" />', '<link rel="icon" href="/favicon-32x32.png" sizes="32x32" type="image/png" />', '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />', '<link rel="apple-touch-icon" href="/apple-touch-icon-180x180.png" />'])
        expect(h).toContain(l)
      expect(h).toContain(`<meta name="theme-color" content="${paper.bg}" media="(prefers-color-scheme: light)" />`)
      expect(h).toContain(`<meta name="theme-color" content="${ink.bg}" media="(prefers-color-scheme: dark)" />`)
    })
  for (const [p, img] of [['app/index.html', 'og-en'], ['index.html', 'og-en'], ['fr/index.html', 'og-fr']])
    it(`${p}: share image /og/${img}.png at 1200×630`, () => {
      const h = read(p)
      expect(h).toContain(`<meta property="og:image" content="https://getaimayday.web.app/og/${img}.png" />`)
      expect(h).toContain('<meta property="og:image:width" content="1200" />')
      expect(h).toContain('<meta property="og:image:height" content="630" />')
      expect(pngSize(`public/og/${img}.png`)).toEqual([1200, 630])
    })
  it('share images: plain white background', async () => {
    for (const f of ['og-en', 'og-fr']) for (const [x, y] of [[5, 5], [1194, 624]]) expect((await pixel(`public/og/${f}.png`, x, y)).slice(0, 3)).toEqual([255, 255, 255])
  })
})
