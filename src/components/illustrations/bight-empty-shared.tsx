import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightEmptySharedProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Trigger the snappy 0.75s double-check animation burst. */
  checking?: boolean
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
  .besh-svg.is-paused * { animation-play-state: paused !important; }
  .besh-sender {
    animation: besh-float calc(4s / var(--speed, 1)) ease-in-out infinite;
  }
  .besh-arc {
    stroke-dasharray: 4 5;
    animation: besh-dash calc(2.8s / var(--speed, 1)) linear infinite;
  }
  .besh-ring {
    transform-origin: 128px 80px;
    animation: besh-ring calc(3.2s / var(--speed, 1)) ease-out infinite;
  }
  .besh-svg.is-checking .besh-sender {
    animation: besh-check-burst 0.75s ease-in-out forwards !important;
  }
  @keyframes besh-float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-3px); }
  }
  @keyframes besh-dash {
    to { stroke-dashoffset: -18; }
  }
  @keyframes besh-ring {
    0% { transform: scale(0.85); opacity: 0.55; }
    100% { transform: scale(1.45); opacity: 0; }
  }
  @keyframes besh-check-burst {
    0%, 100% { transform: translateX(0px); }
    30% { transform: translateX(8px); }
    65% { transform: translateX(4px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .besh-svg * { animation: none !important; }
  }
`

export function BightEmptyShared({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  checking = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Empty shared workspace tray waiting for incoming linked nodes',
}: BightEmptySharedProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['besh-svg', paused ? 'is-paused' : '', checking ? 'is-checking' : '', className]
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

      {/* Incoming bight rope path (dashed — no shares yet) */}
      <path
        className="besh-arc"
        d="M60 66C84 42 114 42 128 66"
        stroke="var(--b-accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M60 86C84 106 106 106 128 94"
        stroke="var(--b-border-muted)"
        strokeWidth="1.3"
        strokeDasharray="3 4"
        strokeLinecap="round"
      />

      {/* Left origin node */}
      <g className="besh-sender">
        <line
          x1="52"
          y1="62"
          x2="52"
          y2="88"
          stroke="var(--b-stem)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle
          cx="52"
          cy="62"
          r="6"
          fill="var(--b-elevated)"
          stroke="var(--b-accent)"
          strokeWidth="1.8"
        />
        <circle cx="52" cy="62" r="2.2" fill="var(--b-accent)" />
        <circle
          cx="52"
          cy="88"
          r="4.5"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="1.8"
        />
      </g>

      {/* Right empty receiver tray */}
      <circle
        className="besh-ring"
        cx="128"
        cy="80"
        r="24"
        fill="none"
        stroke="var(--b-accent)"
        strokeWidth="1"
      />
      <rect
        x="100"
        y="62"
        width="56"
        height="38"
        rx="10"
        fill="var(--b-surface)"
        stroke="var(--b-primary)"
        strokeWidth="1.8"
      />
      {/* Open tray slot */}
      <path
        d="M100 78H116C118 84 122 87 128 87C134 87 138 84 140 78H156"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect
        x="116"
        y="70"
        width="24"
        height="3.5"
        rx="1.75"
        fill="var(--b-border-muted)"
        opacity="0.6"
      />
      {/* Receiver port node */}
      <circle
        cx="128"
        cy="62"
        r="3.4"
        fill="var(--b-elevated)"
        stroke="var(--b-accent)"
        strokeWidth="1.6"
      />
    </svg>
  )
}
