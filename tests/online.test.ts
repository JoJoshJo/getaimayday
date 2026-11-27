/** Back-online cloud jobs: what is sent, prompts, output checks. Cloud calls are faked. */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanDoc, DOC_JOBS, JOB_LOG, jobTakesNotes, latestByJob, docTime, incidentSummary, timelineLines, jobPlaceholders, jobPrompt, RULE_STEP_IDS, runDocJob, type DocGenerate } from '../src/features/online/jobs'
import { messages } from '../src/i18n/messages'
import { rawPlans } from '../src/plans'
import type { Plan } from '../src/plans/schema'
import type { IncidentRecord } from '../src/storage/db'

const plan = rawPlans.en.ransomware as Plan
const T0 = Date.UTC(2026, 10, 25, 9, 0)
const record: IncidentRecord = {
  id: 'i1', incident: 'ransomware', plan_id: 'ransomware', plan_version: plan.version, started_at: T0, status: 'open',
  steps: { 'use-clean-device': T0 + 60_000, 'disconnect-network': T0 + 120_000 },
  events: [
    { at: T0, kind: 'started', chosen_by: 'tile' },
    { at: T0 + 180_000, kind: 'note', text: 'Called Riverdale IT at 555-0142.' },
    { at: T0 + 200_000, kind: 'photo', photo_id: 'p1' },
    { at: T0 + 240_000, kind: 'triage', photo_id: 'p1', source: 'checklist', confidence: null,
      fields: { incident_type: 'ransomware', is_ransom_demand: true, ransom_amount: 0.35, currency: 'BTC', group_name: null, contact_method: null, deadline: null, file_extension: null },
      status: { incident_type: 'added', is_ransom_demand: 'added', ransom_amount: 'added', currency: 'added', group_name: 'empty', contact_method: 'empty', deadline: 'empty', file_extension: 'empty' } },
  ],
}

describe('incidentSummary (what is sent)', () => {
  const NY = 'America/New_York'
  const withNotes = incidentSummary(record, plan, { includeNotes: true, timeZone: NY })
  const noNotes = incidentSummary(record, plan, { includeNotes: false, timeZone: NY })
  it('has the timeline, done and open steps, confirmed screen fields', () => {
    expect(withNotes).toContain('Nov 25, 4:01 AM EST: Marked done: Use a clean device, not the infected computer')
    expect(withNotes).toMatch(/not done yet:[\s\S]*Restore/)
    expect(withNotes).toContain('ransom_amount: 0.35')
    expect(withNotes).not.toContain('group_name')
  })
  it('notes only when the user keeps them on; photos never', () => {
    expect(withNotes).toContain('555-0142')
    expect(noNotes).not.toContain('555-0142')
    expect(withNotes).not.toContain('p1')
  })
})

describe('jobPrompt', () => {
  it.each(DOC_JOBS)('%s: rules + log fenced + language', (job) => {
    const p = jobPrompt(job, 'LOG', 'fr')
    expect(p).toContain('<incident_log>\nLOG\n</incident_log>')
    expect(p).toContain('French')
    expect(p).toMatch(/Never advise paying a ransom/)
    expect(p).toMatch(/placeholders in square brackets/)
  })
})

describe('runDocJob', () => {
  const gen = (text: string, inferenceSource: string | undefined = 'in_cloud'): DocGenerate => async () => ({ text, inferenceSource, model: 'm' })
  it('cleans style but keeps lines', async () => {
    const r = await runDocJob('p', gen('## Summary\n**Files locked** — at 9:00!\n\n\n\nNext'))
    expect(r.text).toBe('Summary\nFiles locked, at 9:00.\n\nNext')
  })
  it('rejects non-cloud, empty and unsafe answers', async () => {
    await expect(runDocJob('p', gen('ok', 'on_device'))).rejects.toThrow(/cloud/)
    const none: DocGenerate = async () => ({ text: 'ok', inferenceSource: undefined, model: 'm' })
    await expect(runDocJob('p', none)).rejects.toThrow(/cloud/)
    await expect(runDocJob('p', gen('   '))).rejects.toThrow(/Empty/)
    await expect(runDocJob('p', gen('Next steps: pay the ransom to recover files.'))).rejects.toThrow(/safety/)
  })
  it('allows "do not pay" sentences', async () => {
    expect((await runDocJob('p', gen('Do not pay the ransom.'))).text).toBe('Do not pay the ransom.')
  })
  it('cleanDoc', () => expect(cleanDoc('a – b')).toBe('a, b'))
})

