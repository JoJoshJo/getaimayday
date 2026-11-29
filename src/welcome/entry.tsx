/**
 * Session 15: entry of the welcome page (since Session 22: index.html at /, fr/index.html at /fr/).
 * No Firebase, no AI: a static page with the app's tokens and fonts.
 * Session 22: it registers the app's service worker too (silently: the "New version ready"
 * prompt stays in the app), so someone who has only seen / can still open / and /app/ offline.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/google-sans-flex/rond.css'
import { applyTokens } from '../ui/applyTokens'
import { Welcome } from './Welcome'
import './welcome.css'
import { registerSW } from 'virtual:pwa-register'

applyTokens()
const lang = document.documentElement.lang === 'fr' ? 'fr' : 'en'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Welcome lang={lang} />
  </StrictMode>,
)

if ('serviceWorker' in navigator) registerSW({ immediate: true })
