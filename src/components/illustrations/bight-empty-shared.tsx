import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightEmptySharedProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Trigger the snappy highlight shift. */
  checking?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const SVG_STYLES = `
  .besh-svg.is-paused * { animation-play-state: paused !important; }
  .besh-svg.is-checking .besh-link { stroke: var(--b-accent); }
`

export function BightEmptyShared({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  checking = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Shared workspace inbox waiting for incoming projects',
}: BightEmptySharedProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)
  const classes = ['besh-svg', paused ? 'is-paused' : '', checking ? 'is-checking' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <svg
      width={size}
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

      {/* Dashed share connector */}
      <path
        className="besh-link"
        d="M78 75H100"
        stroke="var(--b-accent)"
        strokeWidth="1.35"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <path
        d="M95 71L99.5 75L95 79"
        stroke="var(--b-accent)"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left sender card */}
      <SchematicNode x={40} y={57} width={38} height={36} emphasis="default">
        <circle cx={59} cy={70} r={5} stroke="var(--b-secondary)" strokeWidth="1.35" />
        <path
          d="M50 83C52 79 55 77.5 59 77.5C63 77.5 66 79 68 83"
          stroke="var(--b-secondary)"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
      </SchematicNode>

      {/* Right open receiver tray */}
      <SchematicNode x={102} y={51} width={58} height={48} rx={8} emphasis="muted">
        <path
          d="M102 77H120C121.5 81.5 125.5 84 131 84C136.5 84 140.5 81.5 142 77H160"
          stroke="var(--b-border-strong)"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <rect x={115} y={62} width={32} height={2} rx={1} fill="var(--b-faint)" opacity="0.7" />
        <rect x={121} y={68} width={20} height={2} rx={1} fill="var(--b-faint)" opacity="0.45" />
      </SchematicNode>

      <SchematicPort cx={78} cy={75} tone="accent" />
      <SchematicPort cx={102} cy={75} tone="hollow" />
    </svg>
  )
}
