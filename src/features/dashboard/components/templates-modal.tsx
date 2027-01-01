'use client'

import React, { useState, useMemo, useRef, useEffect, useId } from 'react'
import { useConvex, useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EditorButton } from '@/components/ui/editor-button'
import { Skeleton } from '@/components/layouts/loading-skeleton'
import { BightScrollArea } from '@/components/ui/bight-scroll-area'
import { BightEmptySearch } from '@/components/illustrations'
import type { CanvasTemplate, TemplateComplexity } from '@/lib/templates'
import { NODE_COLORS, NodeShape } from '@/lib/canvas/types'
import { cn } from '@/lib/utils'
import {
  AlertTriangle,
  ChevronLeft,
  Eye,
  LayoutTemplate,
  Maximize2,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'

const COMPLEXITY_LABELS: Record<TemplateComplexity, string> = {
  starter: 'Starter',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
}

interface NodeBox {
  x: number
  y: number
  w: number
  h: number
  cx: number
  cy: number
}

function getHandleAnchor(
  box: NodeBox,
  handle?: string
): { x: number; y: number; dir: 'top' | 'right' | 'bottom' | 'left' } {
  if (handle?.startsWith('top')) return { x: box.cx, y: box.y, dir: 'top' }
  if (handle?.startsWith('right')) return { x: box.x + box.w, y: box.cy, dir: 'right' }
  if (handle?.startsWith('bottom')) return { x: box.cx, y: box.y + box.h, dir: 'bottom' }
  if (handle?.startsWith('left')) return { x: box.x, y: box.cy, dir: 'left' }
  return { x: box.cx, y: box.cy, dir: 'bottom' }
}

function buildCurvedEdgePath(
  from: NodeBox,
  to: NodeBox,
  sourceHandle?: string,
  targetHandle?: string
): { d: string; midX: number; midY: number } {
  const start = getHandleAnchor(from, sourceHandle || 'bottom-source')
  const end = getHandleAnchor(to, targetHandle || 'top-target')

  const dx = Math.abs(end.x - start.x)
  const dy = Math.abs(end.y - start.y)
  const offset = Math.max(Math.min(Math.max(dx, dy) * 0.45, 72), 28)

  const dirVec = (dir: 'top' | 'right' | 'bottom' | 'left') => {
    if (dir === 'top') return { x: 0, y: -1 }
    if (dir === 'right') return { x: 1, y: 0 }
    if (dir === 'bottom') return { x: 0, y: 1 }
    return { x: -1, y: 0 }
  }

  const sv = dirVec(start.dir)
  const ev = dirVec(end.dir)
  const c1x = start.x + sv.x * offset
  const c1y = start.y + sv.y * offset
  const c2x = end.x + ev.x * offset
  const c2y = end.y + ev.y * offset

  const midX = 0.125 * start.x + 0.375 * c1x + 0.375 * c2x + 0.125 * end.x
  const midY = 0.125 * start.y + 0.375 * c1y + 0.375 * c2y + 0.125 * end.y

  return {
    d: `M ${start.x} ${start.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${end.x} ${end.y}`,
    midX,
    midY,
  }
}

function computeDiagramLayout(nodes: CanvasTemplate['nodes'], padding = 48) {
  if (!nodes || nodes.length === 0) {
    return {
      minX: 0,
      minY: 0,
      boxW: 100,
      boxH: 100,
      viewBox: '0 0 100 100',
      nodePositions: new Map<string, NodeBox>(),
    }
  }

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity

  const positions = new Map<string, NodeBox>()

  nodes.forEach((n) => {
    const isFrame = n.data?.shape === 'frame'
    const w =
      typeof n.width === 'number'
        ? n.width
        : (n.style?.width as number) || (isFrame ? 420 : 160)
    const h =
      typeof n.height === 'number'
        ? n.height
        : (n.style?.height as number) || (isFrame ? 280 : 64)
    const x = n.position.x
    const y = n.position.y

    if (x < minX) minX = x
    if (y < minY) minY = y
    if (x + w > maxX) maxX = x + w
    if (y + h > maxY) maxY = y + h

    positions.set(n.id, {
      x,
      y,
      w,
      h,
      cx: x + w / 2,
      cy: y + h / 2,
    })
  })

  const boxX = minX - padding
  const boxY = minY - padding
  const boxW = Math.max(maxX - minX + padding * 2, 120)
  const boxH = Math.max(maxY - minY + padding * 2, 120)

  return {
    minX: boxX,
    minY: boxY,
    boxW,
    boxH,
    viewBox: `${boxX} ${boxY} ${boxW} ${boxH}`,
    nodePositions: positions,
  }
}

interface DiagramSvgProps {
  template: CanvasTemplate
  detailed?: boolean
  svgIdPrefix: string
}

function DiagramSvg({ template, detailed = false, svgIdPrefix }: DiagramSvgProps) {
  const { nodes, edges } = template
  const { viewBox, nodePositions } = useMemo(
    () => computeDiagramLayout(nodes, detailed ? 72 : 48),
    [nodes, detailed]
  )

  const arrowId = `${svgIdPrefix}-arrow-${template.slug}`
  const openArrowId = `${svgIdPrefix}-open-${template.slug}`
  const dotMarkerId = `${svgIdPrefix}-dot-${template.slug}`

  const sortedFrames = useMemo(
    () =>
      nodes
        .filter((n) => n.data?.shape === 'frame')
        .sort((a, b) => (a.zIndex ?? -10) - (b.zIndex ?? -10)),
    [nodes]
  )
  const foregroundNodes = useMemo(
    () =>
      nodes
        .filter((n) => n.data?.shape !== 'frame' && n.data?.shape !== 'freehand')
        .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0)),
    [nodes]
  )

  const renderFrame = (node: (typeof nodes)[0]) => {
    const pos = nodePositions.get(node.id)
    if (!pos) return null
    const { x, y, w, h } = pos
    const colorKey = node.data?.color || 'default'
    const colors = NODE_COLORS[colorKey] || NODE_COLORS.default
    const rawLabel = node.data?.label || 'Layer'
    const tabWidth = Math.min(w - 16, Math.max(68, rawLabel.length * 6.8 + 20))
    const borderStyle = node.data?.borderStyle || 'dashed'
    const dashArray =
      borderStyle === 'dotted' ? '2 5' : borderStyle === 'solid' ? undefined : '7 5'

    return (
      <g key={node.id}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={10}
          ry={10}
          fill={`${colors.fill}38`}
          stroke={colors.stroke}
          strokeOpacity={0.48}
          strokeWidth={detailed ? '1.5' : '1.4'}
          strokeDasharray={dashArray}
        />
        {detailed && (
          <g>
            <rect
              x={x}
              y={y - 21}
              width={tabWidth}
              height={21}
              rx={5}
              fill="var(--bg-surface)"
              stroke={colors.stroke}
              strokeOpacity={0.42}
              strokeWidth="1"
            />
            <text
              x={x + 10}
              y={y - 7}
              fill={colors.text}
              fontSize="10.5"
              fontWeight="600"
              className="select-none pointer-events-none font-mono"
            >
              {rawLabel}
            </text>
          </g>
        )}
      </g>
    )
  }

  const renderShape = (node: (typeof nodes)[0]) => {
    const pos = nodePositions.get(node.id)
    if (!pos) return null
    const { x, y, w, h, cx, cy } = pos
    const colorKey = node.data?.color || 'default'
    const colors = NODE_COLORS[colorKey] || NODE_COLORS.default
    const shape = (node.data?.shape || 'rectangle') as NodeShape
    const rawLabel = node.data?.label || ''
    const maxChars = detailed ? 26 : 19
    const displayLabel =
      rawLabel.length > maxChars ? `${rawLabel.slice(0, maxChars - 1)}…` : rawLabel
    const fontSize = detailed ? '12' : '11'
    const strokeColor = colors.stroke || 'rgba(229, 229, 229, 0.28)'

    if (shape === 'text') {
      if (!detailed) return null
      return (
        <text
          key={node.id}
          x={cx}
          y={cy + 4}
          fill={colorKey === 'default' ? 'var(--text-muted)' : colors.text}
          fontSize="11.5"
          fontWeight="500"
          textAnchor="middle"
          className="select-none pointer-events-none font-sans"
        >
          {rawLabel}
        </text>
      )
    }

    switch (shape) {
      case 'circle': {
        const r = Math.min(w, h) / 2
        return (
          <g key={node.id}>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill={colors.fill}
              stroke={strokeColor}
              strokeOpacity={0.85}
              strokeWidth="1.6"
            />
            <text
              x={cx}
              y={cy + 4}
              fill={colors.text}
              fontSize={fontSize}
              fontWeight="600"
              textAnchor="middle"
              className="select-none pointer-events-none font-sans"
            >
              {displayLabel}
            </text>
          </g>
        )
      }
      case 'pill': {
        return (
          <g key={node.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={h / 2}
              ry={h / 2}
              fill={colors.fill}
              stroke={strokeColor}
              strokeOpacity={0.85}
              strokeWidth="1.6"
            />
            <text
              x={cx}
              y={cy + 4}
              fill={colors.text}
              fontSize={fontSize}
              fontWeight="600"
              textAnchor="middle"
              className="select-none pointer-events-none font-sans"
            >
              {displayLabel}
            </text>
          </g>
        )
      }
      case 'diamond': {
        const points = `${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}`
        return (
          <g key={node.id}>
            <polygon
              points={points}
              fill={colors.fill}
              stroke={strokeColor}
              strokeOpacity={0.85}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <text
              x={cx}
              y={cy + 4}
              fill={colors.text}
              fontSize={detailed ? '11' : '10.5'}
              fontWeight="600"
              textAnchor="middle"
              className="select-none pointer-events-none font-sans"
            >
              {displayLabel.split('\n')[0] || ''}
            </text>
          </g>
        )
      }
      case 'cylinder': {
        const ry = 10
        return (
          <g key={node.id}>
            <path
              d={`M ${x} ${y + ry} A ${w / 2} ${ry} 0 0 0 ${x + w} ${y + ry} v ${h - 2 * ry} A ${w / 2} ${ry} 0 0 1 ${x} ${y + h - ry} Z`}
              fill={colors.fill}
              stroke={strokeColor}
              strokeOpacity={0.85}
              strokeWidth="1.6"
            />
            <ellipse
              cx={cx}
              cy={y + ry}
              rx={w / 2}
              ry={ry}
              fill={colors.fill}
              stroke={strokeColor}
              strokeOpacity={0.85}
              strokeWidth="1.4"
            />
            <text
              x={cx}
              y={cy + 6}
              fill={colors.text}
              fontSize={fontSize}
              fontWeight="600"
              textAnchor="middle"
              className="select-none pointer-events-none font-sans"
            >
              {displayLabel}
            </text>
          </g>
        )
      }
      case 'hexagon': {
        const offset = w * 0.16
        const pts = `${x + offset},${y} ${x + w - offset},${y} ${x + w},${cy} ${x + w - offset},${y + h} ${x + offset},${y + h} ${x},${cy}`
        return (
          <g key={node.id}>
            <polygon
              points={pts}
              fill={colors.fill}
              stroke={strokeColor}
              strokeOpacity={0.85}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <text
              x={cx}
              y={cy + 4}
              fill={colors.text}
              fontSize={fontSize}
              fontWeight="600"
              textAnchor="middle"
              className="select-none pointer-events-none font-sans"
            >
              {displayLabel}
            </text>
          </g>
        )
      }
      case 'rectangle':
      default: {
        return (
          <g key={node.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx="10"
              ry="10"
              fill={colors.fill}
              stroke={strokeColor}
              strokeOpacity={0.85}
              strokeWidth="1.6"
            />
            <text
              x={cx}
              y={cy + 4}
              fill={colors.text}
              fontSize={fontSize}
              fontWeight="600"
              textAnchor="middle"
              className="select-none pointer-events-none font-sans"
            >
              {displayLabel}
            </text>
          </g>
        )
      }
    }
  }

  return (
    <svg viewBox={viewBox} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="rgba(229, 229, 229, 0.58)" />
        </marker>
        <marker
          id={openArrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <polyline
            points="1 1.5, 8.5 5, 1 8.5"
            fill="none"
            stroke="rgba(229, 229, 229, 0.58)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </marker>
        <marker
          id={dotMarkerId}
          viewBox="0 0 8 8"
          refX="4"
          refY="4"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <circle cx="4" cy="4" r="2.8" fill="rgba(229, 229, 229, 0.62)" />
        </marker>
      </defs>

      {/* Background frames always render first */}
      {sortedFrames.map((frame) => renderFrame(frame))}

      {edges.map((edge) => {
        const from = nodePositions.get(edge.source)
        const to = nodePositions.get(edge.target)
        if (!from || !to) return null

        const { d, midX, midY } = buildCurvedEdgePath(
          from,
          to,
          edge.sourceHandle ?? undefined,
          edge.targetHandle ?? undefined
        )
        const edgeData = (edge.data ?? {}) as Record<string, unknown>
        const edgeLabel = typeof edgeData.label === 'string' ? edgeData.label : ''
        const lineStyle = typeof edgeData.lineStyle === 'string' ? edgeData.lineStyle : 'solid'
        const arrowType = typeof edgeData.arrowType === 'string' ? edgeData.arrowType : 'arrow'
        const isAnimated = Boolean(edgeData.animated)
        const dashArray =
          isAnimated && lineStyle === 'solid'
            ? '6 4'
            : lineStyle === 'dashed'
              ? '6 4'
              : lineStyle === 'dotted'
                ? '2 4'
                : undefined
        const markerEnd =
          arrowType === 'none'
            ? undefined
            : arrowType === 'open'
              ? `url(#${openArrowId})`
              : arrowType === 'dot'
                ? `url(#${dotMarkerId})`
                : `url(#${arrowId})`
        const markerStart = arrowType === 'both' ? `url(#${arrowId})` : undefined

        return (
          <g key={edge.id}>
            <path
              d={d}
              fill="none"
              stroke="rgba(229, 229, 229, 0.34)"
              strokeWidth={detailed ? '2' : '1.7'}
              strokeDasharray={dashArray}
              strokeLinecap="round"
              markerEnd={markerEnd}
              markerStart={markerStart}
            >
              {detailed && isAnimated && (
                <animate
                  attributeName="stroke-dashoffset"
                  from="20"
                  to="0"
                  dur="0.9s"
                  repeatCount="indefinite"
                />
              )}
            </path>
            {detailed && edgeLabel && (
              <g transform={`translate(${midX}, ${midY})`}>
                <rect
                  x={-Math.min(edgeLabel.length * 3.5 + 8, 72)}
                  y={-9.5}
                  width={Math.min(edgeLabel.length * 7 + 16, 144)}
                  height={19}
                  rx={5}
                  fill="var(--bg-surface)"
                  stroke="rgba(255, 255, 255, 0.14)"
                  strokeWidth="1"
                />
                <text
                  x={0}
                  y={3.5}
                  fill="var(--text-secondary)"
                  fontSize="9.5"
                  fontWeight="500"
                  textAnchor="middle"
                  className="select-none pointer-events-none font-mono"
                >
                  {edgeLabel.length > 20 ? `${edgeLabel.slice(0, 18)}…` : edgeLabel}
                </text>
              </g>
            )}
          </g>
        )
      })}

      {foregroundNodes.map((node) => renderShape(node))}
    </svg>
  )
}

function TemplateThumbnail({ template }: { template: CanvasTemplate }) {
  const uid = useId().replace(/:/g, '')

  return (
    <div
      className={cn(
        'relative w-full h-44 rounded-xl overflow-hidden flex items-center justify-center p-2.5',
        'bg-bg-shell-deep'
      )}
    >
      {/* Dot-matrix studio floor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      />

      {/* Elevated miniature blueprint layer */}
      <div className="relative z-10 w-full h-full transition-transform duration-300 ease-out group-hover:scale-[1.035] group-hover:-translate-y-0.5">
        <DiagramSvg template={template} detailed={false} svgIdPrefix={`thumb-${uid}`} />
      </div>
    </div>
  )
}

function InteractiveTemplatePreview({ template }: { template: CanvasTemplate }) {
  const uid = useId().replace(/:/g, '')
  const [zoom, setZoom] = useState(1)
  const [isDragging, setIsDragging] = useState(false)
  const panRef = useRef({ x: 0, y: 0 })
  const layerRef = useRef<HTMLDivElement>(null)
  const dragOrigin = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)

  const applyTransform = (x: number, y: number, scale: number) => {
    if (layerRef.current) {
      layerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setIsDragging(true)
    dragOrigin.current = {
      x: e.clientX,
      y: e.clientY,
      panX: panRef.current.x,
      panY: panRef.current.y,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOrigin.current) return
    const nextX = dragOrigin.current.panX + (e.clientX - dragOrigin.current.x)
    const nextY = dragOrigin.current.panY + (e.clientY - dragOrigin.current.y)
    panRef.current = { x: nextX, y: nextY }
    applyTransform(nextX, nextY, zoom)
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return
    e.currentTarget.releasePointerCapture(e.pointerId)
    setIsDragging(false)
    dragOrigin.current = null
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.12 : -0.12
    setZoom((prev) => {
      const next = Math.min(2.4, Math.max(0.55, Number((prev + delta).toFixed(2))))
      applyTransform(panRef.current.x, panRef.current.y, next)
      return next
    })
  }

  const resetView = () => {
    panRef.current = { x: 0, y: 0 }
    setZoom(1)
    applyTransform(0, 0, 1)
  }

  return (
    <div className="relative flex-1 min-h-0 flex flex-col gap-3">
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        className={cn(
          'relative flex-1 min-h-0 rounded-2xl overflow-hidden select-none',
          'bg-bg-shell-deep',
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-75"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
        />

        <div
          ref={layerRef}
          className="relative z-10 w-full h-full p-6 transition-transform duration-75 ease-out"
          style={{
            transform: 'translate3d(0px, 0px, 0) scale(1)',
            transformOrigin: 'center center',
          }}
        >
          <DiagramSvg template={template} detailed={true} svgIdPrefix={`preview-${uid}`} />
        </div>

        {/* Floating Zoom / Fit Controls */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-3 left-3 z-20 flex items-center gap-1 p-1 rounded-xl bg-shell/90 backdrop-blur-xl shadow-[0_12px_28px_-8px_rgba(0,0,0,0.9)]"
        >
          <EditorButton
            tone="ghost3d"
            size="icon-sm"
            aria-label="Zoom out preview"
            onClick={() =>
              setZoom((z) => {
                const next = Math.max(0.55, Number((z - 0.2).toFixed(2)))
                applyTransform(panRef.current.x, panRef.current.y, next)
                return next
              })
            }
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </EditorButton>
          <span className="px-1.5 text-[11px] font-mono text-text-secondary tabular-nums min-w-[44px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          <EditorButton
            tone="ghost3d"
            size="icon-sm"
            aria-label="Zoom in preview"
            onClick={() =>
              setZoom((z) => {
                const next = Math.min(2.4, Number((z + 0.2).toFixed(2)))
                applyTransform(panRef.current.x, panRef.current.y, next)
                return next
              })
            }
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </EditorButton>
          <div className="w-px h-4 bg-white/[0.08] mx-0.5" />
          <EditorButton
            tone="ghost3d"
            size="icon-sm"
            aria-label="Reset preview view"
            onClick={resetView}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </EditorButton>
        </div>

        <div className="pointer-events-none absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-lg bg-black/45 text-[10px] font-mono text-text-muted">
          Drag to pan · Scroll to zoom
        </div>
      </div>

      {/* Concise Architecture Overview Footer */}
      <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1 pt-1">
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs text-text-secondary leading-relaxed">
            {template.useCase || template.description}
          </p>
          {template.tags && template.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {template.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-white/[0.04] text-text-muted"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface StarterTemplatesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelectTemplate: (template: CanvasTemplate) => void | boolean | Promise<void | boolean>
  hasExistingNodes?: boolean
  mode?: 'apply' | 'create'
  initialTemplate?: CanvasTemplate | null
  onDismissInitialTemplate?: () => void
}

export function StarterTemplatesModal({
  open,
  onOpenChange,
  onSelectTemplate,
  hasExistingNodes = false,
  mode = 'apply',
  initialTemplate = null,
  onDismissInitialTemplate,
}: StarterTemplatesModalProps) {
  const [search, setSearch] = useState('')
  const [searchExpanded, setSearchExpanded] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [previewTemplate, setPreviewTemplate] = useState<CanvasTemplate | null>(null)
  const [pendingTemplate, setPendingTemplate] = useState<CanvasTemplate | null>(null)
  const [applyingSlug, setApplyingSlug] = useState<string | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const convex = useConvex()
  const dbTemplates = useQuery(api.templates.listPreviewSummaries, {})
  const templates = useMemo(() => (dbTemplates ?? []) as unknown as CanvasTemplate[], [dbTemplates])
  const isLoading = dbTemplates === undefined

  const activePending =
    pendingTemplate ?? (open && mode === 'apply' && hasExistingNodes ? initialTemplate : null)

  // Capture Ctrl/Cmd+K or "/" while modal is open so search expands in-place
  useEffect(() => {
    if (!open || previewTemplate) return
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const isInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable

      const isModK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'
      const isSlash = event.key === '/' && !isInput

      if (isModK || isSlash) {
        event.preventDefault()
        event.stopPropagation()
        setSearchExpanded(true)
        requestAnimationFrame(() => {
          searchInputRef.current?.focus()
          searchInputRef.current?.select()
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown, true)
    return () => window.removeEventListener('keydown', handleKeyDown, true)
  }, [open, previewTemplate])

  const expandSearch = () => {
    setSearchExpanded(true)
    requestAnimationFrame(() => {
      searchInputRef.current?.focus()
    })
  }

  const categories = useMemo(() => {
    const cats = new Set(templates.map((t) => t.category))
    return ['All', ...Array.from(cats)]
  }, [templates])

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase()
    return templates.filter((t) => {
      const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory
      if (!matchesCategory) return false
      if (!q) return true

      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        (t.useCase ?? '').toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.tags ?? []).some((tag) => tag.toLowerCase().includes(q)) ||
        t.nodes.some((n) => (n.data?.label || '').toLowerCase().includes(q))
      )
    })
  }, [templates, search, selectedCategory])

  const runSelection = async (template: CanvasTemplate) => {
    try {
      setApplyingSlug(template.slug)
      // Create mode only needs slug/name/description; apply mode hydrates the full
      // template on demand so the modal grid only loads compact preview payloads.
      const resolved =
        mode === 'apply'
          ? ((await convex.query(api.templates.getBySlug, {
              slug: template.slug,
            })) as CanvasTemplate | null) ?? template
          : template
      const result = await onSelectTemplate(resolved)
      if (result === false) return
      setPreviewTemplate(null)
      onOpenChange(false)
    } finally {
      setApplyingSlug(null)
    }
  }

  const handleApply = (template: CanvasTemplate) => {
    if (mode === 'apply' && hasExistingNodes) {
      setPendingTemplate(template)
    } else {
      void runSelection(template)
    }
  }

  const dismissPending = () => {
    setPendingTemplate(null)
    onDismissInitialTemplate?.()
  }

  const confirmApply = () => {
    if (activePending) {
      const target = activePending
      dismissPending()
      void runSelection(target)
    }
  }

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setPreviewTemplate(null)
      setSearchExpanded(false)
      // Also drop the search text and category filter so reopening the modal
      // always starts from the full, unfiltered template list.
      setSearch('')
      setSelectedCategory('All')
    }
    onOpenChange(nextOpen)
  }

  const actionLabel = (isBusy: boolean) => {
    if (mode === 'create') return isBusy ? 'Creating...' : 'Create project'
    return isBusy ? 'Loading...' : 'Use template'
  }

  return (
    <>
      <Dialog open={open && !activePending} onOpenChange={handleDialogOpenChange}>
        <DialogContent
          showCloseButton
          closeButtonClassName="top-7 right-4"
          className="sm:max-w-5xl max-w-5xl h-[84vh] max-h-[84vh] overflow-hidden"
        >
          {previewTemplate ? (
            <>
              <DialogHeader className="pb-2 pr-10">
                <div className="flex flex-wrap items-center justify-between gap-3 min-h-[40px]">
                  <div className="flex items-center gap-3 min-w-0">
                    <EditorButton
                      tone="socket"
                      size="sm"
                      onClick={() => setPreviewTemplate(null)}
                      className="px-2.5 shrink-0"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Back</span>
                    </EditorButton>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <DialogTitle className="text-lg font-semibold truncate">
                        {previewTemplate.name}
                      </DialogTitle>
                      <span className="text-xs text-text-muted shrink-0">
                        {previewTemplate.category} ·{' '}
                        {COMPLEXITY_LABELS[previewTemplate.complexity] ||
                          previewTemplate.complexity}
                      </span>
                    </div>
                  </div>

                  <EditorButton
                    tone="primary"
                    size="sm"
                    disabled={Boolean(applyingSlug)}
                    onClick={() => handleApply(previewTemplate)}
                    className="px-4 shrink-0"
                  >
                    {actionLabel(applyingSlug === previewTemplate.slug)}
                  </EditorButton>
                </div>
              </DialogHeader>

              <InteractiveTemplatePreview template={previewTemplate} />
            </>
          ) : (
            <>
              {/* Header with Heading on Left & Expandable Main-Nav Search Bar on Right */}
              <DialogHeader className="pb-2 pr-10">
                <div className="relative flex items-center justify-between gap-3 min-h-[40px]">
                  {!searchExpanded && (
                    <div className="flex items-center gap-2.5 min-w-0">
                      <LayoutTemplate className="h-5 w-5 shrink-0 text-text-secondary" />
                      <DialogTitle className="text-lg font-semibold truncate">
                        Templates
                      </DialogTitle>
                    </div>
                  )}

                  {/* Main-Nav Style Search Bar (compact trigger on right -> expands full width) */}
                  <div
                    className={cn(
                      'relative flex items-center h-10 rounded-2xl transition-all duration-200 ease-out',
                      searchExpanded
                        ? 'w-full bg-elevated shadow-[0_12px_32px_-8px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.1)]'
                        : 'w-44 sm:w-64 shrink-0 bg-black/35 shadow-[inset_0_1px_3px_rgba(0,0,0,0.45),0_1px_0_rgba(255,255,255,0.05)] hover:bg-black/45 cursor-text'
                    )}
                    onClick={() => {
                      if (!searchExpanded) expandSearch()
                    }}
                  >
                    <Search className="pointer-events-none ml-3.5 h-4 w-4 text-text-muted shrink-0" />

                    <input
                      ref={searchInputRef}
                      type="text"
                      aria-label="Search templates"
                      value={search}
                      onFocus={() => setSearchExpanded(true)}
                      onBlur={() => {
                        if (!search.trim()) {
                          setSearchExpanded(false)
                        }
                      }}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          e.stopPropagation()
                          if (search) {
                            setSearch('')
                          } else {
                            setSearchExpanded(false)
                            searchInputRef.current?.blur()
                          }
                        }
                      }}
                      placeholder={
                        searchExpanded
                          ? 'Search templates, services, or tags...'
                          : 'Search templates...'
                      }
                      title="Search template names, services, and tags"
                      className="flex-1 min-w-0 h-full bg-transparent px-3 text-sm text-text-primary placeholder:text-text-muted outline-none"
                    />

                    <div className="flex items-center gap-1 pr-2.5 shrink-0">
                      {search ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSearch('')
                            searchInputRef.current?.focus()
                          }}
                          aria-label="Clear search"
                          className="rounded-lg p-1 text-text-muted hover:text-text-primary hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      ) : searchExpanded ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSearchExpanded(false)
                            searchInputRef.current?.blur()
                          }}
                          aria-label="Collapse search"
                          className="rounded-lg px-1.5 py-0.5 text-[10px] font-mono text-text-muted hover:text-text-primary hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          ESC
                        </button>
                      ) : (
                        <kbd className="pointer-events-none hidden sm:inline-flex items-center gap-0.5 rounded-md border border-border-subtle bg-bg-elevated px-1.5 py-0.5 font-mono text-[10px] font-semibold text-text-secondary shadow-[0_1px_0_var(--border-subtle)]">
                          Ctrl K
                        </kbd>
                      )}
                    </div>
                  </div>
                </div>
              </DialogHeader>

              {/* Category Filter Strip with Edge Fade */}
              <BightScrollArea
                orientation="horizontal"
                hideScrollbar
                edgeFade
                className="shrink-0"
              >
                <div className="flex items-center gap-1.5 w-max">
                  {categories.map((cat) => (
                    <EditorButton
                      key={cat}
                      tone={selectedCategory === cat ? 'primarySoft' : 'socket'}
                      size="sm"
                      onClick={() => setSelectedCategory(cat)}
                      className="text-xs px-3 shrink-0"
                    >
                      {cat}
                    </EditorButton>
                  ))}
                </div>
              </BightScrollArea>

              {/* Templates Grid with Custom Scrollbar */}
              <BightScrollArea
                orientation="vertical"
                className="flex-1 min-h-0"
                viewportClassName="pr-3 py-1"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-1">
                  {isLoading &&
                    Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col justify-between p-4 rounded-2xl bg-white/[0.03] space-y-3"
                      >
                        <div className="space-y-2">
                          <Skeleton className="h-5 w-1/2 rounded-md" />
                          <Skeleton className="h-3.5 w-full rounded-md" />
                          <Skeleton className="h-44 w-full rounded-xl" />
                        </div>
                        <Skeleton className="h-8 w-full rounded-xl" />
                      </div>
                    ))}

                  {!isLoading &&
                    filteredTemplates.map((template) => {
                      const isBusy = applyingSlug === template.slug
                      return (
                        <div
                          key={template.slug}
                          role="button"
                          tabIndex={0}
                          onClick={() => setPreviewTemplate(template)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              setPreviewTemplate(template)
                            }
                          }}
                          className="flex flex-col justify-between p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-text/60 transition-colors group cursor-pointer"
                        >
                          <div>
                            <div className="flex items-baseline justify-between gap-2 mb-1">
                              <h3 className="font-semibold text-text-primary text-base truncate">
                                {template.name}
                              </h3>
                              <span className="text-[11px] text-text-muted shrink-0">
                                {template.category}
                              </span>
                            </div>
                            <p className="text-xs text-text-secondary mb-3 line-clamp-2">
                              {template.description}
                            </p>
                            <TemplateThumbnail template={template} />
                          </div>

                          <div
                            className="mt-3 pt-2 flex items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-[11px] text-text-muted">
                              {COMPLEXITY_LABELS[template.complexity] || template.complexity} ·{' '}
                              <span className="tabular-nums">
                                {
                                  template.nodes.filter(
                                    (n) =>
                                      n.data?.shape !== 'frame' &&
                                      n.data?.shape !== 'text' &&
                                      n.data?.shape !== 'freehand'
                                  ).length
                                }
                              </span>{' '}
                              nodes
                            </span>
                            <div className="flex items-center gap-2">
                              <EditorButton
                                tone="socket"
                                size="sm"
                                onClick={() => setPreviewTemplate(template)}
                                className="px-3.5"
                              >
                                <Eye className="h-3.5 w-3.5 text-text-secondary" />
                                Preview
                              </EditorButton>
                              <EditorButton
                                tone="primary"
                                size="sm"
                                disabled={Boolean(applyingSlug)}
                                onClick={() => handleApply(template)}
                                className="px-4"
                              >
                                {actionLabel(isBusy)}
                              </EditorButton>
                            </div>
                          </div>
                        </div>
                      )
                    })}

                  {!isLoading && filteredTemplates.length === 0 && (
                    <div className="col-span-full py-12 flex flex-col items-center justify-center text-center text-text-muted space-y-2">
                      <BightEmptySearch size="md" theme="dark" className="mb-2" />
                      <p className="text-sm">
                        {templates.length === 0
                          ? 'No templates available.'
                          : `No templates match "${search}".`}
                      </p>
                    </div>
                  )}
                </div>
              </BightScrollArea>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog for Overwriting */}
      <Dialog open={Boolean(activePending)} onOpenChange={(isOpen) => !isOpen && dismissPending()}>
        <DialogContent showCloseButton className="sm:max-w-[440px]">
          <DialogHeader className="flex-row items-start gap-3 pr-10">
            <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0 text-state-warning" />
            <div>
              <DialogTitle className="text-base font-semibold">
                Replace canvas?
              </DialogTitle>
              <DialogDescription className="text-text-muted text-xs mt-1">
                This replaces the current canvas with &quot;{activePending?.name}&quot;.
              </DialogDescription>
            </div>
          </DialogHeader>
          <DialogFooter>
            <EditorButton tone="socket" size="md" onClick={dismissPending}>
              Cancel
            </EditorButton>
            <EditorButton tone="destructive" size="md" onClick={confirmApply}>
              Replace canvas
            </EditorButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
