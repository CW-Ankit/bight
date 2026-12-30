import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightThinkingProps {
  /** Display width in pixels (default: 96; height scales at 4:3 unless provided). */
  width?: number
  /** Optional explicit height in pixels. */
  height?: number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Freeze all SVG animations cleanly in place. */
  paused?: boolean
  /** Trigger the 0.85s burst nod, node pulse, and concentric ripple ring. */
  burst?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const PALETTES: Record<'dark' | 'light', CSSVars> = {
  dark: {
    '--b-surface': '#12151a',
    '--b-border-muted': '#323842',
    '--b-stem': '#01497c',
    '--b-accent': '#5ba8dc',
    '--b-primary': '#e5e5e5',
    '--b-muted': '#8b9098',
  },
  light: {
    '--b-surface': '#e5e5e5',
    '--b-border-muted': '#323842',
    '--b-stem': '#01497c',
    '--b-accent': '#01497c',
    '--b-primary': '#000814',
    '--b-muted': '#323842',
  },
}

const SVG_STYLES = `
  .btk-svg.is-paused * { animation-play-state: paused !important; }
  .btk-arc-a {
    stroke-dasharray: 90 120;
    animation: btk-flow calc(2.4s / var(--speed, 1)) linear infinite;
  }
  .btk-arc-b {
    stroke-dasharray: 70 130;
    animation: btk-flow-rev calc(2.8s / var(--speed, 1)) linear infinite;
  }
  .btk-n1 {
    transform-origin: 46px 60px;
    animation: btk-hop calc(1.5s / var(--speed, 1)) ease-in-out infinite;
  }
  .btk-n2 {
    transform-origin: 80px 60px;
    animation: btk-hop calc(1.5s / var(--speed, 1)) ease-in-out infinite 0.25s;
  }
  .btk-n3 {
    transform-origin: 114px 60px;
    animation: btk-hop calc(1.5s / var(--speed, 1)) ease-in-out infinite 0.5s;
  }
  .btk-ripple {
    transform-origin: 80px 60px;
    opacity: 0;
  }
  .btk-svg.is-burst .btk-ripple {
    animation: btk-ripple-out 0.85s ease-out forwards !important;
  }
  @keyframes btk-flow {
    to { stroke-dashoffset: -210; }
  }
  @keyframes btk-flow-rev {
    to { stroke-dashoffset: 200; }
  }
  @keyframes btk-hop {
    0%, 100% { transform: translateY(0px) scale(1); opacity: 0.7; }
    50% { transform: translateY(-9px) scale(1.18); opacity: 1; }
  }
  @keyframes btk-ripple-out {
    0% { transform: scale(0.5); opacity: 0.85; }
    100% { transform: scale(1.7); opacity: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .btk-svg * { animation: none !important; }
  }
`

export function BightThinking({
  width = 96,
  height,
  theme = 'dark',
  speed = 1,
  paused = false,
  burst = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Bight AI thinking with pulsing linked nodes',
}: BightThinkingProps) {
  const computedHeight = height ?? Math.round(width * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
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
      style={svgStyle}
    >
      <style>{SVG_STYLES}</style>

      {/* Ripple ring for burst state */}
      <circle
        className="btk-ripple"
        cx="80"
        cy="60"
        r="34"
        fill="none"
        stroke="var(--b-accent)"
        strokeWidth="2"
      />

      {/* Base elliptical bight guide rails */}
      <ellipse
        cx="80"
        cy="60"
        rx="50"
        ry="24"
        stroke="var(--b-border-muted)"
        strokeWidth="2"
        transform="rotate(-12 80 60)"
      />
      <ellipse
        cx="80"
        cy="60"
        rx="50"
        ry="24"
        stroke="var(--b-border-muted)"
        strokeWidth="2"
        transform="rotate(12 80 60)"
        opacity="0.7"
      />

      {/* Flowing luminous bight arcs */}
      <ellipse
        className="btk-arc-a"
        cx="80"
        cy="60"
        rx="50"
        ry="24"
        stroke="var(--b-accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
        transform="rotate(-12 80 60)"
      />
      <ellipse
        className="btk-arc-b"
        cx="80"
        cy="60"
        rx="50"
        ry="24"
        stroke="var(--b-stem)"
        strokeWidth="2.8"
        strokeLinecap="round"
        transform="rotate(12 80 60)"
      />

      {/* Three bold nodes readable even at 32px */}
      <circle className="btk-n1" cx="46" cy="60" r="8.5" fill="var(--b-accent)" />
      <circle className="btk-n2" cx="80" cy="60" r="9.5" fill="var(--b-primary)" />
      <circle
        className="btk-n3"
        cx="114"
        cy="60"
        r="8.5"
        fill="var(--b-stem)"
        stroke="var(--b-accent)"
        strokeWidth="2.2"
      />
    </svg>
  )
}

export default BightThinking
