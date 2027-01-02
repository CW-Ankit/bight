type Rgb = readonly [number, number, number]
type MutableRgb = [number, number, number]
type Point = readonly [number, number]
type Edge = readonly [number, number]

interface SystemDefinition {
  labels: readonly string[]
  edges: readonly Edge[]
  wide: readonly Point[]
  tall: readonly Point[]
  slack: number
}

interface ShapeGeometry {
  ropes: readonly (readonly Point[])[]
  dots: readonly Point[]
  r: number
  width: number
  colors: readonly Rgb[]
  dotColors?: readonly Rgb[]
  halo: number
  sway: number
  k: number
  flow?: readonly number[]
  side?: number
  labels?: readonly string[]
  over?: readonly [number, number]
}

interface SceneTarget {
  key: string
  el: HTMLElement
  sys?: SystemDefinition
  shape?: ShapeKey
  fit?: string | null
  fresh?: boolean
  geo?: ShapeGeometry
}

type ShapeKey = 'intro' | 'foot' | 'scribble' | 'spec' | 'link' | 'line' | 'price'
type SpotName = 'hero' | 'scene' | 'line' | 'price' | 'foot'

interface RopeState {
  x: Float64Array
  y: Float64Array
  u: Float64Array
  v: Float64Array
  w: number
  len: number
  c: MutableRgb
  p: number
}

interface DotState {
  i: number
  x: number
  y: number
  u: number
  v: number
  r: number
  c: MutableRgb
  hx: number
  hy: number
  ox: number
  oy: number
  px: number
  py: number
  hit: HTMLDivElement
  label: HTMLDivElement
  text: string
  next: string
  lw: number
  held: 'you' | CursorState | null
  showAt: number
  side: number
  flip: number
  flare: number
}

interface CursorJob {
  d: DotState
  x: number
  y: number
  tx: number
  ty: number
  done?: boolean
}

interface CursorState {
  el: HTMLDivElement
  x: number
  y: number
  sx: number
  sy: number
  n: number
  job: CursorJob | null
  turn: number
}

interface Spark {
  s: number
  t: number
  end?: DotState
}

interface SpotEntry {
  name: SpotName
  el: HTMLElement
  top?: number
  dy: number
  r: DOMRect
}

export interface RopeEngineElements {
  ropeCanvas: HTMLCanvasElement
  labelsLayer: HTMLDivElement
  heroEl: HTMLElement
  sceneSection: HTMLElement
  sceneStage: HTMLElement
  lineEl: HTMLElement
  priceEl: HTMLElement
  footEl: HTMLElement
  typedEl: HTMLElement
  savedEl: HTMLElement
  specRowsEl: HTMLElement
}

export interface RopeEngineCallbacks {
  onStepChange: (step: number) => void
  onPatternChange: (pattern: number) => void
}

export interface RopeEngineController {
  setPattern: (index: number) => void
  setFormat: (format: 'markdown' | 'pdf') => void
  jumpToStep: (index: number) => void
  triggerPlanSpark: (planIndex: number) => void
  dispose: () => void
}

export const SPEC_ROW_LABELS = [
  'Places the order',
  'Spreads traffic across instances',
  'Owns the order from cart to paid',
  'Holds carts and stock counts',
  'Buffers payment jobs',
  'Charges the card',
  'Stores orders',
] as const

const S = 6 // ropes
const N = 40 // points per rope
const V = 7 // dots

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

const parseHexRgb = (value: string, fallback: Rgb): Rgb => {
  const hex = value.trim().replace(/^#/, '')
  if (/^[0-9a-f]{6}$/i.test(hex)) {
    return [
      parseInt(hex.slice(0, 2), 16),
      parseInt(hex.slice(2, 4), 16),
      parseInt(hex.slice(4, 6), 16),
    ]
  }
  return fallback
}

const DEFAULT_SKY: Rgb = [91, 168, 220] // --accent-primary-text (#5ba8dc)
const DEFAULT_STEM: Rgb = [1, 73, 124] // --accent-primary (#01497c)
const DEFAULT_PALE: Rgb = [229, 229, 229] // --text-primary (#e5e5e5)
const DEFAULT_RULE: Rgb = [35, 40, 48] // --border-default (#232830)
const LIGHT: Rgb = [222, 241, 253]

const slackOf = (k: number, a: number, b: number, dist: number) =>
  1 + (k - 1) * clamp((1.3 * Math.abs(a - b)) / (dist || 1), 0.1, 1)

const makeSys = (
  labels: readonly string[],
  edges: readonly Edge[],
  wide: readonly Point[],
  tall: readonly Point[],
  slack = 1.14
): SystemDefinition => ({ labels, edges, wide, tall, slack })

const SHOP = ['Web app', 'API gateway', 'Auth', 'Orders', 'Queue', 'Worker', 'Postgres'] as const
const SHOP_EDGES: readonly Edge[] = [
  [0, 1],
  [1, 2],
  [1, 3],
  [3, 4],
  [4, 5],
  [3, 6],
]

const HERO = makeSys(
  SHOP,
  SHOP_EDGES,
  [
    [0.07, 0.3],
    [0.27, 0.58],
    [0.45, 0.2],
    [0.53, 0.66],
    [0.73, 0.28],
    [0.93, 0.56],
    [0.76, 0.8],
  ],
  [
    [0.13, 0.14],
    [0.5, 0.3],
    [0.86, 0.13],
    [0.38, 0.6],
    [0.8, 0.56],
    [0.84, 0.92],
    [0.14, 0.9],
  ],
  1.17
)

const TEAM = makeSys(
  SHOP,
  SHOP_EDGES,
  [
    [0.08, 0.24],
    [0.36, 0.36],
    [0.74, 0.14],
    [0.5, 0.62],
    [0.86, 0.5],
    [0.9, 0.86],
    [0.16, 0.82],
  ],
  [
    [0.12, 0.16],
    [0.46, 0.28],
    [0.86, 0.14],
    [0.42, 0.6],
    [0.86, 0.52],
    [0.82, 0.9],
    [0.13, 0.88],
  ]
)

const PATTERNS: readonly SystemDefinition[] = [
  makeSys(
    ['Producer', 'Event bus', 'Orders', 'Email', 'Billing', 'Analytics', 'Store'],
    [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [2, 6],
    ],
    [
      [0.08, 0.42],
      [0.38, 0.42],
      [0.68, 0.12],
      [0.9, 0.44],
      [0.72, 0.7],
      [0.34, 0.78],
      [0.94, 0.16],
    ],
    [
      [0.13, 0.4],
      [0.46, 0.38],
      [0.6, 0.12],
      [0.86, 0.4],
      [0.76, 0.7],
      [0.24, 0.74],
      [0.9, 0.14],
    ]
  ),
  makeSys(
    ['Browser', 'CDN', 'Load balancer', 'App 1', 'App 2', 'Cache', 'Database'],
    [
      [0, 1],
      [0, 2],
      [2, 3],
      [2, 4],
      [3, 5],
      [4, 6],
    ],
    [
      [0.5, 0.1],
      [0.86, 0.16],
      [0.5, 0.36],
      [0.24, 0.56],
      [0.76, 0.56],
      [0.12, 0.8],
      [0.88, 0.8],
    ],
    [
      [0.46, 0.12],
      [0.86, 0.16],
      [0.46, 0.36],
      [0.2, 0.56],
      [0.78, 0.56],
      [0.14, 0.8],
      [0.84, 0.8],
    ],
    1.1
  ),
  makeSys(
    ['Source', 'Ingest', 'Stream', 'Transform', 'Warehouse', 'Dashboard', 'Alerts'],
    [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 6],
    ],
    [
      [0.07, 0.18],
      [0.27, 0.38],
      [0.5, 0.26],
      [0.68, 0.48],
      [0.86, 0.28],
      [0.9, 0.72],
      [0.36, 0.74],
    ],
    [
      [0.13, 0.14],
      [0.36, 0.34],
      [0.68, 0.16],
      [0.56, 0.5],
      [0.88, 0.42],
      [0.8, 0.76],
      [0.22, 0.72],
    ]
  ),
]

