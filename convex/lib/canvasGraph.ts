export const NODE_SHAPES = [
  'rectangle',
  'diamond',
  'circle',
  'pill',
  'cylinder',
  'hexagon',
  'frame',
  'text',
  'freehand',
] as const

export type NodeShape = (typeof NODE_SHAPES)[number]

/** Drawable shapes exposed to AI tools (freehand ink paths are user-only). */
export const AI_TOOL_NODE_SHAPES = [
  'rectangle',
  'diamond',
  'circle',
  'pill',
  'cylinder',
  'hexagon',
  'frame',
  'text',
] as const

export type NodeColor = {
  fill: string
  stroke: string
  text: string
}

export const NODE_COLOR_KEYS = [
  'default',
  'blue',
  'purple',
  'orange',
  'red',
  'pink',
  'green',
  'teal',
] as const

export type NodeColorKey = (typeof NODE_COLOR_KEYS)[number]

export const NODE_COLORS: Record<string, NodeColor> = {
  default: { fill: '#12151a', stroke: '#323842', text: '#e5e5e5' },
  blue: { fill: '#10233D', stroke: '#52A8FF', text: '#8ec8ff' },
  purple: { fill: '#261735', stroke: '#BF7AF0', text: '#d8aff8' },
  orange: { fill: '#2f1c07', stroke: '#FF990A', text: '#ffba52' },
  red: { fill: '#35161a', stroke: '#FF6166', text: '#ff9498' },
  pink: { fill: '#331626', stroke: '#F75F8F', text: '#fa94b4' },
  green: { fill: '#0f2918', stroke: '#62C073', text: '#8fdba0' },
  teal: { fill: '#072726', stroke: '#00c8d4', text: '#5ce6ef' },
}

export const SETTINGS_ACCENT_COLORS: ReadonlyArray<{
  name: string
  value: string
  colorKey: NodeColorKey
}> = [
  { name: 'Primary', value: '#5ba8dc', colorKey: 'blue' },
  { name: 'Cyan', value: '#7ecbd4', colorKey: 'teal' },
  { name: 'Purple', value: '#a855f7', colorKey: 'purple' },
  { name: 'Emerald', value: '#10b981', colorKey: 'green' },
  { name: 'Amber', value: '#f59e0b', colorKey: 'orange' },
  { name: 'Rose', value: '#f43f5e', colorKey: 'red' },
]

export function resolveSettingsColorKey(hex: string): NodeColorKey | undefined {
  return SETTINGS_ACCENT_COLORS.find((c) => c.value === hex)?.colorKey
}

export const FONT_SIZES = ['sm', 'md', 'lg'] as const
export type FontSize = (typeof FONT_SIZES)[number]

export const TEXT_ALIGNS = ['left', 'center', 'right'] as const
export type TextAlign = (typeof TEXT_ALIGNS)[number]

export const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'none'] as const
export type BorderStyle = (typeof BORDER_STYLES)[number]

export const FILL_STYLES = ['solid', 'hachure', 'cross-hatch', 'none'] as const
export type FillStyle = (typeof FILL_STYLES)[number]

export type RoughnessLevel = 0 | 1 | 2

export const EDGE_ROUNDNESS_VALUES = ['sharp', 'round'] as const
export type EdgeRoundness = (typeof EDGE_ROUNDNESS_VALUES)[number]

export const EDGE_LINE_STYLES = ['solid', 'dashed', 'dotted'] as const
export type EdgeLineStyle = (typeof EDGE_LINE_STYLES)[number]

export const EDGE_LINE_TYPES = ['smooth', 'straight', 'bezier', 'step'] as const
export type EdgeLineType = (typeof EDGE_LINE_TYPES)[number]

export const EDGE_ARROW_TYPES = ['arrow', 'open', 'dot', 'both', 'none'] as const
export type EdgeArrowType = (typeof EDGE_ARROW_TYPES)[number]

export const ALIGNMENT_KINDS = ['left', 'center', 'right', 'top', 'middle', 'bottom'] as const
export type AlignmentKind = (typeof ALIGNMENT_KINDS)[number]

export const DISTRIBUTE_AXES = ['horizontal', 'vertical'] as const
export type DistributeAxis = (typeof DISTRIBUTE_AXES)[number]

export const LAYER_ORDER_ACTIONS = ['front', 'forward', 'backward', 'back'] as const
export type LayerOrderAction = (typeof LAYER_ORDER_ACTIONS)[number]

export interface CanvasToolDefaults {
  color: NodeColorKey
  fillStyle: FillStyle
  borderStyle: BorderStyle
  strokeWidth: number
  roughness: RoughnessLevel
  roundness: EdgeRoundness
  fontSize: FontSize
  textAlign: TextAlign
  opacity: number
}

export const DEFAULT_TOOL_STYLE: CanvasToolDefaults = {
  color: 'default',
  fillStyle: 'solid',
  borderStyle: 'solid',
  strokeWidth: 2,
  roughness: 1,
  roundness: 'round',
  fontSize: 'md',
  textAlign: 'center',
  opacity: 100,
}

/** Hard bounds for canvas coordinates; non-finite values are rejected. */
export const NODE_COORD_LIMIT = 100000

export type NodeSizeMap = Record<string, { width: number; height: number }> & {
  default: { width: number; height: number }
}

/** Default box sizes used when AI tools spawn nodes without explicit size. */
export const AI_DEFAULT_NODE_SIZES: NodeSizeMap = {
  frame: { width: 420, height: 280 },
  circle: { width: 80, height: 80 },
  diamond: { width: 120, height: 90 },
  text: { width: 220, height: 64 },
  default: { width: 150, height: 70 },
}

/** Default box sizes used for interactive canvas creation & geometry helpers. */
export const UI_DEFAULT_NODE_SIZES: NodeSizeMap = {
  frame: { width: 420, height: 280 },
  circle: { width: 96, height: 96 },
  diamond: { width: 132, height: 96 },
  default: { width: 160, height: 76 },
}

export interface GraphNodeLike {
  id: string
  type?: string
  position?: { x?: number; y?: number }
  style?: unknown
  measured?: { width?: number; height?: number }
  width?: number
  height?: number
  zIndex?: number
  data?: Record<string, unknown>
}

export interface GraphEdgeLike {
  id: string
  source: string
  target: string
  sourceHandle?: string | null
  targetHandle?: string | null
}

export interface NodeBox {
  x: number
  y: number
  width: number
  height: number
}

function readFiniteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

function readShape(node: Pick<GraphNodeLike, 'data'>): string {
  return typeof node.data?.shape === 'string' && node.data.shape ? node.data.shape : 'rectangle'
}

/**
 * Clamps a numeric coordinate to `[-NODE_COORD_LIMIT, NODE_COORD_LIMIT]`,
 * falling back cleanly when raw input is missing or non-finite.
 */
export function clampCoordinate(raw: unknown, fallback: number): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw)) return fallback
  const rounded = Math.round(raw)
  return Math.min(NODE_COORD_LIMIT, Math.max(-NODE_COORD_LIMIT, rounded))
}

/**
 * Normalizes opacity to canvas percentage `[10, 100]`.
 * Accepts both percentage (`10..100`) and unit decimal (`0.1..1`).
 */
export function normalizeOpacity(raw: unknown): number | null {
  const num = readFiniteNumber(raw)
  if (num === null) return null
  const pct = num > 0 && num <= 1 ? Math.round(num * 100) : Math.round(num)
  return Math.max(10, Math.min(100, pct))
}

/** Returns the canonical React Flow node type key for a shape. */
export function getNodeTypeForShape(shape: string): string {
  if (shape === 'frame') return 'frameNode'
  if (shape === 'text') return 'textNode'
  if (shape === 'freehand') return 'freehandNode'
  return 'canvasNode'
}

/** Resolves the theme-aware stroke or text color for a named palette key. */
export function resolvePaletteStrokeColor(
  colorKey: string,
  kind: 'node' | 'edge' | 'text' = 'node'
): string {
  const palette = NODE_COLORS[colorKey] || NODE_COLORS.default
  if (colorKey === 'default') {
    if (kind === 'text') return 'var(--text-primary)'
    if (kind === 'edge') return 'var(--border-subtle)'
    return palette.stroke
  }
  return kind === 'text' ? palette.text : palette.stroke
}

/**
 * Resolves either a palette color name (`'blue'`) or a safe CSS color literal
 * (`#hex`, `rgb(...)`, `var(--...)`) into its rendered stroke color string.
 */
