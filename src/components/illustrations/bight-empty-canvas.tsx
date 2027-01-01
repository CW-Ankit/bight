import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightEmptyCanvasProps {
  size?: number
  theme?: IllustrationTheme
  speed?: number
  paused?: boolean
  active?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const SVG_STYLES = `
  .bec-svg.is-paused * { animation-play-state: paused !important; }
  .bec-svg.is-active .bec-connector { stroke: var(--b-accent); }
  .bec-svg.is-active .bec-target { transform-origin: 136px 75px; transform: scale(1.04); }
  .bec-target { transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1); }
`

export function BightEmptyCanvas({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Empty drafting canvas with an origin node and add-node slot',
}: BightEmptyCanvasProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)
  const classes = ['bec-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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

      {/* Precision orthogonal step connector */}
      <path
        className="bec-connector"
        d="M84 75H114"
        stroke="var(--b-border-strong)"
        strokeWidth="1.35"
        strokeDasharray="3.5 3.5"
        strokeLinecap="round"
      />
      <path
        d="M109 71L113.5 75L109 79"
        stroke="var(--b-accent)"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Origin node card */}
      <SchematicNode x={40} y={55} width={44} height={40} emphasis="default">
        <rect x={48} y={64} width={18} height={2.2} rx={1.1} fill="var(--b-primary)" />
        <rect x={48} y={71} width={26} height={2} rx={1} fill="var(--b-faint)" />
        <rect x={48} y={77} width={14} height={2} rx={1} fill="var(--b-faint)" opacity="0.6" />
        {/* Stem marker */}
        <line
          x1="40"
          y1="65"
          x2="40"
          y2="85"
          stroke="var(--b-stem)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </SchematicNode>

      {/* Target dashed add-node slot */}
      <g className="bec-target">
        <SchematicNode x={116} y={55} width={44} height={40} dashed emphasis="accent">
          <line
            x1="138"
            y1="68"
            x2="138"
            y2="82"
            stroke="var(--b-accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <line
            x1="131"
            y1="75"
            x2="145"
            y2="75"
            stroke="var(--b-accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </SchematicNode>
      </g>

      <SchematicPort cx={84} cy={75} tone="accent" />
      <SchematicPort cx={116} cy={75} tone="hollow" />
    </svg>
  )
}

export default BightEmptyCanvas
