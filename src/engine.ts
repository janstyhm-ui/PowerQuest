import { exercises } from './exercises'
import { missions, type Mission } from './missions'
import { pass, thresholds, medals } from './rewards'
import { bosses } from './bosses'
import { pets, shop } from './characters'
import { season, activities } from './season'

export type Feedback = 'Lett' | 'Passe' | 'For tungt'
export type Stage = 'prep' | 'count' | 'work' | 'rest' | 'finish'
export type Entry = {
  day: string
  type: 'mission' | 'activity' | 'rest'
  name: string
  xp: number
  mission?: Mission
  feedback?: Feedback
  partial?: boolean
}
export type Plan = {
  days: number[]
  minutes: number
  reps: number
  rest: number
  rounds: number
  weights: boolean
  easy: boolean
  disabled: string[]
  gear: string[]
  custom: string[]
}
export type Session = {
  id: string
  mission: Mission
  steps: string[]
  index: number
  stage: Stage
  seconds: number
  paused: boolean
  done: number
  xp: number
  boss: number | null
  easy: boolean
  reps: number
  day: string
  rewarded: boolean
  side: number
  lastTick?: number
}
export type Game = {
  version: 2
  name: string
  onboarded: boolean
  started: string
  skin: number
  pet: number
  xp: number
  coins: number
  claimed: number[]
  owned: string[]
  equipped: string[]
  seen: string[]
  boss: number[]
  history: Entry[]
  session: Session | null
  pin: string
  plan: Plan
}
export const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
export const dateAt = (key: string) => new Date(key + 'T12:00:00')
export const offset = (key: string, n: number) => {
  const d = dateAt(key)
  d.setDate(d.getDate() + n)
  return dateKey(d)
}
export const fresh = (): Game => ({
  version: 2,
  name: 'Rekrutt',
  onboarded: false,
  started: dateKey(),
  skin: 0,
  pet: -1,
  xp: 0,
  coins: 0,
  claimed: [],
  owned: [],
  equipped: [],
  seen: [],
  boss: bosses.map(() => 0),
  history: [],
  session: null,
  pin: '',
  plan: {
    days: [0, 3],
    minutes: 0,
    reps: 0,
    rest: 0,
    rounds: 1,
    weights: false,
    easy: false,
    disabled: [],
    gear: ['Stol', 'Vegg', 'Gulvplass'],
    custom: [],
  },
})
export const level = (xp: number) => thresholds.filter((x) => x <= xp).length
export const week = (g: Game, key = dateKey()) =>
  Math.min(
    7,
    Math.max(
      0,
      Math.floor(
        Math.round((+dateAt(key) - +dateAt(g.started)) / 86400000) / 7,
      ),
    ),
  )
export const monday = (key = dateKey()) =>
  offset(key, -((dateAt(key).getDay() + 6) % 7))
export const planned = (g: Game, key: string) =>
  g.plan.days
    .slice(0, weeklyTarget(g, key))
    .includes((dateAt(key).getDay() + 6) % 7)
export const primary = (g: Game, key = dateKey()): Mission =>
  !planned(g, key)
    ? 'recovery'
    : (dateAt(key).getDay() + 6) % 7 === g.plan.days[0]
      ? 'strength'
      : week(g, key) < 4
        ? 'combat'
        : 'titan'
export const activeBoss = (g: Game) => g.boss.findIndex((v) => v < 6)
export const canEarn = (g: Game, key: string) =>
  !g.history.some(
    (h) =>
      h.day === key &&
      (h.type === 'activity' ||
        (h.type === 'mission' &&
          h.mission !== 'intro' &&
          h.mission !== 'recovery')) &&
      h.xp > 0,
  )
const add = (g: Game, xp: number) => ({ ...g, xp: g.xp + xp })
export const weeklyTarget = (g: Game, key: string) =>
  Math.min(g.plan.days.length, season.weeks[week(g, key)].count)