export function resolveStrokeColor(
  raw: unknown,
  kind: 'node' | 'edge' | 'text' = 'edge'
): string | null {
  if (typeof raw !== 'string') return null
  const str = raw.trim()
  if (!str) return null
  const lower = str.toLowerCase()
  if (lower in NODE_COLORS) {
    return resolvePaletteStrokeColor(lower, kind)
  }
  if (/^(#[0-9a-f]{3,8}|rgb\(|rgba\(|var\(--)/i.test(str)) {
    return str.slice(0, 48)
  }
  return null
}

/** Looks up default node dimensions from the given shape size map. */
export function getDefaultNodeSize(
  shape: string,
  sizeMap: NodeSizeMap = UI_DEFAULT_NODE_SIZES
): { width: number; height: number } {
  return sizeMap[shape] ?? sizeMap.default
}

/**
 * Computes the resolved bounding box `{ x, y, width, height }` for a node
 * across `measured`, `style`, top-level dimensions, and fallback shape defaults.
 */
export function getNodeBox(
  node: Pick<GraphNodeLike, 'position' | 'style' | 'measured' | 'width' | 'height' | 'data'>,
  sizeMap: NodeSizeMap = AI_DEFAULT_NODE_SIZES
): NodeBox {
  const shape = readShape(node)
  const defaults = getDefaultNodeSize(shape, sizeMap)
  const styleObj =
    node.style && typeof node.style === 'object' && !Array.isArray(node.style)
      ? (node.style as Record<string, unknown>)
      : null
  const width =
    readFiniteNumber(node.measured?.width) ??
    readFiniteNumber(styleObj?.width) ??
    readFiniteNumber(node.width) ??
    defaults.width
  const height =
    readFiniteNumber(node.measured?.height) ??
    readFiniteNumber(styleObj?.height) ??
    readFiniteNumber(node.height) ??
    defaults.height

  return {
    x: clampCoordinate(node.position?.x, 0),
    y: clampCoordinate(node.position?.y, 0),
    width: Math.max(24, width),
    height: Math.max(24, height),
  }
}

/**
 * Returns the resolved `zIndex` of a node, keeping `frame` containers in a
 * negative background tier by default.
 */
export function getNodeZIndex(node: Pick<GraphNodeLike, 'zIndex' | 'style' | 'data'>): number {
  const topZ = readFiniteNumber(node.zIndex)
  if (topZ !== null) return topZ
  const styleObj =
    node.style && typeof node.style === 'object' && !Array.isArray(node.style)
      ? (node.style as Record<string, unknown>)
      : null
  const styleZ = readFiniteNumber(styleObj?.zIndex)
  if (styleZ !== null) return styleZ
  return readShape(node) === 'frame' ? -10 : 0
}

/** Returns true when a node must stay fixed during graph auto-layout. */
export function isLayoutStaticNode(node: Pick<GraphNodeLike, 'data'>): boolean {
  const shape = readShape(node)
  return Boolean(node.data?.locked) || shape === 'frame' || shape === 'freehand' || shape === 'text'
}

/**
 * Picks optimal source/target handle IDs between two nodes based on the vector
 * separating their centers so connectors route cleanly in TB and LR flows.
 */
export function resolveOptimalHandles(
  sourceNode: Pick<GraphNodeLike, 'position' | 'style' | 'measured' | 'width' | 'height' | 'data'>,
  targetNode: Pick<GraphNodeLike, 'position' | 'style' | 'measured' | 'width' | 'height' | 'data'>,
  sizeMap: NodeSizeMap = AI_DEFAULT_NODE_SIZES
): { sourceHandle: string; targetHandle: string } {
  const s = getNodeBox(sourceNode, sizeMap)
  const t = getNodeBox(targetNode, sizeMap)
  const dx = t.x + t.width / 2 - (s.x + s.width / 2)
  const dy = t.y + t.height / 2 - (s.y + s.height / 2)

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceHandle: 'right-source', targetHandle: 'left-target' }
      : { sourceHandle: 'left-source', targetHandle: 'right-target' }
  }
  return dy >= 0
    ? { sourceHandle: 'bottom-source', targetHandle: 'top-target' }
    : { sourceHandle: 'top-source', targetHandle: 'bottom-target' }
}

/** Returns IDs of unlocked non-frame nodes whose centers lie inside `frame`. */
export function findEnclosedChildIds(
  frame: GraphNodeLike,
  allNodes: readonly GraphNodeLike[],
  sizeMap: NodeSizeMap = AI_DEFAULT_NODE_SIZES
): string[] {
  const fBox = getNodeBox(frame, sizeMap)
  const right = fBox.x + fBox.width
  const bottom = fBox.y + fBox.height
  return allNodes
    .filter((candidate) => {
      if (candidate.id === frame.id) return false
      if (readShape(candidate) === 'frame' || candidate.data?.locked) return false
      const cBox = getNodeBox(candidate, sizeMap)
      const cx = cBox.x + cBox.width / 2
      const cy = cBox.y + cBox.height / 2
      return cx >= fBox.x && cx <= right && cy >= fBox.y && cy <= bottom
    })
    .map((n) => n.id)
}

export interface FitFrameOptions {
  padding?: number
  topExtra?: number
  sizeMap?: NodeSizeMap
}

/** Resizes and repositions `frame` to wrap the nodes matching `targetIds`. */
export function fitFrameAroundNodeIds<T extends GraphNodeLike>(
  frame: T,
  targetIds: Set<string>,
  allNodes: readonly GraphNodeLike[],
  options?: FitFrameOptions
): T {
  const children = allNodes.filter((n) => targetIds.has(n.id) && n.id !== frame.id)
  if (children.length === 0) return frame
  const padding = options?.padding ?? 36
  const topExtra = options?.topExtra ?? 12
  const sizeMap = options?.sizeMap ?? AI_DEFAULT_NODE_SIZES

  const boxes = children.map((child) => getNodeBox(child, sizeMap))
  const minX = Math.min(...boxes.map((b) => b.x)) - padding
  const minY = Math.min(...boxes.map((b) => b.y)) - (padding + topExtra)
  const maxX = Math.max(...boxes.map((b) => b.x + b.width)) + padding
  const maxY = Math.max(...boxes.map((b) => b.y + b.height)) + padding

  const width = Math.max(200, Math.round(maxX - minX))
  const height = Math.max(140, Math.round(maxY - minY))
  const existingStyle =
    frame.style && typeof frame.style === 'object' && !Array.isArray(frame.style)
      ? (frame.style as Record<string, unknown>)
      : undefined

  return {
    ...frame,
    position: { x: Math.round(minX), y: Math.round(minY) },
    width,
    height,
    style: { ...existingStyle, width, height },
  }
}

export function boxesOverlap(a: NodeBox, b: NodeBox, margin = 24): boolean {
  return !(
    a.x + a.width + margin <= b.x ||
    b.x + b.width + margin <= a.x ||
    a.y + a.height + margin <= b.y ||
    b.y + b.height + margin <= a.y
  )
}

/** Finds a collision-free position near `(preferredX, preferredY)` using ring probing. */
export function findOpenPositionNear(
  existingNodes: readonly GraphNodeLike[],
  width: number,
  height: number,
  preferredX: number,
  preferredY: number,
  sizeMap: NodeSizeMap = AI_DEFAULT_NODE_SIZES
): { x: number; y: number } {
  const obstacles = existingNodes
    .filter((n) => readShape(n) !== 'frame')
    .map((n) => getNodeBox(n, sizeMap))

  const candidate: NodeBox = { x: preferredX, y: preferredY, width, height }
  if (!obstacles.some((o) => boxesOverlap(candidate, o))) {
    return { x: preferredX, y: preferredY }
  }

  const stepX = 260
  const stepY = 160
  const axisOffsets = (ring: number): number[] => {
    const offsets = [0]
    for (let k = 1; k <= ring; k++) offsets.push(k, -k)
    return offsets
  }

  for (let ring = 1; ring <= 6; ring++) {
    for (const dy of axisOffsets(ring)) {
      for (const dx of axisOffsets(ring)) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue
        const test: NodeBox = {
          x: clampCoordinate(preferredX + dx * stepX, preferredX),
          y: clampCoordinate(preferredY + dy * stepY, preferredY),
          width,
          height,
        }
        if (!obstacles.some((o) => boxesOverlap(test, o))) {
          return { x: test.x, y: test.y }
        }
      }
    }
  }
  return { x: preferredX, y: preferredY }
}

/** Shifts overlapping architecture nodes apart without disturbing frames, notes, or ink. */
export function deoverlapArchitectureNodes<T extends GraphNodeLike>(
  nodes: readonly T[],
  sizeMap: NodeSizeMap = AI_DEFAULT_NODE_SIZES
): T[] {
  const placed: GraphNodeLike[] = []
  return nodes.map((node) => {
    const shape = readShape(node)
    if (shape === 'frame' || shape === 'freehand' || shape === 'text') {
      placed.push(node)
      return node
    }
    const box = getNodeBox(node, sizeMap)
    const open = findOpenPositionNear(placed, box.width, box.height, box.x, box.y, sizeMap)
    const nextNode = open.x === box.x && open.y === box.y ? node : { ...node, position: open }
    placed.push(nextNode)
    return nextNode
  })
}

function reorderTier<T extends GraphNodeLike>(
  tier: T[],
  targetIds: Set<string>,
  action: LayerOrderAction
): T[] {
  if (tier.length <= 1) return tier
  const selected = tier.filter((n) => targetIds.has(n.id))
  if (selected.length === 0) return tier
  const rest = tier.filter((n) => !targetIds.has(n.id))

  if (action === 'front') return [...rest, ...selected]
  if (action === 'back') return [...selected, ...rest]

  const next = [...tier]
  if (action === 'forward') {
    for (let i = next.length - 2; i >= 0; i -= 1) {
      if (targetIds.has(next[i].id) && !targetIds.has(next[i + 1].id)) {
        ;[next[i], next[i + 1]] = [next[i + 1], next[i]]
      }
    }
    return next
  }

  for (let i = 1; i < next.length; i += 1) {
    if (targetIds.has(next[i].id) && !targetIds.has(next[i - 1].id)) {
      ;[next[i], next[i - 1]] = [next[i - 1], next[i]]
    }
  }
  return next
}

