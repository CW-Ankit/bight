import React from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightEmptySpecsProps {
  /** Display width in pixels (height scales automatically at 4:3). */
  size?: number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Trigger the 0.9s interactive blueprint drafting burst. */
  writing?: boolean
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
  .besp-svg.is-paused * { animation-play-state: paused !important; }
  .besp-cursor {
    animation: besp-blink calc(1.1s / var(--speed, 1)) ease-in-out infinite;
  }
  .besp-stylus {
    transform-origin: 138px 54px;
    animation: besp-poise calc(4.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .besp-line-draw {
    stroke-dasharray: 44;
    stroke-dashoffset: 0;
  }
  .besp-svg.is-writing .besp-line-draw {
    animation: besp-draw 0.9s ease-out forwards !important;
  }
  .besp-svg.is-writing .besp-stylus {
    animation: besp-write-motion 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
  }
  @keyframes besp-blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.15; }
  }
  @keyframes besp-poise {
    0%, 100% { transform: translate(0px, 0px); }
    50% { transform: translate(-2px, -4px); }
  }
  @keyframes besp-draw {
    from { stroke-dashoffset: 44; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes besp-write-motion {
    0% { transform: translate(-24px, 10px); }
    55% { transform: translate(-4px, 2px); }
    100% { transform: translate(0px, 0px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .besp-svg * { animation: none !important; }
  }
`

export function BightEmptySpecs({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  writing = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Blank blueprint specification sheet with a poised drafting arc',
}: BightEmptySpecsProps) {
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['besp-svg', paused ? 'is-paused' : '', writing ? 'is-writing' : '', className]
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

      {/* Back stacked sheet */}
      <rect
        x="68"
        y="30"
        width="68"
        height="84"
        rx="8"
        fill="var(--b-elevated)"
        stroke="var(--b-border)"
        strokeWidth="1.2"
        transform="rotate(4 102 72)"
      />

      {/* Primary blueprint sheet */}
      <rect
        x="62"
        y="30"
        width="72"
        height="86"
        rx="8"
        fill="var(--b-surface)"
        stroke="var(--b-primary)"
        strokeWidth="1.8"
      />

      {/* Sheet spine / accent rule */}
      <line
        x1="74"
        y1="44"
        x2="74"
        y2="98"
        stroke="var(--b-stem)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.7"
      />
      <circle cx="74" cy="44" r="2.6" fill="var(--b-accent)" />
      <circle cx="74" cy="98" r="2.4" fill="var(--b-primary)" />

      {/* Blueprint skeleton lines */}
      <line
        x1="84"
        y1="46"
        x2="112"
        y2="46"
        stroke="var(--b-primary)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <line
        className="besp-line-draw"
        x1="84"
        y1="62"
        x2="122"
        y2="62"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <line
        className="besp-line-draw"
        x1="84"
        y1="74"
        x2="118"
        y2="74"
        stroke="var(--b-border-muted)"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <line
        className="besp-line-draw"
        x1="84"
        y1="86"
        x2="108"
        y2="86"
        stroke="var(--b-accent)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Blinking drafting caret */}
      <line
        className="besp-cursor"
        x1="112"
        y1="82"
        x2="112"
        y2="90"
        stroke="var(--b-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Poised geometric drafting arc / stylus */}
      <g className="besp-stylus">
        <path
          d="M126 76C140 76 146 62 140 50"
          stroke="var(--b-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="126"
          y1="76"
          x2="146"
          y2="46"
          stroke="var(--b-primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="146" cy="46" r="3.4" fill="var(--b-accent)" />
        <circle cx="124" cy="79" r="2.2" fill="var(--b-primary)" />
      </g>
    </svg>
  )
}

export default BightEmptySpecs
