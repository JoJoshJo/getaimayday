/**
 * Session 17: light / dark switch. "device" (default) follows prefers-color-scheme;
 * "light" / "dark" set data-theme on <html>, which the token sheet honours
 * (src/ui/applyTokens.ts). public/theme.js applies the saved choice before the first
 * paint; this module changes it at run time. Same key and values in both files (tested).
 */
import { useSyncExternalStore } from 'react'

export const THEME_KEY = 'aimayday.theme'
export const THEMES = ['device', 'light', 'dark'] as const
export type Theme = (typeof THEMES)[number]

const listeners = new Set<() => void>()

export function getTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY)
    return t === 'light' || t === 'dark' ? t : 'device'
  } catch {
    return 'device'
  }
}

/** Puts a choice on <html>: data-theme for light/dark, none for device. */
export function applyTheme(t: Theme, root: HTMLElement = document.documentElement): void {
  if (t === 'device') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', t)
}

export function setTheme(t: Theme): void {
  try {
    if (t === 'device') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, t)
  } catch {
    // storage blocked: the choice lasts until the page is closed
  }
  current = t
  applyTheme(t)
  listeners.forEach((l) => l())
}

let current: Theme | undefined

export function useTheme(): Theme {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => (current ??= getTheme()),
  )
}
