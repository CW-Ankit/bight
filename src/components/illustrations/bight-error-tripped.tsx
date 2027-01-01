import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightErrorTrippedProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Fault indicator highlight color preset. */
  accent?: 'mono' | 'amber' | 'red'
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations cleanly in place. */
  paused?: boolean
  /** Trigger brief emphasis state. */
  zapping?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const ACCENT_MAP = {
  mono: 'var(--b-primary)',
  amber: 'var(--b-warning)',
  red: 'var(--b-error)',
} as const

export function BightErrorTripped({
  size = 160,
  theme = 'dark',
  accent = 'mono',
  speed = 1,
  paused = false,
  zapping = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Interrupted architecture connection with a fault marker',
}: BightErrorTrippedProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 200 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
      className={className}
      style={getIllustrationStyle(theme, speed, { '--b-fault': ACCENT_MAP[accent] }, style)}
      data-paused={paused || undefined}
      data-zapping={zapping || undefined}
    >
      <SchematicPlate patternId={patternId} />

      {/* Severed orthogonal connector */}
      <line x1={72} y1={75} x2={87} y2={75} stroke="var(--b-secondary)" strokeWidth="1.4" strokeLinecap="round" />
      <line x1={113} y1={75} x2={128} y2={75} stroke="var(--b-accent)" strokeWidth="1.4" strokeLinecap="round" />

      {/* Left endpoint node */}
      <SchematicNode x={40} y={57} width={32} height={36} emphasis="default">
        <rect x={47} y={70} width={18} height={2.2} rx={1.1} fill="var(--b-primary)" />
        <rect x={47} y={77} width={11} height={2} rx={1} fill="var(--b-faint)" />
      </SchematicNode>

      {/* Right endpoint node */}
      <SchematicNode x={128} y={57} width={32} height={36} emphasis="muted">
        <rect x={135} y={70} width={18} height={2.2} rx={1.1} fill="var(--b-muted)" />
        <rect x={135} y={77} width={12} height={2} rx={1} fill="var(--b-faint)" />
      </SchematicNode>

      {/* Precision circular fault badge (replaces cartoon lightning bolt) */}
      <circle
        cx={100}
        cy={75}
        r={13}
        fill="var(--b-elevated)"
        stroke="var(--b-fault)"
        strokeWidth="1.4"
      />
      <line
        x1={95.5}
        y1={70.5}
        x2={104.5}
        y2={79.5}
        stroke="var(--b-fault)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <line
        x1={104.5}
        y1={70.5}
        x2={95.5}
        y2={79.5}
        stroke="var(--b-fault)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      <SchematicPort cx={72} cy={75} tone="neutral" />
      <SchematicPort cx={128} cy={75} tone="hollow" />
    </svg>
  )
}

export default BightErrorTripped