/**
 * Reorders nodes deterministically by assigning normalized `zIndex` values.
 * Frames stay in a negative background tier so foreground nodes stay visible above frames.
 */
export function reorderNodesTiered<T extends GraphNodeLike>(
  nodes: readonly T[],
  targetIds: Set<string>,
  action: LayerOrderAction
): T[] {
  if (targetIds.size === 0 || nodes.length === 0) return [...nodes]

  const indexed = nodes.map((node, index) => ({
    node,
    index,
    z: getNodeZIndex(node),
  }))

  const frames = reorderTier(
    indexed
      .filter((e) => readShape(e.node) === 'frame')
      .sort((a, b) => a.z - b.z || a.index - b.index)
      .map((e) => e.node),
    targetIds,
    action
  )
  const foreground = reorderTier(
    indexed
      .filter((e) => readShape(e.node) !== 'frame')
      .sort((a, b) => a.z - b.z || a.index - b.index)
      .map((e) => e.node),
    targetIds,
    action
  )

  const zMap = new Map<string, number>()
  const frameBase = -10 - frames.length
  frames.forEach((n, idx) => zMap.set(n.id, frameBase + idx))
  foreground.forEach((n, idx) => zMap.set(n.id, idx))

  return [...frames, ...foreground].map((node) => {
    const nextZ = zMap.get(node.id) ?? 0
    if (
      node.style &&
      typeof node.style === 'object' &&
      !Array.isArray(node.style) &&
      'zIndex' in node.style
    ) {
      const { zIndex: _ignored, ...restStyle } = node.style as Record<string, unknown>
      return { ...node, zIndex: nextZ, style: restStyle }
    }
    return { ...node, zIndex: nextZ }
  })
}

/** Aligns unlocked target nodes along the requested bounding-box edge or center axis. */
export function alignNodes<T extends GraphNodeLike>(
  nodes: readonly T[],
  targetIds: Set<string>,
  alignment: AlignmentKind,
  sizeMap: NodeSizeMap = AI_DEFAULT_NODE_SIZES
): T[] {
  const targets = nodes.filter((n) => targetIds.has(n.id) && !n.data?.locked)
  if (targets.length < 2) return [...nodes]

  const boxes = targets.map((n) => ({ id: n.id, ...getNodeBox(n, sizeMap) }))
  const minX = Math.min(...boxes.map((b) => b.x))
  const maxRight = Math.max(...boxes.map((b) => b.x + b.width))
  const centerX = (minX + maxRight) / 2
  const minY = Math.min(...boxes.map((b) => b.y))
  const maxBottom = Math.max(...boxes.map((b) => b.y + b.height))
  const centerY = (minY + maxBottom) / 2
  const byId = new Map(boxes.map((b) => [b.id, b]))

  return nodes.map((node) => {
    const box = byId.get(node.id)
    if (!box) return node
    let x = box.x
    let y = box.y
    if (alignment === 'left') x = minX
    else if (alignment === 'center') x = centerX - box.width / 2
    else if (alignment === 'right') x = maxRight - box.width
    else if (alignment === 'top') y = minY
    else if (alignment === 'middle') y = centerY - box.height / 2
    else if (alignment === 'bottom') y = maxBottom - box.height
    return { ...node, position: { x: Math.round(x), y: Math.round(y) } }
  })
}

/** Distributes 3+ unlocked target nodes evenly across the chosen axis. */
export function distributeNodes<T extends GraphNodeLike>(
  nodes: readonly T[],
  targetIds: Set<string>,
  axis: DistributeAxis,
  sizeMap: NodeSizeMap = AI_DEFAULT_NODE_SIZES
): T[] {
  const targets = nodes.filter((n) => targetIds.has(n.id) && !n.data?.locked)
  if (targets.length < 3) return [...nodes]

  const items = targets.map((n) => ({ node: n, box: getNodeBox(n, sizeMap) }))
  const posMap = new Map<string, { x: number; y: number }>()

  if (axis === 'horizontal') {
    const sorted = [...items].sort((a, b) => a.box.x - b.box.x)
    const first = sorted[0]
    const last = sorted[sorted.length - 1]
    const totalSpan = last.box.x + last.box.width - first.box.x
    const occupied = sorted.reduce((sum, i) => sum + i.box.width, 0)
    const gap = (totalSpan - occupied) / (sorted.length - 1)
    let cursorX = first.box.x
    for (const item of sorted) {
      posMap.set(item.node.id, { x: Math.round(cursorX), y: item.box.y })
      cursorX += item.box.width + gap
    }
  } else {
    const sorted = [...items].sort((a, b) => a.box.y - b.box.y)
    const first = sorted[0]
    const last = sorted[sorted.length - 1]
    const totalSpan = last.box.y + last.box.height - first.box.y
    const occupied = sorted.reduce((sum, i) => sum + i.box.height, 0)
    const gap = (totalSpan - occupied) / (sorted.length - 1)
    let cursorY = first.box.y
    for (const item of sorted) {
      posMap.set(item.node.id, { x: item.box.x, y: Math.round(cursorY) })
      cursorY += item.box.height + gap
    }
  }

  return nodes.map((n) => {
    const nextPos = posMap.get(n.id)
    return nextPos ? { ...n, position: nextPos } : n
  })
}

export interface LayeredLayoutOptions {
  direction?: 'auto' | 'TB' | 'LR'
  subsetIds?: Set<string>
  colGap?: number
  rowGap?: number
  componentGap?: number
  frameGap?: number
  anchorMode?: 'origin-or-subset' | 'candidates'
  sizeMap?: NodeSizeMap
  refitFrames?: boolean
  preserveFrames?: boolean
  frameFitOptions?: FitFrameOptions
}

interface PositionedBlock {
  positions: Map<string, { x: number; y: number }>
  width: number
  height: number
  levels: Map<string, number>
  backEdges: Set<string>
  direction: 'TB' | 'LR'
}

const FRAME_TITLE_TAB_HEIGHT = 28

function getBoxCenter(box: NodeBox): { cx: number; cy: number } {
  return { cx: box.x + box.width / 2, cy: box.y + box.height / 2 }
}

function readEdgeLabel(edge: GraphEdgeLike): string {
  const data = (edge as { data?: { label?: unknown } }).data
  return typeof data?.label === 'string' ? data.label.trim() : ''
}

function estimateEdgeLabelWidth(label: string): number {
  if (!label) return 0
  return Math.max(52, Math.min(200, Math.round(label.length * 6.8 + 24)))
}

/**
 * Eades–Lin–Smyth greedy Feedback Arc Set cycle breaker.
 * Preserves the dominant flow order far better than arbitrary DFS by peeling
 * sources left and sinks right before choosing the max (outDeg - inDeg) vertex.
 */
function breakCyclesFAS<TNode extends GraphNodeLike, TEdge extends GraphEdgeLike>(
  nodes: readonly TNode[],
  edges: readonly TEdge[]
): {
  dagAdj: Map<string, string[]>
  dagInDeg: Map<string, number>
  backEdges: Set<string>
} {
  const idSet = new Set(nodes.map((n) => n.id))
  const outSet = new Map<string, Set<string>>()
  const inSet = new Map<string, Set<string>>()
  const posById = new Map<string, { x: number; y: number }>()

  for (const n of nodes) {
    outSet.set(n.id, new Set())
    inSet.set(n.id, new Set())
    posById.set(n.id, { x: n.position?.x ?? 0, y: n.position?.y ?? 0 })
  }
  for (const e of edges) {
    if (e.source === e.target || !idSet.has(e.source) || !idSet.has(e.target)) continue
    outSet.get(e.source)!.add(e.target)
    inSet.get(e.target)!.add(e.source)
  }

  const remaining = new Set(nodes.map((n) => n.id))
  const activeOut = new Map<string, Set<string>>()
  const activeIn = new Map<string, Set<string>>()
  for (const id of remaining) {
    activeOut.set(id, new Set(outSet.get(id)))
    activeIn.set(id, new Set(inSet.get(id)))
  }

  const removeVertex = (id: string) => {
    remaining.delete(id)
    for (const succ of activeOut.get(id) ?? []) activeIn.get(succ)?.delete(id)
    for (const pred of activeIn.get(id) ?? []) activeOut.get(pred)?.delete(id)
  }

  const leftOrder: string[] = []
  const rightOrder: string[] = []

  const stableTieBreak = (a: string, b: string) => {
    const pa = posById.get(a)!
    const pb = posById.get(b)!
    return pa.y !== pb.y ? pa.y - pb.y : pa.x !== pb.x ? pa.x - pb.x : a.localeCompare(b)
  }

  while (remaining.size > 0) {
    let progressed = false

    // Peel sinks to the right
    const sinks = Array.from(remaining)
      .filter((id) => (activeOut.get(id)?.size ?? 0) === 0)
      .sort(stableTieBreak)
    if (sinks.length > 0) {
      for (const s of sinks) {
        if (!remaining.has(s)) continue
        removeVertex(s)
        rightOrder.unshift(s)
        progressed = true
      }
      continue
    }

    // Peel sources to the left
    const sources = Array.from(remaining)
      .filter((id) => (activeIn.get(id)?.size ?? 0) === 0)
      .sort(stableTieBreak)
    if (sources.length > 0) {
      for (const s of sources) {
        if (!remaining.has(s)) continue
        removeVertex(s)
        leftOrder.push(s)
        progressed = true
      }
      continue
    }

    // Cycle remains: pick node with maximum net outflow (outDeg - inDeg)
    if (!progressed) {
      const candidates = Array.from(remaining).sort((a, b) => {
        const diffA = (activeOut.get(a)?.size ?? 0) - (activeIn.get(a)?.size ?? 0)
        const diffB = (activeOut.get(b)?.size ?? 0) - (activeIn.get(b)?.size ?? 0)
        if (diffB !== diffA) return diffB - diffA
        return stableTieBreak(a, b)
      })
      const picked = candidates[0]
      removeVertex(picked)
      leftOrder.push(picked)
    }
  }

  const rankIndex = new Map<string, number>()
  const linearOrder = [...leftOrder, ...rightOrder]
  linearOrder.forEach((id, idx) => rankIndex.set(id, idx))

  const dagAdj = new Map<string, string[]>()
  const dagInDeg = new Map<string, number>()
  const backEdges = new Set<string>()
  for (const n of nodes) {
    dagAdj.set(n.id, [])
    dagInDeg.set(n.id, 0)
  }

  for (const e of edges) {
    if (e.source === e.target || !idSet.has(e.source) || !idSet.has(e.target)) continue
    const sIdx = rankIndex.get(e.source) ?? 0
    const tIdx = rankIndex.get(e.target) ?? 0
    if (sIdx < tIdx) {
      dagAdj.get(e.source)!.push(e.target)
      dagInDeg.set(e.target, (dagInDeg.get(e.target) ?? 0) + 1)
    } else {
      backEdges.add(`${e.source}->${e.target}`)
    }
  }

  return { dagAdj, dagInDeg, backEdges }
}

