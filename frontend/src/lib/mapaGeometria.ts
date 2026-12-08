import {
  getVehicleColor,
  type CustomerNode,
  type DepotNode,
  type ParadaRota,
  type RoadEdge,
  type RotaDetalhada,
} from '@/types/roteamento'

export const SVG_WIDTH = 920
export const SVG_HEIGHT = 580
export const PAD_X = 56
export const PAD_Y = 46

export interface ProjectedPoint {
  x: number
  y: number
}

export interface GridTick {
  world: number
  svg: number
}

export interface GraphProjection {
  points: Map<number, ProjectedPoint>
  bounds: {
    minX: number
    maxX: number
    minY: number
    maxY: number
  }
  gridTicksX: GridTick[]
  gridTicksY: GridTick[]
}

export interface ClassifiedEdges {
  bidirectionalEdges: RoadEdge[]
  oneWayEdges: RoadEdge[]
  tollEdgesCount: number
}

export interface PositionedRouteSegment {
  from: number
  to: number
  pairKey: string
  offsetPx: number
}

export interface RouteSegmentGroup {
  rota: RotaDetalhada
  color: string
  positionedSegments: PositionedRouteSegment[]
}

export interface AssignedStopInfo {
  veiculoId: number
  color: string
  stopOrder: number
  parada: ParadaRota
}

export function getPriorityColors(priority: number): {
  fill: string
  stroke: string
} {
  switch (priority) {
    case 1:
      return { fill: '#e11d48', stroke: '#881337' }
    case 2:
      return { fill: '#f59e0b', stroke: '#92400e' }
    default:
      return { fill: '#0284c7', stroke: '#075985' }
  }
}

export function projectGraphNodes(
  depot: DepotNode,
  customers: CustomerNode[],
): GraphProjection {
  const allNodes: { id: number; x: number; y: number }[] = [
    { id: depot.id, x: depot.x, y: depot.y },
    ...customers.map((c) => ({ id: c.id, x: c.x, y: c.y })),
  ]

  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity

  for (const node of allNodes) {
    if (node.x < minX) minX = node.x
    if (node.x > maxX) maxX = node.x
    if (node.y < minY) minY = node.y
    if (node.y > maxY) maxY = node.y
  }

  const spanX = Math.max(1, maxX - minX)
  const spanY = Math.max(1, maxY - minY)
  const innerW = SVG_WIDTH - PAD_X * 2
  const innerH = SVG_HEIGHT - PAD_Y * 2
  const scale = Math.min(innerW / spanX, innerH / spanY)

  const usedW = spanX * scale
  const usedH = spanY * scale
  const offsetX = PAD_X + (innerW - usedW) / 2
  const offsetY = PAD_Y + (innerH - usedH) / 2

  const points = new Map<number, ProjectedPoint>()
  for (const node of allNodes) {
    points.set(node.id, {
      x: offsetX + (node.x - minX) * scale,
      y: offsetY + (maxY - node.y) * scale,
    })
  }

  const steps = 4
  const gridTicksX = Array.from({ length: steps + 1 }, (_, i) => {
    const world = minX + (spanX * i) / steps
    return {
      world,
      svg: offsetX + (world - minX) * scale,
    }
  })
  const gridTicksY = Array.from({ length: steps + 1 }, (_, i) => {
    const world = minY + (spanY * i) / steps
    return {
      world,
      svg: offsetY + (maxY - world) * scale,
    }
  })

  return {
    points,
    bounds: { minX, maxX, minY, maxY },
    gridTicksX,
    gridTicksY,
  }
}

export function classifyRoadEdges(edges: RoadEdge[]): ClassifiedEdges {
  const bidirectionalEdges: RoadEdge[] = []
  const oneWayEdges: RoadEdge[] = []
  const seenBidirectional = new Set<string>()
  let tollEdgesCount = 0

  for (const edge of edges) {
    if (edge.tollCostReais > 0) {
      tollEdgesCount += 1
    }

    if (edge.isOneWay) {
      oneWayEdges.push(edge)
    } else {
      const a = Math.min(edge.from, edge.to)
      const b = Math.max(edge.from, edge.to)
      const key = `${a}-${b}`
      if (!seenBidirectional.has(key)) {
        seenBidirectional.add(key)
        bidirectionalEdges.push(edge)
      }
    }
  }

  return {
    bidirectionalEdges,
    oneWayEdges,
    tollEdgesCount,
  }
}

export function buildRouteSegments(rotas: RotaDetalhada[]): RouteSegmentGroup[] {
  const pairTotals = new Map<string, number>()

  const routePaths = rotas.map((rota, idx) => {
    const nodeSeq =
      rota.caminhoCompletoNos.length >= 2
        ? rota.caminhoCompletoNos
        : rota.paradas.map((p) => p.noId)

    const segments: { from: number; to: number; pairKey: string }[] = []
    for (let i = 0; i < nodeSeq.length - 1; i++) {
      const from = nodeSeq[i]
      const to = nodeSeq[i + 1]
      if (from === to) continue
      const pairKey = `${Math.min(from, to)}-${Math.max(from, to)}`
      pairTotals.set(pairKey, (pairTotals.get(pairKey) ?? 0) + 1)
      segments.push({ from, to, pairKey })
    }

    return {
      rota,
      color: getVehicleColor(idx),
      segments,
    }
  })

  const pairCurrent = new Map<string, number>()

  return routePaths.map((rp) => ({
    rota: rp.rota,
    color: rp.color,
    positionedSegments: rp.segments.map((seg) => {
      const total = pairTotals.get(seg.pairKey) ?? 1
      const current = pairCurrent.get(seg.pairKey) ?? 0
      pairCurrent.set(seg.pairKey, current + 1)
      const offsetIndex = total > 1 ? current - (total - 1) / 2 : 0
      return {
        ...seg,
        offsetPx: offsetIndex * 2.8,
      }
    }),
  }))
}

export function buildStopLookup(
  rotas: RotaDetalhada[],
  depotId: number,
): Map<number, AssignedStopInfo> {
  const map = new Map<number, AssignedStopInfo>()
  rotas.forEach((rota, idx) => {
    const color = getVehicleColor(idx)
    let stopOrder = 0
    for (const parada of rota.paradas) {
      if (parada.noId === depotId) continue
      stopOrder += 1
      map.set(parada.noId, {
        veiculoId: rota.veiculoId,
        color,
        stopOrder,
        parada,
      })
    }
  })
  return map
}
