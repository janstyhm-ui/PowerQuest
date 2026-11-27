import 'fake-indexeddb/auto'
import { describe, it, expect } from 'vitest'
import {
  activeBoss,
  advance,
  amount,
  begin,
  buy,
  claim,
  current,
  dateKey,
  earned,
  end,
  fresh,
  level,
  logActivity,
  logRest,
  next,
  offset,
  patchSession,
  primary,
  start,
  tick,
  timed,
  weighted,
} from '../src/engine'
import { pass, thresholds } from '../src/rewards'
import { backup, commit, load, migrate, restore } from '../src/storage'

function enter(game: ReturnType<typeof fresh>) {
  return tick(tick(tick(begin(game))))
}

function finish(game: ReturnType<typeof fresh>) {
  for (
    let limit = 0;
    game.session && game.session.stage !== 'finish' && limit < 40;
    limit++
  ) {
    if (game.session.stage === 'rest') {
      game = next(game)
      continue
    }
    game = enter(game)
    if (timed(game.session!)) {
      game = tick(patchSession(game, { seconds: 1 }))
      continue
    }
    const index = game.session!.index
    game = advance(game, true)
    if (game.session?.stage === 'work' && game.session.index === index)
      game = advance(game, true)
  }
  return end(game, 'Passe')
}

describe('sesong og belønninger', () => {
  it('gir XP for introduksjon, nivå og første medalje', () => {
    const g = finish(start(fresh(), 'intro'))
    expect(g.xp).toBe(100)
    expect(level(g.xp)).toBe(2)
    expect(earned(g)).toContain('First Mission')
  })

  it('har tretti terskler og separate belønninger som kan hentes én gang', () => {
    const g = { ...fresh(), xp: thresholds[29] }
    expect(level(g.xp)).toBe(30)
    expect(pass).toHaveLength(30)
    expect(claim(fresh(), 30).claimed).toEqual([])
    const once = claim(g, 1)
    expect(once.coins).toBe(30)
    expect(claim(once, 1)).toBe(once)
    expect(claim(claim(g, 24), 30).claimed).toEqual([24, 30])
    expect(buy({ ...g, coins: 40 }, 'visor').owned).toContain('visor')
  })

  it('lagrer treff ved tidlig avslutning og tildeler bossbonus én gang', () => {
    let g = start(fresh(), 'strength', true)
    g = advance(g, false)
    g = advance(enter(g), true)
    const partial = end(g)
    expect(partial.boss[0]).toBe(1)
    expect(partial.history[0].partial).toBe(true)
    const defeated = finish(
      start(
        {
          ...partial,
          history: partial.history.map((h) => ({
            ...h,
            day: offset(dateKey(), -2),
          })),
          boss: [5, 0, 0, 0, 0, 0, 0, 0],
        },
        'combat',
        true,
        offset(dateKey(), 2),
      ),
    )
    expect(defeated.boss[0]).toBe(6)
    expect(defeated.owned).toContain('boss-0')
    expect(activeBoss(defeated)).toBe(1)
    expect(end(defeated)).toBe(defeated)
  })

  it('begrenses til én XP-givende aktivitet eller ordinær økt om dagen', () => {
    const initial = logActivity(fresh(), 'Fotball')
    expect(initial.xp).toBe(100)
    expect(logActivity(initial, 'Boksing')).toBe(initial)
    expect(finish(start(initial, 'combat')).xp).toBe(100)
    const workout = finish(start(fresh(), 'combat'))
    expect(workout.xp).toBe(350)
    expect(finish(start(workout, 'combat')).xp).toBe(workout.xp)
    expect(logActivity(workout, 'Gåtur').xp).toBe(workout.xp)
  })

  it('lar spilleren hvile og blokkerer styrke på påfølgende dag', () => {
    const sunday = '2026-11-29'
    const g = logRest(fresh(), sunday)
    expect(primary(g, sunday)).toBe('recovery')
    expect(earned(g)).toContain('Smart Recovery')
    expect(g.xp).toBe(0)
    expect(logRest(g, sunday)).toBe(g)
    const trained = finish(start(fresh(), 'strength'))
    expect(start(trained, 'strength', false, offset(dateKey(), 1))).toBe(
      trained,
    )
  })
})

describe('treningsmotor', () => {
  it('teller ned 3, 2, 1, og pauser uten å redusere tiden', () => {
    let g = begin(start(fresh(), 'intro'))
    expect(g.session?.seconds).toBe(3)
    g = tick(g)
    expect(g.session?.seconds).toBe(2)
    const paused = patchSession(g, { paused: true })
    expect(tick(paused)).toBe(paused)
    g = tick(tick(patchSession(paused, { paused: false })))
    expect(g.session?.stage).toBe('work')
    expect(g.session?.seconds).toBe(30)
    g = tick(patchSession(g, { seconds: 1 }))
    expect(g.session?.stage).toBe('rest')
    expect(current(next(g).session!)).toBe('wings')
  })

  it('hopper over øvelser og kan avslutte uten å tape opptjent XP', () => {
    let g = start(fresh(), 'combat')
    g = advance(g, false)
    expect(current(g.session!)).toBe('box')
    g = advance(g, false)
    expect(current(g.session!)).toBe('knees')
    g = tick(patchSession(enter(g), { seconds: 1 }))
    expect(g.xp).toBe(50)
    const stopped = end(g)
    expect(stopped.session).toBeNull()
    expect(stopped.xp).toBe(50)
  })

  
  it('velger enklere varianter, deaktiverte øvelser og vekt etter godkjenning', () => {
    const g = fresh()
    expect(weighted(g, 'row')).toBe(false)
    const approved = {
      ...g,
      plan: {
        ...g.plan,
        weights: true,
        gear: [...g.plan.gear, 'Manual 4 kg'],
        disabled: ['squat'],
      },
    }
    expect(weighted(approved, 'row')).toBe(true)
    let session = start(approved, 'strength')
    expect(session.session?.steps).not.toContain('squat')
    session = patchSession(session, { index: 2, easy: true })
    expect(current(session.session!)).toBe('row')
    expect(amount(session, session.session!)).toBeLessThan(8)
    expect(weighted(session, 'row')).toBe(false)
    session = advance(enter(session), true)
    expect(session.session?.side).toBe(1)
    expect(session.xp).toBe(0)
    expect(advance(session, true).xp).toBe(50)
  })
})

describe('lokal lagring', () => {
  it('lagrer atomisk og gjenoppretter aktiv økt i pause', async () => {
    const g = start(fresh(), 'intro')
    await commit(() => g, g)
    await Promise.all([
      commit((x) => ({ ...x, coins: x.coins + 1 }), g),
      commit((x) => ({ ...x, coins: x.coins + 1 }), g),
    ])
    const loaded = await load()
    expect(loaded.coins).toBe(2)
    expect(loaded.session?.id).toBe(g.session?.id)
    expect(loaded.session?.paused).toBe(true)
  })

  it('eksporterer, importerer og migrerer eldre data med validering', () => {
    const g = { ...fresh(), pin: '1234', xp: 55 }
    const settings = {
      calm: true,
      effects: false,
      music: false,
      speech: false,
      vibration: false,
    }
    expect(restore(backup(g, settings))).toEqual({ game: g, prefs: settings })
    expect(migrate({ ...g, version: 1 }).version).toBe(2)
    expect(() =>
      restore(JSON.stringify({ game: { ...g, pin: 'oops' } })),
    ).toThrow()
    expect(() => migrate({ ...g, version: 999 })).toThrow()
  })
})
