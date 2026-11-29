/**
 * Session 19: "How AIMayday works", three pinned note cards joined by a dashed path
 * (after the 21st.dev "How It Works" look, rebuilt in plain React + CSS with our tokens).
 * Used on Home (below the incident list and everyday IT) and on /welcome.
 * Each card is one link. Tilt and the dashed path are allowed here only (DESIGN.md §6).
 */
import { Pin } from 'lucide-react'
import type { MouseEventHandler } from 'react'
import type { MessageKey } from '../i18n/messages'
import { ICON_STROKE } from './icons'
import './howitworks.css'

const HOW_STEPS = ['ready', 'incident', 'online'] as const
export type HowStep = (typeof HOW_STEPS)[number]

/** Centre of card 1 (left), card 2 (right), card 3 (left), on a 100 × 100 box. */
const PATH = 'M23 17 C23 40 77 27 77 50 C77 73 23 60 23 83'

export function HowItWorks({ text, href, onOpen }: { text: (k: MessageKey) => string; href: Record<HowStep, string>; onOpen?: MouseEventHandler<HTMLAnchorElement> }) {
  return (
    <div className="how">
      <svg className="how__path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d={PATH} vectorEffect="non-scaling-stroke" />
      </svg>
      <ol className="how__list">
        {HOW_STEPS.map((s, i) => (
          <li key={s} className="how__item">
            <a className="how__card" href={href[s]} onClick={onOpen}>
              <Pin className="how__pin" aria-hidden="true" size={22} strokeWidth={ICON_STROKE} />
              <span className="how__num" aria-hidden="true">
                {`0${i + 1}`}
              </span>
              <h3 className="how__title">{text(`how.${s}.title`)}</h3>
              <p className="how__text">{text(`how.${s}.text`)}</p>
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}
