import React, { useId } from 'react'

type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

export interface BightEmptyCanvasProps {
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
  .bec-svg.is-paused * { animation-play-state: paused !important; }
  .bec-arc-guide {
    stroke-dasharray: 96;
    stroke-dashoffset: 0;
    animation: bec-trace calc(4.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .bec-target-node {
    transform-origin: 132px 68px;
    animation: bec-target-pulse calc(3.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .bec-target-ring {
    transform-origin: 132px 68px;
    animation: bec-ring-expand calc(3.2s / var(--speed, 1)) ease-out infinite;
  }
  .bec-origin-group {
    transform-origin: 58px 86px;
    animation: bec-bob calc(4.2s / var(--speed, 1)) ease-in-out infinite;
  }
  .bec-svg.is-active .bec-target-node {
    animation: bec-burst 0.65s cubic-bezier(0.22, 1, 0.36, 1) forwards !important;
  }
  .bec-svg.is-active .bec-arc-guide {
    stroke: var(--b-accent);
  }
  @keyframes bec-trace {
    0%, 100% { stroke-dashoffset: 0; opacity: 0.7; }
    50% { stroke-dashoffset: -24; opacity: 1; }
  }
  @keyframes bec-target-pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.06); }
  }
  @keyframes bec-ring-expand {
    0% { transform: scale(0.85); opacity: 0.55; }
    100% { transform: scale(1.45); opacity: 0; }
  }
  @keyframes bec-bob {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-3px); }
  }
  @keyframes bec-burst {
    0% { transform: scale(1); }
    45% { transform: scale(1.16); }
    100% { transform: scale(1); }
  }
  @media (prefers-reduced-motion: reduce) {
    .bec-svg * { animation: none !important; }
  }
`

export function BightEmptyCanvas({
  size = 160,
  theme = 'dark',
  speed = 1,
  paused = false,
  active = false,
  className = '',
  style,
  'aria-label':
    ariaLabel = 'Empty canvas with a guiding rope arc pointing to a dashed add-node frame',
}: BightEmptyCanvasProps) {
  const gridId = useId()
  const height = Math.round(size * 0.75)
  const palette = PALETTES[theme]
  const svgStyle: CSSVars = {
    ...palette,
    '--speed': speed,
    ...style,
  }
  const classes = ['bec-svg', paused ? 'is-paused' : '', active ? 'is-active' : '', className]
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
      <defs>
        <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="0.9" fill="var(--b-border-muted)" opacity="0.6" />
        </pattern>
      </defs>

      {/* Subtle infinite canvas dot field */}
      <rect x="24" y="22" width="152" height="106" rx="12" fill={`url(#${gridId})`} />
      <rect
        x="24"
        y="22"
        width="152"
        height="106"
        rx="12"
        stroke="var(--b-border)"
        strokeWidth="1.2"
      />

      {/* Connecting bight arc leading from seed node to empty dashed node */}
      <path
        className="bec-arc-guide"
        d="M66 86C84 86 84 68 106 68"
        stroke="var(--b-accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="5 4"
      />
      {/* Lower faint counter-arc */}
      <path
        d="M66 86C86 106 116 108 132 94"
        stroke="var(--b-border-muted)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="3 5"
      />

      {/* Origin anchor cluster */}
      <g className="bec-origin-group">
        <line
          x1="58"
          y1="68"
          x2="58"
          y2="96"
          stroke="var(--b-stem)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M58 68C70 68 74 78 66 86"
          stroke="var(--b-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="58" cy="68" r="3.6" fill="var(--b-accent)" />
        <circle
          cx="58"
          cy="86"
          r="4.6"
          fill="var(--b-elevated)"
          stroke="var(--b-primary)"
          strokeWidth="2"
        />
        <circle cx="58" cy="96" r="2.2" fill="var(--b-muted)" />
      </g>

      {/* Target dashed add-node slot */}
      <circle
        className="bec-target-ring"
        cx="132"
        cy="68"
        r="22"
        fill="none"
        stroke="var(--b-accent)"
        strokeWidth="1.2"
      />
      <g className="bec-target-node">
        <rect
          x="108"
          y="48"
          width="48"
          height="40"
          rx="10"
          fill="var(--b-surface)"
          stroke="var(--b-border-muted)"
          strokeWidth="1.6"
          strokeDasharray="4 3.5"
        />
        {/* Crisp plus mark */}
        <line
          x1="132"
          y1="61"
          x2="132"
          y2="75"
          stroke="var(--b-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <line
          x1="125"
          y1="68"
          x2="139"
          y2="68"
          stroke="var(--b-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Port dots */}
        <circle cx="108" cy="68" r="2.8" fill="var(--b-accent)" />
        <circle
          cx="156"
          cy="68"
          r="2.4"
          fill="var(--b-elevated)"
          stroke="var(--b-muted)"
          strokeWidth="1.2"
        />
      </g>

      {/* Corner registration ticks */}
      <g stroke="var(--b-border-muted)" strokeWidth="1.2" strokeLinecap="round">
        <path d="M32 34V30H36" />
        <path d="M168 34V30H164" />
        <path d="M32 116V120H36" />
        <path d="M168 116V120H164" />
      </g>
    </svg>
  )
}

export default BightEmptyCanvas
