/**
 * Session 22: does this device have an open incident? Read the app's own database (Dexie
 * 'aimayday', src/storage/db.ts) the same way the app does (OpenIncidents.tsx: status 'open',
 * newest first). Never creates the database: a visitor who never opened the app gets nothing.
 * Loaded lazily by the welcome page so Dexie is not in its first download.
 */
import Dexie from 'dexie'
import { db } from '../storage/db'

export async function latestOpenIncident(): Promise<string | null> {
  try {
    if (!(await Dexie.exists(db.name))) return null
    const open = await db.incidents.where('status').equals('open').reverse().sortBy('started_at')
    return open[0]?.id ?? null
  } catch {
    return null // storage blocked or unavailable: the welcome page simply shows no line
  }
}
