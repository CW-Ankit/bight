import { v } from 'convex/values'
import { internalMutation, query } from './_generated/server'
import type { Doc } from './_generated/dataModel'
import { templatePayloadValidator } from './lib/templateValidators'

function formatTemplateDoc(doc: Doc<'templates'>) {
  return {
    ...doc,
    id: doc.slug,
  }
}

export const list = query({
  args: {
    category: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const bound = Math.min(Math.max(args.limit ?? 100, 1), 100)
    const category = args.category?.trim()

    const docs =
      category && category !== 'All'
        ? await ctx.db
            .query('templates')
            .withIndex('by_category', (q) => q.eq('category', category))
            .take(bound)
        : await ctx.db.query('templates').withIndex('by_order').take(bound)

    return docs
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name))
      .map(formatTemplateDoc)
  },
})

/**
 * Lightweight template catalog query omitting full `nodes` and `edges` arrays
 * for pickers and lists that only display metadata.
 */
export const listSummaries = query({
  args: {
    category: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const bound = Math.min(Math.max(args.limit ?? 100, 1), 100)
    const category = args.category?.trim()

    const docs =
      category && category !== 'All'
        ? await ctx.db
            .query('templates')
            .withIndex('by_category', (q) => q.eq('category', category))
            .take(bound)
        : await ctx.db.query('templates').withIndex('by_order').take(bound)

    return docs
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name))
      .map(({ nodes: _nodes, edges: _edges, ...summary }) => ({
        ...summary,
        id: summary.slug,
      }))
  },
})

/**
 * Compact template catalog query for thumbnail grids (`StarterTemplatesModal`,
 * `StarterTemplatesRow`). Keeps only the geometry/label fields required by
 * `DiagramSvg` / `CanvasPreview` and search, stripping full editor styles.
 */
export const listPreviewSummaries = query({
  args: {
    category: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const bound = Math.min(Math.max(args.limit ?? 100, 1), 100)
    const category = args.category?.trim()

    const docs =
      category && category !== 'All'
        ? await ctx.db
            .query('templates')
            .withIndex('by_category', (q) => q.eq('category', category))
            .take(bound)
        : await ctx.db.query('templates').withIndex('by_order').take(bound)

    return docs
      .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name))
      .map((doc) => ({
        _id: doc._id,
        id: doc.slug,
        slug: doc.slug,
        name: doc.name,
        category: doc.category,
        description: doc.description,
        useCase: doc.useCase,
        tags: doc.tags,
        complexity: doc.complexity,
        featured: doc.featured,
        order: doc.order,
        nodeCount: doc.nodeCount,
        edgeCount: doc.edgeCount,
        nodes: doc.nodes.map((n) => ({
          id: n.id,
          type: n.type,
          position: n.position,
          ...(n.zIndex !== undefined ? { zIndex: n.zIndex } : {}),
          ...(n.width !== undefined ? { width: n.width } : {}),
          ...(n.height !== undefined ? { height: n.height } : {}),
          ...(n.style?.width !== undefined || n.style?.height !== undefined
            ? {
                style: {
                  ...(n.style.width !== undefined ? { width: n.style.width } : {}),
                  ...(n.style.height !== undefined ? { height: n.style.height } : {}),
                },
              }
            : {}),
          data: {
            label: n.data?.label ?? '',
            ...(n.data?.shape ? { shape: n.data.shape } : {}),
            ...(n.data?.color ? { color: n.data.color } : {}),
            ...(n.data?.borderStyle ? { borderStyle: n.data.borderStyle } : {}),
            ...(n.data?.strokeColor ? { strokeColor: n.data.strokeColor } : {}),
            ...(n.data?.fontSize ? { fontSize: n.data.fontSize } : {}),
          },
        })),
        edges: doc.edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          ...(e.sourceHandle ? { sourceHandle: e.sourceHandle } : {}),
          ...(e.targetHandle ? { targetHandle: e.targetHandle } : {}),
          ...(e.data
            ? {
                data: {
                  ...(e.data.label ? { label: e.data.label } : {}),
                  ...(e.data.lineStyle ? { lineStyle: e.data.lineStyle } : {}),
                  ...(e.data.lineType ? { lineType: e.data.lineType } : {}),
                  ...(e.data.arrowType ? { arrowType: e.data.arrowType } : {}),
                  ...(e.data.strokeColor ? { strokeColor: e.data.strokeColor } : {}),
                  ...(e.data.animated ? { animated: e.data.animated } : {}),
                },
              }
            : {}),
        })),
      }))
  },
})

export const getBySlug = query({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    const slug = args.slug.trim()
    if (!slug) {
      return null
    }

    const doc = await ctx.db
      .query('templates')
      .withIndex('by_slug', (q) => q.eq('slug', slug))
      .unique()

    return doc ? formatTemplateDoc(doc) : null
  },
})

export const upsertBatch = internalMutation({
  args: {
    templates: v.array(templatePayloadValidator),
    pruneMissing: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const now = Date.now()
    let inserted = 0
    let updated = 0
    let deleted = 0

    const incomingSlugs = new Set<string>()

    for (const [index, tpl] of args.templates.entries()) {
      const slug = tpl.slug.trim()
      incomingSlugs.add(slug)

      const existing = await ctx.db
        .query('templates')
        .withIndex('by_slug', (q) => q.eq('slug', slug))
        .unique()

      const record = {
        slug,
        name: tpl.name.trim(),
        category: tpl.category.trim(),
        description: tpl.description.trim(),
        useCase: tpl.useCase.trim(),
        tags: tpl.tags,
        complexity: tpl.complexity,
        featured: Boolean(tpl.featured),
        order: tpl.order ?? index + 1,
        nodeCount: tpl.nodes.length,
        edgeCount: tpl.edges.length,
        nodes: tpl.nodes,
        edges: tpl.edges,
        updatedAt: now,
      }

      if (existing) {
        await ctx.db.patch(existing._id, record)
        updated += 1
      } else {
        await ctx.db.insert('templates', {
          ...record,
          createdAt: now,
        })
        inserted += 1
      }
    }

    if (args.pruneMissing) {
      const PRUNE_PAGE_SIZE = 200
      let cursor: string | null = null
      for (;;) {
        const page = await ctx.db.query('templates').paginate({ numItems: PRUNE_PAGE_SIZE, cursor })
        for (const doc of page.page) {
          if (!incomingSlugs.has(doc.slug)) {
            await ctx.db.delete(doc._id)
            deleted += 1
          }
        }
        if (page.isDone) break
        cursor = page.continueCursor
      }
    }

    return {
      inserted,
      updated,
      deleted,
      total: args.templates.length,
    }
  },
})
