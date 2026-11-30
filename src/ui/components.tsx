import { Fragment } from 'react'
import { useI18n } from '../i18n'
import { ICON_STROKE, SOURCE_ICON } from './icons'
import { LogoWordmark } from './Logo'
import { LANGUAGES } from '../i18n/messages'
import type { Source } from '../ai/router'
import type { ConnectionState } from './useConnection'

/**
 * Mono status chip. Status colors (ok/warn) are used only here. Shows the
 * connection and, when online and cached, how ready the device is (Get ready).
 * Links to the Get ready screen.
 */
export function StatusChip({ state, ready }: { state: ConnectionState; ready?: { done: number; total: number } | null }) {
  const { t } = useI18n()
  const complete = !ready || ready.done === ready.total
  const label =
    state === 'offlineReady' && !complete ? t('status.getReady', { done: String(ready!.done), total: String(ready!.total) }) : t(`status.${state}`)
  const tone = state === 'preparing' || !complete ? 'warn' : 'ok'
  return (
    <a href="#/ready" className={`chip chip--${tone}`} role="status" aria-label={`${t('status.label')}: ${label}`}>
      <span className="chip__dot" aria-hidden="true" />
      {label}
    </a>
  )
}

export function LangToggle() {
  const { lang, setLang, t } = useI18n()
  return (
    // Session 25: small text switch "EN · FR" (current one bold and underlined), like the welcome page.
    <div className="langswitch" role="group" aria-label={t('lang.label')}>
      {LANGUAGES.map((l, i) => (
        <Fragment key={l}>
          {i > 0 && (
            <span className="langswitch__dot" aria-hidden="true">
              ·
            </span>
          )}
          <button type="button" lang={l} aria-pressed={lang === l} onClick={() => setLang(l)} title={t(`lang.${l}`)}>
            {l}
          </button>
        </Fragment>
      ))}
    </div>
  )
}

/** Session 18b: the lighthouse mark + "AIMayday" (src/ui/Logo.tsx). */
export function Wordmark() {
  return <LogoWordmark className="wordmark" />
}

/** Segmented progress: one segment per step. */
export function Progress({ states, label }: { states: ('todo' | 'current' | 'done')[]; label: string }) {
  const done = states.filter((s) => s === 'done').length
  return (
    <div className="progress">
      <span className="progress__label mono">{label}</span>
      <div className="progress__bar" role="progressbar" aria-valuemin={0} aria-valuemax={states.length} aria-valuenow={done} aria-label={label}>
        {states.map((s, i) => (
          <span key={i} className={`progress__seg progress__seg--${s}`} />
        ))}
      </div>
    </div>
  )
}

/** Rubber-stamp mark shown when a step is checked. The only showy animation. */
export function Stamp({ at }: { at: Date }) {
  const { lang, t } = useI18n()
  const time = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit' }).format(at)
  return (
    <span className="stamp" aria-label={t('plan.stamp', { time })}>
      {t('plan.stamp', { time })}
    </span>
  )
}

const SOURCE_LABEL: Record<Source, string> = { 'on-device': 'On-device AI', cloud: 'Cloud AI', pack: 'Offline Pack', checklist: 'Checklist' }

/** Every AI answer shows its REAL source (MASTER.md §3). */
export function SourceBadge({ source }: { source: Source }) {
  const Icon = SOURCE_ICON[source]
  return (
    <span className={`badge badge--${source}`}>
      <Icon aria-hidden="true" strokeWidth={ICON_STROKE} />
      {SOURCE_LABEL[source]}
    </span>
  )
}

export function DoNot({ children }: { children: string }) {
  const { t } = useI18n()
  return (
    <div className="donot">
      <span className="donot__label mono">{t('plan.doNot')}</span>
      <p className="donot__text">{children}</p>
    </div>
  )
}

/**
 * A failure in plain words, with the technical text folded under "Details"
 * (for J or an IT contact). Raw SDK/URL text is never shown on its own.
 */
export function ErrorNote({ message, detail }: { message: string; detail?: string }) {
  const { t } = useI18n()
  return (
    <div className="errnote">
      <p>{message}</p>
      {detail && (
        <details className="errnote__details">
          <summary className="mono">{t('err.details')}</summary>
          <code>{detail}</code>
        </details>
      )}
    </div>
  )
}
