import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightConnectingProps {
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
  .bcn-svg.is-paused * { animation-play-state: paused !important; }
  .bcn-pulse-top {
    stroke-dasharray: 16 72;
    animation: bcn-fwd calc(2s / var(--speed, 1)) linear infinite;
  }
  .bcn-pulse-bot {
    stroke-dasharray: 16 72;
    animation: bcn-rev calc(2s / var(--speed, 1)) linear infinite;
  }
  .bcn-svg.is-active .bcn-pulse-top,
  .bcn-svg.is-active .bcn-pulse-bot {
    stroke: var(--b-success);
    animation-duration: 1s;
  }
  @keyframes bcn-fwd {
    from { stroke-dashoffset: 88; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes bcn-rev {
    from { stroke-dashoffset: -88; }
    to { stroke-dashoffset: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .bcn-pulse-top, .bcn-pulse-bot { animation: none !important; stroke-dasharray: none; }
  }
`

export function BightConnecting({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Connecting two architecture nodes over dual signal rails',
}: BightConnectingProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)
  const classes = ['bcn-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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

      {/* Dual orthogonal sync rails */}
      <path d="M74 66H126" stroke="var(--b-border-strong)" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M74 84H126" stroke="var(--b-border-strong)" strokeWidth="1.2" strokeLinecap="round" />

      {/* Smooth signal pulses */}
      <path
        className="bcn-pulse-top"
        d="M74 66H126"
        stroke="var(--b-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        className="bcn-pulse-bot"
        d="M74 84H126"
        stroke="var(--b-primary)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Central sync divider */}
      <line x1={100} y1={56} x2={100} y2={94} stroke="var(--b-border)" strokeWidth="1" strokeDasharray="2 3" />
      <circle cx={100} cy={75} r={3.2} fill="var(--b-elevated)" stroke="var(--b-accent)" strokeWidth="1.35" />

      {/* Left service node */}
      <SchematicNode x={40} y={55} width={34} height={40} emphasis="default">
        <rect x={48} y={67} width={18} height={2.2} rx={1.1} fill="var(--b-primary)" />
        <rect x={48} y={74} width={12} height={2} rx={1} fill="var(--b-muted)" />
        <rect x={48} y={81} width={15} height={2} rx={1} fill="var(--b-faint)" />
      </SchematicNode>

      {/* Right gateway node */}
      <SchematicNode x={126} y={55} width={34} height={40} emphasis="accent">
        <polygon
          points="143,66 151,75 143,84 135,75"
          fill="var(--b-surface)"
          stroke="var(--b-accent)"
          strokeWidth="1.35"
          strokeLinejoin="round"
        />
        <circle cx={143} cy={75} r={2} fill="var(--b-accent)" />
      </SchematicNode>

      <SchematicPort cx={74} cy={66} tone="accent" />
      <SchematicPort cx={74} cy={84} tone="neutral" />
      <SchematicPort cx={126} cy={66} tone="accent" />
      <SchematicPort cx={126} cy={84} tone="neutral" />
    </svg>
  )
}

export const BightLoadingCanvas = BightConnecting

export default BightConnecting
