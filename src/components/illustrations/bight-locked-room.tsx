import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicPlate,
  type IllustrationTheme,
} from './illustration-base'

export interface BightLockedRoomProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Animation playback speed multiplier (default: 1.5). */
  speed?: number
  /** Pause all SVG animations cleanly in place. */
  paused?: boolean
  /** Trigger brisk focus shift. */
  knocking?: boolean
  /** Lock status dot color mode: monochrome/accent or alert red. */
  accent?: 'mono' | 'alert'
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

export function BightLockedRoom({
  size = 120,
  theme = 'dark',
  speed = 1.5,
  paused = false,
  knocking = false,
  accent = 'mono',
  className = '',
  style,
  'aria-label': ariaLabel = 'Locked private room doorway schematic',
}: BightLockedRoomProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)
  const statusVar = accent === 'alert' ? 'var(--b-error)' : 'var(--b-accent)'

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
      style={getIllustrationStyle(theme, speed, { '--b-status': statusVar }, style)}
      data-paused={paused || undefined}
      data-knocking={knocking || undefined}
    >
      <SchematicPlate patternId={patternId} />

      {/* Outer dashed doorway guide */}
      <path
        d="M68 118V62C68 44.3 82.3 30 100 30C117.7 30 132 44.3 132 62V118"
        stroke="var(--b-border-strong)"
        strokeWidth="1.2"
        strokeDasharray="3.5 3.5"
      />

      {/* Precision door panel */}
      <path
        d="M76 118V64C76 50.7 86.7 40 100 40C113.3 40 124 50.7 124 64V118Z"
        fill="var(--b-elevated)"
        stroke="var(--b-primary)"
        strokeWidth="1.45"
        strokeLinejoin="round"
      />

      {/* Subtle architectural jamb */}
      <line x1={60} y1={118} x2={140} y2={118} stroke="var(--b-border-strong)" strokeWidth="1.2" strokeLinecap="round" />

      {/* Minimal lock latch bar */}
      <line x1={88} y1={60} x2={88} y2={104} stroke="var(--b-border)" strokeWidth="1" />

      {/* Centered keyhole medallion */}
      <circle
        cx={100}
        cy={78}
        r={11}
        fill="var(--b-surface)"
        stroke="var(--b-status)"
        strokeWidth="1.35"
      />
      <circle cx={100} cy={76} r={2.5} fill="var(--b-status)" />
      <line
        x1={100}
        y1={78.5}
        x2={100}
        y2={83.5}
        stroke="var(--b-status)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default BightLockedRoom
