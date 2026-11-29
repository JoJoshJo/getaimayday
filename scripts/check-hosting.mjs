#!/usr/bin/env node
/**
 * Session 15b: check URLs the way Firebase Hosting really serves them (not Vite preview).
 * Starts the Hosting emulator on dist/ (run `npm run build` first), follows redirects one
 * hop at a time and fails on a loop, on more than one redirect, or on the wrong page.
 *
 *   npm run build && npm run check:hosting
 *   node scripts/check-hosting.mjs http://127.0.0.1:5002   # use an emulator already running
 *
 * Why: in Session 15 a redirect "/welcome" → "/welcome/" also matched "/welcome/"
 * (Hosting ignores a trailing slash when matching), so /welcome/ redirected to itself:
 * ERR_TOO_MANY_REDIRECTS on the live site.
 */
import { spawn } from 'node:child_process'

// Session 22: the welcome page is the front door (/ and /fr/), the app lives at /app/, and the
// old /welcome paths redirect there in one hop.
const WELCOME_EN = /calm, step-by-step help/
const WELCOME_FR = /une aide calme/
const APP = /<title>AIMayday<\/title>/
const CHECKS = [
  { path: '/', title: WELCOME_EN },
  { path: '/fr', title: WELCOME_FR },
  { path: '/fr/', title: WELCOME_FR },
  { path: '/app', title: APP },
  { path: '/app/', title: APP },
  // old landing-page paths: one 301 to the new front door
  { path: '/welcome', title: WELCOME_EN },
  { path: '/welcome/', title: WELCOME_EN },
  { path: '/welcome/fr', title: WELCOME_FR },
  { path: '/welcome/fr/', title: WELCOME_FR },
  // any other path still opens the app (old hash links like /#/lab are forwarded by /forward.js)
  { path: '/pack', title: APP },
  { path: '/forward.js', title: /location\.replace\('\/app\/' \+ location\.hash\)/ },
]
const MAX_REDIRECTS = 1

async function start() {
  const child = spawn('npx', ['firebase-tools', 'emulators:start', '--only', 'hosting', '--project', 'getaimayday'], { stdio: ['ignore', 'pipe', 'pipe'] })
  let log = ''
  const base = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`emulator did not start:\n${log}`)), 90_000)
    const onData = (d) => {
      log += d
      const m = log.match(/Local server: (http:\/\/[\d.:]+)/)
      if (m && /All emulators ready/.test(log)) {
        clearTimeout(timer)
        resolve(m[1])
      }
    }
    child.stdout.on('data', onData)
    child.stderr.on('data', onData)
    child.on('exit', (code) => reject(new Error(`emulator exited (${code}):\n${log}`)))
  })
  return { base, stop: () => child.kill('SIGINT') }
}

async function follow(base, path) {
  const hops = []
  let url = new URL(path, base)
  for (let i = 0; i < 6; i++) {
    const r = await fetch(url, { redirect: 'manual' })
    if (r.status >= 300 && r.status < 400) {
      const next = new URL(r.headers.get('location'), url)
      hops.push(`${r.status} ${url.pathname} → ${next.pathname}`)
      if (next.href === url.href || hops.length > MAX_REDIRECTS) return { hops, status: r.status, body: '', loop: next.href === url.href }
      url = next
      continue
    }
    return { hops, status: r.status, body: await r.text(), loop: false }
  }
  return { hops, status: 0, body: '', loop: true }
}

const given = process.argv[2]
const emu = given ? { base: given, stop: () => {} } : await start()
let fails = 0
try {
  for (const c of CHECKS) {
    const r = await follow(emu.base, c.path)
    const ok = !r.loop && r.hops.length <= MAX_REDIRECTS && r.status === 200 && c.title.test(r.body)
    if (!ok) fails++
    console.log(`${ok ? 'PASS' : 'FAIL'} ${c.path} → ${r.status}${r.hops.length ? ` (${r.hops.join(', ')})` : ''}${r.loop ? ' LOOP' : ''}`)
  }
} finally {
  emu.stop()
}
console.log(fails ? `check-hosting: ${fails} FAIL` : 'check-hosting: all pass')
process.exit(fails ? 1 : 0)
