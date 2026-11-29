/**
 * Session 20: the 21st.dev "Breath Bloom" ported to our React + CSS (no Tailwind), for the
 * /welcome hero only (never the app: the crisis screens stay still).
 * Session 21: it now fills the dark hero band behind the text (Welcome.tsx, welcome.css);
 * the hero always uses the dark palette, so the petals always blend with lighten.
 *
 * Six petals on a ring breathe in, hold and out on a slow eased loop. Each petal is a circle
 * with a radial gradient in the palette (src/welcome/bloom.css), blended with multiply on the
 * light page and lighten on the dark one. One rAF loop writes the transforms; it stops when the
 * bloom is off-screen or the tab is hidden. Under the mouse, x sets how far the petals spread and
 * y how big they are (a quiet bonus, no instructions on screen); a click or Enter pins the shape.
 * Touch keeps scrolling the page. prefers-reduced-motion: one still flower, no loop, no words.
 *
 * Changes from the source: palette tokens instead of presets, gentler glow and pointer ranges,
 * sentence-case words in Google Sans Flex (hidden from screen readers: they change every two
 * seconds forever), no hint line, no "Pinned" word, no tap-to-pin on touch.
 */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { breathAt, cubicBezier, damp, petalSize, petalTransform, pointerPose, sampleKeys, type BloomKey, type BloomPose, type Range } from './bloomMath'
import './bloom.css'

const PETALS = 6
const OFFSET = 30 // rotation of the ring, degrees
const TILT = 17 // extra turn per petal: where the gradient's edge points
const DURATION = 4.01 // seconds for one pass; the loop runs there and back
const EASE = cubicBezier(0.8, 0, 0.2, 1)
const KEYS: BloomKey[] = [
  { at: 0, amplitude: 1.5, scale: 1 },
  { at: 0.5, amplitude: 1, scale: 3 },
  { at: 1, amplitude: 1.5, scale: 3 },
]
// Gentler than the source ([0, 5] and [0.15, 8]) so the hero stays calm.
const POINTER_AMPLITUDE: Range = [0.5, 2.5]
const POINTER_SCALE: Range = [0.5, 3.5]
const FOLLOW = 7 // how quickly the bloom chases its target, per second
const GLOW = 0.3 // Session 21: back up (0.15 in Session 20) now the bloom fills a dark hero
// Session 21: the bloom fills the whole hero, so the petals are a share of its short side.
const SIZE_RATIO = 0.15
const SIZE_MAX = 200
const STILL = sampleKeys(KEYS, 0.5, EASE) // the full flower, for reduced motion
const HIDDEN = -1

