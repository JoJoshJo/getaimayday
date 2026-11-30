/**
 * Session 15: the welcome page. Session 22: the front door, EN at /, FR at /fr/ (was /welcome/);
 * the app it opens lives at /app/.
 * In an emergency the orange "Something's wrong right now? Get help" button (top of every
 * screen size) and the installed app's icon go straight to the app's incident screen. Structure after developer.android.com/design
 * (header links, hero, three cards, two wide cards, a grid, two guide cards, link footer),
 * in AIMayday's own look (DESIGN.md Direction C).
 */
import { ArrowRight, ExternalLink, Menu, ShieldCheck, Sparkles } from 'lucide-react'
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { messages } from '../i18n/messages'
import { ICON_STROKE, INCIDENT_ICON } from '../ui/icons'
import { HowItWorks } from '../ui/HowItWorks'
import { BreathBloom } from './BreathBloom'
import { LogoWordmark } from '../ui/Logo'
import { copy, REPO_URL, WELCOME_INCIDENTS, type WLang } from './copy'

const LANG_KEY = 'aimayday.lang'
/** Opening the app from the French page opens it in French (same key as the app's i18n). */
const remember = (lang: WLang) => () => {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    // storage blocked: the app falls back to its default language
  }
}
const pageFor = (lang: WLang) => (lang === 'fr' ? '/fr/' : '/')
const shot = (id: string, lang: WLang) => `/welcome/shots/${id}-${lang}.jpg`

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener" target="_blank">
      {children}
      <ExternalLink className="w-ext" aria-hidden="true" size={14} strokeWidth={ICON_STROKE} />
    </a>
  )
}

function LangLinks({ lang, label }: { lang: WLang; label: string }) {
  return (
    <div className="w-lang" role="group" aria-label={label}>
      {/* Session 23: small text switch, "EN · FR", the current one bold and underlined. */}
      {(['en', 'fr'] as const).map((x, i) => (
        <Fragment key={x}>
          {i > 0 && (
            <span className="w-lang__dot" aria-hidden="true">
              ·
            </span>
          )}
          <a href={pageFor(x)} lang={x} hrefLang={x} aria-current={x === lang ? 'page' : undefined} onClick={remember(x)}>
            {x.toUpperCase()}
          </a>
        </Fragment>
      ))}
    </div>
  )
}