/**
 * Longest-path layering followed by source-slack pulling so roots sit close to
 * their first consumer instead of piling disconnected at layer 0.
 */
function assignAcyclicLevels<TNode extends GraphNodeLike, TEdge extends GraphEdgeLike>(
  nodes: readonly TNode[],
  edges: readonly TEdge[]
): { level: Map<string, number>; dagAdj: Map<string, string[]>; backEdges: Set<string> } {
  const { dagAdj, dagInDeg, backEdges } = breakCyclesFAS(nodes, edges)
  const remainingIn = new Map(dagInDeg)
  const level = new Map<string, number>()
  const queue: string[] = []

  for (const [id, deg] of remainingIn.entries()) {
    if (deg === 0) {
      level.set(id, 0)
      queue.push(id)
    }
  }

  while (queue.length > 0) {
    const curr = queue.shift()!
    const currLvl = level.get(curr) ?? 0
    for (const next of dagAdj.get(curr) ?? []) {
      const prev = level.get(next)
      if (prev === undefined || prev < currLvl + 1) {
        level.set(next, currLvl + 1)
      }
      const rem = (remainingIn.get(next) ?? 1) - 1
      remainingIn.set(next, rem)
      if (rem === 0) queue.push(next)
    }
  }

  for (const n of nodes) {
    if (!level.has(n.id)) level.set(n.id, 0)
  }

  // Pull pure source nodes closer to their earliest consumer to shorten dummy spans
  for (const n of nodes) {
    if ((dagInDeg.get(n.id) ?? 0) !== 0) continue
    const outs = dagAdj.get(n.id) ?? []
    if (outs.length === 0) continue
    const minChildLvl = Math.min(...outs.map((cid) => level.get(cid) ?? 1))
    if (minChildLvl > 1) {
      level.set(n.id, minChildLvl - 1)
    }
  }

  // Normalize minimum level back to 0
  const minLvl = Math.min(...Array.from(level.values()), 0)
  if (minLvl > 0) {
    for (const [id, l] of level.entries()) level.set(id, l - minLvl)
  }

  return { level, dagAdj, backEdges }
}

/**
 * Partitions nodes into multi-node connected components and isolated singletons.
 */
function partitionConnectedComponents<TNode extends GraphNodeLike, TEdge extends GraphEdgeLike>(
  nodes: readonly TNode[],
  edges: readonly TEdge[]
): { components: TNode[][]; isolated: TNode[] } {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const undirected = new Map<string, string[]>()
  for (const n of nodes) undirected.set(n.id, [])
  for (const e of edges) {
    if (e.source === e.target) continue
    if (!byId.has(e.source) || !byId.has(e.target)) continue
    undirected.get(e.source)!.push(e.target)
    undirected.get(e.target)!.push(e.source)
  }

  const visited = new Set<string>()
  const components: TNode[][] = []
  const isolated: TNode[] = []

  for (const n of nodes) {
    if (visited.has(n.id)) continue
    const comp: TNode[] = []
    const queue = [n.id]
    visited.add(n.id)
    while (queue.length > 0) {
      const curr = queue.shift()!
      comp.push(byId.get(curr)!)
      for (const next of undirected.get(curr) ?? []) {
        if (!visited.has(next)) {
          visited.add(next)
          queue.push(next)
        }
      }
    }
    if (comp.length <= 1) {
      isolated.push(comp[0])
    } else {
      components.push(comp)
    }
  }

  return { components, isolated }
}

function countAdjacentCrossings(
  upper: readonly string[],
  lower: readonly string[],
  edgesOut: Map<string, string[]>
): number {
  const lowerPos = new Map<string, number>()
  lower.forEach((id, idx) => lowerPos.set(id, idx))

  const seq: number[] = []
  for (const u of upper) {
    const targets = (edgesOut.get(u) ?? [])
      .map((v) => lowerPos.get(v))
      .filter((p): p is number => p !== undefined)
      .sort((a, b) => a - b)
    for (const t of targets) seq.push(t)
  }

  // Inversion count (fast for typical architecture graphs)
  let crossings = 0
  for (let i = 0; i < seq.length; i++) {
    const a = seq[i]
    for (let j = i + 1; j < seq.length; j++) {
      if (seq[j] < a) crossings++
    }
  }
  return crossings
}

function countTotalCrossings(
  layerIds: string[][],
  edgesOut: Map<string, string[]>
): number {
  let total = 0
  for (let l = 0; l < layerIds.length - 1; l++) {
    total += countAdjacentCrossings(layerIds[l], layerIds[l + 1], edgesOut)
  }
  return total
}

function medianOf(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[mid]
  return (sorted[mid - 1] + sorted[mid]) / 2
}

/**
 * Full Sugiyama layered graph layout for a connected component:
 * 1. Greedy Feedback Arc Set cycle breaking + slack-balanced longest-path layering
 * 2. Virtual dummy nodes for skip edges (span > 1) so long edges route cleanly
 * 3. 12-pass alternating barycenter/median crossing reduction + transpose swaps
 * 4. Dynamic edge-label-aware inter-layer gap sizing
 * 5. Iterative neighbor-aligned coordinate assignment + non-overlap projection
 */