export function BreathBloom({ words, label, keys }: { words: [string, string, string]; label: string; keys: string }) {
  const rootRef = useRef<HTMLElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const petalRefs = useRef<(HTMLDivElement | null)[]>([])
  const pointer = useRef({ px: 0.5, py: 0.5, active: false })
  const pinned = useRef<BloomPose | null>(null)
  const pose = useRef<BloomPose>({ ...KEYS[0] })
  const reducedRef = useRef(false)
  const [stage, setStage] = useState(HIDDEN)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let size = 100
    let raf = 0
    let last = 0
    let clock = 0
    let onScreen = true
    let stageNow = HIDDEN

    const draw = (cur: BloomPose) => {
      petalRefs.current.forEach((el, i) => {
        if (el) el.style.transform = petalTransform(i, PETALS, OFFSET, TILT, cur, size)
      })
      const glow = glowRef.current
      if (glow) {
        const reach = cur.amplitude + cur.scale * 0.5 + 0.5
        glow.style.transform = `translate(-50%, -50%) scale(${(reach / 3).toFixed(4)})`
        glow.style.opacity = String(GLOW * Math.min(1, 0.35 + cur.scale / 4))
      }
    }
    const show = (next: number) => {
      if (next !== stageNow) {
        stageNow = next
        setStage(next)
      }
    }
    const measure = () => {
      size = petalSize(root.clientWidth, root.clientHeight, SIZE_RATIO, SIZE_MAX)
      root.style.setProperty('--bloom-size', `${size}px`)
      if (reducedRef.current) draw(STILL)
    }

    const frame = (now: number) => {
      raf = 0
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
      last = now
      clock += dt
      const breath = breathAt(clock, DURATION)
      const ptr = pointer.current
      const target = pinned.current ?? (ptr.active ? pointerPose(ptr.px, ptr.py, POINTER_AMPLITUDE, POINTER_SCALE) : sampleKeys(KEYS, breath.x, EASE))
      const cur = pose.current
      cur.amplitude = damp(cur.amplitude, target.amplitude, FOLLOW, dt)
      cur.scale = damp(cur.scale, target.scale, FOLLOW, dt)
      draw(cur)
      show(pinned.current || ptr.active ? HIDDEN : breath.stage)
      if (onScreen && !document.hidden && !reducedRef.current) raf = requestAnimationFrame(frame)
    }
    const wake = () => {
      if (!raf && onScreen && !document.hidden && !reducedRef.current) {
        last = 0
        raf = requestAnimationFrame(frame)
      }
    }

    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(root)
    const io = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1].isIntersecting
      wake()
    })
    io.observe(root)
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => {
      reducedRef.current = mq.matches
      if (mq.matches) {
        cancelAnimationFrame(raf)
        raf = 0
        pinned.current = null
        show(HIDDEN)
        draw(STILL)
      } else wake()
    }
    onMotion()
    mq.addEventListener('change', onMotion)
    document.addEventListener('visibilitychange', wake)
    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      io.disconnect()
      mq.removeEventListener('change', onMotion)
      document.removeEventListener('visibilitychange', wake)
    }
  }, [])

  const locate = (e: PointerEvent) => {
    const r = rootRef.current?.getBoundingClientRect()
    if (!r || !r.width || !r.height) return null
    return { px: (e.clientX - r.left) / r.width, py: (e.clientY - r.top) / r.height }
  }
  // Mouse and pen only: on touch the page scrolls and a tap does nothing here.
  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || reducedRef.current) return
    const at = locate(e)
    if (at) pointer.current = { ...at, active: true }
  }
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || e.button > 0 || reducedRef.current) return
    const at = locate(e)
    if (!at) return
    pinned.current = pinned.current ? null : pointerPose(at.px, at.py, POINTER_AMPLITUDE, POINTER_SCALE)
    pointer.current = { ...at, active: true }
  }
  const release = (e: PointerEvent) => {
    if (e.type === 'pointerup') return
    pointer.current = { ...pointer.current, active: false }
  }
  // Keyboard: arrows shape it, Enter or Space pins / releases, Escape releases.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget || reducedRef.current) return
    const from = pinned.current ?? { ...pose.current }
    const da = (POINTER_AMPLITUDE[1] - POINTER_AMPLITUDE[0]) / 20
    const ds = (POINTER_SCALE[1] - POINTER_SCALE[0]) / 20
    const clamp = (v: number, r: Range) => Math.min(r[1], Math.max(r[0], v))
    let next: BloomPose | null = null
    if (e.key === 'ArrowRight') next = { ...from, amplitude: clamp(from.amplitude + da, POINTER_AMPLITUDE) }
    else if (e.key === 'ArrowLeft') next = { ...from, amplitude: clamp(from.amplitude - da, POINTER_AMPLITUDE) }
    else if (e.key === 'ArrowUp') next = { ...from, scale: clamp(from.scale + ds, POINTER_SCALE) }
    else if (e.key === 'ArrowDown') next = { ...from, scale: clamp(from.scale - ds, POINTER_SCALE) }
    else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      pinned.current = pinned.current ? null : { ...pose.current }
      return
    } else if (e.key === 'Escape') {
      pinned.current = null
      return
    }
    if (next) {
      e.preventDefault()
      pinned.current = next
    }
  }

  return (
    <section
      ref={rootRef}
      className="bloom"
      aria-label={label}
      aria-describedby="bloom-keys"
      tabIndex={0}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
    >
      <span id="bloom-keys" className="bloom__sr">
        {keys}
      </span>
      <div className="bloom__stage" aria-hidden="true">
        <div ref={glowRef} className="bloom__glow" />
        {Array.from({ length: PETALS }, (_, i) => (
          <div
            key={i}
            ref={(el) => {
              petalRefs.current[i] = el
            }}
            className="bloom__petal"
          />
        ))}
      </div>
      <div className="bloom__guide" aria-hidden="true">
        {words.map((w, i) => (
          <span key={w} className={stage === i ? 'bloom__word bloom__word--on' : 'bloom__word'}>
            {w}
          </span>
        ))}
      </div>
    </section>
  )
}
