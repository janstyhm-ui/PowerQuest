import { useState } from 'react'
import { fresh, logActivity, type Game, type Plan } from './engine'
import { library } from './exercises'
import { activities, days } from './season'
import { backup, restore, type Settings } from './storage'
import type { Change } from './session'
export function Preferences({
  value,
  update,
}: {
  value: Settings
  update: (p: Settings) => void
}) {
  const prefs = {
    calm: 'Rolig modus',
    effects: 'Lydeffekter',
    music: 'Bakgrunnsmusikk',
    speech: 'Norsk tale',
    vibration: 'Vibrasjon',
  }
  return (
    <div className="checks">
      {(Object.keys(prefs) as (keyof Settings)[]).map((id) => (
        <label key={id}>
          <input
            type="checkbox"
            checked={value[id]}
            onChange={(e) => update({ ...value, [id]: e.target.checked })}
          />
          {prefs[id]}
        </label>
      ))}
    </div>
  )
}
export function Parent({
  g,
  change,
  prefs,
  update,
}: {
  g: Game
  change: Change
  prefs: Settings
  update: (p: Settings) => void
}) {
  const [unlocked, setUnlocked] = useState(false),
    [pin, setPin] = useState(''),
    [message, setMessage] = useState(''),
    [reward, setReward] = useState(''),
    [activity, setActivity] = useState(activities[0])
  const [approval, setApproval] = useState(false),
    [pending, setPending] = useState<
      'progress' | 'history' | ReturnType<typeof restore> | null
    >(null)
  const plan = (p: Partial<Plan>) =>
    change((game) => ({ ...game, plan: { ...game.plan, ...p } }))
  const toggle = (id: string, list: string[]) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
  if (!unlocked)
    return (
      <form
        className="panel stack narrow"
        onSubmit={(e) => {
          e.preventDefault()
          if (!/^\d{4,8}$/.test(pin)) {
            setMessage('Bruk 4–8 sifre.')
            return
          }
          if (g.pin && g.pin !== pin) {
            setMessage('Feil PIN.')
            return
          }
          if (!g.pin) change((game) => ({ ...game, pin }))
          setUnlocked(true)
          setPin('')
          setMessage('')
        }}
      >
        <h1>Foreldremodus</h1>
        <p>
          {g.pin
            ? 'Skriv inn familiens lokale PIN.'
            : 'Opprett en lokal PIN med 4–8 sifre.'}{' '}
          PIN-koden er en enkel lokal sperre.
        </p>
        <label>
          PIN
          <input
            autoComplete="off"
            inputMode="numeric"
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            maxLength={8}
          />
        </label>
        <button className="primary">{g.pin ? 'Åpne' : 'Opprett PIN'}</button>
        <p role="status">{message}</p>
      </form>
    )
  return (
    <div className="stack">
      <section className="panel">
        <h1>Foreldremodus</h1>
        <button onClick={() => setUnlocked(false)}>Lås foreldremodus</button>
      </section>
      <section className="panel stack">
        <h2>Treningsplan</h2>
        <p>
          Velg inntil tre dager. To brukes de første tre ukene. Legg styrkeøkter
          på dager med hvile mellom.
        </p>
        <div className="checks">
          {days.map((d, i) => (
            <label key={d}>
              <input
                type="checkbox"
                checked={g.plan.days.includes(i)}
                disabled={g.plan.days.length >= 3 && !g.plan.days.includes(i)}
                onChange={() => {
                  const already = g.plan.days.includes(i)
                  if (!already && g.plan.days.length >= 2 && !approval) {
                    setMessage(
                      'Bekreft belastningsendringen før du legger til en tredje dag.',
                    )
                    return
                  }
                  plan({
                    days: already
                      ? g.plan.days.filter((n) => n !== i)
                      : [...g.plan.days, i].sort((a, b) => a - b),
                  })
                  if (!already && g.plan.days.length >= 2) setApproval(false)
                  setMessage('Treningsdagene er lagret.')
                }}
              />
              {d}
            </label>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            checked={approval}
            onChange={(e) => setApproval(e.target.checked)}
          />{' '}
          Jeg godkjenner én økning om gangen etter en økt som føltes grei.
        </label>
        {(
          [
            {
              id: 'minutes',
              label: 'Veiledende øktvarighet (min)',
              options: [0, 15, 18, 20, 23, 25, 30],
            },
            {
              id: 'reps',
              label: 'Repetisjoner per øvelse',
              options: [0, 4, 6, 8, 9, 10, 12, 15],
            },
            {
              id: 'rest',
              label: 'Pause (sek)',
              options: [0, 60, 75, 90, 120, 180],
            },
            { id: 'rounds', label: 'Runder', options: [1, 2] },
          ] as const
        ).map(({ id, label, options }) => (
          <label key={id}>
            {label}
            <select
              value={g.plan[id]}
              onChange={(e) => {
                const n = Number(e.target.value)
                const increase =
                  id === 'rest'
                    ? (n || 60) < (g.plan.rest || 60)
                    : id === 'reps'
                      ? (n || 10) > (g.plan.reps || 8)
                      : id === 'minutes'
                        ? n > (g.plan.minutes || 15)
                        : n > g.plan[id]
                if (increase && !approval) {
                  setMessage('Bekreft belastningsendringen først.')
                  return
                }
                plan({ [id]: n })
                if (increase) setApproval(false)
                setMessage('Innstilling lagret.')
              }}
            >
              {options.map((n) => (
                <option key={n} value={n}>
                  {n || 'Anbefalt'}
                </option>
              ))}
            </select>
          </label>
        ))}
        <p role="status">{message}</p>
        <label>
          <input
            type="checkbox"
            checked={g.plan.easy}
            onChange={(e) => plan({ easy: e.target.checked })}
          />{' '}
          Bruk enklere varianter fra start
        </label>
      </section>
      <section className="panel stack">
        <h2>Utstyr og øvelser</h2>
        <div className="checks">
          {['Stol', 'Vegg', 'Gulvplass', 'Manual 4 kg'].map((id) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={g.plan.gear.includes(id)}
                onChange={() =>
                  plan({
                    gear: toggle(id, g.plan.gear),
                    weights: id === 'Manual 4 kg' ? false : g.plan.weights,
                  })
                }
              />
              {id}
            </label>
          ))}
        </div>
        <label>
          <input
            type="checkbox"
            disabled={!g.plan.gear.includes('Manual 4 kg')}
            checked={g.plan.weights}
            onChange={(e) => plan({ weights: e.target.checked })}
          />{' '}
          Jeg har gått gjennom teknikken med barnet og bekrefter at roing og
          curl kan gjøres kontrollert med 4 kg under tilsyn.
        </label>
        <p>
          Bruk gjerne veiledning fra noen med kompetanse på styrketrening for
          barn. Appen kan vise bevegelsen. En voksen vurderer teknikken.
        </p>
        <details>
          <summary>Velg tilgjengelige øvelser</summary>
          <div className="checks">
            {library.map((e) => (
              <label key={e.id}>
                <input
                  type="checkbox"
                  checked={!g.plan.disabled.includes(e.id)}
                  onChange={() =>
                    plan({ disabled: toggle(e.id, g.plan.disabled) })
                  }
                />
                {e.name}
              </label>
            ))}
          </div>
        </details>
      </section>
      <section className="panel stack">
        <h2>Annen aktivitet</h2>
        <select
          aria-label="Aktivitet"
          value={activity}
          onChange={(e) => setActivity(e.target.value)}
        >
          {activities.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button
          onClick={() => {
            change((game) => logActivity(game, activity), 'xp')
            setMessage(
              'Aktiviteten er registrert hvis dagen ikke allerede har en aktivitetslogg.',
            )
          }}
        >
          Registrer aktivitet
        </button>
        <h2>Familiebelønninger</h2>
        <form
          className="actions"
          onSubmit={(e) => {
            e.preventDefault()
            if (reward.trim())
              plan({ custom: [...g.plan.custom, reward.trim()] })
            setReward('')
          }}
        >
          <input
            aria-label="Ny belønning"
            placeholder="F.eks. bowling sammen"
            maxLength={80}
            value={reward}
            onChange={(e) => setReward(e.target.value)}
          />
          <button>Legg til</button>
        </form>
        {g.plan.custom.map((r, i) => (
          <div key={i} className="split">
            <span>{r}</span>
            <button
              onClick={() =>
                plan({ custom: g.plan.custom.filter((_, j) => j !== i) })
              }
            >
              Fjern
            </button>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Lyd og tilgjengelighet</h2>
        <Preferences value={prefs} update={update} />
      </section>
      <section className="panel">
        <h2>Gjennomførte oppdrag</h2>
        {g.history
          .filter((h) => h.type === 'mission')
          .slice()
          .reverse()
          .map((h, i) => (
            <p key={i}>
              {h.day} · {h.name} · {h.feedback ?? 'Ingen tilbakemelding'}
              {h.partial ? ' · Delvis gjennomført' : ''}
            </p>
          ))}
      </section>
      <section className="panel stack">
        <h2>Sikkerhetskopi</h2>
        <div className="actions">
          <button
            onClick={() => {
              const url = URL.createObjectURL(
                new Blob([backup(g, prefs)], { type: 'application/json' }),
              )
              const a = document.createElement('a')
              a.href = url
              a.download = 'powerquest-backup.json'
              a.click()
              setTimeout(() => URL.revokeObjectURL(url), 1000)
            }}
          >
            Eksporter JSON
          </button>
          <label className="import">
            Importer JSON
            <input
              type="file"
              accept=".json,application/json"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (file)
                  try {
                    if (file.size > 4_000_000)
                      throw new Error('Filen er for stor.')
                    setPending(restore(await file.text()))
                    setMessage('')
                  } catch (error) {
                    setMessage(
                      error instanceof Error
                        ? error.message
                        : 'Kunne ikke lese filen.',
                    )
                  }
              }}
            />
          </label>
        </div>
        <div className="actions">
          <button onClick={() => setPending('history')}>Tøm historikk</button>
          <button onClick={() => setPending('progress')}>
            Nullstill spillprogresjon
          </button>
        </div>
        {pending && (
          <div className="confirm" role="group" aria-label="Bekreft endring">
            <p>
              {pending === 'history'
                ? 'Vil du slette trenings- og aktivitetshistorikken permanent?'
                : pending === 'progress'
                  ? 'Vil du nullstille XP, belønninger, bosser og historikk permanent?'
                  : 'Vil du overskrive lokalt lagrede data og innstillinger med sikkerhetskopien?'}
            </p>
            <div className="actions">
              <button
                className="primary"
                onClick={() => {
                  if (pending === 'progress')
                    change((game) => ({
                      ...fresh(),
                      name: game.name,
                      onboarded: true,
                      pin: game.pin,
                      plan: game.plan,
                    }))
                  else if (pending === 'history')
                    change((game) => ({ ...game, history: [] }))
                  else {
                    change(() => pending.game)
                    update(pending.prefs)
                    setUnlocked(false)
                  }
                  setPending(null)
                  setMessage('Endringen er bekreftet.')
                }}
              >
                Bekreft
              </button>
              <button onClick={() => setPending(null)}>Avbryt</button>
            </div>
          </div>
        )}
        <p role="status">{message}</p>
      </section>
    </div>
  )
}
