import React, { useMemo } from 'react'
import type { CanvasSnapshot } from '@/convex/lib/canvasSnapshot'
import { NODE_COLORS } from '@/lib/canvas/types'
import { cn } from '@/lib/utils'

interface CanvasPreviewProps {
  snapshot?: CanvasSnapshot | null
  compact?: boolean
  className?: string
}

function CanvasPreviewComponent({ snapshot, compact = false, className }: CanvasPreviewProps) {
  const gridStyle: React.CSSProperties = {
    backgroundImage: 'radial-gradient(circle, rgba(229, 229, 229, 0.06) 1px, transparent 1px)',
    backgroundSize: compact ? '10px 10px' : '16px 16px',
  }

  const layout = useMemo(() => {
    if (!snapshot || !snapshot.nodes || snapshot.nodes.length === 0) return null

    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity
    const nodeById = new Map<string, (typeof snapshot.nodes)[number]>()

    for (const node of snapshot.nodes) {
      if (node.shape === 'freehand' || node.shape === 'text') continue
      nodeById.set(node.id, node)
      const hasDims = typeof node.width === 'number' && typeof node.height === 'number'
      const right = hasDims ? node.x + node.width! : node.x
      const bottom = hasDims ? node.y + node.height! : node.y
      if (node.x < minX) minX = node.x
      if (right > maxX) maxX = right
      if (node.y < minY) minY = node.y
      if (bottom > maxY) maxY = bottom
    }

    if (nodeById.size === 0) return null

    const spanX = maxX - minX
    const spanY = maxY - minY
    const width = spanX || 120
    const height = spanY || 120
    const useTopLeftBoxes = snapshot.nodes.some(
      (n) => typeof n.width === 'number' && typeof n.height === 'number'
    )
    return {
      minX,
      minY,
      centerX: spanX === 0,
      centerY: spanY === 0,
      scaleX: 100 / width,
      scaleY: 100 / height,
      useTopLeftBoxes,
      nodeById,
    }
  }, [snapshot])

  if (!snapshot || !layout) {
    return (
      <div
        style={gridStyle}
        className={cn(
          'w-full h-full flex items-center justify-center bg-bg-shell-deep rounded-xl text-text-faint',
          className
        )}
      >
        {!compact && (
          <span className="text-[11px] font-medium text-text-faint/70">
            Blank canvas
          </span>
        )}
      </div>
    )
  }

  const { minX, minY, centerX, centerY, scaleX, scaleY, useTopLeftBoxes, nodeById } = layout
  const toX = (x: number) => (centerX ? 50 : (x - minX) * scaleX)
  const toY = (y: number) => (centerY ? 50 : (y - minY) * scaleY)
  const toW = (w: number) => w * scaleX
  const toH = (h: number) => h * scaleY
  const getCenter = (node: (typeof snapshot.nodes)[number]) => {
    if (useTopLeftBoxes && typeof node.width === 'number' && typeof node.height === 'number') {
      return { cx: toX(node.x + node.width / 2), cy: toY(node.y + node.height / 2) }
    }
    return { cx: toX(node.x), cy: toY(node.y) }
  }

  const frames = snapshot.nodes.filter(
    (n) => n.shape === 'frame' && typeof n.width === 'number' && typeof n.height === 'number'
  )
  const foregroundNodes = snapshot.nodes.filter(
    (n) => n.shape !== 'frame' && n.shape !== 'freehand' && n.shape !== 'text'
  )

  return (
    <div
      style={gridStyle}
      className={cn(
        'w-full h-full bg-bg-shell-deep rounded-xl overflow-hidden relative',
        className
      )}
    >
      <svg
        viewBox="-14 -14 128 128"
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full"
      >
        {frames.map((frame, i) => {
          const palette = NODE_COLORS[frame.color as keyof typeof NODE_COLORS] || NODE_COLORS.default
          return (
            <rect
              key={`f-${frame.id || i}`}
              x={toX(frame.x)}
              y={toY(frame.y)}
              width={Math.max(4, toW(frame.width!))}
              height={Math.max(4, toH(frame.height!))}
              rx={3}
              fill={`${palette.fill}45`}
              stroke={palette.stroke}
              strokeOpacity={0.32}
              strokeWidth={compact ? '0.9' : '0.7'}
              strokeDasharray="2.5 2"
            />
          )
        })}

        {snapshot.edges.map((edge, i) => {
          const start = nodeById.get(edge.source)
          const end = nodeById.get(edge.target)
          if (!start || !end) return null
          const s = getCenter(start)
          const e = getCenter(end)
          const isDashed = edge.lineStyle === 'dashed' || edge.lineStyle === 'dotted'

          return (
            <line
              key={i}
              x1={s.cx}
              y1={s.cy}
              x2={e.cx}
              y2={e.cy}
              stroke="rgba(229, 229, 229, 0.24)"
              strokeWidth={compact ? '1.4' : '1.05'}
              strokeDasharray={isDashed ? '2.2 2' : undefined}
              strokeLinecap="round"
            />
          )
        })}

        {foregroundNodes.map((node, i) => {
          const { cx, cy } = getCenter(node)
          const palette = NODE_COLORS[node.color as keyof typeof NODE_COLORS] || NODE_COLORS.default
          const w =
            useTopLeftBoxes && typeof node.width === 'number'
              ? Math.max(compact ? 7 : 8, Math.min(20, toW(node.width)))
              : compact
                ? 11
                : 13
          const h =
            useTopLeftBoxes && typeof node.height === 'number'
              ? Math.max(compact ? 4.5 : 5, Math.min(11, toH(node.height)))
              : compact
                ? 7
                : 8

          if (node.shape === 'circle') {
            return (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={compact ? '3.8' : '4.2'}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeOpacity={0.85}
                strokeWidth="0.95"
              />
            )
          }

          if (node.shape === 'diamond') {
            const pts = `${cx},${cy - h / 2} ${cx + w / 2},${cy} ${cx},${cy + h / 2} ${cx - w / 2},${cy}`
            return (
              <polygon
                key={i}
                points={pts}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeOpacity={0.85}
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            )
          }

          if (node.shape === 'hexagon') {
            const off = w * 0.2
            const pts = `${cx - w / 2 + off},${cy - h / 2} ${cx + w / 2 - off},${cy - h / 2} ${cx + w / 2},${cy} ${cx + w / 2 - off},${cy + h / 2} ${cx - w / 2 + off},${cy + h / 2} ${cx - w / 2},${cy}`
            return (
              <polygon
                key={i}
                points={pts}
                fill={palette.fill}
                stroke={palette.stroke}
                strokeOpacity={0.85}
                strokeWidth="0.9"
                strokeLinejoin="round"
              />
            )
          }

          return (
            <rect
              key={i}
              x={cx - w / 2}
              y={cy - h / 2}
              width={w}
              height={h}
              rx={node.shape === 'pill' ? h / 2 : node.shape === 'cylinder' ? 2.5 : 1.8}
              fill={palette.fill}
              stroke={palette.stroke}
              strokeOpacity={0.85}
              strokeWidth="0.9"
            />
          )
        })}
      </svg>
    </div>
  )
}

export const CanvasPreview = React.memo(CanvasPreviewComponent)