function layoutConnectedComponent<TNode extends GraphNodeLike, TEdge extends GraphEdgeLike>(
  nodes: readonly TNode[],
  edges: readonly TEdge[],
  direction: 'TB' | 'LR',
  colGap: number,
  rowGap: number,
  sizeMap: NodeSizeMap,
  externalAnchorHints?: Map<string, number>
): PositionedBlock {
  const idSet = new Set(nodes.map((n) => n.id))
  const realBoxMap = new Map(nodes.map((n) => [n.id, getNodeBox(n, sizeMap)]))
  const { level: levelMap, dagAdj, backEdges } = assignAcyclicLevels(nodes, edges)

  const maxLvl = Math.max(...Array.from(levelMap.values()), 0)
  const layerIds: string[][] = Array.from({ length: maxLvl + 1 }, () => [])
  const isDummy = new Set<string>()
  const virtBoxMap = new Map<string, { width: number; height: number }>()

  for (const n of nodes) {
    const b = realBoxMap.get(n.id)!
    virtBoxMap.set(n.id, { width: b.width, height: b.height })
    layerIds[levelMap.get(n.id) ?? 0].push(n.id)
  }

  // Insert virtual dummy nodes for multi-layer DAG edges so skip edges untangle
  const vOut = new Map<string, string[]>()
  const vIn = new Map<string, string[]>()
  const ensureAdj = (id: string) => {
    if (!vOut.has(id)) vOut.set(id, [])
    if (!vIn.has(id)) vIn.set(id, [])
  }
  for (const n of nodes) ensureAdj(n.id)

  let dummySeq = 0
  for (const [u, targets] of dagAdj.entries()) {
    const uLvl = levelMap.get(u) ?? 0
    for (const v of targets) {
      const vLvl = levelMap.get(v) ?? uLvl + 1
      if (vLvl <= uLvl) continue
      if (vLvl - uLvl === 1) {
        vOut.get(u)!.push(v)
        vIn.get(v)!.push(u)
      } else {
        let prev = u
        for (let l = uLvl + 1; l < vLvl; l++) {
          const dId = `__bight_dummy_${dummySeq++}`
          isDummy.add(dId)
          virtBoxMap.set(dId, { width: 12, height: 12 })
          ensureAdj(dId)
          layerIds[l].push(dId)
          vOut.get(prev)!.push(dId)
          vIn.get(dId)!.push(prev)
          prev = dId
        }
        vOut.get(prev)!.push(v)
        vIn.get(v)!.push(prev)
      }
    }
  }

  // Initial stable cross-axis order (using external frame hints if supplied)
  const orderIdx = new Map<string, number>()
  const initialCrossKey = (id: string): number => {
    const hint = externalAnchorHints?.get(id)
    if (hint !== undefined) return hint
    const real = realBoxMap.get(id)
    if (real) return direction === 'LR' ? real.y + real.height / 2 : real.x + real.width / 2
    return 0
  }
  const syncOrderIndex = (layers: string[][]) => {
    for (const row of layers) {
      row.forEach((id, idx) => orderIdx.set(id, idx))
    }
  }
  for (const row of layerIds) {
    row.sort((a, b) => initialCrossKey(a) - initialCrossKey(b))
  }
  syncOrderIndex(layerIds)

  const reorderLayer = (row: string[], adjMap: Map<string, string[]>, useMedian: boolean) => {
    const scored = row.map((id, fallbackIdx) => {
      const neighbors = adjMap.get(id) ?? []
      if (neighbors.length === 0) {
        const hint = externalAnchorHints?.get(id)
        return { id, score: hint !== undefined ? hint * 0.001 : fallbackIdx, hasNeighbor: false }
      }
      const nPositions = neighbors.map((nid) => orderIdx.get(nid) ?? fallbackIdx)
      const score = useMedian
        ? medianOf(nPositions)
        : nPositions.reduce((s, p) => s + p, 0) / nPositions.length
      return { id, score, hasNeighbor: true }
    })
    scored.sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score
      const ha = externalAnchorHints?.get(a.id) ?? 0
      const hb = externalAnchorHints?.get(b.id) ?? 0
      return ha !== hb ? ha - hb : a.id.localeCompare(b.id)
    })
    scored.forEach((item, idx) => {
      row[idx] = item.id
      orderIdx.set(item.id, idx)
    })
  }

  let bestLayers = layerIds.map((r) => [...r])
  let bestCrossings = countTotalCrossings(layerIds, vOut)

  // 12 alternating forward/backward sweeps mixing barycenter & median heuristics
  for (let pass = 0; pass < 12 && layerIds.length > 1; pass++) {
    const useMedian = pass % 2 === 1
    if (pass % 2 === 0) {
      for (let l = 1; l < layerIds.length; l++) reorderLayer(layerIds[l], vIn, useMedian)
      for (let l = layerIds.length - 2; l >= 0; l--) reorderLayer(layerIds[l], vOut, useMedian)
    } else {
      for (let l = layerIds.length - 2; l >= 0; l--) reorderLayer(layerIds[l], vOut, useMedian)
      for (let l = 1; l < layerIds.length; l++) reorderLayer(layerIds[l], vIn, useMedian)
    }
    const c = countTotalCrossings(layerIds, vOut)
    if (c < bestCrossings) {
      bestCrossings = c
      bestLayers = layerIds.map((r) => [...r])
      if (bestCrossings === 0) break
    }
  }

  // Restore best permutation and run adjacent-swap transpose refinement
  for (let l = 0; l < layerIds.length; l++) layerIds[l] = bestLayers[l]
  syncOrderIndex(layerIds)

  if (bestCrossings > 0) {
    for (let t = 0; t < 4; t++) {
      let improved = false
      for (let l = 0; l < layerIds.length; l++) {
        const row = layerIds[l]
        for (let i = 0; i < row.length - 1; i++) {
          const before =
            (l > 0 ? countAdjacentCrossings(layerIds[l - 1], row, vOut) : 0) +
            (l < layerIds.length - 1 ? countAdjacentCrossings(row, layerIds[l + 1], vOut) : 0)
          ;[row[i], row[i + 1]] = [row[i + 1], row[i]]
          const after =
            (l > 0 ? countAdjacentCrossings(layerIds[l - 1], row, vOut) : 0) +
            (l < layerIds.length - 1 ? countAdjacentCrossings(row, layerIds[l + 1], vOut) : 0)
          if (after < before) {
            improved = true
          } else {
            ;[row[i], row[i + 1]] = [row[i + 1], row[i]]
          }
        }
      }
      if (!improved) break
    }
    syncOrderIndex(layerIds)
  }

  // Dynamic edge-label-aware inter-layer major-axis gap sizing
  const boundaryGaps = new Array<number>(Math.max(0, layerIds.length - 1)).fill(
    direction === 'LR' ? colGap : rowGap
  )
  const boundaryEdgeCounts = new Array<number>(boundaryGaps.length).fill(0)
  for (const e of edges) {
    if (!idSet.has(e.source) || !idSet.has(e.target) || e.source === e.target) continue
    const ls = levelMap.get(e.source) ?? 0
    const lt = levelMap.get(e.target) ?? 0
    const lo = Math.min(ls, lt)
    const hi = Math.max(ls, lt)
    const labelW = estimateEdgeLabelWidth(readEdgeLabel(e))
    for (let l = lo; l < hi && l < boundaryGaps.length; l++) {
      boundaryEdgeCounts[l]++
      if (direction === 'LR') {
        const needed = labelW > 0 ? labelW + 44 : colGap
        if (needed > boundaryGaps[l]) boundaryGaps[l] = needed
      } else {
        const needed = labelW > 0 ? Math.max(rowGap, 76) : rowGap
        if (needed > boundaryGaps[l]) boundaryGaps[l] = needed
      }
    }
  }
  for (let l = 0; l < boundaryGaps.length; l++) {
    const extraParallel = Math.max(0, boundaryEdgeCounts[l] - 2) * (direction === 'LR' ? 16 : 14)
    boundaryGaps[l] = Math.min(280, boundaryGaps[l] + extraParallel)
  }

  // Compute major-axis coordinate for each layer
  const majorDepths = layerIds.map((row) => {
    const sizes = row
      .filter((id) => !isDummy.has(id))
      .map((id) => (direction === 'LR' ? virtBoxMap.get(id)!.width : virtBoxMap.get(id)!.height))
    return sizes.length > 0 ? Math.max(...sizes) : 24
  })
  const layerMajor = new Array<number>(layerIds.length).fill(0)
  for (let l = 1; l < layerIds.length; l++) {
    layerMajor[l] = layerMajor[l - 1] + majorDepths[l - 1] + boundaryGaps[l - 1]
  }

  // Iterative neighbor-aligned cross-axis coordinate assignment
  const baseCrossGap = direction === 'LR' ? rowGap : colGap
  const getCrossSize = (id: string) => {
    const b = virtBoxMap.get(id)!
    return direction === 'LR' ? b.height : b.width
  }
  const getCrossGapAfter = (a: string, b: string) => {
    if (isDummy.has(a) && isDummy.has(b)) return 26
    if (isDummy.has(a) || isDummy.has(b)) return Math.round(baseCrossGap * 0.55)
    return baseCrossGap
  }

  // Initialize every layer symmetrically centered around 0
  const crossCenter = new Map<string, number>()
  const projectLayerNonOverlap = (row: string[]) => {
    if (row.length === 0) return
    const desired = row.map((id) => crossCenter.get(id) ?? 0)
    const centers = [...desired]

    // Forward pass enforcing strict minimum spacing
    for (let i = 1; i < row.length; i++) {
      const minDist =
        getCrossSize(row[i - 1]) / 2 +
        getCrossGapAfter(row[i - 1], row[i]) +
        getCrossSize(row[i]) / 2
      if (centers[i] < centers[i - 1] + minDist) {
        centers[i] = centers[i - 1] + minDist
      }
    }

    // Re-center shift back toward desired mean so layers never drift unilaterally
    const meanDesired = desired.reduce((s, v) => s + v, 0) / row.length
    const meanPlaced = centers.reduce((s, v) => s + v, 0) / row.length
    const shift = meanDesired - meanPlaced
    for (let i = 0; i < row.length; i++) {
      crossCenter.set(row[i], centers[i] + shift)
    }
  }

  for (const row of layerIds) {
    let cursor = 0
    for (let i = 0; i < row.length; i++) {
      const size = getCrossSize(row[i])
      crossCenter.set(row[i], cursor + size / 2)
      if (i < row.length - 1) {
        cursor += size + getCrossGapAfter(row[i], row[i + 1])
      }
    }
    const half = cursor / 2
    for (const id of row) crossCenter.set(id, (crossCenter.get(id) ?? 0) - half)
  }

  // Align connected nodes straight onto shared centerlines using neighbor averages
  for (let iter = 0; iter < 8; iter++) {
    for (let l = 1; l < layerIds.length; l++) {
      const row = layerIds[l]
      for (const id of row) {
        const preds = vIn.get(id) ?? []
        const hint = externalAnchorHints?.get(id)
        if (preds.length > 0) {
          const avg = preds.reduce((s, p) => s + (crossCenter.get(p) ?? 0), 0) / preds.length
          crossCenter.set(id, hint !== undefined ? avg * 0.72 + hint * 0.28 : avg)
        } else if (hint !== undefined) {
          crossCenter.set(id, hint)
        }
      }
      projectLayerNonOverlap(row)
    }

    for (let l = layerIds.length - 2; l >= 0; l--) {
      const row = layerIds[l]
      for (const id of row) {
        const succs = vOut.get(id) ?? []
        const hint = externalAnchorHints?.get(id)
        if (succs.length > 0) {
          const avg = succs.reduce((s, p) => s + (crossCenter.get(p) ?? 0), 0) / succs.length
          crossCenter.set(id, hint !== undefined ? avg * 0.72 + hint * 0.28 : avg)
        } else if (hint !== undefined) {
          crossCenter.set(id, hint)
        }
      }
      projectLayerNonOverlap(row)
    }
  }

  // Convert real node coordinates into normalized (0, 0) block space
  const rawPositions = new Map<string, { x: number; y: number }>()
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  for (let l = 0; l < layerIds.length; l++) {
    const majorPos = layerMajor[l]
    const depth = majorDepths[l]
    for (const id of layerIds[l]) {
      if (isDummy.has(id)) continue
      const box = realBoxMap.get(id)!
      const cc = crossCenter.get(id) ?? 0
      const x =
        direction === 'LR'
          ? majorPos + (depth - box.width) / 2
          : cc - box.width / 2
      const y =
        direction === 'LR'
          ? cc - box.height / 2
          : majorPos + (depth - box.height) / 2
      rawPositions.set(id, { x, y })
      if (x < minX) minX = x
      if (y < minY) minY = y
      if (x + box.width > maxX) maxX = x + box.width
      if (y + box.height > maxY) maxY = y + box.height
    }
  }

  if (!Number.isFinite(minX)) {
    return { positions: new Map(), width: 0, height: 0, levels: levelMap, backEdges, direction }
  }

  const positions = new Map<string, { x: number; y: number }>()
  for (const [id, p] of rawPositions.entries()) {
    positions.set(id, {
      x: Math.round(p.x - minX),
      y: Math.round(p.y - minY),
    })
  }

  return {
    positions,
    width: Math.round(maxX - minX),
    height: Math.round(maxY - minY),
    levels: levelMap,
    backEdges,
    direction,
  }
}

