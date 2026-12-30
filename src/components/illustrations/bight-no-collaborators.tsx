import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightNoCollaboratorsProps {
  size?: number
  theme?: 'dark' | 'light'
  speed?: number
  paused?: boolean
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
  .bnc-svg.is-paused * { animation-play-state: paused !important; }
  .bnc-slot {
    transform-origin: 132px 72px;
    animation: bnc-pulse calc(3.6s / var(--speed, 1)) ease-in-out infinite;
  }
  .bnc-arc {
    stroke-dasharray: 4 5;
    animation: bnc-dash calc(3.2s / var(--speed, 1)) linear infinite;
  }
  .bnc-svg.is-active .bnc-slot {
    animation: bnc-pop 0.65s ease-out forwards !important;
  }
  @keyframes bnc-pulse {
    0%, 100% { opacity: 0.72; transform: scale(1); }
    50% { opacity: 1; transform: scale(1.04); }
  }
  @keyframes bnc-dash {
    to { stroke-dashoffset: -18; }
  }
  @keyframes bnc-pop {
    0% { transform: scale(1); }
    45% { transform: scale(1.1); }
    100% { transform: scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .bnc-svg * { animation: none !important; }
  }
`

export function BightNoCollaborators({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label':
    ariaLabel = 'Primary collaborator node linked by a dashed invite arc to an empty seat',
}: BightNoCollaboratorsProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['bnc-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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

      {/* Datum baseline */}
      <line
        x1="28"
        y1="120"
        x2="172"
        y2="120"
        stroke="var(--b-border)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Connecting inviting arc */}
      <path
        className="bnc-arc"
        d="M84 62C96 46 108 46 120 58"
        stroke="var(--b-accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M84 86C96 98 108 98 120 86"
        stroke="var(--b-border-muted)"
        strokeWidth="1.3"
        strokeDasharray="3 4"
        strokeLinecap="round"
      />

      {/* Active owner node (left) */}
      <g>
        <circle
          cx="68"
          cy="72"
          r="22"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="1.8"
        />
        {/* Abstract geometric avatar */}
        <circle cx="68" cy="66" r="5.5" fill="var(--b-accent)" />
        <path
          d="M57 82C59.5 76.5 63.5 74.5 68 74.5C72.5 74.5 76.5 76.5 79 82"
          stroke="var(--b-primary)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="90" cy="72" r="2.8" fill="var(--b-stem)" />
      </g>

      {/* Empty dashed collaborator slot (right) */}
      <g className="bnc-slot">
        <circle
          cx="132"
          cy="72"
          r="22"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.8"
          strokeDasharray="5 4"
        />
        <line
          x1="132"
          y1="64"
          x2="132"
          y2="80"
          stroke="var(--b-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="124"
          y1="72"
          x2="140"
          y2="72"
          stroke="var(--b-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle
          cx="110"
          cy="72"
          r="2.8"
          fill="var(--b-elevated)"
          stroke="var(--b-accent)"
          strokeWidth="1.4"
        />
      </g>
    </svg>
  )
}

export default BightNoCollaborators
