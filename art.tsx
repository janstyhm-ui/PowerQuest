import { useId } from 'react'
import { characters, pets } from './characters'
import { bosses } from './bosses'
const icons: Record<string, string> = {
  home: 'M3 11 12 3l9 8v10h-6v-7H9v7H3z',
  quest: 'M5 4h14v17H5z M8 8h8m-8 4h8m-8 4h5',
  shield: 'M12 2 21 6v6c0 6-9 10-9 10S3 18 3 12V6z m-4 9 3 3 5-6',
  pass: 'M3 7h18v4a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z m11 2v7',
  stats: 'M4 20V11h3v9zm6 0V4h3v16zm6 0V8h3v12z',
  bolt: 'M13 2 4 14h7l-1 8 10-12h-7z',
  coin: 'M12 2 21 7v10l-9 5-9-5V7z m0 5 4 2v6l-4 2-4-2V9z',
  play: 'm8 4 12 8-12 8z',
  gear: 'M12 3v3m0 12v3M3 12h3m12 0h3M6 6l2 2m8 8 2 2M6 18l2-2m8-8 2-2M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  arrow: 'm9 5 7 7-7 7',
  calendar: 'M4 6h16v15H4z M4 10h16M8 3v5m8-5v5',
  lock: 'M6 10h12v11H6z m2 0V6a4 4 0 0 1 8 0v4',
  crown: 'm3 7 5 4 4-7 4 7 5-4-2 12H5z',
  target:
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10z m0 4v2',
  sound: 'M3 9h4l5-5v16l-5-5H3z m13-1q5 4 0 8m3-11q8 7 0 14',
  spark: 'M12 2 14 9l8 3-8 2-2 8-3-8-7-2 7-3z',
}
export function Icon({ name, size = 21 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === 'play' || name === 'bolt' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name] || icons.spark} />
    </svg>
  )
}
export function Logo() {
  return (
    <span className="brand">
      <span className="brand-mark">
        <Icon name="bolt" size={26} />
      </span>
      <strong>
        POWER<span>QUEST</span>
      </strong>
    </span>
  )
}
export function Arena() {
  const stars = Array.from({ length: 55 }, (_, i) => [
    (i * 137) % 1000,
    (i * 67) % 390,
    i % 4 === 0 ? 1.8 : 0.7,
  ])
  return (
    <svg
      className="arena-art"
      viewBox="0 0 1000 520"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="sky">
          <stop stopColor="#26346f" />
          <stop offset="1" stopColor="#0c112c" />
        </radialGradient>
        <linearGradient id="mount" x2="0" y2="1">
          <stop stopColor="#243461" />
          <stop offset="1" stopColor="#101932" />
        </linearGradient>
        <linearGradient id="ground" x2="0" y2="1">
          <stop stopColor="#141e42" />
          <stop offset="1" stopColor="#0a1028" />
        </linearGradient>
        <radialGradient id="portal">
          <stop stopColor="#25cfff" stopOpacity=".3" />
          <stop offset=".7" stopColor="#8b5cf6" stopOpacity=".11" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill="url(#sky)" d="M0 0h1000v520H0z" />
      <circle cx="566" cy="225" r="251" fill="url(#portal)" />
      {stars.map(([x, y, r], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill={i % 3 ? '#99bdff' : '#43e4ff'}
          opacity={i % 3 ? 0.46 : 0.75}
        />
      ))}
      <path
        fill="#1b2852"
        d="M0 344 78 282l40 16 101-102 63 71 49 11 64 65 112-41 85 40 76-50 103 37 126-120 103 90v122H0z"
      />
      <path
        fill="url(#mount)"
        stroke="#405084"
        strokeWidth="1"
        d="m0 358 95-45 71 31 71-78 67 51 44-24 88 73 121-53 113 45 109-77 41 26 85-47 95 72v104H0z"
      />
      <path
        fill="#131d3d"
        d="m0 380 111-30 109 34 94-29 113 22 71-37 117 40 95-18 89-24 201 37v91H0z"
      />
      <path fill="url(#ground)" d="M0 404q500-29 1000 0v116H0z" />
      <g fill="none" stroke="#5363a5" opacity=".25">
        {[411, 427, 454, 493].map((y) => (
          <path key={y} d={`M0 ${y}h1000`} />
        ))}
        {Array.from({ length: 14 }, (_, i) => (
          <path key={i} d={`M535 390 ${i * 115 - 250} 520`} />
        ))}
      </g>
      <g stroke="#8265ff" fill="#493386">
        <path d="m160 392 16-43 12 39-9 12z" />
        <path d="m171 401 24-41-1 34z" />
        <path d="m805 394 21-60 12 48-13 16z" />
        <path d="m831 402 28-44-6 40z" />
      </g>
      <g fill="none" stroke="#5186ca" opacity=".28">
        <circle cx="535" cy="233" r="155" strokeDasharray="64 13 8 8" />
        <circle cx="535" cy="233" r="174" strokeDasharray="3 12" />
        <path d="M535 43v48m0 286v31M346 233h42m298 0h38" />
      </g>
    </svg>
  )
}
export function Hero({
  skin = 0,
  gear = [],
  compact = false,
}: {
  skin?: number
  gear?: string[]
  compact?: boolean
}) {
  const seed = useId().replace(/:/g, '')
  const token = gear.find((item) => item.startsWith('boss-'))
  const bossColor = token ? bosses[Number(token.slice(5))]?.[2] : undefined
  const accent = gear.includes('paint')
    ? '#b48dff'
    : gear.includes('pass-9')
      ? '#50a2ff'
      : gear.includes('pass-19')
        ? '#ffc861'
        : characters[skin][2]
  const metal = `url(#${seed}metal)`,
    dark = `url(#${seed}dark)`,
    visor = `url(#${seed}visor)`
  return (
    <svg
      viewBox="0 0 330 405"
      className={compact ? 'hero compact' : 'hero'}
      role="img"
      aria-label={characters[skin][0]}
    >
      <defs>
        <linearGradient id={seed + 'metal'} x1="0" x2="1" y2="1">
          <stop stopColor={skin === 9 ? '#ffda79' : '#7298c1'} />
          <stop offset=".38" stopColor={skin === 9 ? '#94733b' : '#334970'} />
          <stop offset="1" stopColor="#101728" />
        </linearGradient>
        <linearGradient id={seed + 'dark'} x2="1" y2="1">
          <stop stopColor="#31415f" />
          <stop offset=".65" stopColor="#151d32" />
          <stop offset="1" stopColor="#080d1c" />
        </linearGradient>
        <linearGradient id={seed + 'visor'} x2="1" y2=".6">
          <stop stopColor={accent} />
          <stop offset=".44" stopColor="#e0fdff" />
          <stop offset=".54" stopColor={accent} />
          <stop offset="1" stopColor="#3461b1" />
        </linearGradient>
      </defs>
      <ellipse cx="165" cy="381" rx="121" ry="16" fill="#080d22" opacity=".8" />
      <ellipse
        cx="165"
        cy="381"
        rx="106"
        ry="12"
        fill="none"
        stroke={accent}
        opacity=".4"
      />
      <ellipse
        cx="165"
        cy="387"
        rx="132"
        ry="15"
        fill="none"
        stroke={accent}
        opacity=".24"
        strokeDasharray="34 9 3 8"
      />
      {gear.some(
        (g) => g.includes('aura') || ['pass-13', 'pass-28'].includes(g),
      ) && (
        <ellipse
          cx="165"
          cy="210"
          rx="121"
          ry="160"
          fill="none"
          stroke={accent}
          opacity=".6"
          strokeDasharray="4 10"
        />
      )}
      <g className="avatar-idle" strokeLinejoin="round">
        <path
          d="m115 126-24 3-39 39-13 81 21 23 22-12 8-67 31-24m94-43 24 3 37 39 13 81-20 20-23-11-8-65-30-24"
          fill={dark}
          stroke="#080e20"
          strokeWidth="6"
        />
        <path
          d="m106 213-16 71-5 63-12 21 7 15 45-2 14-23 2-59 24-42 21 41 3 63 13 21 44 1 8-15-13-21-3-66-18-68z"
          fill={dark}
          stroke="#080e20"
          strokeWidth="6"
        />
        <path
          d="m108 234 46 19-16 44-42-9zm111 0-45 19 15 44 42-9z M94 305l40 4-7 52-44 13 10-27zm140 0-40 4 7 52 44 13-10-27z"
          fill={metal}
          stroke="#6480aa"
          strokeWidth="2"
        />
        <path
          d="m99 312 30 3-5 12-26 5zm130 0-29 3 5 12 24 5z M85 367l42-12-7 19-37 2zm159 0-42-12 7 19 37 2z"
          fill="#172744"
        />
        <path
          d="m115 263 23 6-8 17-21-5zm101 0-23 6 8 17 20-5z M101 337l14-5-2 14-14 5zm128 0-14-5 2 14 14 5z"
          fill={accent}
          opacity=".8"
        />
        <path
          d="m105 115 37-18h47l37 19 12 38-18 64-14 31-42 11-40-11-16-31-19-64z"
          fill={dark}
          stroke="#080e20"
          strokeWidth="5"
        />
        <path
          d="m109 122 39-18 17 10 17-10 40 18 9 23-21 42-45 19-44-19-21-42z"
          fill={metal}
          stroke="#6c8cb6"
          strokeWidth="2"
        />
        <path
          d="m103 137 40-6 22 15 23-15 39 6-15 28-47 21-48-21z"
          fill="#1b2b49"
          stroke="#5879a4"
        />
        <path
          d="m117 147 29 4 18 13 19-13 30-4-9 14-39 17-40-17z"
          fill={accent}
          opacity=".9"
        />
        <path d="m153 164 12-6 12 6-12 12z" fill={bossColor ?? '#e7fdff'} />
        {bossColor && (
          <path
            d="m144 163 21-11 21 11-21 18z"
            fill="none"
            stroke={bossColor}
            strokeWidth="2"
          />
        )}
        <path
          d="m121 189 44 18 45-18-7 28-38 12-38-12z"
          fill={metal}
          stroke="#526d92"
        />
        <path d="m128 227 37 9 39-9-4 13-35 11-35-11z" fill="#354a6c" />
        <path d="m153 231 12-5 12 5-3 12h-18z" fill={accent} />
        <path
          d="m105 116-29 5-24 25-2 26 28 12 23-21 12-27zm119 0 29 5 24 25 2 26-28 12-23-21-12-27z"
          fill={metal}
          stroke="#6481a6"
          strokeWidth="2"
        />
        <path
          d="m55 146 24-20 24-4-9 19-22 17zm218 0-24-20-24-4 9 19 22 17z"
          fill={accent}
          opacity=".8"
        />
        <path
          d="m50 180 28 10-3 43-18 18-19-12zm228 0-28 10 3 43 18 18 19-12z"
          fill={metal}
          stroke="#6785af"
          strokeWidth="2"
        />
        <path
          d="m47 216 24-14-2 10-24 13zm235 0-24-14 2 10 24 13z"
          fill={accent}
        />
        <path
          d="m42 243 18 11 9-7-1 18-14 13-16-8-6-12zm245 0-18 11-9-7 1 18 14 13 16-8 6-12z"
          fill={dark}
          stroke="#536888"
          strokeWidth="2"
        />
        <path
          d="m124 44 21-19h40l22 18 8 28-10 28-20 17h-40l-20-17-9-28z"
          fill={metal}
          stroke="#7999c5"
          strokeWidth="2.5"
        />
        {skin % 3 === 1 && (
          <path
            d="m124 60-13-22 3-18 29 25h44l29-25 3 18-13 22z"
            fill={metal}
            stroke={accent}
            strokeWidth="2"
          />
        )}
        {skin % 3 === 2 && (
          <path
            d="m120 66-15-22v-15l36 13h48l36-13v15l-15 22z"
            fill={metal}
            stroke={accent}
            strokeWidth="2"
          />
        )}
        <path d="m128 48 20-16h34l20 16 3 13-21-8h-38l-21 8z" fill="#344e76" />
        <path d="m149 34 7 17h18l7-17z" fill={accent} opacity=".8" />
        <path
          d="m120 63 25-9h40l24 9-7 24-20 11h-34l-21-11z"
          fill="#070f25"
          stroke="#7c9dc4"
          strokeWidth="2"
        />
        <path
          d={
            gear.some((g) => ['visor', 'pass-6', 'pass-22'].includes(g))
              ? 'm125 67 40 9 40-9-8 13-32 10-32-10z'
              : 'm125 67 22-6h36l22 6-6 12-18 7h-32l-18-7z'
          }
          fill={visor}
        />
        <path d="m136 94 15 7h28l15-7-10 13h-38z" fill="#476184" />
        <path d="M155 101h20" stroke={accent} strokeWidth="2" />
      </g>
    </svg>
  )
}
export function Pet({ id }: { id: number }) {
  const [name, , color] = pets[id]
  return (
    <svg className="pet" viewBox="0 0 190 132" role="img" aria-label={name}>
      <ellipse cx="92" cy="117" rx="76" ry="8" fill="#080e25" />
      <g
        className="avatar-idle"
        stroke="#10172d"
        strokeWidth="4"
        strokeLinejoin="round"
      >
        <path d="m55 82-22-1-23-22 7-3 42 14z" fill={color} />
        <path
          d="m64 82-13 28 9 7h17l6-28m41-8 9 32h16l5-7-12-35"
          fill={id === 4 ? '#8d542e' : '#415472'}
        />
        {id === 0 && (
          <path d="m89 77-42-53 38 13 14 18 26-23-5 35z" fill="#ac4f73" />
        )}
        <path
          d="m49 68 68-9 36 17-19 27H56l-13-15z"
          fill={id === 4 ? '#b37748' : '#536881'}
        />
        <path d="m56 65 52-7 13 19-15 19H63z" fill="#26395c" stroke={color} />
        <path d="m70 71 31-3-11 13-19-1z" fill={color} />
        <path
          d={
            id === 1
              ? 'm113 60 3-30 17 16h19l17-15 6 36-15 22h-36z'
              : 'm110 62 4-39 18 23h15l20-28 5 42 10 16-18 17-32 3-16-15z'
          }
          fill={id === 4 ? '#d69a67' : color}
        />
        <path d="m130 70 29-7 19 12-13 15-24-2z" fill="#223452" />
        <path d="m137 63 13 1-5 6-9-2z" fill="#9ff6ff" stroke="none" />
      </g>
    </svg>
  )
}
export function BossArt({ id }: { id: number }) {
  const [name, , color] = bosses[id]
  const heads = [
    'M61 39 84 12l45 1 24 27-17 34H76z',
    'M64 32h19V16h46v16h17v45H64z',
    'M49 36 64 5l29 28h28l37-26-9 42-20 24-40-5z',
    'M58 43 78 18l16 8 24-18 35 34-15 34H75z',
    'M50 43 76 24l14-17 15 17 27-12 23 33-25 29H79z',
    'M57 38 81 14l25 11 25-11 25 24-19 40H75z',
    'M57 49 66 13l27 20 12-24 15 24 27-20 7 36-20 28H77z',
    'M57 42 68 16l25 5 13-17 13 17 25-5 13 26-20 37H75z',
  ]
  return (
    <svg
      className="boss-art"
      viewBox="0 0 212 168"
      role="img"
      aria-label={name}
    >
      <path
        d="m2 144 40-26 24 9 42-24 45 24 30-12 29 24v29H2z"
        fill={color}
        opacity=".19"
      />
      <g className="avatar-idle" stroke={color} strokeLinejoin="round">
        <path
          d="m65 61-36 14L6 131l36 13 29-34 10 33h50l13-33 30 34 33-13-24-56-37-14z"
          fill="#222043"
          strokeWidth="3"
        />
        <path
          d="m68 68 38 13 38-13-10 51-28 21-28-21z"
          fill={color}
          fillOpacity=".24"
          strokeWidth="2"
        />
        <path d={heads[id]} fill="#363253" strokeWidth="3" />
        <path d="m76 44 29 10 32-10-8 15-24 9-24-9z" fill={color} />
        <path d="m106 87 16 15-16 20-17-20z" fill={color} />
      </g>
    </svg>
  )
}
