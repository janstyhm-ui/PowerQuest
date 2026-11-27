import { useEffect, useState } from 'react'
type Point = [number, number]
type Pose = [
  Point,
  Point,
  Point,
  Point,
  Point,
  Point,
  Point,
  Point,
  Point,
  Point,
  Point,
]
const stand: Pose = [
  [104, 40],
  [106, 59],
  [108, 104],
  [87, 77],
  [86, 99],
  [128, 77],
  [129, 99],
  [93, 131],
  [90, 157],
  [121, 131],
  [124, 157],
]
const poses: Record<string, [Pose, Pose]> = {
  squat: [
    stand,
    [
      [99, 67],
      [103, 84],
      [115, 119],
      [78, 90],
      [60, 88],
      [88, 95],
      [72, 95],
      [85, 125],
      [90, 157],
      [106, 127],
      [119, 157],
    ],
  ],
  push: [
    [
      [80, 47],
      [90, 63],
      [103, 102],
      [65, 80],
      [43, 73],
      [77, 88],
      [43, 86],
      [114, 129],
      [125, 157],
      [124, 128],
      [136, 157],
    ],
    [
      [54, 55],
      [66, 69],
      [92, 103],
      [74, 87],
      [43, 73],
      [79, 92],
      [43, 86],
      [110, 130],
      [125, 157],
      [121, 129],
      [136, 157],
    ],
  ],
  row: [
    [
      [75, 66],
      [89, 77],
      [126, 105],
      [76, 96],
      [68, 113],
      [98, 104],
      [102, 128],
      [114, 131],
      [113, 157],
      [144, 130],
      [150, 157],
    ],
    [
      [75, 66],
      [89, 77],
      [126, 105],
      [76, 96],
      [68, 113],
      [119, 86],
      [114, 107],
      [114, 131],
      [113, 157],
      [144, 130],
      [150, 157],
    ],
  ],
  curl: [
    stand,
    [
      [104, 40],
      [106, 59],
      [108, 104],
      [87, 77],
      [86, 99],
      [128, 82],
      [123, 63],
      [93, 131],
      [90, 157],
      [121, 131],
      [124, 157],
    ],
  ],
  bridge: [
    [
      [53, 138],
      [69, 145],
      [111, 149],
      [77, 151],
      [98, 156],
      [81, 149],
      [101, 154],
      [132, 119],
      [155, 157],
      [141, 122],
      [165, 157],
    ],
    [
      [53, 138],
      [69, 145],
      [111, 127],
      [77, 151],
      [98, 156],
      [81, 150],
      [101, 154],
      [132, 119],
      [155, 157],
      [141, 122],
      [165, 157],
    ],
  ],
  plank: [
    [
      [91, 47],
      [101, 61],
      [116, 102],
      [64, 78],
      [43, 66],
      [70, 90],
      [43, 81],
      [127, 129],
      [141, 157],
      [136, 129],
      [152, 157],
    ],
    [
      [88, 47],
      [98, 62],
      [114, 102],
      [64, 78],
      [43, 66],
      [70, 90],
      [43, 81],
      [127, 129],
      [141, 157],
      [136, 129],
      [152, 157],
    ],
  ],
  box: [
    [
      [104, 41],
      [105, 59],
      [108, 104],
      [87, 77],
      [97, 57],
      [125, 77],
      [115, 58],
      [93, 131],
      [90, 157],
      [121, 131],
      [124, 157],
    ],
    [
      [104, 41],
      [105, 59],
      [108, 104],
      [87, 77],
      [97, 57],
      [129, 64],
      [157, 60],
      [93, 131],
      [90, 157],
      [121, 131],
      [124, 157],
    ],
  ],
  knees: [
    stand,
    [
      [104, 40],
      [106, 59],
      [108, 104],
      [87, 75],
      [96, 67],
      [128, 80],
      [134, 90],
      [93, 131],
      [90, 157],
      [145, 106],
      [138, 130],
    ],
  ],
  dodge: [
    stand,
    [
      [128, 42],
      [130, 61],
      [132, 107],
      [111, 80],
      [110, 102],
      [152, 79],
      [154, 100],
      [109, 135],
      [93, 157],
      [150, 134],
      [158, 157],
    ],
  ],
  calf: [
    stand,
    [
      [104, 33],
      [106, 52],
      [108, 97],
      [87, 70],
      [71, 81],
      [128, 70],
      [132, 91],
      [93, 124],
      [90, 151],
      [121, 124],
      [124, 151],
    ],
  ],
  bird: [
    [
      [70, 87],
      [82, 101],
      [128, 103],
      [81, 129],
      [79, 157],
      [94, 131],
      [94, 157],
      [116, 128],
      [135, 156],
      [132, 130],
      [150, 156],
    ],
    [
      [70, 87],
      [82, 101],
      [128, 103],
      [56, 100],
      [37, 100],
      [94, 131],
      [94, 157],
      [116, 128],
      [135, 156],
      [153, 103],
      [175, 104],
    ],
  ],
  wings: [
    stand,
    [
      [104, 40],
      [106, 59],
      [108, 104],
      [78, 66],
      [52, 64],
      [135, 65],
      [161, 64],
      [93, 131],
      [90, 157],
      [121, 131],
      [124, 157],
    ],
  ],
  feet: [
    stand,
    [
      [104, 40],
      [106, 59],
      [108, 104],
      [87, 77],
      [86, 99],
      [128, 77],
      [129, 99],
      [93, 131],
      [90, 157],
      [132, 129],
      [149, 151],
    ],
  ],
  balance: [
    stand,
    [
      [102, 40],
      [104, 59],
      [103, 104],
      [75, 71],
      [43, 69],
      [123, 77],
      [125, 99],
      [94, 131],
      [93, 157],
      [117, 129],
      [125, 151],
    ],
  ],
  march: [
    stand,
    [
      [104, 40],
      [106, 59],
      [108, 104],
      [87, 75],
      [96, 71],
      [128, 80],
      [134, 92],
      [93, 131],
      [90, 157],
      [134, 118],
      [128, 142],
    ],
  ],
}
poses.combo = [
  poses.box[0],
  [
    [104, 41],
    [105, 59],
    [108, 104],
    [75, 66],
    [50, 61],
    [125, 77],
    [115, 58],
    [93, 131],
    [90, 157],
    [121, 131],
    [124, 157],
  ],
]
export function Demo({
  id,
  paused = false,
  calm = false,
  weighted = false,
}: {
  id: string
  paused?: boolean
  calm?: boolean
  weighted?: boolean
}) {
  const [time, setTime] = useState(0),
    [hold, setHold] = useState(false)
  useEffect(() => {
    if (hold || paused || calm) return
    const timer = setInterval(() => setTime((t) => (t + 1) % 80), 50)
    return () => clearInterval(timer)
  }, [hold, paused, calm, id])
  const actual = id === 'warm' || id === 'cool' ? 'march' : id
  const alternating = [
    'combo',
    'box',
    'march',
    'knees',
    'feet',
    'bird',
    'balance',
  ].includes(actual)
  const [a, b] =
    poses[actual === 'combo' && time >= 40 ? 'box' : actual] ?? poses.march
  const phase = alternating ? time % 40 : time
  const span = alternating ? 40 : 80
  const t = calm
    ? time
      ? 1
      : 0
    : (1 - Math.cos((phase / span) * Math.PI * 2)) / 2
  const [head, shoulder, hip, le, lw, re, rw, lk, la, rk, ra] = a.map(
    ([x, y], i) => [x + (b[i][0] - x) * t, y + (b[i][1] - y) * t] as Point,
  )
  const path = (...p: Point[]) =>
    'M' + p.map((point) => point.join(' ')).join('L')
  const wall = ['push', 'plank', 'balance'].includes(actual)
  return (
    <div className="demo">
      <svg
        viewBox="0 0 220 171"
        role="img"
        aria-label="Leddfigur som viser øvelsen"
      >
        <path d="M20 160h180" stroke="#50649b" strokeWidth="2" />
        {wall && (
          <path
            d="M38 24v136m-9-124 9-9m-9 32 9-9m-9 32 9-9m-9 32 9-9"
            stroke="#6379ac"
            strokeWidth="3"
          />
        )}
        {actual === 'squat' && (
          <path
            d="M112 128h43V94m-34 34v32m34-32v32"
            stroke="#6379ac"
            strokeWidth="4"
            fill="none"
          />
        )}
        {actual === 'row' && (
          <path
            d="M52 114h28m-24 0v46m20-46v46"
            stroke="#6379ac"
            strokeWidth="4"
          />
        )}
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d={path(shoulder, le, lw) + ' ' + path(hip, lk, la)}
            stroke="#506ca9"
            strokeWidth="9"
          />
          <path d={path(shoulder, hip)} stroke="#1dd8ff" strokeWidth="15" />
          <path
            d={path(shoulder, re, rw) + ' ' + path(hip, rk, ra)}
            stroke="#99eaff"
            strokeWidth="8"
          />
        </g>
        <circle
          cx={head[0]}
          cy={head[1]}
          r="12"
          fill="#d1f6ff"
          stroke="#73b4ea"
          strokeWidth="2"
        />
        <circle cx={re[0]} cy={re[1]} r="4" fill="#facc15" />
        <circle cx={rk[0]} cy={rk[1]} r="4" fill="#facc15" />
        {weighted && (
          <path
            d={`M${rw[0] - 9} ${rw[1]}h18m-17-4v8m16-8v8`}
            stroke="#facb60"
            strokeWidth="4"
          />
        )}
      </svg>
      <div className="demo-controls">
        {!calm && (
          <>
            <button onClick={() => setHold(!hold)}>
              {hold ? 'Spill' : 'Pause'} demo
            </button>
            <button
              onClick={() => {
                setTime(0)
                setHold(false)
              }}
            >
              Vis på nytt
            </button>
          </>
        )}
        {calm && (
          <button onClick={() => setTime(time ? 0 : 32)}>
            {time ? 'Startposisjon' : 'Sluttposisjon'}
          </button>
        )}
      </div>
    </div>
  )
}
