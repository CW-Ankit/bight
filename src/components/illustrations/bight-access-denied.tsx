import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightAccessDeniedProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Padlock status indicator mode: semantic red or monochrome. */
  accent?: 'red' | 'mono'
  /** Animation speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  className?: string
  style?: React.CSSProperties
}

export function BightAccessDenied({
  size = 160,
  theme = 'dark',
  accent = 'red',
  speed = 1,
  paused = false,
  className = '',
  style,
}: BightAccessDeniedProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)
  const ledVar = accent === 'red' ? 'var(--b-error)' : 'var(--b-primary)'

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 200 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Access denied padlock framed by a dashed boundary"
      className={className}
      style={getIllustrationStyle(theme, speed, { '--b-led': ledVar }, style)}
      data-paused={paused || undefined}
    >
      <SchematicPlate patternId={patternId} />

      {/* Severed access rails */}
      <line x1={38} y1={82} x2={68} y2={82} stroke="var(--b-border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />
      <line x1={132} y1={82} x2={162} y2={82} stroke="var(--b-border-strong)" strokeWidth="1.2" strokeDasharray="3 3" />

      {/* Padlock shackle */}
      <path
        d="M86 64V52C86 44.3 92.3 38 100 38C107.7 38 114 44.3 114 52V64"
        stroke="var(--b-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Precision lock body */}
      <SchematicNode x={74} y={62} width={52} height={42} rx={9} emphasis="default">
        <circle cx={100} cy={80} r={4} stroke="var(--b-muted)" strokeWidth="1.35" fill="var(--b-surface)" />
        <line x1={100} y1={84} x2={100} y2={91} stroke="var(--b-muted)" strokeWidth="1.6" strokeLinecap="round" />
        {/* Status indicator */}
        <circle cx={116} cy={71} r={2.8} fill="var(--b-led)" />
      </SchematicNode>

      <SchematicPort cx={68} cy={82} tone="hollow" />
      <SchematicPort cx={132} cy={82} tone="hollow" />
    </svg>
  )
}