export function Welcome({ lang }: { lang: WLang }) {
  const c = copy[lang]
  const m = messages[lang]
  const toApp = remember(lang)
  // Session 22: the phone header keeps the section links behind a Menu button.
  const [menu, setMenu] = useState(false)
  // Session 22: an open incident on this device → a calm line at the top of the hero.
  const [openId, setOpenId] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    void import('./openIncident').then(({ latestOpenIncident }) => latestOpenIncident()).then((id) => live && setOpenId(id))
    return () => {
      live = false
    }
  }, [])
  // Session 25: the hero fills the rest of the first screen under the header band. The band's
  // height goes into --w-head (CSSOM, allowed by the CSP). Not while the phone menu is open, so
  // opening it does not resize the flower.
  const band = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = band.current
    if (!el || menu) return
    const set = () => document.documentElement.style.setProperty('--w-head', `${el.offsetHeight}px`)
    set()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [menu])
  const [before, after] = c.heroTitle.split(c.heroAccent)
  return (
    <>
      <a className="w-skip" href="#main">
        {lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}
      </a>
      {/* Session 21: the header and the hero form one full-width dark band in both themes
          (the dark data-theme forces the ink tokens inside it); the rest of the page keeps the
          normal background. */}
      <div className="w-band" data-theme="dark" ref={band}>
        <div className="w-page w-page--wide">
          <header className="w-header">
            <a className="w-logo" href={pageFor(lang)}>
              <LogoWordmark />
            </a>
            {/* Session 22: on phones the section links sit behind this button (hidden on wider screens). */}
            <button type="button" className="w-menu" aria-expanded={menu} aria-controls="w-nav" onClick={() => setMenu(!menu)}>
              <Menu aria-hidden="true" size={20} strokeWidth={ICON_STROKE} />
              {c.menu}
            </button>
            <nav id="w-nav" className="w-nav" data-open={menu || undefined} aria-label={c.nav.label} onClick={() => setMenu(false)}>
              {/* Session 24: on phones "Open app" is the first item of the Menu list. */}
              <a className="w-nav__open" href="/app/" onClick={toApp}>
                {c.openApp}
              </a>
              <a href="#how">{c.nav.how}</a>
              {/* Session 24: not in the one-row desktop header (French did not fit at 1280px); still in the Menu list. */}
              <a className="w-nav__menuonly" href="#incidents">
                {c.nav.incidents}
              </a>
              <a href="#privacy">{c.nav.privacy}</a>
              <a href="#ai">{c.nav.ai}</a>
            </nav>
            <div className="w-header__end">
              {/* Session 24: reading links left, product actions right: Open app, help, EN · FR. */}
              <a className="w-open" href="/app/" onClick={toApp}>
                {c.openApp}
              </a>
              <a className="w-help" href="/app/#/" aria-label={c.helpLabel} onClick={toApp}>
                {c.help}
              </a>
              <LangLinks lang={lang} label={c.langLabel} />
            </div>
          </header>
        </div>
      </div>

      <main id="main">
        <section className="w-hero w-band" data-theme="dark" aria-labelledby="hero-title">
          {openId && (
            <div className="w-page w-hero__notice">
              <p className="w-notice">
                {c.openIncident.text}
                <span aria-hidden="true"> · </span>
                <a href={`/app/#/incident/${openId}`} onClick={toApp}>
                  {c.openIncident.go}
                </a>
              </p>
            </div>
          )}
          <div className="w-page w-hero__inner">
            <div className="w-hero__text">
              <h1 id="hero-title">
                {before}
                <span className="w-accent">{c.heroAccent}</span>
                {after}
              </h1>
              <p className="w-lead">{c.heroIntro}</p>
              <div className="w-actions">
                <a className="w-btn" href="/app/" onClick={toApp}>
                  {c.open}
                </a>
                <a className="w-link" href="#how">
                  {c.seeHow}
                  <ArrowRight aria-hidden="true" size={18} strokeWidth={ICON_STROKE} />
                </a>
              </div>
            </div>
          </div>
          {/* Session 21: the bloom fills the hero behind the text (z-index); the dark fade is the text's ::before.
              After the text in the DOM so Tab reaches "Open AIMayday" first. */}
          <div className="w-hero__art">
            <BreathBloom words={c.bloom.words} label={c.bloom.label} keys={c.bloom.keys} />
          </div>
        </section>

        <div className="w-page">
          <section id="how" className="w-section" aria-labelledby="how-title">
            <h2 id="how-title">{c.howTitle}</h2>
            {/* Session 19: the pinned note cards (was three icon cards). */}
            <HowItWorks text={(k) => m[k]} href={{ ready: '/app/#/ready', incident: '/app/#/incidents', online: '#documents' }} onOpen={toApp} />
          </section>

          <section className="w-section" aria-label={`${c.wide[0].title}. ${c.wide[1].title}`}>
            <div className="w-grid w-grid--2">
              {c.wide.map((w) => (
                <article key={w.id} id={w.id} className="w-wide" aria-labelledby={`${w.id}-title`}>
                  <img src={shot(w.id, lang)} alt={w.alt} width={1280} height={720} loading="lazy" decoding="async" />
                  <div className="w-wide__body">
                    <h3 id={`${w.id}-title`}>{w.title}</h3>
                    <p>{w.text}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="w-muted w-small">{c.demoNote}</p>
          </section>

          <section id="incidents" className="w-section" aria-labelledby="incidents-title">
            <h2 id="incidents-title">{c.incidentsTitle}</h2>
            <p className="w-lead">{c.incidentsIntro}</p>
            <ul className="w-grid w-grid--3">
              {WELCOME_INCIDENTS.map((id) => {
                const Icon = INCIDENT_ICON[id]
                return (
                  <li key={id}>
                    <a className="w-tile" data-tone={id} href="/app/#/print" onClick={toApp}>
                      <span className="w-eyebrow">{c.eyebrow}</span>
                      <span className="w-tile__title">
                        <Icon className="w-tile__icon" aria-hidden="true" size={24} strokeWidth={ICON_STROKE} />
                        {m[`incident.${id}`]}
                      </span>
                      <span className="w-tile__text">{m[`tile.${id}`]}</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </section>

          <section id="privacy" className="w-section" aria-labelledby="privacy-title">
            <h2 id="privacy-title">{c.privacyTitle}</h2>
            <div className="w-grid w-grid--3">
              {c.privacy.map((col) => (
                <div key={col.title} className="w-card w-card--flat">
                  <h3>{col.title}</h3>
                  <ul className="w-list">
                    {col.items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="w-section" aria-label={`${c.aiTitle}. ${c.guidanceTitle}`}>
            <div className="w-grid w-grid--2">
              <article id="ai" className="w-card" aria-labelledby="ai-title">
                <Sparkles className="w-card__icon" aria-hidden="true" size={32} strokeWidth={ICON_STROKE} />
                <h2 id="ai-title" className="w-h3">
                  {c.aiTitle}
                </h2>
                {c.ai.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </article>
              <article className="w-card" aria-labelledby="guidance-title">
                <ShieldCheck className="w-card__icon" aria-hidden="true" size={32} strokeWidth={ICON_STROKE} />
                <h2 id="guidance-title" className="w-h3">
                  {c.guidanceTitle}
                </h2>
                {c.guidance.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </article>
            </div>
          </section>
        </div>
      </main>

      <div className="w-page">
        <footer className="w-footer">
          <div className="w-footer__cols">
            <div>
              <h2 className="w-footer__h">{c.footer.product}</h2>
              <ul>
                <li>
                  <a href="/app/#/" onClick={toApp}>
                    {c.footer.links.app}
                  </a>
                </li>
                <li>
                  <a href="/app/#/ready" onClick={toApp}>
                    {c.footer.links.ready}
                  </a>
                </li>
                <li>
                  <a href="/app/#/print" onClick={toApp}>
                    {c.footer.links.print}
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="w-footer__h">{c.footer.privacy}</h2>
              <ul>
                <li>
                  <a href="#privacy">{c.footer.links.privacy}</a>
                </li>
                <li>
                  <a href="#ai">{c.footer.links.ai}</a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="w-footer__h">{c.footer.open}</h2>
              <ul>
                <li>
                  <Ext href={REPO_URL}>{c.footer.links.github}</Ext>
                </li>
                <li>
                  <Ext href={`${REPO_URL}/blob/main/LICENSE`}>{c.footer.license}</Ext>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="w-footer__h">{c.footer.report}</h2>
              <ul>
                <li>
                  <Ext href="https://www.ic3.gov">{c.footer.links.ic3}</Ext>
                </li>
                <li>
                  <Ext href="https://www.cisa.gov/report">{c.footer.links.cisa}</Ext>
                </li>
              </ul>
            </div>
          </div>
          <div className="w-footer__end">
            <a className="w-logo" href={pageFor(lang)}>
              <LogoWordmark />
            </a>
            <p>{c.footer.disclaimer}</p>
            <p className="w-muted">{c.footer.built}</p>
            <LangLinks lang={lang} label={c.langLabel} />
          </div>
        </footer>
      </div>
    </>
  )
}
