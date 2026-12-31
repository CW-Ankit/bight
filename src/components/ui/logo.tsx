import React from 'react'

export interface LogoProps {
  className?: string
  size?: number | string
  variant?: 'filled' | 'outline'
  color?: string
}

export function Logo({ className = '', size = 24, variant = 'filled', color }: LogoProps) {
  const isOutline = variant === 'outline'
  const topColor = color || '#5ba8dc'
  const stemColor = color || '#01497c'
  const bottomColor = color || '#e5e5e5'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Bottom arc */}
      <path
        d="M7 12H13.5C16.26 12 18.5 13.79 18.5 16C18.5 18.21 16.26 19.5 13.5 19.5H7"
        stroke={bottomColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Top arc */}
      <path
        d="M7 5H12.5C14.99 5 17 6.79 17 9C17 11.21 14.99 12 12.5 12H7"
        stroke={topColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Vertical stem */}
      <line
        x1="7"
        y1={isOutline ? 7 : 5}
        x2="7"
        y2={isOutline ? 17.5 : 19.5}
        stroke={stemColor}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Top node */}
      <circle
        cx="7"
        cy="5"
        r={isOutline ? 2 : 2.2}
        fill={isOutline ? 'none' : topColor}
        stroke={isOutline ? topColor : undefined}
        strokeWidth={isOutline ? 1.8 : undefined}
      />
      {/* Bottom node */}
      <circle
        cx="7"
        cy="19.5"
        r={isOutline ? 2 : 2.2}
        fill={isOutline ? 'none' : bottomColor}
        stroke={isOutline ? bottomColor : undefined}
        strokeWidth={isOutline ? 1.8 : undefined}
      />
    </svg>
  )
}
