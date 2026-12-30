import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightNotFoundProps {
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
  .bnf-svg.is-paused * { animation-play-state: paused !important; }
  .bnf-lost-node {
    transform-origin: 146px 56px;
    animation: bnf-drift calc(4.4s / var(--speed, 1)) ease-in-out infinite;
  }
  .bnf-route {
    animation: bnf-dash calc(4s / var(--speed, 1)) linear infinite;
  }
  .bnf-svg.is-active .bnf-lost-node {
    animation: bnf-ping 0.65s ease-out forwards !important;
  }
  @keyframes bnf-drift {
    0%, 100% { transform: translate(0px, 0px); }
    50% { transform: translate(-3px, -5px); }
  }
  @keyframes bnf-dash {
    to { stroke-dashoffset: -16; }
  }
  @keyframes bnf-ping {
    0% { transform: scale(1); }
    45% { transform: scale(1.22); }
    100% { transform: scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .bnf-svg * { animation: none !important; }
  }
`

export function BightNotFound({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Broken 404 route arc with a detached destination node',
}: BightNotFoundProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['bnf-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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
        y1="122"
        x2="172"
        y2="122"
        stroke="var(--b-border)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Dashed lost route */}
      <path
        className="bnf-route"
        d="M44 96C64 96 68 58 92 58C104 58 112 66 122 66"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />

      {/* Origin anchor node */}
      <circle
        cx="44"
        cy="96"
        r="5"
        fill="var(--b-surface)"
        stroke="var(--b-primary)"
        strokeWidth="1.8"
      />
      <line
        x1="44"
        y1="96"
        x2="44"
        y2="112"
        stroke="var(--b-stem)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Clean minimal 404 sign frame */}
      <g>
        <rect
          x="64"
          y="46"
          width="66"
          height="36"
          rx="8"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="1.8"
          transform="rotate(-4 97 64)"
        />
        <text
          x="97"
          y="70"
          textAnchor="middle"
          fill="var(--b-primary)"
          fontSize="17"
          fontWeight="600"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          letterSpacing="2"
          transform="rotate(-4 97 64)"
        >
          404
        </text>
        {/* Signpost stem */}
        <line
          x1="97"
          y1="82"
          x2="97"
          y2="122"
          stroke="var(--b-stem)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="97" cy="122" r="2.8" fill="var(--b-muted)" />
      </g>

      {/* Detached drifting destination node */}
      <g className="bnf-lost-node">
        <circle
          cx="146"
          cy="56"
          r="14"
          fill="none"
          stroke="var(--b-accent)"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.65"
        />
        <circle
          cx="146"
          cy="56"
          r="5.5"
          fill="var(--b-elevated)"
          stroke="var(--b-accent)"
          strokeWidth="2"
        />
        <circle cx="146" cy="56" r="1.8" fill="var(--b-accent)" />
      </g>
    </svg>
  )
}

export default BightNotFound