/**
 * Arranges isolated 0-edge nodes into a balanced 2D grid so they never stack
 * into a single narrow column.
 */
function layoutIsolatedGrid<TNode extends GraphNodeLike>(
  nodes: readonly TNode[],
  colGap: number,
  rowGap: number,
  sizeMap: NodeSizeMap
): PositionedBlock {
  if (nodes.length === 0) {
    return {
      positions: new Map(),
      width: 0,
      height: 0,
      levels: new Map(),
      backEdges: new Set(),
      direction: 'LR',
    }
  }

  const sorted = [...nodes].sort((a, b) => {
    const yDiff = (a.position?.y ?? 0) - (b.position?.y ?? 0)
    return yDiff !== 0 ? yDiff : (a.position?.x ?? 0) - (b.position?.x ?? 0)
  })
  const cols = Math.ceil(Math.sqrt(sorted.length))
  const rows = Math.ceil(sorted.length / cols)
  const colWidths = new Array<number>(cols).fill(0)
  const rowHeights = new Array<number>(rows).fill(0)

  sorted.forEach((n, idx) => {
    const box = getNodeBox(n, sizeMap)
    const c = idx % cols
    const r = Math.floor(idx / cols)
    if (box.width > colWidths[c]) colWidths[c] = box.width
    if (box.height > rowHeights[r]) rowHeights[r] = box.height
  })

  const positions = new Map<string, { x: number; y: number }>()
  const levels = new Map<string, number>()
  let y = 0
  let maxX = 0
  let maxY = 0

  for (let r = 0; r < rows; r++) {
    let x = 0
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c
      if (idx >= sorted.length) break
      const n = sorted[idx]
      const box = getNodeBox(n, sizeMap)
      const px = Math.round(x + (colWidths[c] - box.width) / 2)
      const py = Math.round(y + (rowHeights[r] - box.height) / 2)
      positions.set(n.id, { x: px, y: py })
      levels.set(n.id, c)
      if (px + box.width > maxX) maxX = px + box.width
      if (py + box.height > maxY) maxY = py + box.height
      x += colWidths[c] + colGap
    }
    y += rowHeights[r] + rowGap
  }

  return { positions, width: maxX, height: maxY, levels, backEdges: new Set(), direction: 'LR' }
}

/**
 * Lays out a group of nodes (handling multiple connected components and isolated
 * singletons cleanly with zero overlap), returning coordinates relative to `(0, 0)`.
 */
function layoutNodeGroup<TNode extends GraphNodeLike, TEdge extends GraphEdgeLike>(
  nodes: readonly TNode[],
  edges: readonly TEdge[],
  direction: 'TB' | 'LR',
  colGap: number,
  rowGap: number,
  componentGap: number,
  sizeMap: NodeSizeMap,
  externalAnchorHints?: Map<string, number>
): PositionedBlock {
  const { components, isolated } = partitionConnectedComponents(nodes, edges)
  const positions = new Map<string, { x: number; y: number }>()
  const levels = new Map<string, number>()
  const backEdges = new Set<string>()
  let cursorX = 0
  let cursorY = 0
  let totalWidth = 0
  let totalHeight = 0

  const blocks: PositionedBlock[] = components
    .sort((a, b) => b.length - a.length)
    .map((comp) =>
      layoutConnectedComponent(comp, edges, direction, colGap, rowGap, sizeMap, externalAnchorHints)
    )

  if (isolated.length > 0) {
    // If external anchor hints exist (e.g., frame contents connected to other frames),
    // arrange isolated members in a neat single row/column ordered by their external anchor!
    if (externalAnchorHints && isolated.length > 1) {
      const sorted = [...isolated].sort(
        (a, b) => (externalAnchorHints.get(a.id) ?? 0) - (externalAnchorHints.get(b.id) ?? 0)
      )
      const isoPos = new Map<string, { x: number; y: number }>()
      const isoLevels = new Map<string, number>()
      let cursor = 0
      let maxCross = 0
      const isRow = direction === 'TB'
      const gap = isRow ? colGap : rowGap
      sorted.forEach((n, idx) => {
        const box = getNodeBox(n, sizeMap)
        if (isRow) {
          isoPos.set(n.id, { x: Math.round(cursor), y: 0 })
          cursor += box.width + (idx < sorted.length - 1 ? gap : 0)
          if (box.height > maxCross) maxCross = box.height
        } else {
          isoPos.set(n.id, { x: 0, y: Math.round(cursor) })
          cursor += box.height + (idx < sorted.length - 1 ? gap : 0)
          if (box.width > maxCross) maxCross = box.width
        }
        isoLevels.set(n.id, 0)
      })
      blocks.push({
        positions: isoPos,
        width: isRow ? Math.round(cursor) : Math.round(maxCross),
        height: isRow ? Math.round(maxCross) : Math.round(cursor),
        levels: isoLevels,
        backEdges: new Set(),
        direction,
      })
    } else {
      blocks.push(layoutIsolatedGrid(isolated, colGap, rowGap, sizeMap))
    }
  }

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    for (const [id, pos] of block.positions.entries()) {
      positions.set(id, {
        x: Math.round(pos.x + (direction === 'TB' ? cursorX : 0)),
        y: Math.round(pos.y + (direction === 'TB' ? 0 : cursorY)),
      })
    }
    for (const [id, lvl] of block.levels.entries()) levels.set(id, lvl)
    for (const key of block.backEdges) backEdges.add(key)

    if (direction === 'TB') {
      cursorX += block.width + (i < blocks.length - 1 ? componentGap : 0)
      totalWidth = cursorX
      if (block.height > totalHeight) totalHeight = block.height
    } else {
      cursorY += block.height + (i < blocks.length - 1 ? componentGap : 0)
      totalHeight = cursorY
      if (block.width > totalWidth) totalWidth = block.width
    }
  }

  return { positions, width: totalWidth, height: totalHeight, levels, backEdges, direction }
}

/**
 * Infers optimal flow direction ('TB' vs 'LR') from actual edge displacement
 * vectors first, falling back to bounding-box aspect ratio.
 */
function detectOrientation(
  nodes: readonly GraphNodeLike[],
  edges: readonly GraphEdgeLike[],
  sizeMap: NodeSizeMap
): 'TB' | 'LR' {
  if (nodes.length <= 1) return 'LR'
  const byId = new Map(nodes.map((n) => [n.id, getBoxCenter(getNodeBox(n, sizeMap))]))

  let sumDx = 0
  let sumDy = 0
  let edgeCount = 0
  for (const e of edges) {
    const s = byId.get(e.source)
    const t = byId.get(e.target)
    if (!s || !t || e.source === e.target) continue
    sumDx += Math.abs(t.cx - s.cx)
    sumDy += Math.abs(t.cy - s.cy)
    edgeCount++
  }

  if (edgeCount >= 1 && (sumDx > 10 || sumDy > 10)) {
    return sumDy > sumDx * 1.1 ? 'TB' : 'LR'
  }

  const boxes = nodes.map((n) => getNodeBox(n, sizeMap))
  const spanX = Math.max(...boxes.map((b) => b.x + b.width)) - Math.min(...boxes.map((b) => b.x))
  const spanY = Math.max(...boxes.map((b) => b.y + b.height)) - Math.min(...boxes.map((b) => b.y))
  return spanY > spanX * 1.05 ? 'TB' : 'LR'
}

