import { MarkerType } from '@xyflow/react'
import { getNodeTypeForShape } from '@/convex/lib/canvasGraph'
import {
  CanvasEdge,
  CanvasNode,
  NODE_COLORS,
  NODE_SHAPES,
  NodeColorKey,
  NodeShape,
} from '@/lib/canvas/types'

export type TemplateComplexity = 'starter' | 'intermediate' | 'advanced'

export interface CanvasTemplate {
  id: string
  slug: string
  name: string
  category: string
  description: string
  useCase: string
  tags: string[]
  complexity: TemplateComplexity
  featured?: boolean
  order?: number
  nodeCount?: number
  edgeCount?: number
  nodes: CanvasNode[]
  edges: CanvasEdge[]
}

export const VALID_HANDLE_IDS = new Set([
  'top-source',
  'right-source',
  'bottom-source',
  'left-source',
  'top-target',
  'right-target',
  'bottom-target',
  'left-target',
])

const VALID_SHAPES = new Set<string>(NODE_SHAPES)
const VALID_COLORS = new Set<string>(Object.keys(NODE_COLORS))
const VALID_COMPLEXITIES = new Set<TemplateComplexity>(['starter', 'intermediate', 'advanced'])

/**
 * Validates and normalizes a raw template JSON payload (from disk or database).
 * Throws an explicit Error if required metadata, node/edge references, or visual
 * constraints are violated.
 */
