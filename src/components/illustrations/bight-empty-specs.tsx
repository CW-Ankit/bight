import React, { useId } from 'react'
import {
  getIllustrationStyle,
  SchematicNode,
  SchematicPlate,
  SchematicPort,
  type IllustrationTheme,
} from './illustration-base'

export interface BightEmptySpecsProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Highlight drafted line state. */
  writing?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const SVG_STYLES = `
  .besp-svg.is-paused * { animation-play-state: paused !important; }
  .besp-caret {
    animation: besp-blink calc(1.3s / var(--speed, 1)) step-end infinite;
  }
  @keyframes besp-blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.2; }
  }
  @media (prefers-reduced-motion: reduce) {
    .besp-caret { animation: none !important; opacity: 1; }
  }
`

export function BightEmptySpecs({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  writing = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Blank technical specification sheet awaiting generation',
}: BightEmptySpecsProps) {
  const patternId = useId()
  const height = Math.round(size * 0.75)
  const classes = ['besp-svg', paused ? 'is-paused' : '', writing ? 'is-writing' : '', className]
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

      {/* Back offset sheet (aligned orthogonally, zero sloppy tilt) */}
      <rect
        x={70}
        y={28}
        width={68}
        height={86}
        rx={7}
        fill="var(--b-surface)"
        stroke="var(--b-border)"
        strokeWidth="1"
      />

      {/* Primary spec sheet */}
      <SchematicNode x={62} y={36} width={68} height={86} rx={7} emphasis="default">
        {/* Title bar */}
        <rect x={73} y={48} width={30} height={2.8} rx={1.4} fill="var(--b-primary)" />
        <line x1={73} y1={57} x2={119} y2={57} stroke="var(--b-border)" strokeWidth="1" />

        {/* Mini embedded architecture diagram */}
        <rect
          x={73}
          y={64}
          width={46}
          height={20}
          rx={4}
          fill="var(--b-surface)"
          stroke="var(--b-border-strong)"
          strokeWidth="1"
        />
        <rect
          x={78}
          y={70}
          width={12}
          height={8}
          rx={2}
          fill="var(--b-elevated)"
          stroke="var(--b-muted)"
          strokeWidth="1"
        />
        <line x1={90} y1={74} x2={102} y2={74} stroke="var(--b-accent)" strokeWidth="1" />
        <rect
          x={102}
          y={70}
          width={12}
          height={8}
          rx={2}
          fill="var(--b-elevated)"
          stroke="var(--b-accent)"
          strokeWidth="1"
        />

        {/* Markdown prose skeleton lines */}
        <rect x={73} y={92} width={44} height={2} rx={1} fill="var(--b-faint)" opacity="0.85" />
        <rect x={73} y={99} width={38} height={2} rx={1} fill="var(--b-faint)" opacity="0.6" />
        <rect x={73} y={106} width={22} height={2} rx={1} fill="var(--b-accent)" />
        <line
          className="besp-caret"
          x1="99"
          y1="103.5"
          x2="99"
          y2="110.5"
          stroke="var(--b-accent)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </SchematicNode>

      <SchematicPort cx={62} cy={48} tone="accent" />
    </svg>
  )
}

export default BightEmptySpecs