// ---- Session 13 ----
const NY = 'America/New_York'
const frPlan = rawPlans.fr.ransomware as Plan

describe('Session 13: the log sent to the AI', () => {
  const en = incidentSummary(record, plan, { includeNotes: true, timeZone: NY })
  const fr = incidentSummary(record, frPlan, { includeNotes: true, lang: 'fr', timeZone: NY })
  it('local time with a short zone label, never UTC (EN and FR)', () => {
    expect(en).toContain('Started: Nov 25, 2026, 4:00 AM EST')
    expect(fr).toContain('Début : 25 nov. 2026, 04:00 EST'.replace(' :', ':'))
    for (const s of [en, fr]) expect(s).not.toMatch(/UTC/)
    expect(docTime(T0, 'fr', { timeZone: 'Europe/Paris' })).toBe('25 nov., 10:00 GMT+1')
    expect(docTime(T0, 'en', { timeZone: 'UTC' })).toBe('Nov 25, 9:00 AM GMT')
  })
  it('ticked steps are listed as "Marked done: <exact title>"', () => {
    for (const s of plan.steps.filter((s) => record.steps[s.id])) expect(en).toContain(`Marked done: ${s.title}`)
    expect(fr).toContain('Cochée: Utilisez un appareil sain, pas l’ordinateur infecté')
  })
  it('notes are labelled "Note added", only when ticked', () => {
    expect(en).toContain('Nov 25, 4:03 AM EST: Note added: Called Riverdale IT at 555-0142.')
    expect(fr).toContain('Note ajoutée: Called Riverdale IT')
    expect(incidentSummary(record, plan, { includeNotes: false })).not.toContain('Note added')
  })
  it('rule steps go under Remember, not under "not done yet"', () => {
    const open = en.slice(en.indexOf('Plan steps not done yet:'), en.indexOf('Remember'))
    expect(open).not.toContain('Do not contact the attackers')
    expect(open).not.toContain('Leave affected computers as they are')
    expect(open).toContain('Restore only with your IT contact')
    expect(en).toMatch(/Remember \(rules from the plan, not tasks\):\n- Do not contact the attackers\n- Leave affected computers as they are/)
    expect(fr).toContain('À retenir')
  })
  it('every rule step id exists in a plan (renames fail here)', () => {
    const ids = new Set(Object.values(rawPlans.en).flatMap((p) => (p as Plan).steps.map((s) => s.id)))
    for (const id of RULE_STEP_IDS) expect(ids.has(id)).toBe(true)
  })
})

describe('Session 13: every document prompt has the shared rules (EN and FR)', () => {
  for (const lang of ['en', 'fr'] as const)
    it.each(DOC_JOBS)(`${lang} %s: "Marked done" rule, placeholder rule, no UTC`, (job) => {
      const p = jobPrompt(job, 'LOG', lang)
      // Session 14: only the report and the insurer notice see ticked steps (and so the rule).
      if (JOB_LOG[job].timeline) {
        expect(p).toContain(`Report each one as "${lang === 'fr' ? 'Cochée' : 'Marked done'}: <exact step title>"`)
        expect(p).toMatch(/Never reword a ticked step/)
      } else expect(p).toMatch(/never say a step was done/)
      expect(p).toMatch(/never fill in real contact details/)
      for (const ph of jobPlaceholders(job, lang)) expect(p).toContain(ph)
      // Session 13b: the prompt no longer names the note label (the model put it on every line).
      expect(p).not.toMatch(/Note added|Note ajoutée/)
      if (JOB_LOG[job].timeline) {
        expect(p).toMatch(/copy those lines exactly as written/)
        expect(p).toMatch(/add no labels of your own/)
      }
    })
  it('bank and insurer get what they need to act', () => {
    expect(jobPlaceholders('draft_bank', 'en')).toEqual(['[Business name]', '[Account number]', '[Your name]', '[Phone number]'])
    expect(jobPlaceholders('draft_insurer', 'en')).toEqual(['[Business name]', '[Policy number]', '[Your name]', '[Phone number]'])
    expect(jobPlaceholders('draft_bank', 'fr')).toContain('[Numéro de compte]')
  })
  it('the report has a Remember section', () => expect(jobPrompt('report', 'LOG', 'en')).toMatch(/Remember \(only the rules/))
})

describe('Session 13: "Include my notes" is off by default', () => {
  it('BackOnline starts with includeNotes false', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'features', 'online', 'BackOnline.tsx'), 'utf8')
    expect(src).toMatch(/const \[includeNotes, setIncludeNotes\] = useState\(false\)/)
  })
})