export function validateTemplatePayload(raw: unknown, sourceName = 'template'): CanvasTemplate {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`${sourceName}: template must be a JSON object`)
  }

  const obj = raw as Record<string, unknown>
  const slug =
    typeof obj.slug === 'string' && obj.slug.trim()
      ? obj.slug.trim()
      : typeof obj.id === 'string'
        ? obj.id.trim()
        : ''
  const name = typeof obj.name === 'string' ? obj.name.trim() : ''
  const category = typeof obj.category === 'string' ? obj.category.trim() : ''
  const description = typeof obj.description === 'string' ? obj.description.trim() : ''
  const useCase = typeof obj.useCase === 'string' ? obj.useCase.trim() : description
  const complexity = (
    typeof obj.complexity === 'string' ? obj.complexity.trim() : 'intermediate'
  ) as TemplateComplexity

  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`${sourceName}: invalid or missing slug "${slug}"`)
  }
  if (!name) throw new Error(`${sourceName}: missing name`)
  if (!category) throw new Error(`${sourceName}: missing category`)
  if (!description) throw new Error(`${sourceName}: missing description`)
  if (!VALID_COMPLEXITIES.has(complexity)) {
    throw new Error(`${sourceName}: invalid complexity "${complexity}"`)
  }

  const tags = Array.isArray(obj.tags)
    ? Array.from(
        new Set(
          obj.tags
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
            .map((t) => t.trim().toLowerCase())
        )
      )
    : []
  if (tags.length === 0) {
    throw new Error(`${sourceName}: must include at least one tag`)
  }

  if (!Array.isArray(obj.nodes) || obj.nodes.length === 0) {
    throw new Error(`${sourceName}: must contain at least one node`)
  }
  if (!Array.isArray(obj.edges) || obj.edges.length === 0) {
    throw new Error(`${sourceName}: must contain at least one edge`)
  }

  const seenNodeIds = new Set<string>()
  const nodes: CanvasNode[] = obj.nodes.map((rawNode, index) => {
    if (!rawNode || typeof rawNode !== 'object') {
      throw new Error(`${sourceName}: node[${index}] must be an object`)
    }
    const n = rawNode as Record<string, unknown>
    const id = typeof n.id === 'string' ? n.id.trim() : ''
    if (!id) throw new Error(`${sourceName}: node[${index}] missing id`)
    if (seenNodeIds.has(id)) throw new Error(`${sourceName}: duplicate node id "${id}"`)
    seenNodeIds.add(id)

    const pos = n.position as Record<string, unknown> | undefined
    if (
      !pos ||
      typeof pos.x !== 'number' ||
      typeof pos.y !== 'number' ||
      !Number.isFinite(pos.x) ||
      !Number.isFinite(pos.y)
    ) {
      throw new Error(`${sourceName}: node "${id}" has invalid position`)
    }

    const data = n.data as Record<string, unknown> | undefined
    if (!data || typeof data.label !== 'string' || !data.label.trim()) {
      throw new Error(`${sourceName}: node "${id}" missing label`)
    }

    const shape = typeof data.shape === 'string' ? data.shape : ''
    if (!VALID_SHAPES.has(shape)) {
      throw new Error(`${sourceName}: node "${id}" has invalid shape "${shape}"`)
    }

    const color = typeof data.color === 'string' ? data.color : ''
    if (!VALID_COLORS.has(color)) {
      throw new Error(`${sourceName}: node "${id}" has invalid color "${color}"`)
    }

    const style = n.style as Record<string, unknown> | undefined
    const width =
      typeof n.width === 'number'
        ? n.width
        : typeof style?.width === 'number'
          ? style.width
          : undefined
    const height =
      typeof n.height === 'number'
        ? n.height
        : typeof style?.height === 'number'
          ? style.height
          : undefined
    const zIndex =
      typeof n.zIndex === 'number' && Number.isFinite(n.zIndex)
        ? n.zIndex
        : shape === 'frame'
          ? -10
          : undefined
    const nodeType =
      typeof n.type === 'string' && n.type.trim() ? n.type.trim() : getNodeTypeForShape(shape)

    return {
      id,
      type: nodeType,
      position: { x: pos.x, y: pos.y },
      ...(zIndex !== undefined ? { zIndex } : {}),
      ...(width ? { width } : {}),
      ...(height ? { height } : {}),
      data: {
        label: data.label.trim(),
        shape: shape as NodeShape,
        color: color as NodeColorKey,
        ...(typeof data.fontSize === 'string'
          ? { fontSize: data.fontSize as CanvasNode['data']['fontSize'] }
          : {}),
        ...(typeof data.textAlign === 'string'
          ? { textAlign: data.textAlign as CanvasNode['data']['textAlign'] }
          : {}),
        ...(typeof data.borderStyle === 'string'
          ? { borderStyle: data.borderStyle as CanvasNode['data']['borderStyle'] }
          : {}),
        ...(typeof data.fillStyle === 'string'
          ? { fillStyle: data.fillStyle as CanvasNode['data']['fillStyle'] }
          : {}),
        ...(typeof data.roughness === 'number'
          ? { roughness: data.roughness as CanvasNode['data']['roughness'] }
          : {}),
        ...(typeof data.roundness === 'string'
          ? { roundness: data.roundness as CanvasNode['data']['roundness'] }
          : {}),
        ...(typeof data.opacity === 'number' ? { opacity: data.opacity } : {}),
        ...(typeof data.strokeColor === 'string' ? { strokeColor: data.strokeColor } : {}),
        ...(typeof data.strokeWidth === 'number' ? { strokeWidth: data.strokeWidth } : {}),
        ...(typeof data.seed === 'number' ? { seed: data.seed } : {}),
        ...(typeof data.locked === 'boolean' ? { locked: data.locked } : {}),
      },
      ...(width && height ? { style: { width, height } } : {}),
    }
  })

  const seenEdgeIds = new Set<string>()
  const edges: CanvasEdge[] = obj.edges.map((rawEdge, index) => {
    if (!rawEdge || typeof rawEdge !== 'object') {
      throw new Error(`${sourceName}: edge[${index}] must be an object`)
    }
    const e = rawEdge as Record<string, unknown>
    const id = typeof e.id === 'string' ? e.id.trim() : ''
    if (!id) throw new Error(`${sourceName}: edge[${index}] missing id`)
    if (seenEdgeIds.has(id)) throw new Error(`${sourceName}: duplicate edge id "${id}"`)
    seenEdgeIds.add(id)

    const source = typeof e.source === 'string' ? e.source.trim() : ''
    const target = typeof e.target === 'string' ? e.target.trim() : ''
    if (!seenNodeIds.has(source)) {
      throw new Error(`${sourceName}: edge "${id}" source "${source}" does not match any node`)
    }
    if (!seenNodeIds.has(target)) {
      throw new Error(`${sourceName}: edge "${id}" target "${target}" does not match any node`)
    }
    if (source === target) {
      throw new Error(`${sourceName}: edge "${id}" cannot self-loop`)
    }

    const sourceHandle = typeof e.sourceHandle === 'string' ? e.sourceHandle : 'bottom-source'
    const targetHandle = typeof e.targetHandle === 'string' ? e.targetHandle : 'top-target'
    if (!VALID_HANDLE_IDS.has(sourceHandle) || !sourceHandle.endsWith('-source')) {
      throw new Error(`${sourceName}: edge "${id}" has invalid sourceHandle "${sourceHandle}"`)
    }
    if (!VALID_HANDLE_IDS.has(targetHandle) || !targetHandle.endsWith('-target')) {
      throw new Error(`${sourceName}: edge "${id}" has invalid targetHandle "${targetHandle}"`)
    }

    const data = (e.data && typeof e.data === 'object' ? e.data : {}) as Record<string, unknown>
    const arrowType = typeof data.arrowType === 'string' ? data.arrowType : undefined
    const markerEndObj =
      e.markerEnd && typeof e.markerEnd === 'object'
        ? (e.markerEnd as Record<string, unknown>)
        : null
    const omitMarkerEnd = arrowType === 'none' || arrowType === 'open' || arrowType === 'dot'

    return {
      id,
      source,
      target,
      sourceHandle,
      targetHandle,
      type: typeof e.type === 'string' && e.type.trim() ? e.type : 'canvasEdge',
      ...(omitMarkerEnd
        ? {}
        : {
            markerEnd: {
              type: (typeof markerEndObj?.type === 'string'
                ? markerEndObj.type
                : MarkerType.ArrowClosed) as MarkerType,
            },
          }),
      data: {
        label: typeof data.label === 'string' ? data.label : '',
        ...(typeof data.lineStyle === 'string' ? { lineStyle: data.lineStyle } : {}),
        ...(typeof data.lineType === 'string' ? { lineType: data.lineType } : {}),
        ...(arrowType ? { arrowType } : {}),
        ...(typeof data.strokeColor === 'string' ? { strokeColor: data.strokeColor } : {}),
        ...(typeof data.strokeWidth === 'number' ? { strokeWidth: data.strokeWidth } : {}),
        ...(typeof data.animated === 'boolean' ? { animated: data.animated } : {}),
      },
    }
  })

  return {
    id: slug,
    slug,
    name,
    category,
    description,
    useCase,
    tags,
    complexity,
    featured: Boolean(obj.featured),
    order: typeof obj.order === 'number' ? obj.order : 999,
    nodeCount: nodes.length,
    edgeCount: edges.length,
    nodes,
    edges,
  }
}

