import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightEmptyStateProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  width?: number
  /** Playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Color palette preset. */
  theme?: IllustrationTheme
  className?: string
}

export function BightEmptyState({
  width = 160,
  speed = 1,
  paused = false,
  theme = 'dark',
  className = '',
}: BightEmptyStateProps) {
  const patternId = useId()
  const height = Math.round(width * 0.75)

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Empty workspace schematic awaiting the first project"
      className={className}
      style={getIllustrationStyle(theme, speed)}
      data-paused={paused || undefined}
    >
      <SchematicPlate patternId={patternId} />

      {/* Subtle orthogonal bus connecting empty slots */}
      <path
        d="M84 62H100V88H116"
        stroke="var(--b-border-strong)"
        strokeWidth="1.2"
        strokeDasharray="3 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84 88H100"
        stroke="var(--b-border)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Top-left placeholder node */}
      <SchematicNode x={42} y={48} width={42} height={28} emphasis="default">
        <line
          x1="50"
          y1="58"
          x2="72"
          y2="58"
          stroke="var(--b-secondary)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          x1="50"
          y1="66"
          x2="65"
          y2="66"
          stroke="var(--b-faint)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </SchematicNode>

      {/* Bottom-left ghost slot */}
      <SchematicNode x={42} y={80} width={42} height={18} rx={5} dashed emphasis="muted" />

      {/* Right destination slot with crisp crosshair plus */}
      <SchematicNode x={116} y={66} width={42} height={42} dashed emphasis="accent">
        <line
          x1="137"
          y1="80"
          x2="137"
          y2="94"
          stroke="var(--b-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="130"
          y1="87"
          x2="144"
          y2="87"
          stroke="var(--b-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </SchematicNode>

      <SchematicPort cx={84} cy={62} tone="accent" />
      <SchematicPort cx={116} cy={88} tone="hollow" />
      <circle cx={100} cy={75} r={2} fill="var(--b-border-strong)" />
    </svg>
  )
}
