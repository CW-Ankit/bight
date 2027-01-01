import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightEmptySearchProps {
  /** Preset size token ('sm' = 120px, 'md' = 160px, 'lg' = 200px) or custom width in px. */
  size?: 'sm' | 'md' | 'lg' | number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Trigger brisk scan reticle focus. */
  scanning?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const SIZE_MAP = {
  sm: 120,
  md: 160,
  lg: 200,
} as const

const SVG_STYLES = `
  .besr-svg.is-paused * { animation-play-state: paused !important; }
  .besr-lens { transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1); }
  .besr-svg.is-scanning .besr-lens { transform: translate(6px, -2px); }
`

export function BightEmptySearch({
  size = 'md',
  theme = 'dark',
  speed = 1,
  paused = false,
  scanning = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Search reticle over an empty architecture index',
}: BightEmptySearchProps) {
  const patternId = useId()
  const width = typeof size === 'number' ? size : SIZE_MAP[size]
  const height = Math.round(width * 0.75)
  const classes = ['besr-svg', paused ? 'is-paused' : '', scanning ? 'is-scanning' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
      className={classes}
      style={getIllustrationStyle(theme, speed, undefined, style)}
    >
      <style>{SVG_STYLES}</style>
      <SchematicPlate patternId={patternId} />

      {/* Quiet skeleton result rows */}
      <g opacity="0.65">
        <SchematicNode x={42} y={42} width={116} height={18} rx={5} emphasis="muted">
          <rect x={51} y={50} width={34} height={2} rx={1} fill="var(--b-border-strong)" />
          <rect x={128} y={50} width={20} height={2} rx={1} fill="var(--b-border)" />
        </SchematicNode>
        <SchematicNode x={42} y={66} width={116} height={18} rx={5} emphasis="muted">
          <rect x={51} y={74} width={44} height={2} rx={1} fill="var(--b-border-strong)" />
          <rect x={122} y={74} width={26} height={2} rx={1} fill="var(--b-border)" />
        </SchematicNode>
        <SchematicNode x={42} y={90} width={116} height={18} rx={5} emphasis="muted">
          <rect x={51} y={98} width={28} height={2} rx={1} fill="var(--b-border-strong)" />
          <rect x={132} y={98} width={16} height={2} rx={1} fill="var(--b-border)" />
        </SchematicNode>
      </g>

      {/* Precision centered search reticle */}
      <g className="besr-lens">
        <line
          x1="111"
          y1="85"
          x2="127"
          y2="101"
          stroke="var(--b-stem)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1="111"
          y1="85"
          x2="127"
          y2="101"
          stroke="var(--b-primary)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle
          cx="96"
          cy="70"
          r="21"
          fill="var(--b-elevated)"
          fillOpacity="0.92"
          stroke="var(--b-primary)"
          strokeWidth="1.5"
        />
        <circle
          cx="96"
          cy="70"
          r="14"
          stroke="var(--b-border-strong)"
          strokeWidth="1"
          strokeDasharray="2.5 2.5"
        />
        <line x1="89" y1="70" x2="103" y2="70" stroke="var(--b-muted)" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="96" y1="63" x2="96" y2="77" stroke="var(--b-muted)" strokeWidth="1.2" strokeLinecap="round" />
        <SchematicPort cx={96} cy={70} tone="accent" />
      </g>
    </svg>
  )
}

export default BightEmptySearch
