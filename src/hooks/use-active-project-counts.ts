'use client'

import { useMemo } from 'react'
import { useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'
import type { Id } from '@/convex/_generated/dataModel'

const EMPTY_COUNTS: Record<string, number> = {}

/**
 * Subscribes to live collaborator counts strictly for the given visible
 * project IDs so presence heartbeats only invalidate subscribers watching
 * that specific project instead of every user's `projects.list` query.
 */
export function useActiveProjectCounts(
  projectIds: readonly Id<'projects'>[]
): Record<string, number> {
  const key = useMemo(() => {
    if (projectIds.length === 0) return ''
    return Array.from(new Set(projectIds)).sort().slice(0, 100).join(',')
  }, [projectIds])

  const stableIds = useMemo(
    () => (key ? (key.split(',') as Id<'projects'>[]) : []),
    [key]
  )

  const counts = useQuery(
    api.presence.getActiveCountsForProjects,
    stableIds.length > 0 ? { projectIds: stableIds } : 'skip'
  )

  return (counts as Record<string, number> | undefined) ?? EMPTY_COUNTS
}
