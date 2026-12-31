import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightAccessDeniedProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Padlock status LED mode: semantic red or monochrome. */
  accent?: 'red' | 'mono'
  /** Animation speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  className?: string
  style?: React.CSSProperties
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
  .bad-svg.is-paused * { animation-play-state: paused !important; }
  .bad-led {
    animation: bad-blink calc(2.4s / var(--speed, 1)) ease-in-out infinite;
  }
  .bad-ring {
    transform-origin: 100px 76px;
    animation: bad-ripple calc(3s / var(--speed, 1)) ease-out infinite;
  }
  .bad-lock {
    transform-origin: 100px 74px;
    animation: bad-settle calc(5s / var(--speed, 1)) ease-in-out infinite;
  }
  @keyframes bad-blink {
    0%, 100% { opacity: 0.45; }
    50% { opacity: 1; }
  }
  @keyframes bad-ripple {
    0% { transform: scale(0.9); opacity: 0.45; }
    100% { transform: scale(1.28); opacity: 0; }
  }
  @keyframes bad-settle {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-2px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .bad-svg * { animation: none !important; }
  }
`

export function BightAccessDenied({
  size = 160,
  theme = 'dark',
  accent = 'red',
  speed = 1,
  paused = false,
  className = '',
  style,
}: BightAccessDeniedProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const ledColor = accent === 'red' ? '#ff4d4f' : theme === 'dark' ? '#e5e5e5' : '#000814'
  const svgStyle: CSSVars = {
    ...palette,
    '--b-led': ledColor,
    '--speed': speed,
    ...style,
  }
  const classes = ['bad-svg', paused ? 'is-paused' : '', className].filter(Boolean).join(' ')

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 200 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Access denied padlock framed by disconnected boundary arcs"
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

      {/* Pulsing boundary ring */}
      <circle
        className="bad-ring"
        cx="100"
        cy="76"
        r="38"
        fill="none"
        stroke="var(--b-led)"
        strokeWidth="1.1"
        strokeDasharray="4 5"
      />

      {/* Side severed rope arcs */}
      <path
        d="M36 76H58"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      <path
        d="M142 76H164"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="3 4"
      />
      <circle cx="58" cy="76" r="2.6" fill="var(--b-muted)" />
      <circle cx="142" cy="76" r="2.6" fill="var(--b-muted)" />

      {/* Minimal geometric padlock */}
      <g className="bad-lock">
        {/* Shackle arc */}
        <path
          d="M84 62V48C84 39.2 91.2 32 100 32C108.8 32 116 39.2 116 48V62"
          stroke="var(--b-primary)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Lock body */}
        <rect
          x="74"
          y="60"
          width="52"
          height="42"
          rx="10"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="2"
        />
        {/* Structural stem accent */}
        <line
          x1="84"
          y1="70"
          x2="84"
          y2="92"
          stroke="var(--b-stem)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Keyhole */}
        <circle
          cx="100"
          cy="78"
          r="4.5"
          fill="var(--b-elevated)"
          stroke="var(--b-muted)"
          strokeWidth="1.6"
        />
        <line
          x1="100"
          y1="82.5"
          x2="100"
          y2="90"
          stroke="var(--b-muted)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Status LED node */}
        <circle className="bad-led" cx="116" cy="70" r="3" fill="var(--b-led)" />
      </g>
    </svg>
  )
}