function resolveFlowAwareHandles(
  src: GraphNodeLike,
  tgt: GraphNodeLike,
  direction: 'TB' | 'LR',
  levels: Map<string, number>,
  backEdges: Set<string>,
  sizeMap: NodeSizeMap,
  crossCenterAvg: number
): { sourceHandle: string; targetHandle: string } {
  const sBox = getNodeBox(src, sizeMap)
  const tBox = getNodeBox(tgt, sizeMap)
  const sCenter = getBoxCenter(sBox)
  const tCenter = getBoxCenter(tBox)
  const isBack = backEdges.has(`${src.id}->${tgt.id}`)
  const sLvl = levels.get(src.id)
  const tLvl = levels.get(tgt.id)

  if (isBack) {
    if (direction === 'TB') {
      const avgX = (sCenter.cx + tCenter.cx) / 2
      return avgX <= crossCenterAvg
        ? { sourceHandle: 'left-source', targetHandle: 'left-target' }
        : { sourceHandle: 'right-source', targetHandle: 'right-target' }
    }
    const avgY = (sCenter.cy + tCenter.cy) / 2
    return avgY <= crossCenterAvg
      ? { sourceHandle: 'top-source', targetHandle: 'top-target' }
      : { sourceHandle: 'bottom-source', targetHandle: 'bottom-target' }
  }

  if (sLvl !== undefined && tLvl !== undefined && sLvl === tLvl) {
    if (direction === 'TB') {
      return tCenter.cx >= sCenter.cx
        ? { sourceHandle: 'right-source', targetHandle: 'left-target' }
        : { sourceHandle: 'left-source', targetHandle: 'right-target' }
    }
    return tCenter.cy >= sCenter.cy
      ? { sourceHandle: 'bottom-source', targetHandle: 'top-target' }
      : { sourceHandle: 'top-source', targetHandle: 'bottom-target' }
  }

  if (sLvl !== undefined && tLvl !== undefined && sLvl < tLvl) {
    if (direction === 'TB' && tCenter.cy >= sCenter.cy) {
      return { sourceHandle: 'bottom-source', targetHandle: 'top-target' }
    }
    if (direction === 'LR' && tCenter.cx >= sCenter.cx) {
      return { sourceHandle: 'right-source', targetHandle: 'left-target' }
    }
  }

  return resolveOptimalHandles(src, tgt, sizeMap)
}

/**
 * Finds the smallest unlocked frame whose bounding box contains each candidate node.
 */
function mapNodesToSmallestFrame(
  frames: readonly GraphNodeLike[],
  candidates: readonly GraphNodeLike[],
  sizeMap: NodeSizeMap
): Map<string, string> {
  const frameBoxes = frames.map((f) => ({
    id: f.id,
    box: getNodeBox(f, sizeMap),
    area: getNodeBox(f, sizeMap).width * getNodeBox(f, sizeMap).height,
  }))
  const mapping = new Map<string, string>()

  for (const node of candidates) {
    const center = getBoxCenter(getNodeBox(node, sizeMap))
    let bestId: string | null = null
    let bestArea = Infinity
    for (const f of frameBoxes) {
      if (
        center.cx >= f.box.x &&
        center.cx <= f.box.x + f.box.width &&
        center.cy >= f.box.y &&
        center.cy <= f.box.y + f.box.height &&
        f.area < bestArea
      ) {
        bestArea = f.area
        bestId = f.id
      }
    }
    if (bestId) mapping.set(node.id, bestId)
  }

  return mapping
}

/**
 * Sugiyama-grade cycle-safe layered layout engine:
 * - Greedy Feedback Arc Set cycle breaking preserves dominant flow direction.
 * - Virtual dummy nodes untangle multi-layer skip edges.
 * - 12-pass alternating barycenter/median crossing reduction + transpose swaps.
 * - Dynamic edge-label-aware inter-layer gaps eliminate label & bend crowding.
 * - Iterative neighbor-aligned coordinate assignment keeps chains straight.
 * - In multi-frame mode (`preserveFrames` with 2+ populated frames), tidies nodes
 *   *inside* each frame using cross-frame neighbor hints, re-fits frames snugly with
 *   generous padding, guarantees frame title-tab clearance, and arranges frames
 *   using the inter-frame DAG.
 */
