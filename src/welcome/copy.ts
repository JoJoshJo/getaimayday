/**
 * Session 15: text of the /welcome landing page (EN + FR). Kept out of the app's i18n
 * messages so the app bundle does not grow. Same copy rules (tests/welcome.test.ts):
 * no em dashes, no "!", no buzzwords, no emoji, no invented numbers or claims.
 * Every privacy and AI statement here was checked against the code (see SESSION_HANDOFF
 * Session 15): Pack context = src/pack/build.ts businessContext, documents = online/jobs.ts,
 * photo double-check = triage/FoundOnScreen.tsx, fix-it questions = ask/answer.ts.
 */
import type { Incident } from '../plans/schema'

export type WLang = 'en' | 'fr'

/**
 * Same order as INCIDENTS in plans/schema.ts (a test checks it). Not imported from there:
 * that module pulls in zod, which would share a chunk with the app and run before the
 * app's zodConfig (jitless), so its eval probe would trip the CSP.
 */
export const WELCOME_INCIDENTS = ['ransomware', 'bec', 'phishing', 'lost-device', 'outage'] as const satisfies readonly Incident[]

export const REPO_URL = 'https://github.com/JoJoshJo/getaimayday'

type Card = { title: string; text: [string, string]; link: string; href: string }

export const copy = {
  en: {
    title: 'AIMayday: calm, step-by-step help when a cyber attack hits your small business',
    nav: { how: 'How it works', incidents: 'Incidents', privacy: 'Privacy', ai: 'How the AI works', label: 'Sections' },
    langLabel: 'Language',
    help: "Something's wrong right now? Get help",
    heroTitle: 'Calm help for a bad day at work',
    heroIntro: 'A step-by-step guide for when a cyber attack hits your small business, and it keeps working when your internet is down.',
    open: 'Open AIMayday',
    seeHow: 'See how it works',
    howTitle: 'How it works',
    cards: [
      { title: 'Get ready', text: ['On a calm day, add your contacts and a few details about your business.', 'Then save your Offline Pack, so answers are ready even without internet.'], link: 'Prepare your business', href: '/#/ready' },
      { title: 'During an incident', text: ['Choose what happened and follow the plan one step at a time, each step with its official source.', 'It works offline, and on-device AI can answer questions on computers that support it.'], link: 'See the incident plans', href: '/#/print' },
      { title: 'Back online', text: ['Cloud AI drafts the incident report and messages to your bank, insurer, staff and customers.', 'You see exactly what will be sent before anything leaves the device.'], link: 'See the documents', href: '#documents' },
    ] as Card[],
    wide: [
      { id: 'offline', title: 'Works when the internet is down', text: 'After the first visit, the app, the plans and your saved answers open with no connection. On a computer where Chrome can run Gemini Nano, questions are answered on the device itself.', alt: 'The ransomware plan open with the status "Offline" in the top bar. Made-up demo data.' },
      { id: 'documents', title: 'Your data stays with you', text: 'What you type is saved only on this device. When cloud AI writes a document, you first see the exact text that will be sent, and your notes are left out unless you tick the box.', alt: 'The "Before anything is sent" preview for an incident report. Made-up demo data.' },
    ],
    demoNote: 'Screenshots use made-up demo data (Sunrise Dental).',
    incidentsTitle: 'Plans for five kinds of incident',
    incidentsIntro: 'Each plan is a short list of steps, written in plain words, in English and French.',
    eyebrow: 'Plan',
    privacyTitle: 'Privacy, in plain words',
    privacy: [
      { title: 'Stays on this device', items: ['What you type to describe the problem. On-device AI reads it, or nothing does.', 'Photos, notes, contacts, your business details and the incident log.', 'There is no account. Clearing this browser’s data deletes it all.'] },
      { title: 'Sent only after you tap and see a preview', items: ['Offline Pack: your type of business, country, staff count, email provider, important systems, backups, and which kinds of contact you have.', 'Back-online documents: a summary of the incident log. Notes only if you tick the box, never for the customer notice.', 'Photo double-check: that one photo, only if you ask for it.'] },
      { title: 'Never sent', items: ['Your business name.', 'Names, phone numbers and emails of your contacts.', 'Note: on computers without on-device AI, questions about everyday IT problems may be answered by cloud AI. A line under the question box says so.'] },
    ],
    aiTitle: 'How the AI works',
    ai: ['Firebase AI Logic hybrid inference runs everything. On incident day, Gemini Nano runs on the device in Chrome: it reads your description, reads a photo of the ransom screen, and answers questions about a step, with no internet.', 'On-device AI needs a desktop version of Chrome that supports it. Without it, the Offline Pack and the checklist still work.', 'Cloud Gemini builds the Offline Pack on a calm day and writes the back-online documents, only after a preview. Firebase App Check protects these calls.', 'Every answer shows where it came from: on-device AI, cloud AI, Offline Pack or checklist, as reported by the SDK.'],
    guidanceTitle: 'Built on official guidance',
    guidance: ['The plans follow guidance from CISA, the FBI (IC3), NIST, the FTC, Ready.gov and the Canadian Centre for Cyber Security.', 'Every step names its source, with a link. AI never changes the plans: it only helps you find and use them.'],
    footer: {
      product: 'Product', privacy: 'Privacy', open: 'Open source', report: 'Report a crime',
      links: { app: 'Open AIMayday', ready: 'Get ready', print: 'Print your plans', privacy: 'Privacy in plain words', ai: 'How the AI works', github: 'Source code on GitHub', ic3: 'FBI: ic3.gov', cisa: 'CISA: report an incident' },
      disclaimer: 'Not a replacement for professional help. In the US, report to the FBI (ic3.gov) and CISA.',
      license: 'Apache License 2.0',
      built: 'Built for Firebase #BuildHybridAI 2026',
    },
  },
  fr: {
    title: 'AIMayday : une aide calme, étape par étape, quand une cyberattaque frappe votre petite entreprise',
    nav: { how: 'Comment ça marche', incidents: 'Incidents', privacy: 'Confidentialité', ai: 'Comment fonctionne l’IA', label: 'Sections' },
    langLabel: 'Langue',
    help: 'Un problème en ce moment ? Obtenir de l’aide',
    heroTitle: 'Une aide calme pour une mauvaise journée au travail',
    heroIntro: 'Un guide étape par étape pour quand une cyberattaque frappe votre petite entreprise, qui fonctionne même sans internet.',
    open: 'Ouvrir AIMayday',
    seeHow: 'Voir comment ça marche',
    howTitle: 'Comment ça marche',
    cards: [
      { title: 'Se préparer', text: ['Un jour calme, ajoutez vos contacts et quelques informations sur votre entreprise.', 'Enregistrez ensuite votre Pack hors ligne, pour avoir des réponses même sans internet.'], link: 'Préparer votre entreprise', href: '/#/ready' },
      { title: 'Pendant un incident', text: ['Choisissez ce qui s’est passé et suivez le plan une étape à la fois, chaque étape avec sa source officielle.', 'Cela fonctionne hors ligne, et l’IA sur l’appareil peut répondre aux questions sur les ordinateurs compatibles.'], link: 'Voir les plans d’incident', href: '/#/print' },
      { title: 'De retour en ligne', text: ['L’IA dans le cloud rédige le rapport d’incident et les messages pour votre banque, votre assureur, votre équipe et vos clients.', 'Vous voyez exactement ce qui sera envoyé avant que quoi que ce soit ne quitte l’appareil.'], link: 'Voir les documents', href: '#documents' },
    ] as Card[],
    wide: [
      { id: 'offline', title: 'Fonctionne quand internet est coupé', text: 'Après la première visite, l’application, les plans et vos réponses enregistrées s’ouvrent sans connexion. Sur un ordinateur où Chrome peut faire tourner Gemini Nano, les questions trouvent leur réponse sur l’appareil lui-même.', alt: 'Le plan rançongiciel ouvert avec le statut « Hors ligne » dans la barre du haut. Données de démonstration inventées.' },
      { id: 'documents', title: 'Vos données restent chez vous', text: 'Ce que vous saisissez est enregistré uniquement sur cet appareil. Quand l’IA dans le cloud rédige un document, vous voyez d’abord le texte exact qui sera envoyé, et vos notes sont exclues sauf si vous cochez la case.', alt: 'L’aperçu « Avant tout envoi » d’un rapport d’incident. Données de démonstration inventées.' },
    ],
    demoNote: 'Les captures utilisent des données de démonstration inventées (Sunrise Dental).',
    incidentsTitle: 'Des plans pour cinq types d’incident',
    incidentsIntro: 'Chaque plan est une courte liste d’étapes, en mots simples, en français et en anglais.',
    eyebrow: 'Plan',
    privacyTitle: 'La confidentialité, en mots simples',
    privacy: [
      { title: 'Reste sur cet appareil', items: ['Ce que vous tapez pour décrire le problème. L’IA sur l’appareil le lit, sinon rien ne le lit.', 'Les photos, les notes, les contacts, les informations sur votre entreprise et le journal d’incident.', 'Il n’y a pas de compte. Effacer les données de ce navigateur efface tout.'] },
      { title: 'Envoyé seulement après votre accord et un aperçu', items: ['Pack hors ligne : votre type d’entreprise, le pays, le nombre d’employés, le fournisseur de messagerie, les systèmes importants, les sauvegardes, et les types de contacts que vous avez.', 'Documents de retour en ligne : un résumé du journal d’incident. Les notes seulement si vous cochez la case, jamais pour l’avis aux clients.', 'Vérification d’une photo : cette seule photo, seulement si vous le demandez.'] },
      { title: 'Jamais envoyé', items: ['Le nom de votre entreprise.', 'Les noms, numéros de téléphone et adresses e-mail de vos contacts.', 'À noter : sur les ordinateurs sans IA sur l’appareil, les questions sur les problèmes informatiques courants peuvent recevoir une réponse de l’IA dans le cloud. Une ligne sous la zone de question le signale.'] },
    ],
    aiTitle: 'Comment fonctionne l’IA',
    ai: ['L’inférence hybride de Firebase AI Logic fait tout tourner. Le jour de l’incident, Gemini Nano tourne sur l’appareil dans Chrome : il lit votre description, lit la photo de l’écran de rançon et répond aux questions sur une étape, sans internet.', 'L’IA sur l’appareil demande une version de Chrome pour ordinateur qui la prend en charge. Sans elle, le Pack hors ligne et la liste de contrôle fonctionnent quand même.', 'Gemini dans le cloud construit le Pack hors ligne un jour calme et rédige les documents de retour en ligne, seulement après un aperçu. Firebase App Check protège ces appels.', 'Chaque réponse indique sa provenance : IA sur l’appareil, IA dans le cloud, Pack hors ligne ou liste de contrôle, telle que signalée par le SDK.'],
    guidanceTitle: 'Fondé sur des conseils officiels',
    guidance: ['Les plans suivent les conseils de la CISA, du FBI (IC3), du NIST, de la FTC, de Ready.gov et du Centre canadien pour la cybersécurité.', 'Chaque étape cite sa source, avec un lien. L’IA ne modifie jamais les plans : elle vous aide seulement à les trouver et à les suivre.'],
    footer: {
      product: 'Produit', privacy: 'Confidentialité', open: 'Code source', report: 'Signaler un crime',
      links: { app: 'Ouvrir AIMayday', ready: 'Se préparer', print: 'Imprimer vos plans', privacy: 'La confidentialité en mots simples', ai: 'Comment fonctionne l’IA', github: 'Code source sur GitHub', ic3: 'FBI : ic3.gov', cisa: 'CISA : signaler un incident' },
      disclaimer: 'Ne remplace pas l’aide d’un professionnel. Aux États-Unis, signalez-le au FBI (ic3.gov) et à la CISA.',
      license: 'Licence Apache 2.0',
      built: 'Conçu pour Firebase #BuildHybridAI 2026',
    },
  },
} as const
