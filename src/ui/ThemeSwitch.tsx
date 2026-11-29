/**
 * Session 17: light / dark switch (after developer.android.com's top-bar sun icon).
 * - `icon`: one 44px icon button in the top bar (half circle = Match device, sun = Light,
 *   moon = Dark) that opens a small menu of the three options. Shown from 641px.
 * - `list`: the same three options inside More, for phones (≤640px), where the top bar
 *   has no room left on one row.
 */
import { Check, Contrast, Moon, Sun } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useI18n } from '../i18n'
import { ICON_STROKE } from './icons'
import { setTheme, THEMES, useTheme, type Theme } from './theme'

const ICON = { device: Contrast, light: Sun, dark: Moon } satisfies Record<Theme, unknown>

function Options({ onPick }: { onPick?: () => void }) {
  const { t } = useI18n()
  const theme = useTheme()
  return THEMES.map((x) => {
    const Icon = ICON[x]
    return (
      <li key={x}>
        <button
          type="button"
          className="thememenu__opt"
          aria-pressed={theme === x}
          onClick={() => {
            setTheme(x)
            onPick?.()
          }}
        >
          <Icon aria-hidden="true" size={20} strokeWidth={ICON_STROKE} />
          <span>{t(`theme.${x}`)}</span>
          {theme === x && <Check className="thememenu__check" aria-hidden="true" size={18} strokeWidth={ICON_STROKE} />}
        </button>
      </li>
    )
  })
}

export function ThemeSwitch() {
  const { t } = useI18n()
  const theme = useTheme()
  const ref = useRef<HTMLDetailsElement>(null)
  const Icon = ICON[theme]
  // Close on Escape (focus back on the button) or on a click outside, like More.
  useEffect(() => {
    const close = (e: Event) => {
      const d = ref.current
      if (!d?.open) return
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !d.contains(e.target as Node)) {
        d.open = false
        if (e instanceof KeyboardEvent) d.querySelector('summary')?.focus()
      }
    }
    document.addEventListener('keydown', close)
    document.addEventListener('click', close)
    return () => {
      document.removeEventListener('keydown', close)
      document.removeEventListener('click', close)
    }
  }, [])
  return (
    <details className="thememenu" ref={ref}>
      <summary className="thememenu__btn" aria-label={t(`theme.label.${theme}`)} title={t(`theme.label.${theme}`)}>
        <Icon aria-hidden="true" size={22} strokeWidth={ICON_STROKE} />
      </summary>
      <ul className="thememenu__menu" aria-label={t('theme.title')}>
        <Options
          onPick={() => {
            if (ref.current) ref.current.open = false
            ref.current?.querySelector('summary')?.focus()
          }}
        />
      </ul>
    </details>
  )
}

/** The three options as a group inside More (phones). */
export function ThemeList() {
  const { t } = useI18n()
  return (
    <li className="navmore__theme">
      <span className="navmore__label" id="theme-list-title">
        {t('theme.title')}
      </span>
      <ul className="thememenu__list" aria-labelledby="theme-list-title">
        <Options />
      </ul>
    </li>
  )
}