const PROMPTS: readonly (readonly [string, SystemDefinition])[] = [
  [
    'A checkout that survives a traffic spike',
    makeSys(
      ['Web app', 'Load balancer', 'Checkout', 'Cache', 'Queue', 'Payments', 'Postgres'],
      [
        [0, 1],
        [1, 2],
        [2, 3],
        [2, 4],
        [4, 5],
        [2, 6],
      ],
      [
        [0.08, 0.3],
        [0.3, 0.5],
        [0.52, 0.34],
        [0.8, 0.24],
        [0.68, 0.64],
        [0.92, 0.8],
        [0.34, 0.86],
      ],
      [
        [0.13, 0.26],
        [0.36, 0.44],
        [0.64, 0.3],
        [0.88, 0.46],
        [0.58, 0.68],
        [0.84, 0.9],
        [0.16, 0.84],
      ]
    ),
  ],
  [
    'Live chat for a million rooms',
    makeSys(
      ['Client', 'Gateway', 'Rooms', 'Presence', 'Pub/sub', 'Messages', 'Archive'],
      [
        [0, 1],
        [1, 2],
        [1, 3],
        [2, 4],
        [4, 5],
        [5, 6],
      ],
      [
        [0.1, 0.72],
        [0.28, 0.4],
        [0.54, 0.24],
        [0.44, 0.8],
        [0.76, 0.44],
        [0.92, 0.24],
        [0.88, 0.82],
      ],
      [
        [0.12, 0.76],
        [0.28, 0.4],
        [0.6, 0.26],
        [0.5, 0.84],
        [0.74, 0.52],
        [0.88, 0.3],
        [0.86, 0.86],
      ]
    ),
  ],
]

const TEAMMATE_JOBS: readonly (readonly (readonly [number, number, number])[])[] = [
  [
    [3, 0.09, 0.05],
    [6, 0.12, -0.1],
    [3, -0.05, -0.04],
    [0, 0.05, 0.1],
  ],
  [
    [4, -0.06, -0.12],
    [2, -0.14, 0.05],
    [5, -0.16, 0.02],
    [1, -0.05, 0.07],
  ],
]

const rowY = (h: number) => {
  const top = window.innerWidth <= 820 ? 62 : Math.max(92, h * 0.17)
  return (i: number) => mix(top + 14, h - 18, i / (V - 1))
}

