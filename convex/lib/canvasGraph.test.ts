import { describe, expect, it } from 'vitest'
import {
  AI_DEFAULT_NODE_SIZES,
  UI_DEFAULT_NODE_SIZES,
  alignNodes,
  computeLayeredLayout,
  deoverlapArchitectureNodes,
  distributeNodes,
  findEnclosedChildIds,
  fitFrameAroundNodeIds,
  getNodeBox,
  getNodeZIndex,
  normalizeOpacity,
  reorderNodesTiered,
  resolveOptimalHandles,
  resolvePaletteStrokeColor,
  resolveStrokeColor,
  type GraphEdgeLike,
  type GraphNodeLike,
} from './canvasGraph'

describe('canvasGraph shared domain & geometry engine', () => {
  it('normalizes decimal and percentage opacities and resolves palette colors consistently', () => {
    expect(normalizeOpacity(0.5)).toBe(50)
    expect(normalizeOpacity(0.01)).toBe(10)
    expect(normalizeOpacity(85)).toBe(85)
    expect(normalizeOpacity(150)).toBe(100)
    expect(normalizeOpacity('invalid')).toBeNull()

    expect(resolvePaletteStrokeColor('default', 'text')).toBe('var(--text-primary)')
    expect(resolvePaletteStrokeColor('default', 'edge')).toBe('var(--border-subtle)')
    expect(resolvePaletteStrokeColor('default', 'node')).toBe('#323842')
    expect(resolveStrokeColor('blue', 'node')).toBe('#52A8FF')
    expect(resolveStrokeColor('#ff00aa', 'edge')).toBe('#ff00aa')
    expect(resolveStrokeColor('javascript:alert(1)', 'edge')).toBeNull()
  })

  it('computes node boxes, optimal handles, and frame enclosure/fitting', () => {
    const frame: GraphNodeLike = {
      id: 'vpc',
      position: { x: 0, y: 0 },
      style: { width: 500, height: 400 },
      data: { shape: 'frame', color: 'teal' },
    }
    const api = {
      id: 'api',
      position: { x: 80, y: 100 },
      data: { shape: 'rectangle', color: 'blue' },
    }
    const db = {
      id: 'db',
      position: { x: 320, y: 100 },
      data: { shape: 'cylinder', color: 'green' },
    }
    const outside = {
      id: 'cdn',
      position: { x: 900, y: 900 },
      data: { shape: 'hexagon', color: 'purple' },
    }

    expect(getNodeBox(api, AI_DEFAULT_NODE_SIZES)).toEqual({
      x: 80,
      y: 100,
      width: 150,
      height: 70,
    })
    expect(getNodeBox(api, UI_DEFAULT_NODE_SIZES)).toEqual({
      x: 80,
      y: 100,
      width: 160,
      height: 76,
    })

    expect(resolveOptimalHandles(api, db, UI_DEFAULT_NODE_SIZES)).toEqual({
      sourceHandle: 'right-source',
      targetHandle: 'left-target',
    })

    const children = findEnclosedChildIds(frame, [frame, api, db, outside], AI_DEFAULT_NODE_SIZES)
    expect(children).toEqual(['api', 'db'])

    const fitted = fitFrameAroundNodeIds(frame, new Set(children), [frame, api, db, outside], {
      padding: 30,
      topExtra: 10,
      sizeMap: AI_DEFAULT_NODE_SIZES,
    })
    expect(fitted.position).toEqual({ x: 50, y: 60 })
    expect(fitted.width).toBe(450)
    expect(fitted.height).toBe(140)
  })

  it('aligns, distributes, deoverlaps, and reorders tiered layers without frame bleed', () => {
    const nodes = [
      { id: 'f1', position: { x: 0, y: 0 }, style: { zIndex: 99 }, data: { shape: 'frame' } },
      { id: 'n1', position: { x: 10, y: 10 }, data: { shape: 'rectangle' } },
      { id: 'n2', position: { x: 15, y: 15 }, data: { shape: 'rectangle' } },
      { id: 'n3', position: { x: 310, y: 40 }, data: { shape: 'rectangle' } },
    ]

    const aligned = alignNodes(nodes, new Set(['n1', 'n2', 'n3']), 'top', UI_DEFAULT_NODE_SIZES)
    expect(aligned.filter((n) => n.id !== 'f1').map((n) => n.position?.y)).toEqual([10, 10, 10])

    const dist = distributeNodes(
      [
        { id: 'a', position: { x: 0, y: 0 }, style: { width: 100, height: 50 }, data: {} },
        { id: 'b', position: { x: 50, y: 0 }, style: { width: 100, height: 50 }, data: {} },
        { id: 'c', position: { x: 300, y: 0 }, style: { width: 100, height: 50 }, data: {} },
      ],
      new Set(['a', 'b', 'c']),
      'horizontal',
      UI_DEFAULT_NODE_SIZES
    )
    expect(dist.map((n) => n.position?.x)).toEqual([0, 150, 300])

    const deoverlapped = deoverlapArchitectureNodes(nodes, AI_DEFAULT_NODE_SIZES)
    expect(deoverlapped[1].position).not.toEqual(deoverlapped[2].position)

    const tiered = reorderNodesTiered(nodes, new Set(['n1']), 'front')
    const zById = new Map(tiered.map((n) => [n.id, getNodeZIndex(n)]))
    expect(zById.get('f1')!).toBeLessThan(0)
    expect(zById.get('n1')!).toBeGreaterThan(zById.get('n3')!)
    const frameOut = tiered.find((n) => n.id === 'f1')!
    expect('zIndex' in ((frameOut.style as Record<string, unknown>) ?? {})).toBe(false)
  })

  it('computes topological LR layout with cycle settling and automatic frame re-fitting', () => {
    const nodes: GraphNodeLike[] = [
      {
        id: 'frame-core',
        position: { x: 40, y: 40 },
        style: { width: 700, height: 500 },
        data: { shape: 'frame' },
      },
      { id: 'a', position: { x: 100, y: 100 }, data: { shape: 'rectangle' } },
      { id: 'b', position: { x: 100, y: 120 }, data: { shape: 'rectangle' } },
      { id: 'c', position: { x: 100, y: 140 }, data: { shape: 'rectangle' } },
    ]
    const edges: GraphEdgeLike[] = [
      { id: 'e1', source: 'a', target: 'b' },
      { id: 'e2', source: 'b', target: 'c' },
      { id: 'e3', source: 'c', target: 'b' }, // cycle settled cleanly in trailing layer
    ]

    const laidOut = computeLayeredLayout(nodes, edges, {
      direction: 'LR',
      anchorMode: 'candidates',
      sizeMap: UI_DEFAULT_NODE_SIZES,
    })

    const posById = new Map(laidOut.nodes.map((n) => [n.id, n.position!]))
    expect(posById.get('a')!.x!).toBeLessThan(posById.get('b')!.x!)
    expect(posById.get('b')!.x!).toBeLessThan(posById.get('c')!.x!)
    expect(laidOut.edges[0].sourceHandle).toBe('right-source')
    expect(laidOut.edges[0].targetHandle).toBe('left-target')

    const frame = laidOut.nodes.find((n) => n.id === 'frame-core')!
    expect(frame.position!.x!).toBeLessThanOrEqual(posById.get('a')!.x!)
    expect(frame.position!.x! + frame.width!).toBeGreaterThanOrEqual(posById.get('c')!.x!)
  })

  it('arranges isolated disconnected nodes in a balanced 2D grid without overlapping', () => {
    const isolated: GraphNodeLike[] = Array.from({ length: 6 }, (_, i) => ({
      id: `n${i}`,
      position: { x: 100, y: 100 + i * 2 },
      width: 140,
      height: 60,
      data: { shape: 'rectangle' },
    }))

    const laidOut = computeLayeredLayout(isolated, [], {
      direction: 'LR',
      anchorMode: 'candidates',
      sizeMap: UI_DEFAULT_NODE_SIZES,
    })

    const distinctXs = new Set(laidOut.nodes.map((n) => n.position!.x))
    const distinctYs = new Set(laidOut.nodes.map((n) => n.position!.y))
    expect(distinctXs.size).toBeGreaterThanOrEqual(2)
    expect(distinctYs.size).toBeGreaterThanOrEqual(2)

    for (let i = 0; i < laidOut.nodes.length; i++) {
      for (let j = i + 1; j < laidOut.nodes.length; j++) {
        const a = laidOut.nodes[i]
        const b = laidOut.nodes[j]
        const overlapX = a.position!.x! < b.position!.x! + 140 && a.position!.x! + 140 > b.position!.x!
        const overlapY = a.position!.y! < b.position!.y! + 60 && a.position!.y! + 60 > b.position!.y!
        expect(overlapX && overlapY).toBe(false)
      }
    }
  })

  it('preserves multi-frame membership and prevents frame or node overlaps', () => {
    const nodes: GraphNodeLike[] = [
      { id: 'f1', position: { x: 0, y: 0 }, width: 420, height: 180, data: { shape: 'frame' } },
      { id: 'f2', position: { x: 0, y: 260 }, width: 420, height: 180, data: { shape: 'frame' } },
      { id: 'c1', position: { x: 40, y: 60 }, width: 150, height: 60, data: { shape: 'rectangle' } },
      { id: 'c2', position: { x: 230, y: 60 }, width: 150, height: 60, data: { shape: 'rectangle' } },
      { id: 's1', position: { x: 40, y: 320 }, width: 150, height: 60, data: { shape: 'pill' } },
      { id: 's2', position: { x: 230, y: 320 }, width: 150, height: 60, data: { shape: 'cylinder' } },
    ]
    const edges: GraphEdgeLike[] = [
      { id: 'e1', source: 'c1', target: 'c2' },
      { id: 'e2', source: 'c2', target: 's1' },
      { id: 'e3', source: 's1', target: 's2' },
    ]

    const laidOut = computeLayeredLayout(nodes, edges, {
      direction: 'LR',
      preserveFrames: true,
      anchorMode: 'candidates',
      sizeMap: UI_DEFAULT_NODE_SIZES,
    })

    const byId = new Map(laidOut.nodes.map((n) => [n.id, n]))
    const f1 = byId.get('f1')!
    const f2 = byId.get('f2')!
    const inside = (node: GraphNodeLike, frame: GraphNodeLike) =>
      node.position!.x! >= frame.position!.x! &&
      node.position!.y! >= frame.position!.y! &&
      node.position!.x! + node.width! <= frame.position!.x! + frame.width! &&
      node.position!.y! + node.height! <= frame.position!.y! + frame.height!

    expect(inside(byId.get('c1')!, f1)).toBe(true)
    expect(inside(byId.get('c2')!, f1)).toBe(true)
    expect(inside(byId.get('s1')!, f2)).toBe(true)
    expect(inside(byId.get('s2')!, f2)).toBe(true)

    const framesOverlapX = f1.position!.x! < f2.position!.x! + f2.width! && f1.position!.x! + f1.width! > f2.position!.x!
    const framesOverlapY = f1.position!.y! < f2.position!.y! + f2.height! && f1.position!.y! + f1.height! > f2.position!.y!
    expect(framesOverlapX && framesOverlapY).toBe(false)
  })

  it('expands inter-layer gaps for labeled edges and preserves frame title-tab clearance', () => {
    const nodes: GraphNodeLike[] = [
      { id: 'a', position: { x: 0, y: 0 }, width: 150, height: 64, data: { shape: 'rectangle' } },
      { id: 'b', position: { x: 40, y: 0 }, width: 150, height: 64, data: { shape: 'rectangle' } },
    ]
    const unlabeled = computeLayeredLayout(nodes, [{ id: 'e1', source: 'a', target: 'b' }], {
      direction: 'LR',
      colGap: 100,
      sizeMap: UI_DEFAULT_NODE_SIZES,
    })
    const labeled = computeLayeredLayout(
      nodes,
      [{ id: 'e1', source: 'a', target: 'b', data: { label: 'Very Long Authenticated gRPC Event Stream' } } as GraphEdgeLike],
      {
        direction: 'LR',
        colGap: 100,
        sizeMap: UI_DEFAULT_NODE_SIZES,
      }
    )

    const gapUnlabeled = labeled.nodes.find((n) => n.id === 'b')!.position!.x! - (labeled.nodes.find((n) => n.id === 'a')!.position!.x! + 150)
    const gapPlain = unlabeled.nodes.find((n) => n.id === 'b')!.position!.x! - (unlabeled.nodes.find((n) => n.id === 'a')!.position!.x! + 150)
    expect(gapUnlabeled).toBeGreaterThan(gapPlain)

    const multiFrameNodes: GraphNodeLike[] = [
      { id: 'f1', position: { x: 0, y: 0 }, width: 420, height: 150, data: { shape: 'frame' } },
      { id: 'f2', position: { x: 0, y: 170 }, width: 420, height: 150, data: { shape: 'frame' } },
      { id: 'n1', position: { x: 40, y: 50 }, width: 150, height: 60, data: { shape: 'rectangle' } },
      { id: 'n2', position: { x: 230, y: 50 }, width: 150, height: 60, data: { shape: 'rectangle' } },
      { id: 'm1', position: { x: 40, y: 220 }, width: 150, height: 60, data: { shape: 'pill' } },
      { id: 'm2', position: { x: 230, y: 220 }, width: 150, height: 60, data: { shape: 'cylinder' } },
    ]
    const multiFrameEdges: GraphEdgeLike[] = [
      { id: 'e1', source: 'n1', target: 'm1' },
      { id: 'e2', source: 'n2', target: 'm2' },
    ]
    const mf = computeLayeredLayout(multiFrameNodes, multiFrameEdges, {
      direction: 'auto',
      preserveFrames: true,
      frameGap: 112,
      sizeMap: UI_DEFAULT_NODE_SIZES,
    })
    const f1 = mf.nodes.find((n) => n.id === 'f1')!
    const f2 = mf.nodes.find((n) => n.id === 'f2')!
    const verticalGap = f2.position!.y! - (f1.position!.y! + f1.height!)
    expect(verticalGap).toBeGreaterThanOrEqual(100)
  })

  it('produces zero node or frame overlaps on a complex multi-frame skip-edge graph', () => {
    const nodes: GraphNodeLike[] = [
      { id: 'f1', position: { x: 0, y: 0 }, width: 600, height: 140, data: { shape: 'frame' } },
      { id: 'f2', position: { x: 0, y: 170 }, width: 600, height: 140, data: { shape: 'frame' } },
      { id: 'f3', position: { x: 0, y: 340 }, width: 600, height: 140, data: { shape: 'frame' } },
      { id: 'u', position: { x: 20, y: 40 }, width: 140, height: 60, data: { shape: 'circle' } },
      { id: 'gw', position: { x: 200, y: 40 }, width: 160, height: 64, data: { shape: 'rectangle' } },
      { id: 'waf', position: { x: 400, y: 40 }, width: 160, height: 64, data: { shape: 'hexagon' } },
      { id: 'svc1', position: { x: 40, y: 210 }, width: 160, height: 64, data: { shape: 'pill' } },
      { id: 'svc2', position: { x: 240, y: 210 }, width: 160, height: 64, data: { shape: 'pill' } },
      { id: 'svc3', position: { x: 420, y: 210 }, width: 140, height: 64, data: { shape: 'diamond' } },
      { id: 'db', position: { x: 100, y: 380 }, width: 180, height: 70, data: { shape: 'cylinder' } },
      { id: 'cache', position: { x: 340, y: 380 }, width: 180, height: 70, data: { shape: 'cylinder' } },
    ]
    const edges: GraphEdgeLike[] = [
      { id: 'e1', source: 'u', target: 'gw' },
      { id: 'e2', source: 'gw', target: 'waf' },
      { id: 'e3', source: 'gw', target: 'svc1' },
      { id: 'e4', source: 'waf', target: 'svc2' },
      { id: 'e5', source: 'svc1', target: 'svc2' },
      { id: 'e6', source: 'svc2', target: 'svc3' },
      { id: 'e7', source: 'svc1', target: 'db' },
      { id: 'e8', source: 'svc2', target: 'cache' },
      { id: 'e9', source: 'gw', target: 'cache' }, // skip edge across frames
      { id: 'e10', source: 'svc3', target: 'db' }, // feedback crossing
    ]

    const laid = computeLayeredLayout(nodes, edges, {
      direction: 'auto',
      preserveFrames: true,
      colGap: 116,
      rowGap: 78,
      frameGap: 112,
      sizeMap: UI_DEFAULT_NODE_SIZES,
    })

    const fg = laid.nodes.filter((n) => n.data?.shape !== 'frame')
    for (let i = 0; i < fg.length; i++) {
      for (let j = i + 1; j < fg.length; j++) {
        const a = fg[i], b = fg[j]
        const ox = a.position!.x! < b.position!.x! + b.width! && a.position!.x! + a.width! > b.position!.x!
        const oy = a.position!.y! < b.position!.y! + b.height! && a.position!.y! + a.height! > b.position!.y!
        expect(ox && oy).toBe(false)
      }
    }

    const frames = laid.nodes.filter((n) => n.data?.shape === 'frame')
    for (let i = 0; i < frames.length; i++) {
      for (let j = i + 1; j < frames.length; j++) {
        const a = frames[i], b = frames[j]
        // Include 24px title tab height above each frame
        const ox = a.position!.x! < b.position!.x! + b.width! && a.position!.x! + a.width! > b.position!.x!
        const oy = a.position!.y! - 24 < b.position!.y! + b.height! && a.position!.y! + a.height! > b.position!.y! - 24
        expect(ox && oy).toBe(false)
      }
    }
  })
})
