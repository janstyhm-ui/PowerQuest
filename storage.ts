import { fresh, type Game, type Session } from './engine'
import { exercises } from './exercises'
import { missions } from './missions'
export type Settings = {
  calm: boolean
  effects: boolean
  music: boolean
  speech: boolean
  vibration: boolean
}
const defaults: Settings = {
  calm: false,
  effects: true,
  music: false,
  speech: false,
  vibration: false,
}
export function settings(): Settings {
  try {
    return {
      ...defaults,
      ...JSON.parse(localStorage.getItem('powerquest-settings') || '{}'),
    }
  } catch {
    return defaults
  }
}
export function storeSettings(value: Settings) {
  localStorage.setItem('powerquest-settings', JSON.stringify(value))
}
const list = (v: unknown): v is unknown[] => Array.isArray(v)
const integer = (v: unknown, max: number, min = 0) =>
  typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max
const strings = (v: unknown) => list(v) && v.every((x) => typeof x === 'string')
const date = (v: unknown) =>
  typeof v === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  Number.isFinite(Date.parse(v))
const exercise = (id: string) => Object.hasOwn(exercises, id)
const mission = (id: unknown) =>
  typeof id === 'string' && Object.hasOwn(missions, id)
function validSession(s: Session) {
  return (
    s &&
    typeof s.id === 'string' &&
    mission(s.mission) &&
    strings(s.steps) &&
    s.steps.every((id) => id === 'warm' || id === 'cool' || exercise(id)) &&
    integer(s.index, s.steps.length - 1) &&
    ['prep', 'count', 'work', 'rest', 'finish'].includes(s.stage) &&
    integer(s.seconds, 3600) &&
    integer(s.done, s.steps.length) &&
    integer(s.xp, 100000) &&
    integer(s.reps, 100) &&
    integer(s.side, 1) &&
    (s.boss === null || integer(s.boss, 7)) &&
    date(s.day) &&
    [s.easy, s.paused, s.rewarded].every((v) => typeof v === 'boolean')
  )
}
export function migrate(value: unknown): Game {
  const raw = value as
    | Game
    | (Omit<Game, 'version' | 'session'> & {
        version: 1
        session: (Omit<Session, 'side'> & { side?: number }) | null
      })
  if (!raw || ![1, 2].includes(raw.version))
    throw new Error('Ukjent sikkerhetskopi.')
  const g =
    raw.version === 1
      ? {
          ...fresh(),
          ...raw,
          version: 2 as const,
          plan: { ...fresh().plan, ...raw.plan },
          session: raw.session
            ? { ...raw.session, side: raw.session.side ?? 0 }
            : null,
        }
      : raw
  const p = g.plan
  if (
    typeof g.name !== 'string' ||
    !date(g.started) ||
    typeof g.pin !== 'string' ||
    !/^(?:\d{4,8})?$/.test(g.pin) ||
    typeof g.onboarded !== 'boolean' ||
    !integer(g.xp, 100000000) ||
    !integer(g.coins, 100000000) ||
    !integer(g.skin, 9) ||
    !integer(g.pet, 4, -1) ||
    !list(g.claimed) ||
    !g.claimed.every((n) => integer(n, 30, 1)) ||
    !strings(g.owned) ||
    !strings(g.equipped) ||
    !strings(g.seen) ||
    !list(g.boss) ||
    g.boss.length !== 8 ||
    !g.boss.every((n) => integer(n, 6)) ||
    !list(g.history) ||
    !g.history.every(
      (h) =>
        h &&
        date(h.day) &&
        ['mission', 'activity', 'rest'].includes(h.type) &&
        typeof h.name === 'string' &&
        integer(h.xp, 100000) &&
        (!h.mission || mission(h.mission)),
    ) ||
    !p ||
    !list(p.days) ||
    p.days.length > 3 ||
    !p.days.every((n) => integer(n, 6)) ||
    !integer(p.minutes, 30) ||
    !integer(p.reps, 15) ||
    !integer(p.rest, 180) ||
    !integer(p.rounds, 2, 1) ||
    typeof p.weights !== 'boolean' ||
    typeof p.easy !== 'boolean' ||
    !strings(p.disabled) ||
    !strings(p.gear) ||
    !strings(p.custom) ||
    (g.session !== null && !validSession(g.session))
  )
    throw new Error('Sikkerhetskopien har ugyldige data.')
  return {
    ...g,
    session: g.session
      ? { ...g.session, paused: g.session.stage !== 'finish' }
      : null,
  }
}
export const backup = (game: Game, prefs: Settings) =>
  JSON.stringify({ game, settings: prefs }, null, 2)
export function restore(source: string) {
  const parsed = JSON.parse(source)
  const game = migrate(parsed.game)
  const prefs = { ...defaults }
  for (const key of Object.keys(defaults) as (keyof Settings)[])
    if (typeof parsed.settings?.[key] === 'boolean')
      prefs[key] = parsed.settings[key]
  return { game, prefs }
}
let opening: Promise<IDBDatabase> | undefined
function database() {
  return (opening ??= new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('powerquest', 1)
    req.onupgradeneeded = () => req.result.createObjectStore('save')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => {
      opening = undefined
      reject(req.error)
    }
  }))
}
export function load(): Promise<Game> {
  return commit(migrate, fresh())
}
export async function commit(
  transform: (game: Game) => Game,
  initial: Game,
): Promise<Game> {
  const db = await database()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('save', 'readwrite')
    const store = tx.objectStore('save')
    const req = store.get('game')
    let result: Game
    req.onsuccess = () => {
      try {
        result = transform(req.result ?? initial)
        store.put(result, 'game')
      } catch (error) {
        tx.abort()
        reject(error)
      }
    }
    tx.oncomplete = () => resolve(result)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error ?? new Error('Lagring avbrutt'))
  })
}