export function logActivity(g: Game, name: string, key = dateKey()): Game {
  if (
    !activities.includes(name) ||
    g.session ||
    g.history.some((h) => h.day === key && h.type === 'activity')
  )
    return g
  const xp = canEarn(g, key) ? 100 : 0
  return {
    ...add(g, xp),
    history: [...g.history, { day: key, type: 'activity', name, xp }],
  }
}
export function logRest(g: Game, key = dateKey()): Game {
  if (g.session || g.history.some((h) => h.day === key)) return g
  return {
    ...g,
    history: [
      ...g.history,
      { day: key, type: 'rest', name: 'Hviledag', xp: 0 },
    ],
  }
}
export function start(
  g: Game,
  mission: Mission,
  withBoss = false,
  key = dateKey(),
): Game {
  if (g.session) return g
  const work = [...missions[mission].steps]
    .filter((id) => !g.plan.disabled.includes(id))
    .filter(
      (id) => !['squat', 'row'].includes(id) || g.plan.gear.includes('Stol'),
    )
    .filter(
      (id) =>
        !['push', 'plank', 'calf', 'balance'].includes(id) ||
        g.plan.gear.includes('Vegg'),
    )
  if (!work.length || !g.plan.gear.includes('Gulvplass')) return g
  const regular = mission !== 'intro' && mission !== 'recovery'
  const rounds = regular && g.plan.rounds === 2 ? [...work, ...work] : work
  const steps = regular ? ['warm', ...rounds, 'cool'] : rounds
  const prior = g.history
    .filter((h) => h.mission === 'strength' || h.mission === 'titan')
    .sort((a, b) => a.day.localeCompare(b.day))
    .at(-1)
  const recentStrength =
    prior && (prior.day === offset(key, -1) || prior.day === key)
  if (recentStrength && (mission === 'strength' || mission === 'titan'))
    return g
  const boss = activeBoss(g)
  const reward =
    mission === 'intro'
      ? !g.history.some((h) => h.mission === 'intro' && h.xp > 0)
      : regular && canEarn(g, key)
  return {
    ...g,
    session: {
      id: crypto.randomUUID(),
      mission,
      steps,
      index: 0,
      stage: 'prep',
      seconds: 0,
      paused: false,
      done: 0,
      xp: 0,
      boss: withBoss && regular && reward && boss >= 0 ? boss : null,
      easy:
        g.plan.easy ||
        g.history.filter((h) => h.type === 'mission' && h.feedback).at(-1)
          ?.feedback === 'For tungt',
      reps: 0,
      day: key,
      rewarded: reward,
      side: 0,
    },
  }
}
export const isPhase = (id: string) => id === 'warm' || id === 'cool'
export const current = (s: Session) => s.steps[s.index]
export function amount(g: Game, s: Session) {
  const id = current(s)
  if (id === 'warm') return 300
  if (id === 'cool') return 60
  const e = exercises[id]
  const original = e.unit === 'reps' ? g.plan.reps || e.amount : e.amount
  return s.easy ? Math.max(3, Math.ceil(original * 0.65)) : original
}
export const timed = (s: Session) =>
  isPhase(current(s)) || exercises[current(s)]?.unit === 'sek'
export const weighted = (g: Game, id: string) =>
  !g.session?.easy &&
  exercises[id]?.supervision &&
  g.plan.weights &&
  g.plan.gear.includes('Manual 4 kg')
export const patchSession = (g: Game, patch: Partial<Session>): Game =>
  g.session ? { ...g, session: { ...g.session, ...patch } } : g
export const begin = (g: Game) =>
  g.session?.stage === 'prep'
    ? patchSession(g, { stage: 'count', seconds: 3, lastTick: Date.now() })
    : g
