/**
 * Session 15: entry of the /welcome landing page (welcome/index.html, welcome/fr/index.html).
 * No service worker registration, no Firebase, no AI: a static page with the app's tokens and fonts.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/google-sans-flex/rond.css'
import { applyTokens } from '../ui/applyTokens'
import { Welcome } from './Welcome'
import './welcome.css'

applyTokens()
const lang = document.documentElement.lang === 'fr' ? 'fr' : 'en'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Welcome lang={lang} />
  </StrictMode>,
)