const rgb = (c: readonly number[]) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`
const tint = (c: MutableRgb, target: Rgb, k: number) => {
  c[0] = mix(c[0], target[0], k)
  c[1] = mix(c[1], target[1], k)
  c[2] = mix(c[2], target[2], k)
}

/**
 * Mounts the shared 6-rope, 7-dot physics simulation behind Bight's marketing page.
 * Returns controls and a full cleanup handle.
 */
export function mountRopeEngine(
  elements: RopeEngineElements,
  callbacks: RopeEngineCallbacks
): RopeEngineController {
  const {
    ropeCanvas: cv,
    labelsLayer: layer,
    heroEl,
    sceneSection: scene,
    sceneStage: stage,
    lineEl,
    priceEl,
    footEl,
    typedEl,
    savedEl,
    specRowsEl,
  } = elements

  const cx = cv.getContext('2d')
  if (!cx) {
    return {
      setPattern() {},
      setFormat() {},
      jumpToStep() {},
      triggerPlanSpark() {},
      dispose() {},
    }
  }

  // Read live design tokens from globals.css so canvas strokes match /editor exactly.
  const rootStyles = window.getComputedStyle(document.documentElement)
  const SKY = parseHexRgb(rootStyles.getPropertyValue('--accent-primary-text'), DEFAULT_SKY)
  const STEM = parseHexRgb(rootStyles.getPropertyValue('--accent-primary'), DEFAULT_STEM)
  const DEEP = STEM
  const PALE = parseHexRgb(rootStyles.getPropertyValue('--text-primary'), DEFAULT_PALE)
  const RULE = parseHexRgb(rootStyles.getPropertyValue('--border-default'), DEFAULT_RULE)
  const TRIO: readonly Rgb[] = [SKY, PALE, DEEP, SKY, PALE, DEEP]
  const groundToken = rootStyles.getPropertyValue('--bg-shell-deep').trim() || '#00050b'
  const stemToken = rootStyles.getPropertyValue('--accent-primary').trim() || '#01497c'
  const skyToken = rootStyles.getPropertyValue('--accent-primary-text').trim() || '#5ba8dc'

  const svgPath = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const sample = (d: string, a = 0, b = 1, n = N): Point[] => {
    svgPath.setAttribute('d', d)
    const length = svgPath.getTotalLength()
    const out: Point[] = []
    for (let i = 0; i < n; i++) {
      const p = svgPath.getPointAtLength(length * mix(a, b, i / (n - 1)))
      out.push([p.x, p.y])
    }
    return out
  }
  const split = (d: string, parts: number): Point[][] =>
    Array.from({ length: parts }, (_, k) => sample(d, k / parts, (k + 1) / parts))

  const MARK = [
    'M7 5H12.5C14.99 5 17 6.79 17 9C17 11.21 14.99 12 12.5 12H7',
    'M7 19.5H13.5C16.26 19.5 18.5 18.21 18.5 16C18.5 13.79 16.26 12 13.5 12H7',
    'M7 5V19.5',
  ].map((d) => sample(d))

  const markShape = (x: number, y: number, cap: number): ShapeGeometry => {
    const u = cap / 16.5
    const X = (v: number) => x + (v - 4.8) * u
    const Y = (v: number) => y + (v - 4) * u
    const r = MARK.map((seg) => seg.map((p): Point => [X(p[0]), Y(p[1])]))
    return {
      ropes: [r[0], r[1], r[2], r[0], r[1], r[2]],
      dots: Array.from({ length: V }, (_, i): Point =>
        i < 4 ? [X(7), Y(5)] : [X(7), Y(19.5)]
      ),
      r: 2.2 * u,
      width: 2 * u,
      colors: [SKY, PALE, STEM, SKY, PALE, STEM],
      flow: [0, 0, 1],
      dotColors: [SKY, SKY, SKY, SKY, PALE, PALE, PALE],
      halo: 0,
      sway: 0.004 * cap,
      k: 130,
    }
  }

  const SHAPES: Record<ShapeKey, (w: number, h: number, el: HTMLElement) => ShapeGeometry> = {
    intro: (w, h) => {
      const cap = Math.min(h * 0.66, w * 0.7)
      return markShape((w - cap * 0.891) / 2, (h - cap) / 2, cap)
    },
    foot: (_w, h) => markShape(0, 0, h),
    scribble: (w, h) => {
      const pts: Point[] = []
      const M = (N - 1) * S
      for (let i = 0; i <= M; i++) {
        const t = (i / M) * 7.4
        pts.push([
          w * (0.5 + 0.27 * Math.sin(1.9 * t + 0.4) + 0.09 * Math.sin(5.1 * t)),
          h * (0.56 + 0.22 * Math.sin(2.7 * t) + 0.08 * Math.cos(4.3 * t)),
        ])
      }
      const ropePts = Array.from({ length: S }, (_, s) => pts.slice(s * (N - 1), s * (N - 1) + N))
      return {
        ropes: ropePts,
        dots: ropePts.map((r) => r[0]).concat([pts[M]]),
        r: 4,
        width: 3,
        colors: [SKY, SKY, DEEP, DEEP, PALE, PALE],
        halo: 1,
        sway: 9,
        k: 110,
      }
    },
    spec: (w, h) => {
      const y = rowY(h)
      const ropePts = Array.from({ length: S }, (_, s) => {
        const m = (y(s) + y(s + 1)) / 2
        return Array.from({ length: N }, (_, i): Point => [(w * i) / (N - 1), m])
      })
      return {
        ropes: ropePts,
        dots: Array.from({ length: V }, (_, i): Point => [6, y(i)]),
        r: 4.5,
        width: 1.5,
        colors: Array(S).fill(RULE),
        halo: 0,
        sway: 0,
        k: 120,
        side: 1,
        labels: PROMPTS[0][1].labels,
      }
    },
    link: (w, h) => {
      const t = clamp(w * 0.026, 9, 22)
      const in_ = t / 2 + 3
      const linkW = w * 0.56 - in_
      const linkH = Math.min(w * 0.32, h * 0.62)
      const rad = linkH / 2
      const cy = h / 2
      const ring = (x: number, flip: boolean) =>
        flip
          ? `M${x + linkW - rad} ${cy - rad}A${rad} ${rad} 0 0 1 ${x + linkW - rad} ${cy + rad}H${x + rad}A${rad} ${rad} 0 0 1 ${x + rad} ${cy - rad}Z`
          : `M${x + rad} ${cy + rad}A${rad} ${rad} 0 0 1 ${x + rad} ${cy - rad}H${x + linkW - rad}A${rad} ${rad} 0 0 1 ${x + linkW - rad} ${cy + rad}Z`
      const A = split(ring(in_, false), 3)
      const B = split(ring(w - linkW - in_, true), 3)
      const ropePts = [...A, ...B]
      let best: [number, number, number] = [1e9, 0, 0]
      A.forEach((a, s) => {
        a.forEach((p, i) => {
          if (p[1] < cy) {
            B.forEach((b) => {
              b.forEach((q) => {
                const d = Math.hypot(p[0] - q[0], p[1] - q[1])
                if (d < best[0]) best = [d, s, i]
              })
            })
          }
        })
      })
      return {
        ropes: ropePts,
        dots: Array.from({ length: V }, (_, i): Point => ropePts[Math.min(i, 5)][0]),
        r: 0,
        width: t,
        colors: [SKY, SKY, SKY, PALE, PALE, PALE],
        halo: 1,
        sway: 3,
        k: 90,
        flow: [0, 1, 2, 1.5, 2.5, 3.5],
        over: [best[1], best[2]],
      }
    },
    line: (w, h) => {
      const ropePts = Array.from({ length: S }, (_, s) =>
        Array.from({ length: N }, (_, i): Point => [
          -20 + ((w + 40) * (s + i / (N - 1))) / S,
          h / 2,
        ])
      )
      return {
        ropes: ropePts,
        dots: Array.from({ length: V }, (_, i): Point => [-20 + ((w + 40) * i) / S, h / 2]),
        r: 6,
        width: 3,
        colors: [SKY, SKY, DEEP, DEEP, PALE, PALE],
        halo: 0,
        sway: Math.min(26, h * 0.18),
        k: 46,
        flow: [0, 0.55, 1.1, 1.65, 2.2, 2.75],
      }
    },
    price: (_w, _h, el) => {
      const origin = el.getBoundingClientRect()
      const ropePts: Point[][] = Array.from({ length: S }, () => [])
      const dotPts: Point[] = []
      el.querySelectorAll('.plan-rope').forEach((cardTop, n) => {
        const rect = cardTop.getBoundingClientRect()
        const x = rect.left - origin.left
        const y = rect.bottom - origin.top
        const len = rect.width
        const b = Math.min(38, rect.height * 0.38)
        const a = b * 0.3
        const run = Math.max(1, n) * 2 * Math.PI * a
        const x0 = x + (len - run) * 0.5
        const pts: Point[] = [
          [x, y],
          [x0, y],
        ]
        if (n) {
          for (let i = 1; i <= 60 * n; i++) {
            const t = (i / 60) * 2 * Math.PI
            pts.push([x0 + a * t + b * Math.sin(t), y - b + b * Math.cos(t)])
          }
        }
        pts.push([x + len, y])
        const halves = split('M' + pts.map((p) => p.join(' ')).join('L'), 2)
        ropePts[n] = halves[0]
        ropePts[n + 3] = halves[1]
        dotPts.push([x, y], [x + len, y])
      })
      if (dotPts[5]) dotPts.push(dotPts[5])
      return {
        ropes: ropePts,
        dots: dotPts,
        r: 6,
        width: 3.5,
        colors: TRIO,
        dotColors: [SKY, SKY, PALE, PALE, DEEP, DEEP, DEEP],
        halo: 1,
        sway: 1.6,
        k: 80,
      }
    },
  }

  // Clear layer defensively before mounting interactive nodes (safe under React StrictMode).
  layer.replaceChildren()

  const ropes: RopeState[] = Array.from({ length: S }, () => ({
    x: new Float64Array(N),
    y: new Float64Array(N),
    u: new Float64Array(N),
    v: new Float64Array(N),
    w: 1,
    len: 300,
    c: [PALE[0], PALE[1], PALE[2]],
    p: -1,
  }))

  let cur: SceneTarget = { key: '', el: heroEl }
  let box = { x: 0, y: 0, w: 1, h: 1 }
  let moved: Record<number, Point> = {}

  const dotCleanups: (() => void)[] = []
  const dots: DotState[] = Array.from({ length: V }, (_, i) => {
    const hit = document.createElement('div')
    hit.className = 'node'
    const label = document.createElement('div')
    label.className = 'label'
    layer.append(label, hit)

    const d: DotState = {
      i,
      x: 0,
      y: 0,
      u: 0,
      v: 0,
      r: 0,
      c: [PALE[0], PALE[1], PALE[2]],
      hx: 0,
      hy: 0,
      ox: 0,
      oy: 0,
      px: 0,
      py: 0,
      hit,
      label,
      text: '',
      next: '',
      lw: 0,
      held: null,
      showAt: 0,
      side: 0,
      flip: 0,
      flare: 0,
    }

    const onDown = (e: PointerEvent) => {
      if (!cur.sys) return
      e.preventDefault()
      hit.setPointerCapture(e.pointerId)
      d.held = 'you'
      d.ox = d.x - e.clientX
      d.oy = d.y - e.clientY
      d.px = d.x
      d.py = d.y
    }
    const onMove = (e: PointerEvent) => {
      if (d.held === 'you') {
        d.px = e.clientX + d.ox
        d.py = e.clientY + d.oy
      }
    }
    const drop = () => {
      if (d.held === 'you') {
        d.held = null
        moved[i] = [(d.x - box.x) / box.w, (d.y - box.y) / box.h]
      }
    }
    hit.addEventListener('pointerdown', onDown)
    hit.addEventListener('pointermove', onMove)
    hit.addEventListener('pointerup', drop)
    hit.addEventListener('pointercancel', drop)
    dotCleanups.push(() => {
      hit.removeEventListener('pointerdown', onDown)
      hit.removeEventListener('pointermove', onMove)
      hit.removeEventListener('pointerup', drop)
      hit.removeEventListener('pointercancel', drop)
    })

    return d
  })

  const cursors: CursorState[] = (
    [
      ['Ana', stemToken, ''],
      ['Kai', skyToken, 'sky'],
    ] as const
  ).map(([name, color, cls], n) => {
    const el = document.createElement('div')
    el.className = cls ? `cursor ${cls}` : 'cursor'
    el.style.setProperty('--c', color)
    el.innerHTML = `<svg viewBox="2 1.5 18 18"><path d="M3 2.5l15.5 7-6.8 2.2L9 18.5z" fill="${color}" stroke="${groundToken}" stroke-width="1.6" stroke-linejoin="round"/></svg><span>${name}</span>`
    layer.append(el)
    return { el, x: 0, y: 0, sx: 0, sy: 0, n, job: null, turn: 0 }
  })

  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  let still = calm.matches
  const cut = () => still && calm.matches

  let P = 0
  let tempo = 1
  let sinceP = 0
  let fade = 1
  let W = 0
  let H = 0
  let T = 0
  let reveal = 1
  let width = 3
  let halo = 1
  let since = 0
  let sparks: Spark[] = []
  let format: 'markdown' | 'pdf' = 'markdown'

  const oxBuf = new Float64Array(N)
  const oyBuf = new Float64Array(N)
  const exBuf = new Float64Array(N)
  const eyBuf = new Float64Array(N)

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    W = cv.clientWidth
    H = cv.clientHeight
    cv.width = W * dpr
    cv.height = H * dpr
    cx.setTransform(dpr, 0, 0, dpr, 0, 0)
    cur.fit = null
  }

  const transitionTo = (next: SceneTarget) => {
    if (next.key === cur.key) return
    if (next.sys && cur.sys) {
      ropes.forEach((r, s) => {
        const a = cur.sys!.edges[s]
        const b = next.sys!.edges[s]
        if (a[0] !== b[0] || a[1] !== b[1]) r.w = 0.97
      })
    }
    const names = next.sys
      ? next.sys.labels
      : next.shape === 'spec'
        ? PROMPTS[0][1].labels
        : null
    cur = next
    cur.fit = null
    cur.fresh = true
    moved = {}
    since = T
    sinceP = P
    for (const r of ropes) {
      let len = 0
      for (let i = 1; i < N; i++) len += Math.hypot(r.x[i] - r.x[i - 1], r.y[i] - r.y[i - 1])
      r.len = Math.min(len, 2400)
    }
    dots.forEach((d, i) => {
      if (d.held !== 'you' || !next.sys) d.held = null
      d.next = names ? names[i] : ''
      if (d.next !== d.text || !names) d.label.classList.remove('show')
      d.showAt = T + (cut() ? 0 : 0.3 + i * 0.07)
    })
    layer.classList.toggle('live', Boolean(next.sys))
  }

  const fit = () => {
    const { w, h } = box
    cur.fit = `${w}x${h}`
    if (cur.shape) cur.geo = SHAPES[cur.shape](w, h, cur.el)
  }

  const home = (d: DotState): Point => {
    const sys = cur.sys!
    const f = moved[d.i] || (window.innerWidth <= 820 ? sys.tall : sys.wide)[d.i]
    return [f[0] * box.w, f[1] * box.h]
  }

  const stepPhysics = (dt: number) => {
    const shape = cur.shape ? cur.geo : undefined
    const damp = Math.exp(-dt * (shape ? mix(11, 7.5, tempo) : mix(7, 2.6, tempo)))
    const phase = P * 1.1

    dots.forEach((d, i) => {
      const target = shape ? shape.dots[i] : home(d)
      d.hx = box.x + target[0]
      d.hy = box.y + target[1]
      if (shape && shape.sway > 5) d.hy += shape.sway * Math.sin(target[0] * 0.006 + phase)
      if (d.held) {
        const nx = mix(d.x, d.px, 1 - Math.exp(-dt * 30))
        const ny = mix(d.y, d.py, 1 - Math.exp(-dt * 30))
        d.u = (nx - d.x) / dt
        d.v = (ny - d.y) / dt
        d.x = nx
        d.y = ny
        return
      }
      const k = (shape ? shape.k : 46) * (1 - i * 0.05)
      const c = 2 * Math.sqrt(k) * mix(1, shape ? 0.8 : 0.62, tempo)
      d.u += ((d.hx - d.x) * k - d.u * c) * dt
      d.v += ((d.hy - d.y) * k - d.v * c) * dt
      d.x += d.u * dt
      d.y += d.v * dt
    })

    for (let s = 0; s < S; s++) {
      const r = ropes[s]
      const { x, y, u, v } = r
      r.w = clamp(r.w + (shape ? dt * 2.6 : -dt * 3.4), 0, 1)
      const w = r.w
      const g = 1500 * (1 - w)
      const tg = shape ? shape.ropes[s] : undefined
      let a: DotState | undefined
      let b: DotState | undefined

      if (cur.sys) {
        const edge = cur.sys.edges[s]
        a = dots[edge[0]]
        b = dots[edge[1]]
        const dist = Math.hypot(a.hx - b.hx, a.hy - b.hy)
        const hd = dist * slackOf(cur.sys.slack, a.hx, b.hx, dist)
        const now = Math.hypot(a.x - b.x, a.y - b.y) * 1.01
        r.len = Math.max(now, mix(r.len, hd, 1 - Math.exp(-dt * 3.2)))
      }

      if (tg && shape) {
        for (let i = 0; i < N; i++) {
          exBuf[i] = box.x + tg[i][0] - x[i]
          eyBuf[i] =
            box.y + tg[i][1] + shape.sway * Math.sin(tg[i][0] * 0.006 + phase) - y[i]
        }
      }

      for (let i = 0; i < N; i++) {
        let ax = 0
        let ay = g
        if (tg && shape) {
          const k =
            shape.k *
            (0.35 + 0.65 * w) *
            (1 + 0.3 * Math.sin(tg[i][0] * 0.012 + tg[i][1] * 0.004))
          const prev = Math.max(0, i - 1)
          const next = Math.min(N - 1, i + 1)
          ax += exBuf[i] * k + (exBuf[i] * 2 - exBuf[prev] - exBuf[next]) * 1800
          ay = g * 0.2 + eyBuf[i] * k + (eyBuf[i] * 2 - eyBuf[prev] - eyBuf[next]) * 1800
        } else {
          ax += 46 * tempo * Math.sin(P * 0.9 + s * 1.7 + i * 0.12)
        }
        u[i] = (u[i] + ax * dt) * damp
        v[i] = (v[i] + ay * dt) * damp
        oxBuf[i] = x[i]
        oyBuf[i] = y[i]
        x[i] += u[i] * dt
        y[i] += v[i] * dt
      }

      if (a && b && w < 0.95) {
        const q = 1 - w
        const seg = r.len / (N - 1)
        for (let it = 0; it < 10; it++) {
          x[0] = mix(x[0], a.x, q)
          y[0] = mix(y[0], a.y, q)
          x[N - 1] = mix(x[N - 1], b.x, q)
          y[N - 1] = mix(y[N - 1], b.y, q)
          for (let i = 1; i < N; i++) {
            const dx = x[i] - x[i - 1]
            const dy = y[i] - y[i - 1]
            const len = Math.hypot(dx, dy) || 1e-6
            if (len < seg * 0.98) continue
            const f = ((len - seg) / len) * 0.5 * q
            x[i - 1] += dx * f
            y[i - 1] += dy * f
            x[i] -= dx * f
            y[i] -= dy * f
          }
        }
        x[0] = mix(x[0], a.x, q)
        y[0] = mix(y[0], a.y, q)
        x[N - 1] = mix(x[N - 1], b.x, q)
        y[N - 1] = mix(y[N - 1], b.y, q)
        for (let i = 0; i < N; i++) {
          u[i] = clamp((x[i] - oxBuf[i]) / dt, -4000, 4000)
          v[i] = clamp((y[i] - oyBuf[i]) / dt, -4000, 4000)
        }
      }
    }
  }

  const paint = (k: number) => {
    const g = cur.shape ? cur.geo : undefined
    const small = window.innerWidth <= 820
    width = mix(width, g ? g.width : small ? 2.5 : 3, k)
    halo = mix(halo, g ? g.halo : 1, k)
    ropes.forEach((r, s) => tint(r.c, g ? g.colors[s] : TRIO[s], k))
    dots.forEach((d, i) => {
      tint(d.c, g && g.dotColors ? g.dotColors[i] : PALE, k)
      d.r = mix(d.r, g ? g.r : d.held ? 10 : small ? 6 : 7.5, k)
      d.side = mix(d.side, g && g.side ? 1 : 0, k)
    })
  }

  const snap = () => {
    const g = cur.geo
    dots.forEach((d, i) => {
      const target = cur.shape && g ? g.dots[i] : home(d)
      d.x = d.hx = box.x + target[0]
      d.y = d.hy = box.y + target[1]
      d.u = d.v = 0
    })
    ropes.forEach((r, s) => {
      r.u.fill(0)
      r.v.fill(0)
      r.w = cur.shape ? 1 : 0
      if (cur.shape && g) {
        for (let i = 0; i < N; i++) {
          r.x[i] = box.x + g.ropes[s][i][0]
          r.y[i] = box.y + g.ropes[s][i][1] + g.sway * Math.sin(g.ropes[s][i][0] * 0.006 + P * 1.1)
        }
      } else if (cur.sys) {
        const edge = cur.sys.edges[s]
        const a = dots[edge[0]]
        const b = dots[edge[1]]
        const dist = Math.hypot(a.x - b.x, a.y - b.y) || 1
        r.len = dist * slackOf(cur.sys.slack, a.x, b.x, dist)
        const sag =
          dist * Math.sqrt(0.375 * (cur.sys.slack - 1)) * (0.35 + (0.65 * Math.abs(a.x - b.x)) / dist)
        for (let i = 0; i < N; i++) {
          const t = i / (N - 1)
          r.x[i] = mix(a.x, b.x, t)
          r.y[i] = mix(a.y, b.y, t) + sag * 4 * t * (1 - t)
        }
      }
    })
    if (cur.sys) {
      for (let i = 0; i < 260; i++) stepPhysics(1 / 120)
    }
    paint(1)
  }

  const trace = (r: RopeState, i: number, j: number) => {
    const { x, y } = r
    cx.beginPath()
    if (i > 0) {
      cx.moveTo((x[i - 1] + x[i]) / 2, (y[i - 1] + y[i]) / 2)
    } else {
      cx.moveTo(x[0], y[0])
    }
    for (let k = i; k < j; k++) {
      cx.quadraticCurveTo(x[k], y[k], (x[k] + x[k + 1]) / 2, (y[k] + y[k + 1]) / 2)
    }
    if (j === N - 1) cx.lineTo(x[j], y[j])
  }

  const strand = (r: RopeState, from: number, upto: number) => {
    const col = rgb(r.c)
    if (halo < 0.05) {
      cx.lineCap = 'round'
      cx.strokeStyle = col
      cx.lineWidth = width
      trace(r, from, upto)
      cx.stroke()
      return
    }
    const gap = width + halo * Math.max(7, width * 0.9)
    const m = cur.shape === 'price' ? 1 : 4
    const size = cur.shape === 'price' || cur.shape === 'scribble' ? 6 : N
    for (let i = from; i < upto; i += size) {
      const j = Math.min(i + size, upto)
      const a = Math.max(i, m)
      const b = Math.min(j, N - 1 - m)
      if (b > a) {
        cx.globalCompositeOperation = 'destination-out'
        cx.lineCap = 'butt'
        cx.lineWidth = gap
        trace(r, a, b)
        cx.stroke()
        cx.globalCompositeOperation = 'source-over'
      }
      cx.lineCap = 'round'
      cx.strokeStyle = col
      cx.lineWidth = width
      trace(r, i, j)
      cx.stroke()
    }
  }

  const at = (r: RopeState, f: number): Point => {
    const clamped = clamp(f, 0, 1) * (N - 1)
    const i = Math.min(N - 2, clamped | 0)
    const t = clamped - i
    return [mix(r.x[i], r.x[i + 1], t), mix(r.y[i], r.y[i + 1], t)]
  }

  const land = (d: DotState) => {
    d.flare = 1
  }

  const halation = (x: number, y: number, r: number, a: number) => {
    const grad = cx.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, `rgba(${SKY},${a.toFixed(3)})`)
    grad.addColorStop(0.25, `rgba(${SKY},${(a * 0.5).toFixed(3)})`)
    grad.addColorStop(0.55, `rgba(${SKY},${(a * 0.14).toFixed(3)})`)
    grad.addColorStop(1, `rgba(${SKY},0)`)
    cx.fillStyle = grad
    cx.beginPath()
    cx.arc(x, y, r, 0, Math.PI * 2)
    cx.fill()
  }

  const comet = (r: RopeState, p: number, dim = 1) => {
    const head = ease(p)
    const fadeAmt = dim * Math.min(1, Math.sin(p * Math.PI) * 2.4)
    const steps = 22
    const core = width > 8 ? width * 0.3 : width * 1.15
    cx.globalCompositeOperation = 'lighter'
    let a = at(r, head - 0.2)
    for (let i = 1; i <= steps; i++) {
      const b = at(r, head - 0.2 + (0.2 * i) / steps)
      const k = Math.pow(i / steps, 2) * fadeAmt
      cx.lineCap = 'butt'
      cx.beginPath()
      cx.moveTo(a[0], a[1])
      cx.lineTo(b[0], b[1])
      a = b
      cx.strokeStyle = `rgba(${SKY},${(k * 0.16).toFixed(3)})`
      cx.lineWidth = core * 2.6
      cx.stroke()
      if (i === steps) cx.lineCap = 'round'
      cx.strokeStyle = `rgba(${LIGHT},${k.toFixed(3)})`
      cx.lineWidth = core
      cx.stroke()
    }
    halation(a[0], a[1], Math.max(20, core * 4), fadeAmt * 0.55)
    cx.globalCompositeOperation = 'source-over'
  }

  const depth = (s: number) => {
    const sys = cur.sys!
    let n = 0
    let a = sys.edges[s][0]
    while (a && n < 7) {
      const edge = sys.edges.find((e) => e[1] === a)
      if (!edge) break
      a = edge[0]
      n++
    }
    return n
  }

  const draw = () => {
    cx.clearRect(0, 0, W, H)
    cx.lineJoin = 'round'
    const upto = Math.max(1, Math.round((N - 1) * ease(reveal)))
    const g = cur.shape ? cur.geo : undefined
    const order = cur.shape === 'link' ? [0, 1, 2, 3, 4, 5] : [1, 4, 0, 3, 2, 5]
    for (const s of order) strand(ropes[s], 0, upto)
    if (g && g.over && T - since > 0.5) {
      const [s, i] = g.over
      strand(ropes[s], clamp(i - 5, 0, N - 8), clamp(i + 5, 7, N - 1))
    }

    const flow = cur.sys ? ropes.map((_, s) => depth(s)) : g?.flow
    if (tempo > 0.02 && flow && P - sinceP > 1.1) {
      flow.forEach((wait, s) => {
        const p = ((P - sinceP - 1.1) / 1.15 - wait) % 5.2
        const r = ropes[s]
        if (p >= 0 && p < 1) comet(r, p, tempo)
        if (cur.sys && r.p >= 0 && r.p < 1 && p >= 1) land(dots[cur.sys.edges[s][1]])
        r.p = p
      })
    }

    sparks = sparks.filter((k) => {
      const p = (T - k.t) / 0.75
      if (p >= 1) {
        if (k.end) land(k.end)
        return false
      }
      if (p >= 0) comet(ropes[k.s], p)
      return true
    })

    dots.forEach((d, i) => {
      const r =
        d.r *
        (reveal < 1 ? ease(clamp(i < 4 ? reveal * 4 : reveal * 4 - 3, 0, 1)) : 1)
      if (r < 0.2) return
      if (d.flare > 0.02) halation(d.x, d.y, r + 46, d.flare * 0.8)
      cx.fillStyle = rgb(d.c.map((c, n) => mix(c, LIGHT[n], d.flare)))
      cx.beginPath()
      cx.arc(d.x, d.y, r, 0, Math.PI * 2)
      cx.fill()
    })

    if (cur.sys) {
      const sys = cur.sys
      for (const d of dots) {
        let up = 0
        let down = 0
        for (const edge of sys.edges) {
          const other =
            edge[0] === d.i ? dots[edge[1]] : edge[1] === d.i ? dots[edge[0]] : null
          if (!other) continue
          const ratio = (other.hy - d.hy) / (Math.hypot(other.hx - d.hx, other.hy - d.hy) || 1)
          if (ratio < -0.8) up = 1
          else down = 1
        }
        const f = up && !down ? 1 : 0
        d.flip = cut() || T < d.showAt ? f : mix(d.flip, f, 0.12)
      }
    } else {
      for (const d of dots) d.flip *= 0.9
    }

    for (const d of dots) {
      if (d.next !== d.text && T > d.showAt - 0.05) {
        d.label.textContent = d.text = d.next
        d.lw = d.label.offsetWidth
      }
      if (d.text && d.text === d.next && T >= d.showAt) d.label.classList.add('show')
      const q = d.side
      const lx = clamp(d.x, d.lw / 2 + 8, W - d.lw / 2 - 8)
      d.label.style.transform = `translate(${mix(lx, d.x + 18, q).toFixed(1)}px,${mix(d.y + (d.r + 9) * (d.flip * 2 - 1), d.y, q).toFixed(1)}px) translate(${(-50 * (1 - q)).toFixed(1)}%,${mix(-100 * (1 - d.flip), -50, q).toFixed(1)}%)`
      d.hit.style.transform = `translate(${d.x.toFixed(1)}px,${d.y.toFixed(1)}px)`
    }
  }

  const teammates = (t: number, on: boolean) => {
    cursors.forEach((c, n) => {
      c.el.style.opacity = on ? '1' : '0'
      if (!on || !cur.sys) {
        c.job = null
        c.turn = 0
        return
      }
      const turnPeriod = 3.2
      const local = t - 0.7 - n * 1.6
      const turn = Math.floor(local / turnPeriod)
      const p = local - turn * turnPeriod

      if (still) {
        if (c.job && c.job.d.held === c) {
          const dd = c.job.d
          dd.held = null
          moved[dd.i] = [(dd.x - box.x) / box.w, (dd.y - box.y) / box.h]
        }
        const d = dots[n === 0 ? 3 : 4]
        c.job = { d, x: d.x, y: d.y, tx: d.x, ty: d.y, done: true }
        const k = cut() ? 1 : 0.09
        c.x = mix(c.x, d.x + 7, k)
        c.y = mix(c.y, d.y + 6, k)
        c.sx = c.x
        c.sy = c.y
      } else if (local < 0) {
        const startPos: Point = n === 0 ? [0.3, 0.52] : [0.7, 0.3]
        c.x = box.x + box.w * startPos[0]
        c.y = box.y + box.h * startPos[1]
      } else {
        const [i, dx, dy] = TEAMMATE_JOBS[n][turn % 4]
        const d = dots[i]
        if (c.turn !== turn + 1) {
          c.turn = turn + 1
          c.sx = c.x
          c.sy = c.y
          c.job = null
        }
        if (p < 0.8) {
          const e = ease(p / 0.8)
          c.x = mix(c.sx, d.x, e)
          c.y = mix(c.sy, d.y, e)
        } else if (p < 2) {
          if (!c.job && !d.held) {
            const base = (window.innerWidth <= 820 ? cur.sys.tall : cur.sys.wide)[i]
            const m = moved[i]
            c.job = {
              d,
              x: d.x - box.x,
              y: d.y - box.y,
              tx: (m ? base[0] : base[0] + dx) * box.w,
              ty: (m ? base[1] : base[1] + dy) * box.h,
            }
            d.held = c
          }
          if (c.job && d.held === c) {
            const e = ease((p - 0.8) / 1.2)
            const j = c.job
            d.px = box.x + mix(j.x, j.tx, e)
            d.py = box.y + mix(j.y, j.ty, e)
            c.x = d.x
            c.y = d.y
          }
        } else if (c.job && c.job.d.held === c) {
          const dd = c.job.d
          dd.held = null
          moved[i] = [(dd.x - box.x) / box.w, (dd.y - box.y) / box.h]
          c.job.done = true
        } else if (p > 2.2) {
          c.x += 0.25
          c.y += 0.18
        }
      }
      c.el.style.transform = `translate(${c.x.toFixed(1)}px,${c.y.toFixed(1)}px)`
    })
  }

  const spots: SpotEntry[] = (
    [
      ['hero', heroEl],
      ['scene', stage],
      ['line', lineEl],
      ['price', priceEl],
      ['foot', footEl],
    ] as const
  ).map(([name, el]) => ({ name, el, dy: 0, r: el.getBoundingClientRect() }))

  let now: SpotEntry | null = null
  let stepNow = -1
  let stepAt = 0
  let pattern = 0
  let chosen = false
  let introAt: number | null = null
  let round = -1
  let first0 = true

  const CYCLE = 8.5

  const direct = () => {
    const active = now!
    const el = active.el
    const tie = (key: string, s: SystemDefinition) => transitionTo({ key, sys: s, el })
    const pull = (shape: ShapeKey) => transitionTo({ key: shape, shape, el })

    if (active.name === 'hero') {
      if (introAt === null) introAt = still || window.scrollY > 40 ? -9 : P
      if (still) introAt = -9
      const t = P - introAt
      reveal = still && !first0 ? Math.min(1, reveal + 0.05) : clamp(t / 1.2, 0, 1)
      first0 = false
      if (t < 1.75) pull('intro')
      else tie('hero', HERO)
    } else {
      introAt = -9
      reveal = 1
    }

    if (active.name === 'line' || active.name === 'price' || active.name === 'foot') {
      pull(active.name)
    }

    const r = scene.getBoundingClientRect()
    const scrollSpan = Math.max(1, r.height - window.innerHeight)
    const n = clamp(Math.floor((-r.top / scrollSpan) * 5), 0, 4)
    if (n !== stepNow) {
      stepNow = n
      stepAt = P
      round = -1
      chosen = false
      stage.dataset.step = String(n)
      callbacks.onStepChange(n)
    }

    if (still && n === 2) {
      stepAt = P - ((Math.floor((P - stepAt) / CYCLE) % 2) * CYCLE + 4)
    }

    const t = P - stepAt
    const here = active.name === 'scene'
    if (here) {
      if (n === 0) tie('team', TEAM)
      if (n === 1) {
        if (!chosen && !still) {
          const k = Math.floor(t / 3.6) % 3
          if (k !== pattern) {
            pattern = k
            callbacks.onPatternChange(k)
          }
        }
        tie(`p${pattern}`, PATTERNS[pattern])
      }
      if (n === 2) {
        const k = Math.floor(t / CYCLE) % 2
        const p = t % CYCLE
        const text = PROMPTS[k][0]
        const on = Math.floor(clamp((p - 0.5) / 1.9, 0, 1) * text.length)
        if (typedEl.textContent?.length !== on || round !== k) {
          typedEl.textContent = text.slice(0, on)
          round = k
        }
        if (p < 2.7) pull('scribble')
        else tie(`ai${k}`, PROMPTS[k][1])
      }
      if (n === 3) pull('spec')
      if (n === 4) {
        pull('link')
        const s = !still && t % 5 > 3.7 ? 'Saving…' : 'Saved'
        if (savedEl.textContent !== s) savedEl.textContent = s
      }
    }

    layer.classList.toggle('md', here && n === 3 && format === 'markdown')
    return here && n === 0
  }

  let last = 0
  let acc = 0
  let mx = 0
  let my = 0
  let rafId = 0
  let disposed = false

  const limits: Record<SpotName, number> = {
    hero: 2,
    scene: 0.62,
    line: 0.86,
    price: 0.7,
    foot: 0.92,
  }

  const frame = (ms: number) => {
    if (disposed) return
    rafId = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (ms - last) / 1000 || 0)
    last = ms
    T += dt
    tempo = cut() ? 0 : clamp(mix(tempo, still ? -0.02 : 1.02, 1 - Math.exp(-dt * 4)), 0, 1)
    P += dt * tempo
    if (fade < 1) {
      fade = Math.min(1, fade + dt * 3.2)
      cv.style.opacity = layer.style.opacity = String(fade)
    }

    for (const s of spots) {
      const rect = s.el.getBoundingClientRect()
      s.dy = s.top === undefined ? 0 : rect.top - s.top
      s.top = rect.top
      s.r = rect
    }

    let pick = spots[0]
    for (const s of spots) {
      if (s.r.top < window.innerHeight * limits[s.name]) pick = s
    }

    const first = !now
    now = pick
    const r = now.r
    box = { x: r.left, y: r.top, w: r.width, h: r.height }

    const team = direct()
    if (cur.fit !== `${box.w}x${box.h}`) {
      fit()
      if (cur.shape === 'spec') {
        const y = rowY(box.h)
        const x = window.innerWidth <= 820 ? 158 : 206
        specRowsEl.querySelectorAll('span').forEach((span, i) => {
          span.style.top = `${y(i)}px`
          span.style.left = `${x}px`
        })
      }
      if (cut() || first) cur.fresh = true
    }

    const dy = now.dy
    if (dy) {
      for (const q of ropes) {
        for (let i = 0; i < N; i++) {
          q.y[i] += dy
          q.v[i] -= clamp(dy, -60, 60) * 0.9 * tempo
        }
      }
      for (const d of dots) d.y += dy
    }

    teammates(P - stepAt, team)
    if (first || (cut() && cur.fresh)) {
      snap()
      fade = first ? 1 : 0
      cv.style.opacity = layer.style.opacity = String(fade)
    } else {
      acc = Math.min(acc + dt, 0.05)
      while (acc >= 1 / 120) {
        stepPhysics(1 / 120)
        acc -= 1 / 120
      }
      paint(1 - Math.exp(-dt * 6.5))
    }
    cur.fresh = false
    draw()

    for (const d of dots) d.flare *= Math.exp(-dt * 3)
  }

  const onPointerMove = (e: PointerEvent) => {
    const vx = e.clientX - mx
    const vy = e.clientY - my
    mx = e.clientX
    my = e.clientY
    if (
      still ||
      e.pointerType === 'touch' ||
      dots.some((d) => d.held === 'you') ||
      cur.shape === 'spec'
    ) {
      return
    }
    const rad = 34 + width
    const force = 7
    for (const r of ropes) {
      for (let i = 1; i < N - 1; i++) {
        const d = Math.hypot(r.x[i] - mx, r.y[i] - my)
        if (d < rad) {
          const k = (1 - d / rad) * force
          r.u[i] += clamp(vx, -50, 50) * k
          r.v[i] += clamp(vy, -50, 50) * k
        }
      }
    }
  }

  const onCalmChange = () => {
    still = calm.matches
    if (cut()) cur.fresh = true
  }

  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('resize', resize)
  calm.addEventListener('change', onCalmChange)

  resize()
  rafId = requestAnimationFrame(frame)

  document.fonts?.ready.then(() => {
    if (disposed) return
    cur.fit = null
    dots.forEach((d) => {
      d.lw = d.label.offsetWidth
    })
  })

  return {
    setPattern(index: number) {
      pattern = index
      chosen = true
      callbacks.onPatternChange(index)
    },
    setFormat(next: 'markdown' | 'pdf') {
      format = next
    },
    jumpToStep(index: number) {
      const top =
        scene.getBoundingClientRect().top +
        window.scrollY +
        ((scene.offsetHeight - window.innerHeight) * (index + 0.4)) / 5
      window.scrollTo({ top, behavior: cut() ? 'auto' : 'smooth' })
    },
    triggerPlanSpark(planIndex: number) {
      if (!still && cur.shape === 'price') {
        sparks.push(
          { s: planIndex, t: T },
          { s: planIndex + 3, t: T + 0.6, end: dots[planIndex * 2 + 1] }
        )
      }
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', resize)
      calm.removeEventListener('change', onCalmChange)
      dotCleanups.forEach((fn) => fn())
      layer.replaceChildren()
    },
  }
}
