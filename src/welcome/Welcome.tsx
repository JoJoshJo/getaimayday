/**
 * Session 15: the /welcome landing page (EN at /welcome/, FR at /welcome/fr/).
 * Separate from the app on purpose: someone in an emergency opens the app root and lands
 * on "Something's wrong", never on this page. Structure after developer.android.com/design
 * (header links, hero, three cards, two wide cards, a grid, two guide cards, link footer),
 * in AIMayday's own look (DESIGN.md Direction C).
 */
import { ArrowRight, ExternalLink, ShieldCheck, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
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
const pageFor = (lang: WLang) => (lang === 'fr' ? '/welcome/fr/' : '/welcome/')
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
      {(['en', 'fr'] as const).map((x) => (
        <a key={x} href={pageFor(x)} lang={x} hrefLang={x} aria-current={x === lang ? 'page' : undefined} onClick={remember(x)}>
          {x.toUpperCase()}
        </a>
      ))}
    </div>
  )
}

export function Welcome({ lang }: { lang: WLang }) {
  const c = copy[lang]
  const m = messages[lang]
  const toApp = remember(lang)
  const [before, after] = c.heroTitle.split(c.heroAccent)
  return (
    <>
      <a className="w-skip" href="#main">
        {lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}
      </a>
      {/* Session 21: the header and the hero form one full-width dark band in both themes
          (the dark data-theme forces the ink tokens inside it); the rest of the page keeps the
          normal background. */}
      <div className="w-band" data-theme="dark">
        <div className="w-page">
          <header className="w-header">
            <a className="w-logo" href={pageFor(lang)}>
              <LogoWordmark />
            </a>
            <nav className="w-nav" aria-label={c.nav.label}>
              <a href="#how">{c.nav.how}</a>
              <a href="#incidents">{c.nav.incidents}</a>
              <a href="#privacy">{c.nav.privacy}</a>
              <a href="#ai">{c.nav.ai}</a>
            </nav>
            <div className="w-header__end">
              <a className="w-help" href="/#/" onClick={toApp}>
                {c.help}
              </a>
              <LangLinks lang={lang} label={c.langLabel} />
            </div>
          </header>
        </div>
      </div>

      <main id="main">
        <section className="w-hero w-band" data-theme="dark" aria-labelledby="hero-title">
          <div className="w-page w-hero__inner">
            <div className="w-hero__text">
              <h1 id="hero-title">
                {before}
                <span className="w-accent">{c.heroAccent}</span>
                {after}
              </h1>
              <p className="w-lead">{c.heroIntro}</p>
              <div className="w-actions">
                <a className="w-btn" href="/#/" onClick={toApp}>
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
            <HowItWorks text={(k) => m[k]} href={{ ready: '/#/ready', incident: '/#/incidents', online: '#documents' }} onOpen={toApp} />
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
                    <a className="w-tile" data-tone={id} href="/#/print" onClick={toApp}>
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
                  <a href="/#/" onClick={toApp}>
                    {c.footer.links.app}
                  </a>
                </li>
                <li>
                  <a href="/#/ready" onClick={toApp}>
                    {c.footer.links.ready}
                  </a>
                </li>
                <li>
                  <a href="/#/print" onClick={toApp}>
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
