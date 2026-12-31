import React, { useId } from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightEmptySearchProps {
  /** Preset size token ('sm' = 120px, 'md' = 160px, 'lg' = 200px) or custom width in px. */
  size?: 'sm' | 'md' | 'lg' | number
  /** Palette preset. */
  theme?: 'dark' | 'light'
  /** Animation playback speed multiplier (default: 1). */
  speed?: number
  /** Pause all SVG animations. */
  paused?: boolean
  /** Trigger the 0.85s brisk double-scan animation burst. */
  scanning?: boolean
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const SIZE_MAP = {
  sm: 120,
  md: 160,
  lg: 200,
} as const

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
  .besr-svg.is-paused * { animation-play-state: paused !important; }
  .besr-lens {
    transform-origin: 100px 68px;
    animation: besr-orbit calc(5s / var(--speed, 1)) ease-in-out infinite;
  }
  .besr-sweep {
    animation: besr-pulse calc(2.5s / var(--speed, 1)) ease-in-out infinite;
  }
  .besr-arc {
    animation: besr-arc-shift calc(5s / var(--speed, 1)) ease-in-out infinite;
  }
  .besr-svg.is-scanning .besr-lens {
    animation: besr-scan-burst 0.85s ease-in-out forwards !important;
  }
  @keyframes besr-orbit {
    0%, 100% { transform: translate(-10px, -2px); }
    50% { transform: translate(12px, 4px); }
  }
  @keyframes besr-pulse {
    0%, 100% { opacity: 0.28; }
    50% { opacity: 0.65; }
  }
  @keyframes besr-arc-shift {
    0%, 100% { opacity: 0.5; }
    50% { opacity: 0.9; }
  }
  @keyframes besr-scan-burst {
    0% { transform: translate(-14px, 0px); }
    35% { transform: translate(16px, -4px); }
    70% { transform: translate(-8px, 6px); }
    100% { transform: translate(0px, 0px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .besr-svg * { animation: none !important; }
  }
`

export function BightEmptySearch({
  size = 'md',
  theme = 'dark',
  speed = 1,
  paused = false,
  scanning = false,
  className = '',
  style,
  'aria-label': ariaLabel = 'Scanning arc lens sweeping over empty search nodes',
}: BightEmptySearchProps) {
  const clipId = useId()
  const width = typeof size === 'number' ? size : SIZE_MAP[size]
  const height = Math.round(width * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['besr-svg', paused ? 'is-paused' : '', scanning ? 'is-scanning' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <svg
      width={width}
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
      <defs>
        <clipPath id={clipId}>
          <circle cx="98" cy="68" r="24" />
        </clipPath>
      </defs>

      {/* Horizon rule */}
      <line
        x1="30"
        y1="120"
        x2="170"
        y2="120"
        stroke="var(--b-border)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Background node placeholders (empty results) */}
      <g opacity="0.7">
        <path
          d="M52 54C74 42 126 42 148 54"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />
        <path
          d="M52 88C74 100 126 100 148 88"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
          strokeDasharray="3 4"
        />
        <circle
          cx="52"
          cy="54"
          r="5"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
        />
        <circle
          cx="148"
          cy="54"
          r="5"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
        />
        <circle
          cx="52"
          cy="88"
          r="4"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
        />
        <circle
          cx="148"
          cy="88"
          r="4"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.4"
        />
        <rect x="74" y="96" width="52" height="5" rx="2.5" fill="var(--b-border)" />
        <rect x="84" y="105" width="32" height="4" rx="2" fill="var(--b-border)" opacity="0.65" />
      </g>

      {/* Sweeping geometric magnifier lens */}
      <g className="besr-lens">
        {/* Handle / stem */}
        <line
          x1="115"
          y1="85"
          x2="132"
          y2="102"
          stroke="var(--b-stem)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <circle cx="132" cy="102" r="2.6" fill="var(--b-primary)" />

        {/* Outer ring */}
        <circle
          cx="98"
          cy="68"
          r="25"
          fill="var(--b-surface)"
          fillOpacity="0.88"
          stroke="var(--b-primary)"
          strokeWidth="2.2"
        />
        {/* Inner luminous bight arc */}
        <path
          className="besr-arc"
          d="M80 68A18 18 0 0 1 108 52.8"
          stroke="var(--b-accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* Empty crosshair inside lens */}
        <g clipPath={`url(#${clipId})`}>
          <circle
            className="besr-sweep"
            cx="98"
            cy="68"
            r="14"
            fill="none"
            stroke="var(--b-accent)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1="90"
            y1="68"
            x2="106"
            y2="68"
            stroke="var(--b-muted)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <line
            x1="98"
            y1="60"
            x2="98"
            y2="76"
            stroke="var(--b-muted)"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="98" cy="68" r="2.4" fill="var(--b-accent)" />
        </g>
        {/* Rim specular node */}
        <circle cx="115" cy="85" r="2.8" fill="var(--b-accent)" />
      </g>
    </svg>
  )
}

export default BightEmptySearch
