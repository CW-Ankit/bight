import { v } from 'convex/values'
import { mutation, query } from './_generated/server'
import type { Id } from './_generated/dataModel'
import { resolveProjectAccess } from './lib/access'

const DEFAULT_ACTIVE_WINDOW_MS = 60 * 1000
const MAX_PROJECTS_PER_QUERY = 100
const MAX_PRESENCE_ROWS_PER_PROJECT = 50

/**
 * Returns live collaborator counts keyed by projectId strictly for the
 * requested accessible projects. Querying per-project via `by_projectId`
 * ensures a presence heartbeat only invalidates subscribers watching that
 * project rather than triggering global `projects.list` re-runs across users.
 */
export const getActiveCountsForProjects = query({
  args: {
    projectIds: v.array(v.id('projects')),
    activeAfterMs: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity || args.projectIds.length === 0) return {} as Record<string, number>

    const cutoff = args.activeAfterMs ?? Date.now() - DEFAULT_ACTIVE_WINDOW_MS
    const uniqueIds = Array.from(new Set(args.projectIds)).slice(0, MAX_PROJECTS_PER_QUERY)

    const entries = await Promise.all(
      uniqueIds.map(async (projectId) => {
        const project = await ctx.db.get(projectId)
        if (!project) return null
        const access = await resolveProjectAccess(ctx, project, identity)
        if (!access) return null

        const rows = await ctx.db
          .query('presence')
          .withIndex('by_projectId', (q) => q.eq('projectId', projectId))
          .take(MAX_PRESENCE_ROWS_PER_PROJECT)

        const activeUsers = new Set<string>()
        for (const row of rows) {
          if (row.lastActive > cutoff) {
            activeUsers.add(row.userId)
          }
        }
        return [projectId, activeUsers.size] as const
      })
    )

    const counts: Record<Id<'projects'>, number> = {}
    for (const entry of entries) {
      if (entry && entry[1] > 0) {
        counts[entry[0]] = entry[1]
      }
    }
    return counts
  },
})

export const setPresence = mutation({
  args: { projectId: v.id('projects') },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) {
      // Public read-only viewers do not record authenticated presence rows
      return null
    }

    const project = await ctx.db.get(args.projectId)
    if (!project) {
      return null
    }

    const access = await resolveProjectAccess(ctx, project, identity)
    if (!access) {
      return null
    }

    const userId = identity.tokenIdentifier
    const existing = await ctx.db
      .query('presence')
      .withIndex('by_projectId_and_userId', (q) =>
        q.eq('projectId', args.projectId).eq('userId', userId)
      )
      .unique()

    const now = Date.now()
    if (existing) {
      await ctx.db.patch(existing._id, { lastActive: now })
    } else {
      await ctx.db.insert('presence', {
        userId,
        projectId: args.projectId,
        lastActive: now,
      })
    }

    return true
  },
})

export const clearPresence = mutation({
  args: { projectId: v.id('projects') },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity()
    if (!identity) return null

    const userId = identity.tokenIdentifier
    const existing = await ctx.db
      .query('presence')
      .withIndex('by_projectId_and_userId', (q) =>
        q.eq('projectId', args.projectId).eq('userId', userId)
      )
      .unique()

    if (existing) {
      await ctx.db.delete(existing._id)
    }

    return true
  },
})
