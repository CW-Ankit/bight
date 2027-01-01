import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightNoCollaboratorsProps {
  size?: number
  theme?: IllustrationTheme
  speed?: number
  paused?: boolean
  active?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

export function BightNoCollaborators({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Owner node linked to an empty collaborator slot',
}: BightNoCollaboratorsProps) {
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

      {/* Dashed invite connector */}
      <line
        x1={84}
        y1={75}
        x2={116}
        y2={75}
        stroke={active ? 'var(--b-accent)' : 'var(--b-border-strong)'}
        strokeWidth="1.3"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />

      {/* Active owner node */}
      <SchematicNode x={40} y={53} width={44} height={44} rx={10} emphasis="default">
        <circle cx={62} cy={69} r={5.5} stroke="var(--b-primary)" strokeWidth="1.4" />
        <path
          d="M52 85C54 79.5 57.5 77.5 62 77.5C66.5 77.5 70 79.5 72 85"
          stroke="var(--b-primary)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </SchematicNode>

      {/* Empty dashed collaborator slot */}
      <SchematicNode x={116} y={53} width={44} height={44} rx={10} dashed emphasis="accent">
        <line
          x1={138}
          y1={68}
          x2={138}
          y2={82}
          stroke="var(--b-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1={131}
          y1={75}
          x2={145}
          y2={75}
          stroke="var(--b-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </SchematicNode>

      <SchematicPort cx={84} cy={75} tone="accent" />
      <SchematicPort cx={116} cy={75} tone="hollow" />
    </svg>
  )
}

export default BightNoCollaborators
