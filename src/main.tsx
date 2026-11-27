import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Arena, BossArt, Hero, Icon, Logo, Pet } from './art'
import {
  activeBoss,
  canEarn,
  claim,
  buy,
  dateKey,
  earned,
  fresh,
  level,
  logActivity,
  logRest,
  monday,
  offset,
  planned,
  primary,
  start,
  clock,
  week,
  weeklyTarget,
  type Game,
} from './engine'
import { missions, type Mission } from './missions'
import { activities, days, season } from './season'
import { characters, pets, shop } from './characters'
import { bosses } from './bosses'
import { medals, pass, thresholds } from './rewards'
import { library } from './exercises'
import { Demo } from './demo'
import { Parent, Preferences } from './parent'
import { Workout, type Change } from './session'
import { commit, load, settings, storeSettings, type Settings } from './storage'
import { background, enableAudio, sound } from './audio'
import './style.css'

const navigation = [
  ['Lobby', 'home'],
  ['Quests', 'quest'],
  ['Locker', 'shield'],
  ['Battle Pass', 'pass'],
  ['Stats', 'stats'],
] as const
type Screen = (typeof navigation)[number][0] | 'Foreldre' | 'Innstillinger'
const speech: Record<string, string> = {
  start: 'Gjør deg klar!',
  go: 'Start!',
  complete: 'Bra jobbet!',
  rest: 'Tid for en pause.',
  end: 'Oppdrag avsluttet.',
  level: 'Nytt nivå låst opp!',
  win: 'Titanen er beseiret!',
}
function App() {
  const [g, setGame] = useState<Game | null>(null),
    [prefs, setPrefs] = useState(settings),
    [screen, setScreen] = useState<Screen>('Lobby'),
    [setup, setSetup] = useState(-1),
    [status, setStatus] = useState(''),
    [update, setUpdate] = useState<ServiceWorker | null>(null)
  const live = useRef<Game>(fresh()),
    audio = useRef(prefs)
  const queue = useRef(Promise.resolve())
  useEffect(() => {
    let active = true
    load()
      .then((game) => {
        if (active) {
          live.current = game
          setGame(game)
        }
      })
      .catch(() => {
        if (active)
          setStatus(
            'Kunne ikke åpne det lokale spillet. Prøv å laste inn siden igjen.',
          )
      })
    return () => {
      active = false
    }
  }, [])
  useEffect(() => background(prefs), [prefs])
  useEffect(() => {
    document.documentElement.dataset.calm = String(prefs.calm)
  }, [prefs.calm])
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
    let closed = false,
      refresh = false
    const controller = () => {
      if (refresh) location.reload()
    }
    const activate = () => {
      refresh = true
    }
    window.addEventListener('powerquest-update', activate)
    navigator.serviceWorker.addEventListener('controllerchange', controller)
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        const waiting = () => {
          if (!closed && navigator.serviceWorker.controller && reg.waiting)
            setUpdate(reg.waiting)
        }
        waiting()
        reg.addEventListener('updatefound', () =>
          reg.installing?.addEventListener('statechange', waiting),
        )
      })
      .catch(() => {
        if (!closed) setStatus('Offline-modus kunne ikke klargjøres.')
      })
    return () => {
      closed = true
      window.removeEventListener('powerquest-update', activate)
      navigator.serviceWorker.removeEventListener(
        'controllerchange',
        controller,
      )
    }
  }, [])
  const change: Change = useCallback((transform, event) => {
    enableAudio()
    queue.current = queue.current
      .then(async () => {
        let before = live.current
        const result = await commit((game) => {
          before = game
          return transform(game)
        }, live.current)
        if (result === before && event === 'start')
          setStatus(
            'Oppdraget er utilgjengelig. Sjekk utstyr og øvelser, eller velg Combat eller Recovery etter en styrkedag.',
          )
        else if (result !== before) setStatus('')
        live.current = result
        setGame(result)
        if (before === result) return
        const s = result.session,
          old = before.session
        const p = audio.current
        const newBoss = result.boss.some((n, i) => n > before.boss[i])
        const signal =
          level(result.xp) > level(before.xp)
            ? 'level'
            : newBoss &&
                result.boss.some((n, i) => n === 6 && before.boss[i] < 6)
              ? 'win'
              : newBoss
                ? 'hit'
                : s?.stage === 'work' && old?.stage === 'count'
                  ? 'go'
                  : s?.stage === 'rest' && old?.stage !== 'rest'
                    ? 'rest'
                    : s?.done && s.done > (old?.done ?? 0)
                      ? 'complete'
                      : (s?.stage === 'count' && s.seconds !== old?.seconds) ||
                          (s?.stage === 'work' &&
                            s.seconds === 3 &&
                            old?.seconds === 4)
                        ? 'count'
                        : event
        if (signal) sound(p, signal, speech[signal])
        else if (result.xp > before.xp) sound(p, 'xp')
      })
      .catch(() => setStatus('Kunne ikke lagre endringen. Prøv igjen.'))
  }, [])
  const running = g?.session && !g.session.paused && g.session.seconds > 0
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => {
      if (!document.hidden) change(clock)
    }, 1000)
    return () => clearInterval(timer)
  }, [running, change, g?.session?.stage, g?.session?.index])
  const setPreferences = (p: Settings) => {
    enableAudio()
    audio.current = p
    setPrefs(p)
    try {
      storeSettings(p)
    } catch {
      setStatus('Kunne ikke lagre lydinnstillingene.')
    }
  }
  const go = (page: Screen) => {
    enableAudio()
    sound(prefs, 'menu')
    setScreen(page)
    window.scrollTo(0, 0)
  }
  if (!g)
    return (
      <main className="splash">
        <Logo />
        <p role="status">{status || 'Starter spillet …'}</p>
      </main>
    )
  if (g.session)
    return (
      <>
        <Workout
          g={g}
          change={change}
          calm={
            prefs.calm || matchMedia('(prefers-reduced-motion: reduce)').matches
          }
        />
        {status && (
          <p className="notice" role="status">
            {status}
          </p>
        )}
      </>
    )
  const startMission = (mission: Mission, boss = false) => {
    go('Lobby')
    change((game) => start(game, mission, boss), 'start')
  }
  return (
    <div className="shell">
      <header inert={!g.onboarded && setup >= 0} className="top">
        <button
          className="brand-button"
          aria-label="PowerQuest lobby"
          onClick={() => go('Lobby')}
        >
          <Logo />
        </button>
        <div className="top-actions">
          <span className="currency">
            <Icon name="coin" size={19} />
            {g.coins}
            <span className="coin-label">PowerCoins</span>
          </span>
          <button
            className="icon-button"
            aria-label="Lyd og tilgjengelighet"
            onClick={() => go('Innstillinger')}
          >
            <Icon name="gear" />
          </button>
        </div>
      </header>
      {update && (
        <div className="notice">
          En ny versjon er klar.{' '}
          <button
            onClick={() => {
              window.dispatchEvent(new Event('powerquest-update'))
              update.postMessage('SKIP_WAITING')
            }}
          >
            Oppdater
          </button>
        </div>
      )}
      {status && (
        <div className="notice" role="status">
          {status}
        </div>
      )}
      <main id="content" inert={!g.onboarded && setup >= 0}>
        {screen === 'Lobby' && (
          <Lobby
            g={g}
            go={go}
            play={startMission}
            change={change}
            setup={() => setSetup(0)}
          />
        )}
        {screen === 'Quests' && (
          <Quests g={g} play={startMission} change={change} calm={prefs.calm} />
        )}
        {screen === 'Locker' && <Locker g={g} change={change} />}
        {screen === 'Battle Pass' && <Pass g={g} change={change} />}
        {screen === 'Stats' && <Stats g={g} />}
        {screen === 'Foreldre' && (
          <Parent g={g} change={change} prefs={prefs} update={setPreferences} />
        )}
        {screen === 'Innstillinger' && (
          <section className="panel stack narrow">
            <h1>Innstillinger</h1>
            <Preferences value={prefs} update={setPreferences} />
            <button onClick={() => go('Foreldre')}>Foreldremodus</button>
          </section>
        )}
      </main>
      <nav
        inert={!g.onboarded && setup >= 0}
        className="navigation"
        aria-label="Hovedmeny"
      >
        {navigation.map(([name, icon]) => (
          <button
            key={name}
            aria-current={screen === name ? 'page' : undefined}
            onClick={() => go(name)}
          >
            <Icon name={icon} />
            <span>{name}</span>
          </button>
        ))}
      </nav>
      {!g.onboarded && setup >= 0 && (
        <div className="overlay">
          <section
            className="panel onboarding"
            role="dialog"
            aria-modal="true"
            aria-label="Introduksjon"
          >
            <div className="split">
              <p className="eyebrow">REKRUTTERING · {setup + 1}/4</p>
              <button
                onClick={() => {
                  setSetup(-1)
                  change((game) => ({ ...game, onboarded: true }))
                }}
              >
                Hopp over
              </button>
            </div>
            {setup === 0 ? (
              <>
                <h1>Velkommen til PowerQuest</h1>
                <p>
                  En mystisk energikilde har vekket øyas titaner. Oppdragene
                  dine gir øya energi.
                </p>
                <label>
                  Spillernavn
                  <input
                    autoFocus
                    placeholder="Rekrutt"
                    maxLength={24}
                    value={g.name === 'Rekrutt' ? '' : g.name}
                    onChange={(e) => {
                      const name = e.target.value
                      change((game) => ({ ...game, name }))
                    }}
                  />
                </label>
              </>
            ) : setup === 1 ? (
              <>
                <h1>Velg startkarakter</h1>
                <div className="choice-grid">
                  {characters.slice(0, 3).map(([name], id) => (
                    <button
                      key={name}
                      aria-pressed={g.skin === id}
                      onClick={() =>
                        change((game) => ({ ...game, skin: id }), 'menu')
                      }
                    >
                      <Hero skin={id} compact />
                      {name}
                    </button>
                  ))}
                </div>
              </>
            ) : setup === 2 ? (
              <>
                <h1>Velg spillinnstillinger</h1>
                <Preferences value={prefs} update={setPreferences} />
              </>
            ) : (
              <>
                <h1>Første signal</h1>
                <p>Prøv to rolige bevegelser for å få din første medalje.</p>
              </>
            )}
            <button
              className="primary wide"
              onClick={() => {
                if (setup < 3) setSetup(setup + 1)
                else {
                  setSetup(-1)
                  startMission('intro')
                }
              }}
            >
              {setup < 3 ? 'Neste' : 'Start introduksjonen'}
            </button>
          </section>
        </div>
      )}
    </div>
  )
}
function SectionTitle({
  tag,
  title,
  text,
}: {
  tag: string
  title: string
  text?: string
}) {
  return (
    <div className="section-title">
      <p className="eyebrow">{tag}</p>
      <h1>{title}</h1>
      {text && <p>{text}</p>}
    </div>
  )
}
function Lobby({
  g,
  go,
  play,
  change,
  setup,
}: {
  g: Game
  go: (p: Screen) => void
  play: (m: Mission, b?: boolean) => void
  change: Change
  setup: () => void
}) {
  const n = level(g.xp),
    boss = activeBoss(g),
    mission = primary(g),
    w = week(g),
    exerted = !canEarn(g, dateKey()),
    low = thresholds[n - 1],
    high = thresholds[n] ?? low
  const rested = g.history.some((h) => h.day === dateKey() && h.type === 'rest')
  const eligible = mission !== 'recovery' && !exerted && !rested
  const completed = new Set(
    g.history
      .filter(
        (h) =>
          h.day >= monday() &&
          h.day <= offset(monday(), 6) &&
          ((h.type === 'mission' &&
            !h.partial &&
            h.mission !== 'recovery' &&
            h.mission !== 'intro') ||
            h.type === 'activity'),
      )
      .map((h) => h.day),
  ).size
  return (
    <>
      <section className="lobby-hero">
        <Arena />
        <div className="hero-sweep" />
        <div className="season-label">
          <span /> SESONG 01
        </div>
        <div className="hero-copy">
          <p className="eyebrow">RISE OF THE TITANS</p>
          <h1>
            Titan<span>øya</span>
          </h1>
          <p>
            En urgammel kraft har våknet.
            <br />
            Dine oppdrag gir øya ny energi.
          </p>
          <div className="area-tag">
            <Icon name="target" size={15} />
            {season.areas[Math.floor(w / 2)]}
          </div>
        </div>
        <div className="hero-figure">
          <Hero skin={g.skin} gear={g.equipped} />
          {g.pet >= 0 && <Pet id={g.pet} />}
        </div>
        <div className="hero-meta">
          <div className="level-mark">
            <small>LEVEL</small>
            <strong>{String(n).padStart(2, '0')}</strong>
          </div>
          <div className="player">
            <strong>{g.name.trim() || 'Rekrutt'}</strong>
            <small>
              {characters[g.skin][0]}
              {g.equipped.includes('pass-10')
                ? ' · Titanmerke'
                : g.equipped.includes('pass-2')
                  ? ' · Rekruttmerke'
                  : ''}
            </small>
          </div>
          <div className="hero-xp">
            <div className="split">
              <span>
                <Icon name="bolt" size={15} /> XP
              </span>
              <b>{n === 30 ? g.xp : `${g.xp - low} / ${high - low}`}</b>
            </div>
            <div className="bar">
              <i
                style={{
                  width:
                    n === 30
                      ? '100%'
                      : ((g.xp - low) / (high - low)) * 100 + '%',
                }}
              />
            </div>
          </div>
        </div>
      </section>
      <div className="dashboard">
        <div className="stack">
          <section className="panel today">
            <div className="split">
              <p className="eyebrow">
                <Icon name="target" size={16} /> DAGENS ANBEFALING
              </p>
              <span className="chip">UKE {w + 1}</span>
            </div>
            <h2>
              {!g.onboarded
                ? 'Første signal'
                : eligible
                  ? missions[mission].name
                  : 'Hviledag'}
            </h2>
            <p>
              {!g.onboarded
                ? 'Velg en karakter og få ditt første oppdrag.'
                : eligible
                  ? `${g.plan.minutes || season.weeks[w].minutes} min veiledende · ${missions[mission].text}`
                  : exerted
                    ? 'Dagens aktivitet er registrert. Gi kroppen tid til å hente seg inn.'
                    : rested
                      ? 'Hviledagen er registrert.'
                      : 'Kroppen blir klar for nye eventyr når den får hvile.'}
            </p>
            <button
              className="primary play"
              onClick={() =>
                !g.onboarded ? setup() : eligible ? play(mission) : go('Quests')
              }
            >
              <Icon name="play" size={23} /> PLAY{' '}
              <Icon name="arrow" size={20} />
            </button>
            {!g.onboarded && (
              <button
                className="text-button"
                onClick={() => change((game) => ({ ...game, onboarded: true }))}
              >
                Hopp over introduksjonen
              </button>
            )}
          </section>
          <section className="panel week">
            <div className="split">
              <h2>
                <Icon name="calendar" /> Denne uken
              </h2>
              <span>
                {completed}/{weeklyTarget(g, dateKey())} aktiviteter
              </span>
            </div>
            <div className="day-strip">
              {days.map((d, i) => {
                const key = offset(monday(), i),
                  entry = g.history.find((h) => h.day === key)
                return (
                  <div
                    key={d}
                    className={key === dateKey() ? 'current-day' : ''}
                    title={
                      entry?.name ?? (planned(g, key) ? 'Planlagt' : 'Hvile')
                    }
                  >
                    <small>{d.slice(0, 2)}</small>
                    <b>
                      {entry?.type === 'mission'
                        ? '✓'
                        : entry?.type === 'activity'
                          ? '◆'
                          : planned(g, key)
                            ? '·'
                            : '–'}
                    </b>
                  </div>
                )
              })}
            </div>
            {!eligible && g.onboarded && (
              <button
                className="text-button"
                onClick={() => change((game) => logRest(game))}
                disabled={g.history.some((h) => h.day === dateKey())}
              >
                Registrer hviledag
              </button>
            )}
          </section>
        </div>
        <div className="stack">
          <section className="panel boss-card">
            <div>
              <p className="eyebrow">
                <Icon name="spark" size={15} /> BOSS ARENA
              </p>
              <h2>{boss < 0 ? 'Alle titaner beseiret' : bosses[boss][0]}</h2>
              <p>
                {boss < 0
                  ? 'Øya er trygg igjen.'
                  : bosses[boss][1] + ' · ' + g.boss[boss] + '/6 treff'}
              </p>
              <button onClick={() => go('Quests')}>
                Se bosskamp <Icon name="arrow" size={16} />
              </button>
            </div>
            {boss >= 0 && <BossArt id={boss} />}
          </section>
          <button
            className="panel pass-short"
            onClick={() => go('Battle Pass')}
          >
            <span className="tile-icon">
              <Icon name="pass" />
            </span>
            <span>
              <strong>Battle Pass</strong>
              <small>{g.claimed.length}/30 belønninger hentet</small>
            </span>
            <Icon name="arrow" />
          </button>
          <button
            className="text-button parent-link"
            onClick={() => go('Foreldre')}
          >
            <Icon name="lock" size={16} /> Foreldremodus
          </button>
        </div>
      </div>
    </>
  )
}
function Quests({
  g,
  play,
  change,
  calm,
}: {
  g: Game
  play: (m: Mission, b?: boolean) => void
  change: Change
  calm: boolean
}) {
  const [activity, setActivity] = useState(activities[0]),
    [exercise, setExercise] = useState(library[0].id)
  const boss = activeBoss(g),
    recommended = primary(g),
    e = library.find((x) => x.id === exercise)!
  const logged = g.history.some(
    (h) => h.day === dateKey() && h.type === 'activity',
  )
  return (
    <div className="stack">
      <SectionTitle
        tag={season.areas[Math.floor(week(g) / 2)]}
        title="Quests"
        text="Velg et oppdrag eller registrer det du gjorde utenfor appen."
      />
      <div className="card-grid">
        {(['strength', 'combat', 'titan', 'recovery'] as const).map((id) => {
          const m = missions[id]
          return (
            <section
              className="panel mission-card"
              key={id}
              style={{ '--accent': m.color } as React.CSSProperties}
            >
              <Icon
                name={
                  id === 'strength'
                    ? 'shield'
                    : id === 'combat'
                      ? 'bolt'
                      : id === 'titan'
                        ? 'crown'
                        : 'spark'
                }
                size={34}
              />
              <p className="eyebrow">{m.type}</p>
              <h2>{m.name}</h2>
              <p>{m.text}</p>
              <button onClick={() => play(id)}>Start {m.name}</button>
            </section>
          )
        })}
      </div>
      <section className="panel boss-card">
        <div>
          <p className="eyebrow">BOSS ARENA</p>
          <h2>{boss < 0 ? 'Alle titaner beseiret' : bosses[boss][0]}</h2>
          {boss >= 0 && (
            <>
              <p>
                {bosses[boss][1]} · {g.boss[boss]}/6 treff
              </p>
              <p>Belønning: {bosses[boss][3]}</p>
              <button
                disabled={recommended === 'recovery' || !canEarn(g, dateKey())}
                onClick={() => play(recommended, true)}
              >
                Start dagens oppdrag med boss
              </button>
              <p>
                {recommended === 'recovery'
                  ? 'Bosskamper er en del av de planlagte treningsdagene.'
                  : 'Treff teller videre neste planlagte økt hvis du avslutter tidlig.'}
              </p>
            </>
          )}
        </div>
        {boss >= 0 && <BossArt id={boss} />}
      </section>
      <section className="panel stack">
        <h2>Registrer annen aktivitet</h2>
        <label>
          Aktivitet
          <select
            value={activity}
            onChange={(e) => setActivity(e.target.value)}
          >
            {activities.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <div className="actions">
          <button
            disabled={logged}
            onClick={() => change((game) => logActivity(game, activity), 'xp')}
          >
            {logged ? 'Aktivitet registrert' : 'Registrer aktivitet'}
          </button>
          <button
            disabled={g.history.some((h) => h.day === dateKey())}
            onClick={() => change((game) => logRest(game))}
          >
            Registrer hviledag
          </button>
        </div>
        {logged && (
          <p>La gjerne dagens planlagte økt vente til neste treningsdag.</p>
        )}
      </section>
      <section className="panel stack">
        <h2>Øvelsesbibliotek</h2>
        <select
          aria-label="Velg øvelse"
          value={exercise}
          onChange={(event) => setExercise(event.target.value)}
        >
          {library.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <h3>{e.title}</h3>
        <Demo
          key={e.id}
          id={e.id}
          calm={calm || matchMedia('(prefers-reduced-motion: reduce)').matches}
        />
        <p>{e.start}</p>
        <ul>
          {e.cues.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <p>Vanlig feil: {e.mistake}</p>
        <p>Enklere variant: {e.easy}</p>
        <p>
          {e.gear} · {e.amount} {e.unit}
          {e.side ? ' per side' : ''} · {e.rest} sek pause.{' '}
          {e.supervision ? 'Med manual kreves voksen til stede.' : ''}
        </p>
      </section>
    </div>
  )
}
function Locker({ g, change }: { g: Game; change: Change }) {
  const n = level(g.xp)
  const equip = (id: string) =>
    change(
      (game) => ({
        ...game,
        equipped: game.equipped.includes(id)
          ? game.equipped.filter((x) => x !== id)
          : [...game.equipped, id],
      }),
      'menu',
    )
  const gearName = (id: string) =>
    shop.find((x) => x.id === id)?.name ??
    (id.startsWith('boss-')
      ? bosses[Number(id.slice(5))]?.[3]
      : pass[Number(id.slice(5)) - 1]?.name) ??
    id
  return (
    <div className="stack">
      <SectionTitle
        tag="DITT UTSTYR"
        title="Locker"
        text="Velg karakter, følgesvenn og kosmetisk utstyr."
      />
      <h2>Karakterer</h2>
      <div className="locker-grid">
        {characters.map(([name, unlock, color], i) => (
          <button
            key={name}
            className="panel locker-card"
            aria-pressed={g.skin === i}
            disabled={n < unlock}
            style={{ '--accent': color } as React.CSSProperties}
            onClick={() => change((game) => ({ ...game, skin: i }), 'menu')}
          >
            <Hero skin={i} gear={g.skin === i ? g.equipped : []} compact />
            <strong>{name}</strong>
            <small>
              {g.skin === i
                ? 'Valgt'
                : n < unlock
                  ? 'Låst · Level ' + unlock
                  : 'Velg skin'}
            </small>
          </button>
        ))}
      </div>
      <h2>Følgesvenner</h2>
      <div className="locker-grid">
        {pets.map(([name, unlock, color], i) => (
          <button
            key={name}
            className="panel locker-card"
            aria-pressed={g.pet === i}
            disabled={n < unlock}
            style={{ '--accent': color } as React.CSSProperties}
            onClick={() =>
              change(
                (game) => ({ ...game, pet: game.pet === i ? -1 : i }),
                'menu',
              )
            }
          >
            <Pet id={i} />
            <strong>{name}</strong>
            <small>
              {g.pet === i
                ? 'Aktiv · trykk for å fjerne'
                : n < unlock
                  ? 'Låst · Level ' + unlock
                  : 'Velg følgesvenn'}
            </small>
          </button>
        ))}
      </div>
      <section className="panel stack">
        <h2>Kosmetisk utstyr</h2>
        {shop
          .filter((x) => !g.owned.includes(x.id))
          .map((item) => (
            <div key={item.id} className="split">
              <strong>{item.name}</strong>
              <button
                disabled={g.coins < item.cost}
                onClick={() => change((game) => buy(game, item.id), 'claim')}
              >
                {item.cost} PowerCoins
              </button>
            </div>
          ))}
        {g.owned.map((id) => (
          <div key={id} className="split">
            <span>{gearName(id)}</span>
            <button
              aria-pressed={g.equipped.includes(id)}
              onClick={() => equip(id)}
            >
              {g.equipped.includes(id) ? 'Ta av' : 'Bruk'}
            </button>
          </div>
        ))}
      </section>
    </div>
  )
}
function Pass({ g, change }: { g: Game; change: Change }) {
  const n = level(g.xp)
  return (
    <div className="stack">
      <SectionTitle
        tag="SESONG 01 · RISE OF THE TITANS"
        title="Battle Pass"
        text="Alle 30 belønninger er gratis. Hent dem når det passer deg."
      />
      <div className="panel">
        <div className="split">
          <strong>Level {n} av 30</strong>
          <span>{g.claimed.length} hentet</span>
        </div>
        <div className="bar">
          <i style={{ width: (n / 30) * 100 + '%' }} />
        </div>
      </div>
      <div className="pass-grid">
        {pass.map((r) => {
          const claimed = g.claimed.includes(r.level)
          return (
            <section
              className="panel reward"
              key={r.level}
              data-reward={
                claimed ? 'claimed' : r.level <= n ? 'ready' : 'locked'
              }
            >
              <small>LEVEL {String(r.level).padStart(2, '0')}</small>
              <Icon
                name={
                  r.kind === 'PowerCoins'
                    ? 'coin'
                    : r.kind === 'Skin'
                      ? 'shield'
                      : 'spark'
                }
                size={35}
              />
              <h3>{r.name}</h3>
              <button
                disabled={claimed || r.level > n}
                onClick={() => change((game) => claim(game, r.level), 'claim')}
              >
                {claimed ? (
                  '✓ Hentet'
                ) : r.level > n ? (
                  <>
                    <Icon name="lock" size={15} /> Låst
                  </>
                ) : (
                  'CLAIM'
                )}
              </button>
            </section>
          )
        })}
      </div>
    </div>
  )
}
function Stats({ g }: { g: Game }) {
  const [shift, setShift] = useState(0),
    [all, setAll] = useState(false)
  const startDay = offset(monday(), shift * 7),
    n = level(g.xp),
    awards = earned(g)
  const history = g.history
    .filter((h) => all || (h.day >= startDay && h.day <= offset(startDay, 6)))
    .slice()
    .reverse()
  return (
    <div className="stack">
      <SectionTitle
        tag="SESONGOVERSIKT"
        title="Stats"
        text="Se tilbake på oppdrag, aktivitet og pauser."
      />
      <div className="stat-grid">
        {[
          [
            'Oppdrag',
            g.history.filter((h) => h.type === 'mission' && !h.partial).length,
          ],
          ['Samlet XP', g.xp],
          ['Level', n],
          ['Bosser', g.boss.filter((b) => b === 6).length],
          [
            'Aktiviteter',
            g.history.filter((h) => h.type === 'activity').length,
          ],
        ].map(([name, value]) => (
          <div className="panel stat" key={name}>
            <strong>{value}</strong>
            <span>{name}</span>
          </div>
        ))}
      </div>
      <section className="panel stack">
        <h2>Treningskalender</h2>
        <div className="split">
          <button
            aria-label="Forrige uke"
            onClick={() => setShift((i) => i - 1)}
          >
            ←
          </button>
          <strong>
            {startDay} – {offset(startDay, 6)}
          </strong>
          <button aria-label="Neste uke" onClick={() => setShift((i) => i + 1)}>
            →
          </button>
        </div>
        <div className="calendar">
          {days.map((day, i) => {
            const key = offset(startDay, i),
              entries = g.history.filter((h) => h.day === key)
            return (
              <div key={day}>
                <strong>{day}</strong>
                <span>
                  {entries.length
                    ? entries
                        .map((h) =>
                          h.type === 'mission'
                            ? h.partial
                              ? 'Delvis økt'
                              : 'Gjennomført'
                            : h.type === 'activity'
                              ? 'Annen aktivitet'
                              : 'Hviledag',
                        )
                        .join(' · ')
                    : planned(g, key)
                      ? 'Planlagt økt'
                      : 'Hviledag'}
                </span>
              </div>
            )
          })}
        </div>
      </section>
      <section className="panel">
        <h2>Sesongens åtte uker</h2>
        <div className="calendar">
          {season.weeks.map((w, i) => (
            <div key={i}>
              <strong>
                Uke {i + 1} · {season.areas[Math.floor(i / 2)]}
              </strong>
              <span>
                {i < 3 ? '2' : '2–3'} økter · ca. {w.minutes} min
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Medaljegalleri</h2>
        <div className="medal-grid">
          {medals.map((m) => (
            <div key={m} data-earned={awards.includes(m)}>
              <Icon name="shield" size={30} />
              <strong>{m}</strong>
              <small>{awards.includes(m) ? 'Opptjent' : 'Låst'}</small>
            </div>
          ))}
        </div>
        {g.plan.custom.length > 0 && (
          <>
            <h3>Familiebelønninger</h3>
            <ul>
              {g.plan.custom.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </>
        )}
      </section>
      <section className="panel stack">
        <div className="split">
          <h2>Historikk</h2>
          <button onClick={() => setAll((x) => !x)}>
            {all ? 'Vis uke' : 'Vis sesong'}
          </button>
        </div>
        {history.length ? (
          history.map((h, i) => (
            <div className="split history" key={i}>
              <div>
                <strong>{h.name}</strong>
                <small>
                  {h.day}
                  {h.feedback ? ' · ' + h.feedback : ''}
                  {h.partial ? ' · Delvis økt' : ''}
                </small>
              </div>
              <span>+{h.xp} XP</span>
            </div>
          ))
        ) : (
          <p>Ingen oppføringer i perioden.</p>
        )}
      </section>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
