import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightLockedRoomProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Animation playback speed multiplier (default: 1.5). */
  speed?: number
  /** Pause all SVG animations cleanly in place. */
  paused?: boolean
  /** Trigger the 0.85s interactive knock and door rattle burst. */
  knocking?: boolean
  /** Lock status dot & pulse ring color mode: monochrome or alert red. */
  accent?: 'mono' | 'alert'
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
  .blr-svg.is-paused * { animation-play-state: paused !important; }
  .blr-pulse {
    transform-origin: 132px 74px;
    animation: blr-ring calc(3.2s / var(--speed, 1)) ease-out infinite;
  }
  .blr-door {
    transform-origin: 100px 76px;
  }
  .blr-svg.is-knocking .blr-door {
    animation: blr-rattle 0.85s ease-in-out forwards !important;
  }
  .blr-key-float {
    transform-origin: 132px 74px;
    animation: blr-bob calc(4s / var(--speed, 1)) ease-in-out infinite;
  }
  @keyframes blr-ring {
    0% { transform: scale(0.75); opacity: 0.7; }
    100% { transform: scale(1.65); opacity: 0; }
  }
  @keyframes blr-bob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-3px); }
  }
  @keyframes blr-rattle {
    0%, 100% { transform: translateX(0px); }
    18% { transform: translateX(-3px); }
    36% { transform: translateX(3px); }
    54% { transform: translateX(-2px); }
    72% { transform: translateX(2px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .blr-svg * { animation: none !important; }
  }
`

export function BightLockedRoom({
  size = 120,
  theme = 'dark',
  speed = 1.5,
  paused = false,
  knocking = false,
  accent = 'mono',
  className = '',
  style,
  'aria-label': ariaLabel = 'Sealed geometric doorway with pulsing lock status node',
}: BightLockedRoomProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const statusColor = accent === 'alert' ? '#ff4d4f' : theme === 'dark' ? '#5ba8dc' : '#01497c'
  const svgStyle: CSSVars = {
    ...palette,
    '--b-status': statusColor,
    '--speed': speed,
    ...style,
  }
  const classes = ['blr-svg', paused ? 'is-paused' : '', knocking ? 'is-knocking' : '', className]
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

      {/* Outer arched doorway frame */}
      <path
        d="M66 122V62C66 43.2 81.2 28 100 28C118.8 28 134 43.2 134 62V122"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeDasharray="4 4"
      />

      {/* Door panel */}
      <g className="blr-door">
        <path
          d="M74 122V64C74 49.6 85.6 38 100 38C114.4 38 126 49.6 126 64V122Z"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Inner structural rail */}
        <line
          x1="84"
          y1="68"
          x2="84"
          y2="110"
          stroke="var(--b-stem)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Sealed bight crossbar */}
        <path
          d="M74 84H126"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
          strokeDasharray="3 3"
        />
        {/* Door handle */}
        <circle
          cx="114"
          cy="84"
          r="3.4"
          fill="var(--b-elevated)"
          stroke="var(--b-primary)"
          strokeWidth="1.6"
        />
        <circle cx="84" cy="68" r="2.2" fill="var(--b-accent)" />
        <circle cx="84" cy="110" r="2.2" fill="var(--b-muted)" />
      </g>

      {/* Floating lock / keyhole medallion */}
      <g className="blr-key-float">
        <circle
          className="blr-pulse"
          cx="132"
          cy="74"
          r="15"
          fill="none"
          stroke="var(--b-status)"
          strokeWidth="1.2"
        />
        <circle
          cx="132"
          cy="74"
          r="13"
          fill="var(--b-elevated)"
          stroke="var(--b-status)"
          strokeWidth="1.8"
        />
        <circle cx="132" cy="71.5" r="2.8" fill="var(--b-status)" />
        <line
          x1="132"
          y1="74.3"
          x2="132"
          y2="80"
          stroke="var(--b-status)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

export default BightLockedRoom
