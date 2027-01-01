import React from 'react'
import { getIllustrationStyle, type IllustrationTheme } from './illustration-base'

export interface BightThinkingProps {
  /** Display width in pixels (default: 96; height scales at 4:3 unless provided). */
  width?: number
  /** Optional explicit height in pixels. */
  height?: number
  /** Palette preset. */
  theme?: IllustrationTheme
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Freeze all SVG animations cleanly in place. */
  paused?: boolean
  /** Trigger brisk ripple emphasis. */
  burst?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const SVG_STYLES = `
  .btk-svg.is-paused * { animation-play-state: paused !important; }
  .btk-dot {
    animation: btk-wave calc(1.4s / var(--speed, 1)) ease-in-out infinite;
  }
  .btk-svg.is-burst .btk-dot {
    animation-duration: 0.65s;
  }
  @keyframes btk-wave {
    0%, 100% { opacity: 0.22; }
    45% { opacity: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    .btk-svg * { animation: none !important; }
    .btk-dot { opacity: 0.7; }
  }
`

/** 3x3 precision dot-matrix thinking grid (inspired by Flawik `agent-thinking`). */
const MATRIX_DOTS = Array.from({ length: 9 }, (_, i) => {
  const col = i % 3
  const row = Math.floor(i / 3)
  return {
    cx: 60 + col * 20,
    cy: 40 + row * 20,
    delay: (col + row) * 0.14,
    accent: (col + row) % 2 === 0,
  }
})

export function BightThinking({
  width = 96,
  height,
  theme = 'dark',
  speed = 1,
  paused = false,
  burst = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Bight AI thinking matrix',
}: BightThinkingProps) {
  const computedHeight = height ?? Math.round(width * 0.75)
  const classes = ['btk-svg', paused ? 'is-paused' : '', burst ? 'is-burst' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <svg
      width={width}
      height={computedHeight}
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
      className={classes}
      style={getIllustrationStyle(theme, speed, undefined, style)}
    >
      <style>{SVG_STYLES}</style>

      {/* Clean schematic container frame */}
      <rect
        x={38}
        y={18}
        width={84}
        height={84}
        rx={14}
        fill="var(--b-surface)"
        fillOpacity="0.7"
        stroke="var(--b-border)"
        strokeWidth="1.2"
      />

      {/* Precision grid lines */}
      <line x1={60} y1={40} x2={100} y2={40} stroke="var(--b-border)" strokeWidth="1" />
      <line x1={60} y1={60} x2={100} y2={60} stroke="var(--b-border)" strokeWidth="1" />
      <line x1={60} y1={80} x2={100} y2={80} stroke="var(--b-border)" strokeWidth="1" />
      <line x1={60} y1={40} x2={60} y2={80} stroke="var(--b-border)" strokeWidth="1" />
      <line x1={80} y1={40} x2={80} y2={80} stroke="var(--b-border)" strokeWidth="1" />
      <line x1={100} y1={40} x2={100} y2={80} stroke="var(--b-border)" strokeWidth="1" />

      {MATRIX_DOTS.map((dot, idx) => (
        <rect
          key={idx}
          className="btk-dot"
          x={dot.cx - 4.5}
          y={dot.cy - 4.5}
          width={9}
          height={9}
          rx={2.5}
          fill={dot.accent ? 'var(--b-accent)' : 'var(--b-primary)'}
          style={{ animationDelay: `${dot.delay}s` }}
        />
      ))}
    </svg>
  )
}

export default BightThinking
