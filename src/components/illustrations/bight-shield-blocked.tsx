import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightShieldBlockedProps {
  size?: number
  theme?: IllustrationTheme
  speed?: number
  paused?: boolean
  active?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

export function BightShieldBlocked({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Geometric shield blocking an incoming request path',
}: BightShieldBlockedProps) {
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

      {/* Incoming blocked signal path */}
      <line
        x1={38}
        y1={75}
        x2={70}
        y2={75}
        stroke="var(--b-error)"
        strokeWidth="1.4"
        strokeDasharray="3.5 3.5"
        strokeLinecap="round"
      />
      {/* Protected calm path behind shield */}
      <line
        x1={128}
        y1={75}
        x2={156}
        y2={75}
        stroke="var(--b-border-strong)"
        strokeWidth="1.3"
        strokeDasharray="3 3"
      />
      <SchematicPort cx={158} cy={75} tone="accent" />

      {/* Precision geometric shield plate */}
      <path
        d="M100 38L127 49V73C127 92.5 114.5 105.5 100 112C85.5 105.5 73 92.5 73 73V49L100 38Z"
        fill="var(--b-elevated)"
        stroke="var(--b-primary)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M100 45L120 53.5V72.5C120 87.5 110.5 98 100 103.5C89.5 98 80 87.5 80 72.5V53.5L100 45Z"
        stroke="var(--b-border-strong)"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Minimal block cross */}
      <line
        x1={93}
        y1={67}
        x2={107}
        y2={81}
        stroke="var(--b-error)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1={107}
        y1={67}
        x2={93}
        y2={81}
        stroke="var(--b-error)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default BightShieldBlocked
