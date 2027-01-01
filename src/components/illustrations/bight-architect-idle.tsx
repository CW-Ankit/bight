import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightArchitectIdleProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Trigger active pulse on center core. */
  active?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const SVG_STYLES = `
  .bai-svg.is-paused * { animation-play-state: paused !important; }
  .bai-dot {
    animation: bai-pulse calc(3.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .bai-svg.is-active .bai-core { stroke: var(--b-accent); }
  @keyframes bai-pulse {
    0%, 100% { opacity: 0.45; }
    50% { opacity: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    .bai-dot { animation: none !important; opacity: 0.9; }
  }
`

export function BightArchitectIdle({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Bight Architect hub connected to symmetric system nodes',
}: BightArchitectIdleProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)
  const classes = ['bai-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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

      {/* Symmetric orthogonal routing rails */}
      <path d="M62 52H78V66H82" stroke="var(--b-border-strong)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M62 98H78V84H82" stroke="var(--b-border-strong)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M138 52H122V66H118" stroke="var(--b-accent)" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M138 98H122V84H118" stroke="var(--b-border-strong)" strokeWidth="1.2" strokeLinejoin="round" />

      {/* 4 balanced satellite nodes */}
      <SchematicNode x={38} y={42} width={24} height={20} rx={5} emphasis="muted">
        <rect x={44} y={51} width={12} height={2} rx={1} fill="var(--b-muted)" />
      </SchematicNode>
      <SchematicNode x={38} y={88} width={24} height={20} rx={5} emphasis="muted">
        <rect x={44} y={97} width={12} height={2} rx={1} fill="var(--b-muted)" />
      </SchematicNode>
      <SchematicNode x={138} y={42} width={24} height={20} rx={5} emphasis="accent">
        <rect x={144} y={51} width={12} height={2} rx={1} fill="var(--b-accent)" />
      </SchematicNode>
      <SchematicNode x={138} y={88} width={24} height={20} rx={5} emphasis="muted">
        <rect x={144} y={97} width={12} height={2} rx={1} fill="var(--b-muted)" />
      </SchematicNode>

      {/* Center hub medallion with Bight Node-Arc B */}
      <g className="bai-core">
        <SchematicNode x={82} y={57} width={36} height={36} rx={10} emphasis="default">
          <path
            d="M94 75H101.5C104.8 75 107.5 77 107.5 79.4C107.5 81.8 104.8 83.2 101.5 83.2H94"
            stroke="var(--b-primary)"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M94 66.8H100.5C103.5 66.8 106 68.7 106 71C106 73.2 103.5 75 100.5 75H94"
            stroke="var(--b-accent)"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="94"
            y1="66.8"
            x2="94"
            y2="83.2"
            stroke="var(--b-stem)"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx="94" cy="66.8" r="2" fill="var(--b-accent)" />
          <circle cx="94" cy="83.2" r="2" fill="var(--b-primary)" />
        </SchematicNode>
      </g>

      <SchematicPort cx={82} cy={66} tone="neutral" />
      <SchematicPort cx={82} cy={84} tone="neutral" />
      <circle className="bai-dot" cx={118} cy={66} r={2.6} fill="var(--b-accent)" />
      <SchematicPort cx={118} cy={84} tone="neutral" />
    </svg>
  )
}

export default BightArchitectIdle
