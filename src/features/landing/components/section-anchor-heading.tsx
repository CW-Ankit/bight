'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SectionAnchorHeadingProps {
  id: string
  children: string
  className?: string
}

/**
 * Section heading with copyable deep-link anchor feedback
 * (adapted from Flawik `fuma-heading-anchor`).
 */
export function SectionAnchorHeading({ id, children, className }: SectionAnchorHeadingProps) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleCopy = async () => {
    const hash = `#${id}`
    const url =
      typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}${hash}` : hash

    try {
      await navigator.clipboard.writeText(url)
    } catch {
      // Fallback: still navigate hash even if clipboard permissions are restricted
    }

    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', hash)
    }

    setCopied(true)
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
    }
    timerRef.current = window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <h2
      className={cn(
        'font-heading text-3xl font-bold tracking-tight text-text-primary sm:text-4xl',
        className
      )}
    >
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`Copy link to ${children}`}
        className="group inline-flex cursor-pointer items-center gap-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent-primary-text/60 focus-visible:ring-offset-4 focus-visible:ring-offset-bg-base rounded-lg"
      >
        <span>{children}</span>
        {copied ? (
          <Check
            className="h-5 w-5 shrink-0 text-state-success transition-opacity duration-200"
            aria-hidden="true"
          />
        ) : (
          <Link2
            className="h-5 w-5 shrink-0 text-text-faint opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
            aria-hidden="true"
          />
        )}
      </button>
    </h2>
  )
}
