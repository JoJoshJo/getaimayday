/**
 * Session 15: the /welcome landing page (EN at /welcome/, FR at /welcome/fr/).
 * Separate from the app on purpose: someone in an emergency opens the app root and lands
 * on "Something's wrong", never on this page. Structure after developer.android.com/design
 * (header links, hero, three cards, two wide cards, a grid, two guide cards, link footer),
 * in AIMayday's own look (DESIGN.md Direction C).
 */
import { ArrowRight, ClipboardCheck, ExternalLink, ListChecks, Send, ShieldCheck, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import { messages } from '../i18n/messages'
import { ICON_STROKE, INCIDENT_ICON } from '../ui/icons'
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

const CARD_ICON = [ClipboardCheck, ListChecks, Send]

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noopener" target="_blank">
      {children}
      <ExternalLink className="w-ext" aria-hidden="true" size={14} strokeWidth={ICON_STROKE} />
    </a>
  )
}

/** Line illustration made for this page: a phone with a checklist, a lighthouse (Session 18b, was a life buoy), a crossed-out signal. */
function HeroArt() {
  return (
    <svg className="w-hero__art" viewBox="0 0 240 200" aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <rect x="70" y="20" width="100" height="168" rx="16" />
        <line x1="108" y1="34" x2="132" y2="34" />
        <rect x="86" y="58" width="16" height="16" rx="4" />
        <polyline points="89,66 93,70 100,62" />
        <line x1="110" y1="66" x2="154" y2="66" />
        <rect x="86" y="90" width="16" height="16" rx="4" />
        <polyline points="89,98 93,102 100,94" />
        <line x1="110" y1="98" x2="146" y2="98" />
        <rect x="86" y="122" width="16" height="16" rx="4" />
        <line x1="110" y1="130" x2="150" y2="130" />
        <line x1="86" y1="160" x2="154" y2="160" />
      </g>
      <g className="w-hero__light" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="186,118 196,108 206,118" />
        <rect x="188" y="118" width="16" height="12" />
        <line x1="183" y1="134" x2="209" y2="134" />
        <polygon points="189,134 203,134 210,186 182,186" />
        <line x1="185" y1="156" x2="207" y2="156" />
        <line x1="184" y1="164" x2="208" y2="164" />
        <polyline points="184,121 174,117 174,129 184,126" />
        <polyline points="208,121 218,117 218,129 208,126" />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.6">
        <path d="M18 70 a40 40 0 0 1 44 -8" />
        <path d="M28 82 a24 24 0 0 1 26 -5" />
        <line x1="20" y1="54" x2="58" y2="96" />
      </g>
    </svg>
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
  return (
    <div className="w-page">
      <a className="w-skip" href="#main">
        {lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}
      </a>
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

      <main id="main">
        <section className="w-hero" aria-labelledby="hero-title">
          <HeroArt />
          <div className="w-hero__text">
            <h1 id="hero-title">{c.heroTitle}</h1>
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
        </section>

        <section id="how" className="w-section" aria-labelledby="how-title">
          <h2 id="how-title">{c.howTitle}</h2>
          <ul className="w-grid w-grid--3">
            {c.cards.map((card, i) => {
              const Icon = CARD_ICON[i]
              return (
                <li key={card.title} className="w-card">
                  <Icon className="w-card__icon" aria-hidden="true" size={32} strokeWidth={ICON_STROKE} />
                  <h3>{card.title}</h3>
                  <p>
                    {card.text[0]} {card.text[1]}
                  </p>
                  <a className="w-link" href={card.href} onClick={card.href.startsWith('/') ? toApp : undefined}>
                    {card.link}
                    <ArrowRight aria-hidden="true" size={18} strokeWidth={ICON_STROKE} />
                  </a>
                </li>
              )
            })}
          </ul>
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
      </main>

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
  )
}