export function advance(g: Game, completed: boolean): Game {
  const s = g.session
  if (
    !s ||
    s.paused ||
    !['prep', 'count', 'work'].includes(s.stage) ||
    (completed && s.stage !== 'work')
  )
    return g
  const id = current(s)
  const exercise = exercises[id]
  if (completed && exercise?.side && s.side === 0)
    return patchSession(g, { side: 1, reps: 0 })
  const done = completed && !isPhase(id)
  const earns = done && s.rewarded && s.mission !== 'intro' && s.done < 6
  let xp = earns ? 20 : 0
  let seen = g.seen
  if (earns && !seen.includes(id)) {
    seen = [...seen, id]
    xp += 30
  }
  const boss = [...g.boss]
  let owned = g.owned
  if (done && s.boss !== null && s.done < 6 && boss[s.boss] < 6) {
    boss[s.boss]++
    if (boss[s.boss] === 6) {
      xp += 100
      owned = [...owned, 'boss-' + s.boss]
    }
  }
  const stage: Stage =
    s.index === s.steps.length - 1
      ? 'finish'
      : completed && exercise
        ? 'rest'
        : 'prep'
  const workSteps = s.steps.filter((step) => !isPhase(step))
  const expectedWork = workSteps.reduce((total, step) => {
    const item = exercises[step]
    return (
      total +
      (item.unit === 'sek'
        ? item.amount
        : (g.plan.reps || item.amount) * (item.side ? 2 : 1) * 3)
    )
  }, 0)
  const plannedRest =
    g.plan.minutes && !['intro', 'recovery'].includes(s.mission)
      ? Math.min(
          180,
          Math.round(
            (g.plan.minutes * 60 - 360 - expectedWork) / workSteps.length,
          ),
        )
      : 0
  const recommendedRest = Math.max(
    s.easy ? 60 : 0,
    g.plan.rest || Math.max(exercise?.rest ?? 45, plannedRest),
  )
  const index = stage === 'prep' ? s.index + 1 : s.index
  return {
    ...add(g, xp),
    owned,
    seen,
    boss,
    session: {
      ...s,
      stage,
      index,
      done: s.done + Number(done),
      xp: s.xp + xp,
      seconds: stage === 'rest' ? recommendedRest : 0,
      reps: 0,
      side: 0,
    },
  }
}
export function next(g: Game): Game {
  const s = g.session
  return s?.stage === 'rest'
    ? patchSession(g, {
        stage: 'prep',
        index: s.index + 1,
        seconds: 0,
        paused: false,
      })
    : g
}
export function tick(g: Game): Game {
  const s = g.session
  if (!s || s.paused || s.seconds <= 0) return g
  if (s.seconds > 1) return patchSession(g, { seconds: s.seconds - 1 })
  if (s.stage === 'count')
    return patchSession(g, {
      stage: 'work',
      seconds: timed(s) ? amount(g, s) : 0,
    })
  if (s.stage === 'work' && timed(s))
    return advance(patchSession(g, { seconds: 0 }), true)
  return patchSession(g, { seconds: 0 })
}
export function clock(g: Game, now = Date.now()): Game {
  const s = g.session
  if (!s || s.seconds <= 0 || s.paused || now - (s.lastTick ?? 0) < 950)
    return g
  return tick(patchSession(g, { lastTick: now }))
}
export function end(g: Game, feedback?: Feedback): Game {
  const s = g.session
  if (!s) return g
  const full =
    s.stage === 'finish' &&
    s.done >= Math.min(2, s.steps.filter((id) => !isPhase(id)).length)
  let extra = full && s.rewarded ? (s.mission === 'intro' ? 100 : 50) : 0
  const weekStart = monday(s.day)
  const prior = g.history.filter(
    (h) =>
      h.day >= weekStart &&
      h.day <= offset(weekStart, 6) &&
      h.type === 'mission' &&
      !h.partial &&
      h.mission !== 'intro' &&
      h.mission !== 'recovery' &&
      h.xp > 0,
  ).length
  if (
    full &&
    s.rewarded &&
    s.mission !== 'intro' &&
    prior + 1 === weeklyTarget(g, s.day)
  )
    extra += 50
  const xp = s.xp + extra
  const record = s.done > 0 || xp > 0
  return {
    ...add(g, extra),
    coins: g.coins + (full && s.rewarded ? 15 : 0),
    onboarded: g.onboarded || s.mission === 'intro',
    session: null,
    history: record
      ? [
          ...g.history,
          {
            day: s.day,
            type: 'mission',
            name: missions[s.mission].name,
            mission: s.mission,
            xp,
            feedback,
            partial: !full,
          },
        ]
      : g.history,
  }
}
export function claim(g: Game, n: number): Game {
  const reward = pass[n - 1]
  if (!reward || n > level(g.xp) || g.claimed.includes(n)) return g
  return {
    ...g,
    claimed: [...g.claimed, n],
    coins: g.coins + (reward.kind === 'PowerCoins' ? 30 : 0),
    owned: reward.kind === 'Utstyr' ? [...g.owned, 'pass-' + n] : g.owned,
  }
}
export function buy(g: Game, id: string): Game {
  const item = shop.find((x) => x.id === id)
  return !item || g.owned.includes(id) || g.coins < item.cost
    ? g
    : { ...g, coins: g.coins - item.cost, owned: [...g.owned, id] }
}
export function earned(g: Game) {
  const all = g.history.filter((h) => h.type === 'mission' && !h.partial)
  const flags = [
    all.length >= 1,
    all.length >= 3,
    all.length >= 5,
    all.length >= 10,
    g.history.some((h) => h.name === 'Fotball'),
    g.history.some((h) => h.name === 'Boksing'),
    ['strength', 'combat', 'titan', 'recovery'].every((m) =>
      all.some((h) => h.mission === m),
    ),
    g.boss.some((n) => n === 6),
    g.history.some((h) => h.type === 'rest' && !planned(g, h.day)),
    level(g.xp) === 30,
    level(g.xp) >= pets[4][1],
  ]
  return medals.filter((_, i) => flags[i])
}
