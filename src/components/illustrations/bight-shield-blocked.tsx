import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightShieldBlockedProps {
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
    '--b-alert': '#ff4d4f',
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
    '--b-alert': '#ff4d4f',
  },
}

const SVG_STYLES = `
  .bsb-svg.is-paused * { animation-play-state: paused !important; }
  .bsb-shield {
    transform-origin: 100px 72px;
    animation: bsb-float calc(4.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .bsb-incoming {
    stroke-dasharray: 12 24;
    animation: bsb-flow calc(2.2s / var(--speed, 1)) linear infinite;
  }
  .bsb-deflect-ring {
    transform-origin: 68px 72px;
    animation: bsb-ripple calc(2.4s / var(--speed, 1)) ease-out infinite;
  }
  .bsb-svg.is-active .bsb-shield {
    animation: bsb-brace 0.6s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
  }
  @keyframes bsb-float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-3px); }
  }
  @keyframes bsb-flow {
    from { stroke-dashoffset: 36; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes bsb-ripple {
    0% { transform: scale(0.5); opacity: 0.7; }
    100% { transform: scale(1.6); opacity: 0; }
  }
  @keyframes bsb-brace {
    0% { transform: translateX(0px) scale(1); }
    35% { transform: translateX(4px) scale(1.06); }
    100% { transform: translateX(0px) scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .bsb-svg * { animation: none !important; }
  }
`

export function BightShieldBlocked({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Geometric shield deflecting incoming blocked signal arcs',
}: BightShieldBlockedProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['bsb-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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

      {/* Horizon baseline */}
      <line
        x1="28"
        y1="122"
        x2="172"
        y2="122"
        stroke="var(--b-border)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Incoming blocked signal arcs (left) */}
      <path
        className="bsb-incoming"
        d="M28 58C44 58 54 62 66 72"
        stroke="var(--b-alert)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        className="bsb-incoming"
        d="M28 86C44 86 54 82 66 72"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Impact deflection ripple */}
      <circle
        className="bsb-deflect-ring"
        cx="68"
        cy="72"
        r="14"
        fill="none"
        stroke="var(--b-alert)"
        strokeWidth="1.2"
      />

      {/* Protected trailing node (right) */}
      <path
        d="M126 72H164"
        stroke="var(--b-border-muted)"
        strokeWidth="1.4"
        strokeDasharray="3 4"
      />
      <circle
        cx="164"
        cy="72"
        r="4.5"
        fill="var(--b-surface)"
        stroke="var(--b-accent)"
        strokeWidth="1.8"
      />

      {/* Geometric shield medallion */}
      <g className="bsb-shield">
        <path
          d="M100 32L130 44V70C130 92 116 106 100 114C84 106 70 92 70 70V44L100 32Z"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Inner shield contour */}
        <path
          d="M100 40L122 49V69C122 86 111 98 100 104C89 98 78 86 78 69V49L100 40Z"
          stroke="var(--b-stem)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Block cross emblem */}
        <line
          x1="92"
          y1="64"
          x2="108"
          y2="80"
          stroke="var(--b-alert)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <line
          x1="108"
          y1="64"
          x2="92"
          y2="80"
          stroke="var(--b-alert)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Top node apex */}
        <circle cx="100" cy="32" r="3" fill="var(--b-accent)" />
      </g>
    </svg>
  )
}

export default BightShieldBlocked
