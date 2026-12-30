import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightErrorTrippedProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Electric spark highlight color preset. */
  accent?: 'mono' | 'amber' | 'red'
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations cleanly in place. */
  paused?: boolean
  /** Trigger the 850ms interactive plug-lunge & double-spark zap burst. */
  zapping?: boolean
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

const ACCENT_MAP = {
  mono: { dark: '#e5e5e5', light: '#000814' },
  amber: { dark: '#fbbf24', light: '#fbbf24' },
  red: { dark: '#ff4d4f', light: '#ff4d4f' },
} as const

const SVG_STYLES = `
  .bet-svg.is-paused * { animation-play-state: paused !important; }
  .bet-spark {
    transform-origin: 100px 72px;
    animation: bet-flicker calc(1.9s / var(--speed, 1)) ease-in-out infinite;
  }
  .bet-plug-l {
    transform-origin: 70px 72px;
    animation: bet-drift-l calc(3.8s / var(--speed, 1)) ease-in-out infinite;
  }
  .bet-plug-r {
    transform-origin: 130px 72px;
    animation: bet-drift-r calc(3.8s / var(--speed, 1)) ease-in-out infinite;
  }
  .bet-svg.is-zapping .bet-plug-l {
    animation: bet-lunge-l 0.85s ease-in-out forwards !important;
  }
  .bet-svg.is-zapping .bet-plug-r {
    animation: bet-lunge-r 0.85s ease-in-out forwards !important;
  }
  .bet-svg.is-zapping .bet-spark {
    animation: bet-zap 0.85s ease-out forwards !important;
  }
  @keyframes bet-flicker {
    0%, 100% { opacity: 0.35; transform: scale(0.9); }
    45% { opacity: 1; transform: scale(1.1); }
    60% { opacity: 0.5; transform: scale(0.95); }
    75% { opacity: 0.95; transform: scale(1.06); }
  }
  @keyframes bet-drift-l {
    0%, 100% { transform: translate(0px, 0px); }
    50% { transform: translate(-2px, -3px); }
  }
  @keyframes bet-drift-r {
    0%, 100% { transform: translate(0px, 0px); }
    50% { transform: translate(2px, 3px); }
  }
  @keyframes bet-lunge-l {
    0%, 100% { transform: translateX(0px); }
    40% { transform: translateX(6px); }
  }
  @keyframes bet-lunge-r {
    0%, 100% { transform: translateX(0px); }
    40% { transform: translateX(-6px); }
  }
  @keyframes bet-zap {
    0% { transform: scale(0.8); opacity: 0.5; }
    35% { transform: scale(1.45); opacity: 1; }
    100% { transform: scale(1); opacity: 0.8; }
  }
  @media (prefers-reduced-motion: reduce) {
    .bet-svg * { animation: none !important; }
  }
`

export function BightErrorTripped({
  size = 160,
  theme = 'dark',
  accent = 'mono',
  speed = 1,
  paused = false,
  zapping = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Disconnected geometric cable arc with an electric spark in the gap',
}: BightErrorTrippedProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const sparkColor = ACCENT_MAP[accent][theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--b-spark': sparkColor,
    '--speed': speed,
    ...style,
  }
  const classes = ['bet-svg', paused ? 'is-paused' : '', zapping ? 'is-zapping' : '', className]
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

      {/* Left severed bight cable & plug */}
      <g className="bet-plug-l">
        <path
          d="M28 92C44 92 48 72 64 72"
          stroke="var(--b-primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M36 92C48 104 64 102 74 90"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
          strokeDasharray="3 4"
          strokeLinecap="round"
        />
        <circle
          cx="28"
          cy="92"
          r="3.8"
          fill="var(--b-stem)"
          stroke="var(--b-accent)"
          strokeWidth="1.6"
        />
        {/* Plug housing */}
        <rect
          x="64"
          y="63"
          width="18"
          height="18"
          rx="4"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="1.8"
        />
        <line
          x1="82"
          y1="68"
          x2="88"
          y2="68"
          stroke="var(--b-muted)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="82"
          y1="76"
          x2="88"
          y2="76"
          stroke="var(--b-muted)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>

      {/* Right severed bight socket & cable */}
      <g className="bet-plug-r">
        <path
          d="M172 54C154 54 150 72 136 72"
          stroke="var(--b-accent)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle
          cx="172"
          cy="54"
          r="3.8"
          fill="var(--b-elevated)"
          stroke="var(--b-accent)"
          strokeWidth="1.8"
        />
        {/* Socket housing */}
        <rect
          x="118"
          y="63"
          width="18"
          height="18"
          rx="4"
          fill="var(--b-surface)"
          stroke="var(--b-primary)"
          strokeWidth="1.8"
        />
        <circle cx="127" cy="68" r="1.6" fill="var(--b-muted)" />
        <circle cx="127" cy="76" r="1.6" fill="var(--b-muted)" />
      </g>

      {/* Center electric spark / fault arc */}
      <g className="bet-spark">
        <path
          d="M101 56L95 70H102L98 88"
          stroke="var(--b-spark)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="92"
          y1="60"
          x2="88"
          y2="55"
          stroke="var(--b-spark)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="108"
          y1="62"
          x2="112"
          y2="57"
          stroke="var(--b-spark)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="107"
          y1="84"
          x2="111"
          y2="89"
          stroke="var(--b-spark)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

export default BightErrorTripped
