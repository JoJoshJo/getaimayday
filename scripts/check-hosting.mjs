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

const CHECKS = [
  { path: '/', title: /<title>AIMayday<\/title>/ },
  { path: '/welcome', title: /calm, step-by-step help/ },
  { path: '/welcome/', title: /calm, step-by-step help/ },
  { path: '/welcome/fr', title: /une aide calme/ },
  { path: '/welcome/fr/', title: /une aide calme/ },
  // the SPA rewrite still serves the app for any other path (hash routes like /#/lab live under /)
  { path: '/pack', title: /<title>AIMayday<\/title>/ },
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
