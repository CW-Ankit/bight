import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightEmptyStateProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  width?: number
  /** Playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Color palette preset. */
  theme?: 'dark' | 'light'
  className?: string
}

const PALETTES: Record<'dark' | 'light', CSSVars> = {
  dark: {
    '--b-bg': '#0b0d11',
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
    '--b-bg': '#e5e5e5',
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
  .bes-svg.is-paused * { animation-play-state: paused !important; }
  .bes-arc-float {
    transform-origin: 100px 72px;
    animation: bes-float calc(4.8s / var(--speed, 1)) ease-in-out infinite;
  }
  .bes-frame-breathe {
    animation: bes-fade calc(4.8s / var(--speed, 1)) ease-in-out infinite;
  }
  .bes-node-pulse {
    transform-origin: 138px 58px;
    animation: bes-pulse calc(3.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .bes-dash-drift {
    animation: bes-dash calc(12s / var(--speed, 1)) linear infinite;
  }
  @keyframes bes-float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-4px); }
  }
  @keyframes bes-fade {
    0%, 100% { opacity: 0.65; }
    50% { opacity: 1; }
  }
  @keyframes bes-pulse {
    0%, 100% { transform: scale(1); opacity: 0.85; }
    50% { transform: scale(1.18); opacity: 1; }
  }
  @keyframes bes-dash {
    to { stroke-dashoffset: -32; }
  }
  @media (prefers-reduced-motion: reduce) {
    .bes-svg * { animation: none !important; }
  }
`

export function BightEmptyState({
  width = 160,
  speed = 1,
  paused = false,
  theme = 'dark',
  className = '',
}: BightEmptyStateProps) {
  const height = Math.round(width * 0.75)
  const palette = PALETTES[theme]
  const style: CSSVars = {
    ...palette,
    '--speed': speed,
  }
  const classes = ['bes-svg', paused ? 'is-paused' : '', className].filter(Boolean).join(' ')

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 200 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Empty workspace with an idle geometric rope arc and waiting nodes"
      className={classes}
      style={style}
    >
      <style>{SVG_STYLES}</style>

      {/* Subtle architectural datum line */}
      <line
        x1="28"
        y1="122"
        x2="172"
        y2="122"
        stroke="var(--b-border)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Subtle dot grid */}
      <g fill="var(--b-border-muted)" opacity="0.7">
        <circle cx="48" cy="40" r="1.2" />
        <circle cx="74" cy="40" r="1.2" />
        <circle cx="100" cy="40" r="1.2" />
        <circle cx="126" cy="40" r="1.2" />
        <circle cx="152" cy="40" r="1.2" />
        <circle cx="48" cy="68" r="1.2" />
        <circle cx="152" cy="68" r="1.2" />
        <circle cx="48" cy="96" r="1.2" />
        <circle cx="74" cy="96" r="1.2" />
        <circle cx="126" cy="96" r="1.2" />
        <circle cx="152" cy="96" r="1.2" />
      </g>

      {/* Empty dashed blueprint frame */}
      <rect
        className="bes-frame-breathe bes-dash-drift"
        x="52"
        y="46"
        width="96"
        height="58"
        rx="10"
        fill="var(--b-surface)"
        fillOpacity="0.6"
        stroke="var(--b-border-muted)"
        strokeWidth="1.4"
        strokeDasharray="4 4"
      />

      {/* Sweeping idle bight arc + terminal nodes */}
      <g className="bes-arc-float">
        {/* Deep stem spine */}
        <line
          x1="62"
          y1="92"
          x2="62"
          y2="58"
          stroke="var(--b-stem)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Lower neutral rope curve */}
        <path
          d="M62 92C86 92 96 76 112 76C124 76 130 70 138 58"
          stroke="var(--b-primary)"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.82"
        />
        {/* Primary bight loop arc */}
        <path
          d="M62 58H102C120 58 128 70 116 82C106 91 88 92 62 92"
          stroke="var(--b-accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Left bottom anchor node */}
        <circle
          cx="62"
          cy="92"
          r="4.2"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="2"
        />
        {/* Left top anchor node */}
        <circle cx="62" cy="58" r="4.4" fill="var(--b-accent)" />
        {/* Floating right waiting node */}
        <g className="bes-node-pulse">
          <circle
            cx="138"
            cy="58"
            r="8"
            fill="none"
            stroke="var(--b-accent)"
            strokeWidth="1"
            opacity="0.35"
          />
          <circle
            cx="138"
            cy="58"
            r="3.6"
            fill="var(--b-elevated)"
            stroke="var(--b-accent)"
            strokeWidth="1.8"
          />
        </g>
      </g>
    </svg>
  )
}
