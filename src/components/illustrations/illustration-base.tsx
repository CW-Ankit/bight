import React from 'react'

export type IllustrationTheme = 'dark' | 'light'

export type CSSVars = React.CSSProperties & {
  [key: `--${string}`]: string | number
}

/**
 * Shared token palette for all Bight schematic SVG illustrations.
 * Dark theme binds directly to CSS custom properties from `globals.css`
 * with exact matching fallbacks so SVGs stay accurate in isolated renders.
 */
const ILLUSTRATION_PALETTES: Record<IllustrationTheme, CSSVars> = {
  dark: {
    '--b-base': 'var(--bg-base, #000814)',
    '--b-surface': 'var(--bg-surface, #0b0d11)',
    '--b-elevated': 'var(--bg-elevated, #12151a)',
    '--b-subtle': 'var(--bg-subtle, #1a1e24)',
    '--b-border': 'var(--border-default, #232830)',
    '--b-border-strong': 'var(--border-subtle, #323842)',
    '--b-primary': 'var(--text-primary, #e5e5e5)',
    '--b-secondary': 'var(--text-secondary, #c5c8ce)',
    '--b-muted': 'var(--text-muted, #8b9098)',
    '--b-faint': 'var(--text-faint, #5b6069)',
    '--b-stem': 'var(--accent-primary, #01497c)',
    '--b-accent': 'var(--accent-primary-text, #5ba8dc)',
    '--b-error': 'var(--state-error, #ff4d4f)',
    '--b-warning': 'var(--state-warning, #fbbf24)',
    '--b-success': 'var(--state-success, #34d399)',
  },
  light: {
    '--b-base': '#f5f6f8',
    '--b-surface': '#ffffff',
    '--b-elevated': '#eef0f3',
    '--b-subtle': '#e5e7eb',
    '--b-border': '#d1d5db',
    '--b-border-strong': '#9ca3af',
    '--b-primary': '#0b0d11',
    '--b-secondary': '#323842',
    '--b-muted': '#5b6069',
    '--b-faint': '#8b9098',
    '--b-stem': '#01497c',
    '--b-accent': '#01497c',
    '--b-error': '#dc2626',
    '--b-warning': '#d97706',
    '--b-success': '#059669',
  },
}

export function getIllustrationStyle(
  theme: IllustrationTheme,
  speed = 1,
  extra?: CSSVars,
  userStyle?: React.CSSProperties
): CSSVars {
  return {
    ...ILLUSTRATION_PALETTES[theme],
    '--speed': speed,
    ...extra,
    ...userStyle,
  }
}

export interface SchematicPlateProps {
  patternId: string
  x?: number
  y?: number
  width?: number
  height?: number
  rx?: number
}

/**
 * Unified architectural dot-matrix drafting frame shared across schematic illustrations.
 * Keeps every illustration anchored to one consistent visual artboard.
 */
export function SchematicPlate({
  patternId,
  x = 24,
  y = 18,
  width = 152,
  height = 114,
  rx = 12,
}: SchematicPlateProps) {
  return (
    <g aria-hidden="true">
      <defs>
        <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="0.65" fill="var(--b-border-strong)" opacity="0.55" />
        </pattern>
      </defs>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        fill="var(--b-surface)"
        fillOpacity="0.65"
      />
      <rect x={x} y={y} width={width} height={height} rx={rx} fill={`url(#${patternId})`} />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        fill="none"
        stroke="var(--b-border)"
        strokeWidth="1"
      />
    </g>
  )
}

export interface SchematicNodeProps {
  x: number
  y: number
  width: number
  height: number
  rx?: number
  dashed?: boolean
  emphasis?: 'default' | 'muted' | 'accent'
  children?: React.ReactNode
}

/**
 * Precision dark schematic card with uniform stroke hierarchy.
 */
export function SchematicNode({
  x,
  y,
  width,
  height,
  rx = 7,
  dashed = false,
  emphasis = 'default',
  children,
}: SchematicNodeProps) {
  const stroke =
    emphasis === 'accent'
      ? 'var(--b-accent)'
      : emphasis === 'muted'
        ? 'var(--b-border-strong)'
        : 'var(--b-secondary)'

  return (
    <g>
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={rx}
        fill={dashed ? 'var(--b-surface)' : 'var(--b-elevated)'}
        fillOpacity={dashed ? 0.5 : 1}
        stroke={stroke}
        strokeWidth={emphasis === 'muted' ? 1.1 : 1.35}
        strokeDasharray={dashed ? '3.5 3.5' : undefined}
      />
      {children}
    </g>
  )
}

export function SchematicPort({
  cx,
  cy,
  tone = 'neutral',
}: {
  cx: number
  cy: number
  tone?: 'neutral' | 'accent' | 'error' | 'hollow'
}) {
  if (tone === 'hollow') {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={2.5}
        fill="var(--b-elevated)"
        stroke="var(--b-muted)"
        strokeWidth="1.2"
      />
    )
  }

  const fill =
    tone === 'accent'
      ? 'var(--b-accent)'
      : tone === 'error'
        ? 'var(--b-error)'
        : 'var(--b-secondary)'

  return (
    <circle
      cx={cx}
      cy={cy}
      r={2.5}
      fill={fill}
      stroke="var(--b-surface)"
      strokeWidth="1"
    />
  )
}
