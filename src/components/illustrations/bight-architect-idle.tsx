import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightArchitectIdleProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Trigger the 0.85s interactive node pulse & mini-grid burst. */
  active?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const PALETTES: Record<'dark' | 'light', CSSVars> = {
  dark: {
    '--b-surface': '#12151a',
    '--b-elevated': '#1a1e24',
    '--b-border': '#232830',
    '--b-border-muted': '#323842',
    '--b-stem': '#01497c',
    '--b-accent': '#5ba8dc',
    '--b-primary': '#e5e5e5',
    '--b-muted': '#8b9098',
  },
  light: {
    '--b-surface': '#e5e5e5',
    '--b-elevated': '#e5e5e5',
    '--b-border': '#8b9098',
    '--b-border-muted': '#323842',
    '--b-stem': '#01497c',
    '--b-accent': '#01497c',
    '--b-primary': '#000814',
    '--b-muted': '#323842',
  },
}

const SVG_STYLES = `
  .bai-svg.is-paused * { animation-play-state: paused !important; }
  .bai-core {
    transform-origin: 100px 68px;
    animation: bai-breathe calc(4.4s / var(--speed, 1)) ease-in-out infinite;
  }
  .bai-orbit-ring {
    transform-origin: 100px 68px;
    animation: bai-spin calc(18s / var(--speed, 1)) linear infinite;
  }
  .bai-pulse-a {
    animation: bai-glow calc(3.6s / var(--speed, 1)) ease-in-out infinite;
  }
  .bai-pulse-b {
    animation: bai-glow calc(3.6s / var(--speed, 1)) ease-in-out infinite 1.2s;
  }
  .bai-svg.is-active .bai-core {
    animation: bai-active-burst 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
  }
  @keyframes bai-breathe {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.04); }
  }
  @keyframes bai-spin {
    to { transform: rotate(360deg); }
  }
  @keyframes bai-glow {
    0%, 100% { opacity: 0.5; }
    50% { opacity: 1; }
  }
  @keyframes bai-active-burst {
    0% { transform: scale(1); }
    40% { transform: scale(1.12); }
    100% { transform: scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .bai-svg * { animation: none !important; }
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
  'aria-label': ariaLabel = 'Bight Architect standing by with connected blueprint nodes',
}: BightArchitectIdleProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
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
      style={svgStyle}
    >
      <style>{SVG_STYLES}</style>

      {/* Architectural baseline */}
      <line
        x1="30"
        y1="122"
        x2="170"
        y2="122"
        stroke="var(--b-border)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Outer dashed compass ring */}
      <circle
        className="bai-orbit-ring"
        cx="100"
        cy="68"
        r="40"
        stroke="var(--b-border-muted)"
        strokeWidth="1.2"
        strokeDasharray="4 6"
      />

      {/* Side mini blueprint nodes */}
      <g className="bai-pulse-a">
        <rect
          x="36"
          y="58"
          width="26"
          height="20"
          rx="5"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
        />
        <line
          x1="42"
          y1="68"
          x2="56"
          y2="68"
          stroke="var(--b-muted)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M62 68C72 68 74 56 86 56"
          stroke="var(--b-stem)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      <g className="bai-pulse-b">
        <rect
          x="138"
          y="58"
          width="26"
          height="20"
          rx="5"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
        />
        <line
          x1="144"
          y1="68"
          x2="158"
          y2="68"
          stroke="var(--b-muted)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M138 68C128 68 126 80 114 80"
          stroke="var(--b-accent)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      {/* Bottom anchor node */}
      <path
        d="M100 94V112"
        stroke="var(--b-border-muted)"
        strokeWidth="1.4"
        strokeDasharray="3 3"
      />
      <circle
        cx="100"
        cy="112"
        r="3"
        fill="var(--b-elevated)"
        stroke="var(--b-muted)"
        strokeWidth="1.4"
      />

      {/* Central Node-Arc core medallion */}
      <g className="bai-core">
        <circle
          cx="100"
          cy="68"
          r="26"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.6"
        />
        {/* Inner Bight monogram geometry */}
        <path
          d="M92 68H103C108.2 68 112 71.2 112 75C112 78.8 108.2 81 103 81H92"
          stroke="var(--b-primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M92 55H101.5C106.2 55 109.5 58 109.5 61.5C109.5 65 106.2 68 101.5 68H92"
          stroke="var(--b-accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="92"
          y1="55"
          x2="92"
          y2="81"
          stroke="var(--b-stem)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="92" cy="55" r="3" fill="var(--b-accent)" />
        <circle cx="92" cy="81" r="3" fill="var(--b-primary)" />
      </g>

      {/* Accent satellite nodes */}
      <circle cx="62" cy="68" r="2.6" fill="var(--b-accent)" />
      <circle cx="138" cy="68" r="2.6" fill="var(--b-primary)" />
    </svg>
  )
}

export default BightArchitectIdle