// ---- Session 13b: "Note added" was put on every timeline line by the model ----
describe('Session 13b: the timeline is built in code', () => {
  // J's live case: 4 ticked steps, "Include my notes" unticked.
  const T = Date.UTC(2026, 10, 26, 20, 3)
  const j: IncidentRecord = {
    ...record, started_at: T - 60_000,
    steps: { 'use-clean-device': T, 'disconnect-network': T + 10_000, 'check-other-devices': T + 20_000, 'restore-with-it': T + 60_000 },
    events: [{ at: T - 60_000, kind: 'started', chosen_by: 'tile' }, { at: T + 30_000, kind: 'note', text: 'it happened in the morning' }],
  }
  const opts = { timeZone: NY }
  it('ticked steps, notes unticked: no "Note added" line at all', () => {
    const tl = timelineLines(j, plan, { ...opts, includeNotes: false })
    expect(tl).toEqual([
      'Nov 26, 3:02 PM EST: Incident started in AIMayday',
      'Nov 26, 3:03 PM EST: Marked done: Use a clean device, not the infected computer',
      'Nov 26, 3:03 PM EST: Marked done: Disconnect the infected computer from the network',
      'Nov 26, 3:03 PM EST: Marked done: Check your other computers',
      'Nov 26, 3:04 PM EST: Marked done: Restore only with your IT contact',
    ])
    expect(incidentSummary(j, plan, { ...opts, includeNotes: false })).not.toMatch(/Note added/)
  })
  it('one note ticked: exactly one "Note added" line, in time order', () => {
    const tl = timelineLines(j, plan, { ...opts, includeNotes: true })
    expect(tl.filter((t) => t.includes('Note added'))).toEqual(['Nov 26, 3:03 PM EST: Note added: it happened in the morning'])
    expect(tl.indexOf('Nov 26, 3:03 PM EST: Note added: it happened in the morning')).toBe(4) // after the 3 steps at 3:03
    const sum = incidentSummary(j, plan, { ...opts, includeNotes: true })
    expect(sum.match(/Note added/g)).toHaveLength(1)
  })
  it('every line starts with its time; labels only from the entry kind', () => {
    for (const t of timelineLines(record, plan, { ...opts, includeNotes: true })) expect(t).toMatch(/^[A-Z][a-z]{2} \d{1,2}, \d{1,2}:\d\d [AP]M [A-Z]+: (Incident started|Marked done: |Note added: |Details confirmed from a photo)/)
  })
  it('FR: same rules ("Cochée", "Note ajoutée" once)', () => {
    const tl = timelineLines(j, frPlan, { ...opts, includeNotes: true, lang: 'fr' })
    expect(tl.filter((t) => t.includes('Note ajoutée'))).toHaveLength(1)
    expect(tl.filter((t) => t.includes('Cochée: '))).toHaveLength(4)
  })
})

