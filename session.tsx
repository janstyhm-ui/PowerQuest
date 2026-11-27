import { useEffect, useState } from 'react'
import {
  advance,
  amount,
  begin,
  current,
  end,
  isPhase,
  next,
  patchSession,
  timed,
  weighted,
  type Game,
  type Feedback,
} from './engine'
import { exercises } from './exercises'
import { missions } from './missions'
import { bosses } from './bosses'
import { Demo } from './demo'
import { BossArt, Icon, Pet } from './art'
export type Change = (f: (g: Game) => Game, event?: string) => void
export function Workout({
  g,
  change,
  calm,
}: {
  g: Game
  change: Change
  calm: boolean
}) {
  const s = g.session!,
    id = current(s),
    e = exercises[id],
    isTimer = timed(s),
    weight = weighted(g, id)
  const stepAction: Change = (action, event) =>
    change((game) => {
      const currentSession = game.session
      return currentSession?.id === s.id &&
        currentSession.stage === s.stage &&
        currentSession.index === s.index &&
        currentSession.side === s.side &&
        currentSession.paused === s.paused
        ? action(game)
        : game
    }, event)
  const [go, setGo] = useState(false)
  useEffect(() => {
    if (s.stage !== 'work' || s.paused) return
    setGo(true)
    const timer = window.setTimeout(() => setGo(false), 850)
    return () => {
      window.clearTimeout(timer)
      setGo(false)
    }
  }, [s.stage, s.index, s.paused])
  const stepName = (step: string) =>
    step === 'warm'
      ? 'Gradvis oppvarming'
      : step === 'cool'
        ? 'Rolig avslutning'
        : (exercises[step]?.title ?? 'Oppsummering')
  useEffect(() => {
    let lock: WakeLockSentinel | undefined,
      closed = false
    async function wake() {
      if (lock && !lock.released) return
      if (!document.hidden && !closed)
        try {
          const acquired = await navigator.wakeLock?.request('screen')
          if (closed) void acquired?.release()
          else lock = acquired
        } catch {
          /* Wake lock is optional */
        }
    }
    void wake()
    const visibility = () => {
      if (document.hidden)
        change((game) =>
          game.session?.stage === 'finish'
            ? game
            : patchSession(game, { paused: true }),
        )
      else void wake()
    }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      closed = true
      void lock?.release()
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [change])
  if (s.stage === 'finish')
    return (
      <main className="workout">
        <section
          className={`panel finish ${g.equipped.includes('pass-16') || g.equipped.includes('pass-26') ? 'celebrate' : ''}`}
        >
          {g.pet >= 0 && (
            <div className="pet-celebrate">
              <Pet id={g.pet} />
            </div>
          )}
          <Icon name="crown" size={45} />
          <p className="eyebrow">OPPDRAG AVSLUTTET</p>
          <h1>
            {s.boss !== null && g.boss[s.boss] === 6
              ? 'Titanen er beseiret!'
              : 'God innsats, rekrutt!'}
          </h1>
          <p>
            {s.done} øvelser gjennomført · +{end(g).xp - (g.xp - s.xp)} XP
          </p>
          <h2>Hvordan føltes økten?</h2>
          <div className="actions">
            {(['Lett', 'Passe', 'For tungt'] as Feedback[]).map((f) => (
              <button
                key={f}
                onClick={() => stepAction((game) => end(game, f), 'end')}
              >
                {f}
              </button>
            ))}
          </div>
          <p>
            Velg «For tungt» for å foreslå lettere varianter og lengre pauser
            neste økt.
          </p>
          <button onClick={() => stepAction((game) => end(game), 'end')}>
            Til lobby
          </button>
        </section>
      </main>
    )
  const progress = (s.index / s.steps.length) * 100
  return (
    <main className="workout">
      <header className="work-head">
        <div>
          <p className="eyebrow">{missions[s.mission].name}</p>
          <strong>
            Steg {s.index + 1} av {s.steps.length}
          </strong>
        </div>
        <span className="currency">
          <Icon name="bolt" /> +{s.xp} XP
        </span>
      </header>
      <div className="bar">
        <i style={{ width: progress + '%' }} />
      </div>
      {s.boss !== null && (
        <div
          className={`fight fight-${s.boss}`}
          key={g.boss[s.boss]}
          style={{ '--accent': bosses[s.boss][2] } as React.CSSProperties}
        >
          <BossArt id={s.boss} />
          <div>
            <strong>{bosses[s.boss][0]}</strong>
            <small>
              {bosses[s.boss][1]} · {(6 - g.boss[s.boss]) * 100} energi
            </small>
            <progress
              aria-label="Bossenergi"
              value={6 - g.boss[s.boss]}
              max={6}
            />
          </div>
        </div>
      )}
      <section className="panel workout-panel">
        <p className="eyebrow">
          {s.paused
            ? 'PÅ PAUSE'
            : s.stage === 'rest'
              ? 'RECOVERY MODE'
              : s.stage === 'prep'
                ? 'GJØR DEG KLAR'
                : s.stage === 'count'
                  ? 'STARTER SNART'
                  : 'I GANG'}
        </p>
        <h1>{s.stage === 'rest' ? 'Ta en pause' : stepName(id)}</h1>
        {s.stage === 'rest' ? (
          <>
            <Timer value={s.seconds} max={Math.max(60, s.seconds)} />
            <p>Drikk litt vann hvis du trenger det. Fortsett når du er klar.</p>
            <button
              onClick={() =>
                stepAction((game) =>
                  patchSession(game, {
                    seconds: Math.min(180, (game.session?.seconds ?? 0) + 30),
                  }),
                )
              }
            >
              + 30 sek pause
            </button>
          </>
        ) : (
          <>
            {e && (
              <p>
                {e.name}
                {e.supervision
                  ? ' · ' + (weight ? '4 kg · med voksen' : 'uten vekt')
                  : ''}
              </p>
            )}
            <Demo
              key={id}
              id={id}
              paused={s.paused}
              calm={calm}
              weighted={weight}
            />
            {go && !s.paused && (
              <div className="go-signal" role="status">
                GO!
              </div>
            )}
            {s.stage === 'count' ? (
              <div className="number" aria-live="polite">
                {s.seconds}
              </div>
            ) : s.stage === 'work' && isTimer ? (
              <Timer value={s.seconds} max={amount(g, s)} />
            ) : (
              <p className="dose">
                {isTimer
                  ? duration(amount(g, s))
                  : amount(g, s) + ' repetisjoner'}
                {e?.side
                  ? ' · ' + (s.side === 0 ? 'høyre side' : 'venstre side')
                  : ''}
              </p>
            )}
            {s.stage === 'prep' && (
              <p>
                {id === 'warm'
                  ? 'Start med rolig marsj. Øk tempoet litt etter hvert og varier med små sidesteg og armbevegelser.'
                  : id === 'cool'
                    ? 'Senk tempoet gradvis med rolig marsj og rolige pust.'
                    : s.easy
                      ? e?.easy
                      : e?.start}
              </p>
            )}
            {e && !s.easy && (
              <ul className="cues">
                {e.cues.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            )}
            {s.easy && e && s.stage !== 'prep' && <p>{e.easy}</p>}
            {s.stage === 'work' && !isTimer && (
              <button
                disabled={s.paused}
                onClick={() =>
                  stepAction((game) =>
                    patchSession(game, {
                      reps: Math.min(
                        amount(g, s),
                        (game.session?.reps ?? 0) + 1,
                      ),
                    }),
                  )
                }
              >
                Tell repetisjon · {s.reps}/{amount(g, s)}
              </button>
            )}
          </>
        )}
        <p className="next">Neste: {stepName(s.steps[s.index + 1])}</p>
        {s.paused ? (
          <button
            className="primary wide"
            onClick={() =>
              stepAction((game) =>
                patchSession(game, { paused: false, lastTick: Date.now() }),
              )
            }
          >
            Fortsett
          </button>
        ) : s.stage === 'prep' ? (
          <button
            className="primary wide"
            onClick={() => stepAction(begin, 'count')}
          >
            Jeg er klar
          </button>
        ) : s.stage === 'rest' ? (
          <button
            className="primary wide"
            disabled={s.seconds > 0}
            onClick={() => stepAction(next)}
          >
            Neste øvelse
          </button>
        ) : s.stage === 'work' && !isTimer ? (
          <button
            className="primary wide"
            onClick={() =>
              stepAction((game) => advance(game, true), 'complete')
            }
          >
            {e?.side && s.side === 0 ? 'Bytt side' : 'Ferdig med øvelsen'}
          </button>
        ) : null}
        <div className="actions workout-actions">
          {!s.paused && s.stage !== 'prep' && (
            <button
              onClick={() =>
                stepAction((game) => patchSession(game, { paused: true }))
              }
            >
              Pause
            </button>
          )}
          {s.stage !== 'rest' && (
            <>
              <button
                disabled={!e || s.easy}
                onClick={() =>
                  stepAction((game) =>
                    patchSession(game, {
                      easy: true,
                      seconds:
                        s.stage === 'work' && isTimer
                          ? Math.min(s.seconds, Math.ceil(amount(g, s) * 0.65))
                          : s.seconds,
                    }),
                  )
                }
              >
                Enklere variant
              </button>
              <button
                onClick={() =>
                  stepAction((game) =>
                    advance(patchSession(game, { paused: false }), false),
                  )
                }
              >
                Hopp over
              </button>
            </>
          )}
          <button onClick={() => stepAction((game) => end(game), 'end')}>
            Avslutt økt
          </button>
        </div>
        <small>Stopp med én gang ved smerte, svimmelhet eller ubehag.</small>
      </section>
    </main>
  )
}
const duration = (n: number) =>
  n >= 60
    ? Math.floor(n / 60) + ' min ' + (n % 60 ? (n % 60) + ' sek' : '')
    : n + ' sek'
function Timer({ value, max }: { value: number; max: number }) {
  return (
    <div
      className="timer"
      style={
        {
          '--angle': Math.min(1, value / max) * 360 + 'deg',
        } as React.CSSProperties
      }
    >
      <strong>
        {Math.floor(value / 60)}:{String(value % 60).padStart(2, '0')}
      </strong>
    </div>
  )
}
