import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightConnectingProps {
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
    '--b-signal': '#34d399',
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
    '--b-signal': '#01497c',
  },
}

const SVG_STYLES = `
  .bcn-svg.is-paused * { animation-play-state: paused !important; }
  .bcn-flow-top {
    stroke-dasharray: 18 110;
    animation: bcn-dash-fwd calc(2.2s / var(--speed, 1)) linear infinite;
  }
  .bcn-flow-bot {
    stroke-dasharray: 18 110;
    animation: bcn-dash-rev calc(2.2s / var(--speed, 1)) linear infinite;
  }
  .bcn-node-l {
    transform-origin: 48px 74px;
    animation: bcn-float-l calc(3.6s / var(--speed, 1)) ease-in-out infinite;
  }
  .bcn-node-r {
    transform-origin: 152px 74px;
    animation: bcn-float-r calc(3.6s / var(--speed, 1)) ease-in-out infinite;
  }
  .bcn-hub {
    transform-origin: 100px 74px;
    animation: bcn-pulse calc(2.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .bcn-svg.is-active .bcn-flow-top,
  .bcn-svg.is-active .bcn-flow-bot {
    animation-duration: 1s;
    stroke: var(--b-signal);
  }
  @keyframes bcn-dash-fwd {
    from { stroke-dashoffset: 128; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes bcn-dash-rev {
    from { stroke-dashoffset: -128; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes bcn-float-l {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-4px); }
  }
  @keyframes bcn-float-r {
    0%, 100% { transform: translateY(-2px); }
    50% { transform: translateY(3px); }
  }
  @keyframes bcn-pulse {
    0%, 100% { transform: scale(1); opacity: 0.85; }
    50% { transform: scale(1.22); opacity: 1; }
  }
  @media (prefers-reduced-motion: reduce) {
    .bcn-svg * { animation: none !important; }
  }
`

export function BightConnecting({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Connecting two architecture nodes with animated signal arcs',
}: BightConnectingProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['bcn-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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

      {/* Horizon rule */}
      <line
        x1="28"
        y1="120"
        x2="172"
        y2="120"
        stroke="var(--b-border)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Base double bight rails */}
      <path
        d="M64 74C82 44 118 44 136 74"
        stroke="var(--b-border-muted)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M64 74C82 104 118 104 136 74"
        stroke="var(--b-border-muted)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Animated signal pulses */}
      <path
        className="bcn-flow-top"
        d="M64 74C82 44 118 44 136 74"
        stroke="var(--b-accent)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        className="bcn-flow-bot"
        d="M64 74C82 104 118 104 136 74"
        stroke="var(--b-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Central sync hub */}
      <g className="bcn-hub">
        <circle
          cx="100"
          cy="74"
          r="10"
          fill="none"
          stroke="var(--b-stem)"
          strokeWidth="1.4"
          opacity="0.7"
        />
        <circle cx="100" cy="74" r="4" fill="var(--b-accent)" />
      </g>

      {/* Left node card */}
      <g className="bcn-node-l">
        <rect
          x="32"
          y="58"
          width="32"
          height="32"
          rx="8"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="1.8"
        />
        <line
          x1="42"
          y1="68"
          x2="54"
          y2="68"
          stroke="var(--b-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="42"
          y1="78"
          x2="50"
          y2="78"
          stroke="var(--b-muted)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="64" cy="74" r="3.4" fill="var(--b-accent)" />
      </g>

      {/* Right diamond node */}
      <g className="bcn-node-r">
        <rect
          x="138"
          y="60"
          width="28"
          height="28"
          rx="6"
          transform="rotate(45 152 74)"
          fill="var(--b-surface)"
          stroke="var(--b-accent)"
          strokeWidth="1.8"
        />
        <circle cx="152" cy="74" r="4" fill="var(--b-primary)" />
        <circle
          cx="136"
          cy="74"
          r="3.2"
          fill="var(--b-elevated)"
          stroke="var(--b-primary)"
          strokeWidth="1.6"
        />
      </g>
    </svg>
  )
}

export const BightLoadingCanvas = BightConnecting

export default BightConnecting