/**
 * Checks whether any two sibling nodes in a template have overlapping bounding boxes.
 * Frames are allowed to enclose foreground nodes, while non-frame nodes are checked
 * against each other and frames are checked against other frames.
 */
export function findOverlappingNodes(nodes: CanvasNode[], minGap = 12): string[] {
  const collisions: string[] = []
  const boxes = nodes
    .filter((n) => n.data?.shape !== 'freehand')
    .map((n) => {
      const shape = n.data?.shape || 'rectangle'
      const w =
        typeof n.width === 'number'
          ? n.width
          : typeof n.style?.width === 'number'
            ? n.style.width
            : shape === 'frame'
              ? 420
              : 160
      const h =
        typeof n.height === 'number'
          ? n.height
          : typeof n.style?.height === 'number'
            ? n.style.height
            : shape === 'frame'
              ? 280
              : 64
      return {
        id: n.id,
        isFrame: shape === 'frame',
        x1: n.position.x,
        y1: n.position.y,
        x2: n.position.x + w,
        y2: n.position.y + h,
      }
    })

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]
      const b = boxes[j]
      if (a.isFrame !== b.isFrame) continue
      const overlapX = a.x1 < b.x2 + minGap && a.x2 + minGap > b.x1
      const overlapY = a.y1 < b.y2 + minGap && a.y2 + minGap > b.y1
      if (overlapX && overlapY) {
        collisions.push(`${a.id} overlaps ${b.id}`)
      }
    }
  }

  return collisions
}