export function computeLayeredLayout<TNode extends GraphNodeLike, TEdge extends GraphEdgeLike>(
  nodes: readonly TNode[],
  edges: readonly TEdge[],
  options?: LayeredLayoutOptions
): { nodes: TNode[]; edges: TEdge[] } {
  if (nodes.length === 0) return { nodes: [...nodes], edges: [...edges] }

  const requestedDir = options?.direction ?? 'TB'
  const subsetIds = options?.subsetIds
  const colGap = options?.colGap ?? 116
  const rowGap = options?.rowGap ?? 78
  const componentGap = options?.componentGap ?? 120
  const frameGap = options?.frameGap ?? 112
  const sizeMap = options?.sizeMap ?? AI_DEFAULT_NODE_SIZES
  const anchorMode = options?.anchorMode ?? 'origin-or-subset'
  const refitFrames = options?.refitFrames ?? true
  const preserveFrames = options?.preserveFrames ?? false

  const candidates = nodes.filter((n) => {
    if (isLayoutStaticNode(n)) return false
    if (subsetIds && subsetIds.size > 0 && !subsetIds.has(n.id)) return false
    return true
  })

  if (candidates.length === 0) return { nodes: [...nodes], edges: [...edges] }

  const candidateIds = new Set(candidates.map((n) => n.id))
  const isSubsetLayout =
    Boolean(subsetIds && subsetIds.size > 0) &&
    candidates.length < nodes.filter((n) => !isLayoutStaticNode(n)).length
  const useCandidateAnchor = anchorMode === 'candidates' || isSubsetLayout

  const unlockedFrames = nodes.filter((n) => readShape(n) === 'frame' && !n.data?.locked)
  const frameEnclosedMap = new Map<string, Set<string>>()
  if (refitFrames || preserveFrames) {
    for (const f of unlockedFrames) {
      const enclosed = findEnclosedChildIds(f, nodes, sizeMap)
      if (enclosed.length > 0) {
        frameEnclosedMap.set(f.id, new Set(enclosed))
      }
    }
  }

  // Multi-frame cluster-aware Sugiyama mode
  if (preserveFrames && !isSubsetLayout && unlockedFrames.length >= 2) {
    const nodeToFrame = mapNodesToSmallestFrame(unlockedFrames, candidates, sizeMap)
    const frameGroups = new Map<string, TNode[]>()
    const unframed: TNode[] = []

    for (const c of candidates) {
      const fId = nodeToFrame.get(c.id)
      if (fId) {
        const list = frameGroups.get(fId) ?? []
        list.push(c)
        frameGroups.set(fId, list)
      } else {
        unframed.push(c)
      }
    }

    if (frameGroups.size >= 2) {
      const activeFrames = unlockedFrames.filter((f) => frameGroups.has(f.id))
      // Build inter-frame DAG edges (preserving representative label width for gap sizing)
      const frameEdgeMap = new Map<string, { id: string; source: string; target: string; data: { label: string } }>()
      for (const e of edges) {
        const sf = nodeToFrame.get(e.source)
        const tf = nodeToFrame.get(e.target)
        if (!sf || !tf || sf === tf) continue
        const key = `${sf}->${tf}`
        const lbl = readEdgeLabel(e)
        const prev = frameEdgeMap.get(key)
        if (!prev) {
          frameEdgeMap.set(key, { id: `fe-${key}`, source: sf, target: tf, data: { label: lbl } })
        } else if (lbl.length > prev.data.label.length) {
          prev.data.label = lbl
        }
      }
      const frameEdges = Array.from(frameEdgeMap.values())

      const frameOrientation: 'TB' | 'LR' =
        requestedDir === 'auto'
          ? detectOrientation(activeFrames, frameEdges, sizeMap)
          : requestedDir
      const anchorX = Math.min(...activeFrames.map((f) => getNodeBox(f, sizeMap).x))
      const anchorY = Math.min(...activeFrames.map((f) => getNodeBox(f, sizeMap).y))
      const fitPadX = options?.frameFitOptions?.padding ?? 48
      const fitPadTop =
        (options?.frameFitOptions?.padding ?? 48) +
        (options?.frameFitOptions?.topExtra ?? 16)
      const fitPadBottom = options?.frameFitOptions?.padding ?? 42

      // Initial cross-axis hints from connected nodes' existing positions in sibling frames
      const crossPosOf = (n: GraphNodeLike) => {
        const c = getBoxCenter(getNodeBox(n, sizeMap))
        return frameOrientation === 'TB' ? c.cx : c.cy
      }
      const candidateById = new Map(candidates.map((n) => [n.id, n]))
      const buildExternalHints = (
        worldPosOverride?: Map<string, { x: number; y: number }>
      ): Map<string, number> => {
        const hints = new Map<string, number>()
        const crossAt = (n: GraphNodeLike) => {
          const override = worldPosOverride?.get(n.id)
          if (override) {
            const box = getNodeBox(n, sizeMap)
            return frameOrientation === 'TB'
              ? override.x + box.width / 2
              : override.y + box.height / 2
          }
          return crossPosOf(n)
        }
        const sumMap = new Map<string, { sum: number; count: number }>()
        const add = (id: string, val: number) => {
          const entry = sumMap.get(id) ?? { sum: 0, count: 0 }
          entry.sum += val
          entry.count += 1
          sumMap.set(id, entry)
        }
        for (const e of edges) {
          const sf = nodeToFrame.get(e.source)
          const tf = nodeToFrame.get(e.target)
          if (!sf || !tf || sf === tf) continue
          const sn = candidateById.get(e.source)
          const tn = candidateById.get(e.target)
          if (!sn || !tn) continue
          add(sn.id, crossAt(tn))
          add(tn.id, crossAt(sn))
        }
        for (const [id, entry] of sumMap.entries()) {
          hints.set(id, entry.sum / entry.count)
        }
        return hints
      }

      const initialHints = buildExternalHints()

      // First pass: lay out nodes inside each frame with generous spacing
      const frameBlocks = new Map<string, { block: PositionedBlock; width: number; height: number }>()
      const innerColGap = Math.max(88, Math.round(colGap * 0.85))
      const innerRowGap = Math.max(64, Math.round(rowGap * 0.85))

      for (const f of activeFrames) {
        const children = frameGroups.get(f.id)!
        const innerDir: 'TB' | 'LR' =
          children.length >= 2
            ? frameOrientation === 'TB'
              ? 'LR'
              : detectOrientation(children, edges, sizeMap)
            : 'LR'
        const block = layoutNodeGroup(
          children,
          edges,
          innerDir,
          innerColGap,
          innerRowGap,
          Math.max(88, innerColGap),
          sizeMap,
          initialHints
        )
        const frameW = Math.max(240, Math.round(block.width + fitPadX * 2))
        const frameH = Math.max(150, Math.round(block.height + fitPadTop + fitPadBottom))
        frameBlocks.set(f.id, { block, width: frameW, height: frameH })
      }

      // Arrange frames themselves using full Sugiyama DAG layout with guaranteed tab clearance
      const syntheticFrameNodes: GraphNodeLike[] = activeFrames.map((f) => {
        const meta = frameBlocks.get(f.id)!
        return {
          id: f.id,
          position: f.position,
          width: meta.width,
          height: meta.height,
          data: { shape: 'rectangle' },
        }
      })

      const frameColGap = Math.max(96, frameGap)
      const frameRowGap = Math.max(FRAME_TITLE_TAB_HEIGHT + 84, frameGap)
      const frameLayout = layoutNodeGroup(
        syntheticFrameNodes,
        frameEdges,
        frameOrientation,
        frameColGap,
        frameRowGap,
        frameColGap,
        sizeMap
      )

      const positioned = new Map<string, { x: number; y: number }>()
      const resizedFrames = new Map<string, { x: number; y: number; width: number; height: number }>()

      for (const f of activeFrames) {
        const meta = frameBlocks.get(f.id)!
        const fPos = frameLayout.positions.get(f.id) ?? { x: 0, y: 0 }
        const fx = Math.round(anchorX + fPos.x)
        const fy = Math.round(anchorY + fPos.y)
        resizedFrames.set(f.id, { x: fx, y: fy, width: meta.width, height: meta.height })
        for (const [childId, cPos] of meta.block.positions.entries()) {
          positioned.set(childId, {
            x: Math.round(fx + fitPadX + cPos.x),
            y: Math.round(fy + fitPadTop + cPos.y),
          })
        }
      }

      // Second refinement pass: re-order children inside each frame using the *final*
      // world coordinates of their connected nodes in sibling frames to slash crossings!
      const refinedHints = buildExternalHints(positioned)
      for (const f of activeFrames) {
        const children = frameGroups.get(f.id)!
        if (children.length < 2) continue
        const meta = frameBlocks.get(f.id)!
        const rf = resizedFrames.get(f.id)!
        const innerDir = meta.block.direction
        const refinedBlock = layoutNodeGroup(
          children,
          edges,
          innerDir,
          innerColGap,
          innerRowGap,
          Math.max(88, innerColGap),
          sizeMap,
          refinedHints
        )
        const newW = Math.max(rf.width, Math.round(refinedBlock.width + fitPadX * 2))
        const newH = Math.max(rf.height, Math.round(refinedBlock.height + fitPadTop + fitPadBottom))
        const shiftX = Math.round((newW - refinedBlock.width) / 2)
        const shiftY = Math.round(fitPadTop + (newH - fitPadTop - fitPadBottom - refinedBlock.height) / 2)
        if (newW === rf.width && newH === rf.height) {
          for (const [childId, cPos] of refinedBlock.positions.entries()) {
            positioned.set(childId, {
              x: Math.round(rf.x + shiftX + cPos.x),
              y: Math.round(rf.y + shiftY + cPos.y),
            })
          }
        }
      }

      if (unframed.length > 0) {
        const unframedDir: 'TB' | 'LR' =
          requestedDir === 'auto' ? detectOrientation(unframed, edges, sizeMap) : requestedDir
        const unframedBlock = layoutNodeGroup(
          unframed,
          edges,
          unframedDir,
          colGap,
          rowGap,
          componentGap,
          sizeMap
        )
        const baseY = Math.round(anchorY + frameLayout.height + frameRowGap)
        for (const [id, pos] of unframedBlock.positions.entries()) {
          positioned.set(id, { x: Math.round(anchorX + pos.x), y: Math.round(baseY + pos.y) })
        }
      }

      const nextNodes: TNode[] = nodes.map((n) => {
        const rf = resizedFrames.get(n.id)
        if (rf) {
          const existingStyle =
            n.style && typeof n.style === 'object' && !Array.isArray(n.style)
              ? (n.style as Record<string, unknown>)
              : undefined
          return {
            ...n,
            position: { x: rf.x, y: rf.y },
            width: rf.width,
            height: rf.height,
            style: { ...existingStyle, width: rf.width, height: rf.height },
          }
        }
        const p = positioned.get(n.id)
        return p ? { ...n, position: p } : n
      })

      const nodeById = new Map(nextNodes.map((n) => [n.id, n]))
      const nextEdges: TEdge[] = edges.map((e) => {
        if (!candidateIds.has(e.source) || !candidateIds.has(e.target)) return e
        const src = nodeById.get(e.source)
        const tgt = nodeById.get(e.target)
        if (!src || !tgt) return e
        const sf = nodeToFrame.get(e.source)
        const tf = nodeToFrame.get(e.target)
        const sMeta = sf ? frameBlocks.get(sf)?.block : undefined
        const crossAvg =
          frameOrientation === 'TB'
            ? anchorX + frameLayout.width / 2
            : anchorY + frameLayout.height / 2
        if (sf && tf && sf === tf && sMeta) {
          const handles = resolveFlowAwareHandles(
            src,
            tgt,
            sMeta.direction,
            sMeta.levels,
            sMeta.backEdges,
            sizeMap,
            crossAvg
          )
          return { ...e, ...handles }
        }
        const handles = resolveFlowAwareHandles(
          src,
          tgt,
          frameOrientation,
          frameLayout.levels,
          frameLayout.backEdges,
          sizeMap,
          crossAvg
        )
        return { ...e, ...handles }
      })

      return { nodes: nextNodes, edges: nextEdges }
    }
  }

  // Standard single-plane Sugiyama layout (connected components + isolated 2D grid)
  const direction: 'TB' | 'LR' =
    requestedDir === 'auto' ? detectOrientation(candidates, edges, sizeMap) : requestedDir
  const anchorX = useCandidateAnchor
    ? Math.min(...candidates.map((n) => clampCoordinate(n.position?.x, 100)))
    : 100
  const anchorY = useCandidateAnchor
    ? Math.min(...candidates.map((n) => clampCoordinate(n.position?.y, 100)))
    : 100

  const groupBlock = layoutNodeGroup(
    candidates,
    edges,
    direction,
    colGap,
    rowGap,
    componentGap,
    sizeMap
  )
  const positioned = new Map<string, { x: number; y: number }>()
  for (const [id, pos] of groupBlock.positions.entries()) {
    positioned.set(id, {
      x: Math.round(anchorX + pos.x),
      y: Math.round(anchorY + pos.y),
    })
  }

  let nextNodes: TNode[] = nodes.map((n) => {
    const nextPos = positioned.get(n.id)
    return nextPos ? { ...n, position: nextPos } : n
  })

  if (refitFrames && frameEnclosedMap.size > 0) {
    const fitOpts = options?.frameFitOptions ?? { sizeMap }
    nextNodes = nextNodes.map((n) => {
      const childSet = frameEnclosedMap.get(n.id)
      return childSet ? fitFrameAroundNodeIds(n, childSet, nextNodes, fitOpts) : n
    })
  }

  const nodeById = new Map(nextNodes.map((n) => [n.id, n]))
  const crossAvg =
    direction === 'TB' ? anchorX + groupBlock.width / 2 : anchorY + groupBlock.height / 2
  const nextEdges: TEdge[] = edges.map((e) => {
    if (!candidateIds.has(e.source) || !candidateIds.has(e.target)) return e
    const src = nodeById.get(e.source)
    const tgt = nodeById.get(e.target)
    if (!src || !tgt) return e
    const handles = resolveFlowAwareHandles(
      src,
      tgt,
      direction,
      groupBlock.levels,
      groupBlock.backEdges,
      sizeMap,
      crossAvg
    )
    return { ...e, ...handles }
  })

  return { nodes: nextNodes, edges: nextEdges }
}
