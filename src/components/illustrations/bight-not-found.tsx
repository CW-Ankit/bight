import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightNotFoundProps {
  size?: number
  theme?: IllustrationTheme
  speed?: number
  paused?: boolean
  active?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

export function BightNotFound({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Broken 404 route schematic with an unlinked destination node',
}: BightNotFoundProps) {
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
      style={getIllustrationStyle(theme, speed, undefined, style)}
      data-paused={paused || undefined}
      data-active={active || undefined}
    >
      <SchematicPlate patternId={patternId} />

      {/* Dashed route ending at detached ghost node */}
      <line x1={48} y1={75} x2={69} y2={75} stroke="var(--b-border-strong)" strokeWidth="1.3" />
      <line
        x1={131}
        y1={75}
        x2={146}
        y2={75}
        stroke="var(--b-border-strong)"
        strokeWidth="1.3"
        strokeDasharray="3 3"
      />

      {/* Centered crisp 404 schematic plate */}
      <SchematicNode x={69} y={55} width={62} height={40} rx={8} emphasis="default">
        <text
          x={100}
          y={80.5}
          textAnchor="middle"
          fill="var(--b-primary)"
          fontSize="16"
          fontWeight="600"
          fontFamily="var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)"
          letterSpacing="2"
        >
          404
        </text>
      </SchematicNode>

      {/* Origin anchor */}
      <SchematicPort cx={44} cy={75} tone="neutral" />
      {/* Detached unlinked node */}
      <circle
        cx={152}
        cy={75}
        r={6}
        fill="var(--b-surface)"
        stroke="var(--b-accent)"
        strokeWidth="1.35"
        strokeDasharray="2.5 2.5"
      />
      <circle cx={152} cy={75} r={1.8} fill="var(--b-accent)" />
    </svg>
  )
}

export default BightNotFound
