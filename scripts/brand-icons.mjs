// Session 18b: build the app icons from the lighthouse SVGs in /brand/ (npm run brand).
// The PNG/ICO outputs are committed in public/, so a normal build does not need this.
// sharp comes with @vite-pwa/assets-generator (dev dependency).
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'

const ROOT = join(import.meta.dirname, '..')
const brand = (f) => readFileSync(join(ROOT, 'brand', f))
const pub = (f) => join(ROOT, 'public', f)
const WHITE = '#ffffff'

/** SVG → PNG at `size` px (rendered at a density that gives a sharp result). */
const raster = (svg, size, viewBox) => sharp(svg, { density: (72 * size) / viewBox }).resize(size, size).png().toBuffer()

/** A white tile (rounded unless `square`), with the mark centred at `markSize`. */
async function tile(svg, viewBox, size, markSize, { square = false, dy = 0 } = {}) {
  const r = square ? 0 : Math.round(size * 0.1875)
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="${WHITE}"/></svg>`)
  const off = Math.round((size - markSize) / 2)
  return sharp(bg)
    .composite([{ input: await raster(svg, markSize, viewBox), left: off, top: off + dy }])
    .png()
    .toBuffer()
}

/** ICO with PNG entries (supported by every current browser). */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length)
  head.writeUInt16LE(0, 0)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(pngs.length, 4)
  let offset = head.length
  pngs.forEach(({ size, buf }, i) => {
    const o = 6 + 16 * i
    head.writeUInt8(size >= 256 ? 0 : size, o)
    head.writeUInt8(size >= 256 ? 0 : size, o + 1)
    head.writeUInt16LE(1, o + 4) // planes
    head.writeUInt16LE(32, o + 6) // bits per pixel
    head.writeUInt32LE(buf.length, o + 8)
    head.writeUInt32LE(offset, o + 12)
    offset += buf.length
  })
  return Buffer.concat([head, ...pngs.map((p) => p.buf)])
}

const full = brand('lighthouse.svg')
const small = brand('lighthouse-small.svg')
const px16 = brand('lighthouse-16.svg')

// Favicons: the small versions, unscaled on their own grid, on a white tile (reads on light and dark tab bars).
const fav16 = await tile(px16, 16, 16, 16)
const fav32 = await tile(small, 32, 32, 32)
writeFileSync(pub('favicon-32x32.png'), fav32)
writeFileSync(pub('favicon.ico'), ico([{ size: 16, buf: fav16 }, { size: 32, buf: fav32 }]))

// Home screen and install icons: the full mark on white.
writeFileSync(pub('apple-touch-icon-180x180.png'), await tile(full, 64, 180, 140, { square: true }))
writeFileSync(pub('pwa-192x192.png'), await tile(full, 64, 192, 160))
writeFileSync(pub('pwa-512x512.png'), await tile(full, 64, 512, 428))
// Maskable: solid white to the edges; the mark stays inside the 80% safe-zone circle
// (its farthest point, a base corner, is 33.7 of 64 units from the centre → 190 px < 205 px).
writeFileSync(pub('maskable-icon-512x512.png'), await tile(full, 64, 512, 360, { square: true }))

// favicon.svg: the small mark, light or dark by prefers-color-scheme.
const svg = readFileSync(join(ROOT, 'brand', 'favicon.svg'))
writeFileSync(pub('favicon.svg'), svg)
console.log('brand icons written to public/')