// ---- Session 14: what each document may contain ----
describe('Session 14: timeline and notes per document', () => {
  const T = Date.UTC(2026, 10, 26, 20, 3)
  const j: IncidentRecord = {
    ...record, started_at: T - 60_000,
    steps: { 'use-clean-device': T, 'restore-with-it': T + 60_000 },
    events: [{ at: T - 60_000, kind: 'started', chosen_by: 'tile' }, { at: T + 30_000, kind: 'note', text: 'Sam at 555-0142 says the server is down' }],
  }
  const log = (job: (typeof DOC_JOBS)[number], includeNotes = true, lang: 'en' | 'fr' = 'en') =>
    incidentSummary(j, lang === 'fr' ? frPlan : plan, { includeNotes, job, lang, timeZone: NY })
  const expectWith = { report: true, draft_insurer: true, next_steps: false, draft_staff: false, draft_bank: false, draft_customers: false } as const
  const notesQuoted = { report: true, draft_insurer: true, next_steps: false, draft_staff: false, draft_bank: false, draft_customers: false } as const
  const notesSent = { report: true, draft_insurer: true, next_steps: true, draft_staff: true, draft_bank: true, draft_customers: false } as const

  for (const job of DOC_JOBS)
    it(`${job}: timeline ${expectWith[job] ? 'yes' : 'no'}, notes ${notesSent[job] ? (notesQuoted[job] ? 'in the timeline' : 'background only') : 'never'}`, () => {
      const l = log(job)
      expect(l).toContain('Incident type: ransomware')
      expect(l).toContain('Started: Nov 26, 2026, 3:02 PM EST')
      expect(l.includes('Timeline (built by the app')).toBe(expectWith[job])
      expect(l.includes('Marked done')).toBe(expectWith[job])
      expect(l.includes('Note added: Sam at 555-0142')).toBe(notesQuoted[job])
      expect(l.includes('555-0142')).toBe(notesSent[job])
      if (notesSent[job] && !notesQuoted[job]) expect(l).toContain('background only: do not quote')
      expect(log(job, false)).not.toContain('555-0142') // unticked: never
      const p = jobPrompt(job, l, 'en')
      expect(p.includes('copy those lines exactly as written')).toBe(expectWith[job])
      if (!expectWith[job]) expect(p).toMatch(/Do not include a timeline/)
      if (notesSent[job] && !notesQuoted[job]) expect(p).toMatch(/Never quote them/)
    })

  it('customers: never notes, even ticked, in EN and FR; no checkbox for it', () => {
    expect(log('draft_customers', true)).not.toContain('555-0142')
    expect(log('draft_customers', true, 'fr')).not.toContain('555-0142')
    expect(jobTakesNotes('draft_customers')).toBe(false)
    for (const job of DOC_JOBS.filter((x) => x !== 'draft_customers')) expect(jobTakesNotes(job)).toBe(true)
    const ui = readFileSync(join(__dirname, '..', 'src', 'features', 'online', 'BackOnline.tsx'), 'utf8')
    expect(ui).toMatch(/jobTakesNotes\(phase\.job\) \? \(\s*<label className="online__check">/)
    expect(ui).toMatch(/t\('online\.noNotes'\)/)
  })
  it('bank: no timeline, no ticked steps, no open plan steps, has the start time', () => {
    const l = log('draft_bank')
    expect(l).not.toMatch(/Marked done|Plan steps not done yet|Remember/)
    expect(l).toContain('Started: ')
  })
  it('FR follows the same split', () => {
    expect(log('draft_bank', true, 'fr')).not.toMatch(/Chronologie|Cochée|Note ajoutée/)
    expect(log('report', true, 'fr')).toMatch(/Chronologie[\s\S]*Cochée[\s\S]*Note ajoutée/)
  })
})

describe('Session 14: only the latest version of each document is shown in full', () => {
  const d = (at: number, job: (typeof DOC_JOBS)[number]) => ({ at, job, text: `${job}@${at}` })
  it('groups newest first; older versions kept, newest first', () => {
    const g = latestByJob([d(50, 'draft_bank'), d(40, 'report'), d(30, 'draft_bank'), d(20, 'report'), d(10, 'draft_bank')])
    expect(g.map((x) => x.latest.text)).toEqual(['draft_bank@50', 'report@40'])
    expect(g[0].older.map((x) => x.at)).toEqual([30, 10])
    expect(g[1].older.map((x) => x.at)).toEqual([20])
    expect(latestByJob([d(1, 'report')])[0].older).toEqual([])
  })
  it('older versions in a closed <details>, no Copy or Print there, labels EN/FR', () => {
    const ui = readFileSync(join(__dirname, '..', 'src', 'features', 'online', 'BackOnline.tsx'), 'utf8')
    const older = ui.slice(ui.indexOf('<details className="doc__older">'), ui.indexOf('</details>'))
    expect(older).not.toMatch(/online\.copy|online\.print|<button/)
    expect(older).not.toMatch(/open/)
    expect(messages.en['online.older']).toBe('Earlier versions ({n})')
    expect(messages.fr['online.older']).toBe('Versions précédentes ({n})')
  })
})
