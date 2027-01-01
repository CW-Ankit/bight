'use client'

import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

interface InViewRevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

/**
 * Gentle GPU-composited scroll entrance (adapted from Flawik `in-view-reveal`).
 * Respects `prefers-reduced-motion` by rendering immediately without blur or lift.
 */
export function InViewReveal({ children, delay = 0, className = '' }: InViewRevealProps) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.12 }}
      transition={
        reduceMotion ? { duration: 0 } : { duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }
      }
      className={className}
    >
      {children}
    </motion.div>
  )
}
