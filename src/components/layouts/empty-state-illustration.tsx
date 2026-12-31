'use client'

import { cn } from '@/lib/utils'
import {
  BightEmptySearch,
  BightEmptyShared,
  BightEmptySpecs,
  BightEmptyState,
} from '@/components/illustrations'

export type EmptyStateType = 'projects' | 'shared' | 'search' | 'specs' | 'generic'

interface EmptyStateIllustrationProps {
  type: EmptyStateType
  className?: string
}

/**
 * Illustration router for empty states across the dashboard and AI sidebar.
 */
export function EmptyStateIllustration({ type, className }: EmptyStateIllustrationProps) {
  return (
    <div className={cn('flex items-center justify-center mx-auto select-none', className)}>
      {type === 'shared' ? (
        <BightEmptyShared size={160} theme="dark" />
      ) : type === 'search' ? (
        <BightEmptySearch size="md" theme="dark" />
      ) : type === 'specs' ? (
        <BightEmptySpecs size={160} theme="dark" />
      ) : (
        <BightEmptyState width={160} theme="dark" />
      )}
    </div>
  )
}
