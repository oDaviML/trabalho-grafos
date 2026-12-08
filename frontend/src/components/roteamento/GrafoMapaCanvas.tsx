import { useMemo, useRef, useState } from 'react'
import {
  Compass,
  Eye,
  EyeOff,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import {
  formatCurrency,
  formatNumber,
  getPriorityLabel,
  getVehicleColor,
  type ClienteNaoAtendido,
  type CustomerNode,
  type DepotNode,
  type ParadaRota,
  type RoadEdge,
  type RotaDetalhada,
} from '@/types/roteamento'

export interface GrafoMapaCanvasProps {
  depot: DepotNode
  customers: CustomerNode[]
  edges: RoadEdge[]
  rotas: RotaDetalhada[]
  naoAtendidos: ClienteNaoAtendido[]
  selectedVeiculoId: number | null
  onSelectVeiculo?: (veiculoId: number | null) => void
  title?: string
  subtitle?: string
}

interface ProjectedPoint {
  x: number
  y: number
}

interface HoveredNodeInfo {
  type: 'depot' | 'customer'
  id: number
  screenX: number
  screenY: number
}

const SVG_WIDTH = 920
const SVG_HEIGHT = 580
const PAD_X = 56
const PAD_Y = 46

function getPriorityColors(priority: number): {
  fill: string
  stroke: string
} {
  switch (priority) {
    case 1:
      return { fill: '#e11d48', stroke: '#881337' } // rose-600
    case 2:
      return { fill: '#f59e0b', stroke: '#92400e' } // amber-500
    default:
      return { fill: '#0284c7', stroke: '#075985' } // sky-600
  }
}

export function GrafoMapaCanvas({
  depot,
  customers,
  edges,
  rotas,
  naoAtendidos,
  selectedVeiculoId,
  onSelectVeiculo,
  title = 'Mapa da Malha Viária e Rotas Otimizadas',
  subtitle,
}: GrafoMapaCanvasProps) {
  const [showRoadNetwork, setShowRoadNetwork] = useState(true)
  const [showOneWay, setShowOneWay] = useState(true)
  const [showTolls, setShowTolls] = useState(true)
  const [showNodeIds, setShowNodeIds] = useState(customers.length <= 35)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const [hoveredNode, setHoveredNode] = useState<HoveredNodeInfo | null>(null)
  const panOriginRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null,
  )
  const containerRef = useRef<HTMLDivElement | null>(null)

  const customerById = useMemo(() => {
    const map = new Map<number, CustomerNode>()
    for (const c of customers) {
      map.set(c.id, c)
    }
    return map
  }, [customers])

  const naoAtendidoById = useMemo(() => {
    const map = new Map<number, ClienteNaoAtendido>()
    for (const item of naoAtendidos) {
      map.set(item.clienteId, item)
    }
    return map
  }, [naoAtendidos])

  const stopLookup = useMemo(() => {
    const map = new Map<
      number,
      { veiculoId: number; color: string; stopOrder: number; parada: ParadaRota }
    >()
    rotas.forEach((rota, idx) => {
      const color = getVehicleColor(idx)
      let stopOrder = 0
      for (const parada of rota.paradas) {
        if (parada.noId === depot.id) continue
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
  }, [rotas, depot.id])

  // Coordinate projection preserving aspect ratio and Cartesian Y-up orientation
  const { points, bounds, gridTicksX, gridTicksY } = useMemo(() => {
    const allNodes: { id: number; x: number; y: number }[] = [
      { id: depot.id, x: depot.x, y: depot.y },
      ...customers.map((c) => ({ id: c.id, x: c.x, y: c.y })),
    ]

    let minX = Infinity
    let maxX = -Infinity
    let minY = Infinity
    let maxY = -Infinity

    for (const n of allNodes) {
      if (n.x < minX) minX = n.x
      if (n.x > maxX) maxX = n.x
      if (n.y < minY) minY = n.y
      if (n.y > maxY) maxY = n.y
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

    const map = new Map<number, ProjectedPoint>()
    for (const n of allNodes) {
      map.set(n.id, {
        x: offsetX + (n.x - minX) * scale,
        y: offsetY + (maxY - n.y) * scale,
      })
    }

    const steps = 4
    const ticksX = Array.from({ length: steps + 1 }, (_, i) => {
      const worldVal = minX + (spanX * i) / steps
      return {
        world: worldVal,
        svg: offsetX + (worldVal - minX) * scale,
      }
    })
    const ticksY = Array.from({ length: steps + 1 }, (_, i) => {
      const worldVal = minY + (spanY * i) / steps
      return {
        world: worldVal,
        svg: offsetY + (maxY - worldVal) * scale,
      }
    })

    return {
      points: map,
      bounds: { minX, maxX, minY, maxY },
      gridTicksX: ticksX,
      gridTicksY: ticksY,
    }
  }, [depot, customers])

  // Separate background road edges into deduplicated bidirectional edges and directional one-way edges
  const { bidirectionalEdges, oneWayEdges, tollEdgesCount } = useMemo(() => {
    const bi: RoadEdge[] = []
    const oneWay: RoadEdge[] = []
    const seenBi = new Set<string>()
    let tollCount = 0

    for (const edge of edges) {
      if (edge.tollCostReais > 0) tollCount += 1
      if (edge.isOneWay) {
        oneWay.push(edge)
      } else {
        const a = Math.min(edge.from, edge.to)
        const b = Math.max(edge.from, edge.to)
        const key = `${a}-${b}`
        if (!seenBi.has(key)) {
          seenBi.add(key)
          bi.push(edge)
        }
      }
    }

    return {
      bidirectionalEdges: bi,
      oneWayEdges: oneWay,
      tollEdgesCount: tollCount,
    }
  }, [edges])

  // Count how many routes traverse each undirected segment to apply subtle visual offset when overlapping
  const routeSegments = useMemo(() => {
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
      ...rp,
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
  }, [rotas])

  function handleResetView() {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return
    setIsPanning(true)
    panOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!isPanning || !panOriginRef.current) return
    const dx = e.clientX - panOriginRef.current.x
    const dy = e.clientY - panOriginRef.current.y
    setPan({
      x: panOriginRef.current.panX + dx,
      y: panOriginRef.current.panY + dy,
    })
  }

  function handlePointerUp() {
    setIsPanning(false)
    panOriginRef.current = null
  }

  function handleWheel(e: React.WheelEvent<SVGSVGElement>) {
    e.preventDefault()
    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15
    setZoom((prev) => Math.min(4.5, Math.max(0.6, prev * factor)))
  }

  function handleNodeMouseEnter(
    type: 'depot' | 'customer',
    id: number,
    e: React.MouseEvent<SVGGElement>,
  ) {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    setHoveredNode({
      type,
      id,
      screenX: e.clientX - rect.left,
      screenY: e.clientY - rect.top,
    })
  }

  const nodeRadius = customers.length > 60 ? 5.2 : customers.length > 30 ? 6.5 : 8

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="flex items-center gap-2 text-base">
              <Compass className="size-4 text-primary" />
              {title}
            </CardTitle>
            <CardDescription>
              {subtitle ??
                `Malha com ${customers.length} clientes, ${edges.length} arestas direcionadas (${oneWayEdges.length} de mão única, ${tollEdgesCount} com pedágio) · coordenadas X ∈ [${bounds.minX}, ${bounds.maxX}], Y ∈ [${bounds.minY}, ${bounds.maxY}].`}
            </CardDescription>
          </div>

          {/* Layer & Zoom Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant={showRoadNetwork ? 'secondary' : 'outline'}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setShowRoadNetwork((v) => !v)}
            >
              {showRoadNetwork ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
              Malha
            </Button>
            <Button
              type="button"
              variant={showOneWay ? 'secondary' : 'outline'}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setShowOneWay((v) => !v)}
              disabled={!showRoadNetwork}
            >
              Mão única
            </Button>
            <Button
              type="button"
              variant={showTolls ? 'secondary' : 'outline'}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setShowTolls((v) => !v)}
              disabled={!showRoadNetwork}
            >
              Pedágios
            </Button>
            <Button
              type="button"
              variant={showNodeIds ? 'secondary' : 'outline'}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setShowNodeIds((v) => !v)}
            >
              IDs
            </Button>

            <div className="ml-1 flex items-center rounded-md border bg-background">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 rounded-none rounded-l-md"
                onClick={() => setZoom((z) => Math.max(0.6, z / 1.2))}
                title="Diminuir zoom"
              >
                <ZoomOut className="size-3.5" />
              </Button>
              <span className="min-w-11 text-center text-[11px] font-medium tabular-nums text-muted-foreground">
                {Math.round(zoom * 100)}%
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 rounded-none"
                onClick={() => setZoom((z) => Math.min(4.5, z * 1.2))}
                title="Aumentar zoom"
              >
                <ZoomIn className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-7 rounded-none rounded-r-md border-l"
                onClick={handleResetView}
                title="Centralizar visualização"
              >
                <Maximize2 className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Visual Symbol Legend */}
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border bg-muted/35 px-3 py-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <span className="inline-block size-3 rounded-[3px] border-2 border-slate-900 bg-slate-800" />
            Depósito ({depot.id})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-full bg-rose-600 ring-2 ring-rose-200" />
            P1 (Alta)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-full bg-amber-500" />
            P2 (Média)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block size-2.5 rounded-full bg-sky-600" />
            P3 (Baixa)
          </span>
          <span className="inline-flex items-center gap-1.5 text-destructive">
            <span className="inline-flex size-3.5 items-center justify-center rounded-full border border-dashed border-destructive bg-destructive/15 text-[9px] font-bold">
              ×
            </span>
            Não atendido ({naoAtendidos.length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-amber-600/80" />
            Mão única ({oneWayEdges.length})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-teal-600" />
            Pedágio ({tollEdgesCount})
          </span>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        {/* SVG Map Container */}
        <div
          ref={containerRef}
          className="relative overflow-hidden rounded-xl border bg-slate-50/80 select-none"
        >
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className={cn(
              'block h-[460px] w-full lg:h-[540px]',
              isPanning ? 'cursor-grabbing' : 'cursor-grab',
            )}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            onMouseLeave={() => setHoveredNode(null)}
          >
            <defs>
              <marker
                id="arrow-oneway"
                viewBox="0 0 10 10"
                refX="8.5"
                refY="5"
                markerWidth="5.5"
                markerHeight="5.5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#d97706" fillOpacity="0.85" />
              </marker>

              {rotas.map((rota, idx) => {
                const color = getVehicleColor(idx)
                return (
                  <marker
                    key={`marker-${rota.veiculoId}`}
                    id={`arrow-route-${rota.veiculoId}`}
                    viewBox="0 0 10 10"
                    refX="6"
                    refY="5"
                    markerWidth="5"
                    markerHeight="5"
                    orient="auto"
                  >
                    <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill={color} />
                  </marker>
                )
              })}
            </defs>

            <g
              transform={`translate(${SVG_WIDTH / 2 + pan.x}, ${SVG_HEIGHT / 2 + pan.y}) scale(${zoom}) translate(${-SVG_WIDTH / 2}, ${-SVG_HEIGHT / 2})`}
            >
              {/* Coordinate Grid */}
              <g className="pointer-events-none">
                {gridTicksX.map((tick, i) => (
                  <g key={`gx-${i}`}>
                    <line
                      x1={tick.svg}
                      y1={PAD_Y - 12}
                      x2={tick.svg}
                      y2={SVG_HEIGHT - PAD_Y + 12}
                      stroke="#e2e8f0"
                      strokeWidth={1 / zoom}
                    />
                    <text
                      x={tick.svg}
                      y={SVG_HEIGHT - 14}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize={10 / Math.sqrt(zoom)}
                      className="font-mono"
                    >
                      {Math.round(tick.world)}
                    </text>
                  </g>
                ))}
                {gridTicksY.map((tick, i) => (
                  <g key={`gy-${i}`}>
                    <line
                      x1={PAD_X - 12}
                      y1={tick.svg}
                      x2={SVG_WIDTH - PAD_X + 12}
                      y2={tick.svg}
                      stroke="#e2e8f0"
                      strokeWidth={1 / zoom}
                    />
                    <text
                      x={18}
                      y={tick.svg + 3}
                      textAnchor="middle"
                      fill="#94a3b8"
                      fontSize={10 / Math.sqrt(zoom)}
                      className="font-mono"
                    >
                      {Math.round(tick.world)}
                    </text>
                  </g>
                ))}
              </g>

              {/* Background Road Network */}
              {showRoadNetwork && (
                <g className="pointer-events-none">
                  {bidirectionalEdges.map((edge, idx) => {
                    const p1 = points.get(edge.from)
                    const p2 = points.get(edge.to)
                    if (!p1 || !p2) return null
                    const isToll = showTolls && edge.tollCostReais > 0
                    return (
                      <line
                        key={`bi-${idx}`}
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={isToll ? '#0d9488' : '#cbd5e1'}
                        strokeWidth={(isToll ? 1.5 : 1) / zoom}
                        strokeOpacity={isToll ? 0.55 : 0.65}
                        strokeDasharray={isToll ? `${4 / zoom} ${3 / zoom}` : undefined}
                      />
                    )
                  })}

                  {showOneWay &&
                    oneWayEdges.map((edge, idx) => {
                      const p1 = points.get(edge.from)
                      const p2 = points.get(edge.to)
                      if (!p1 || !p2) return null

                      const dx = p2.x - p1.x
                      const dy = p2.y - p1.y
                      const len = Math.hypot(dx, dy)
                      if (len < 1) return null
                      const trim = Math.min(nodeRadius + 4, len * 0.35)
                      const x2 = p2.x - (dx / len) * trim
                      const y2 = p2.y - (dy / len) * trim
                      const isToll = showTolls && edge.tollCostReais > 0

                      return (
                        <line
                          key={`ow-${idx}`}
                          x1={p1.x}
                          y1={p1.y}
                          x2={x2}
                          y2={y2}
                          stroke={isToll ? '#0d9488' : '#d97706'}
                          strokeWidth={1.3 / zoom}
                          strokeOpacity={0.6}
                          strokeDasharray={isToll ? `${4 / zoom} ${2.5 / zoom}` : undefined}
                          markerEnd="url(#arrow-oneway)"
                        />
                      )
                    })}
                </g>
              )}

              {/* Optimized Vehicle Routes */}
              <g>
                {routeSegments.map(({ rota, color, positionedSegments }) => {
                  const isSelected = selectedVeiculoId === rota.veiculoId
                  const isDimmed =
                    selectedVeiculoId !== null && !isSelected

                  return (
                    <g
                      key={`route-${rota.veiculoId}`}
                      opacity={isDimmed ? 0.14 : 0.95}
                      className="cursor-pointer transition-opacity duration-200"
                      onClick={(e) => {
                        e.stopPropagation()
                        onSelectVeiculo?.(isSelected ? null : rota.veiculoId)
                      }}
                    >
                      {positionedSegments.map((seg, sIdx) => {
                        const p1 = points.get(seg.from)
                        const p2 = points.get(seg.to)
                        if (!p1 || !p2) return null

                        const dx = p2.x - p1.x
                        const dy = p2.y - p1.y
                        const len = Math.hypot(dx, dy)
                        if (len < 0.5) return null

                        const nx = -dy / len
                        const ny = dx / len
                        const ox = nx * (seg.offsetPx / Math.sqrt(zoom))
                        const oy = ny * (seg.offsetPx / Math.sqrt(zoom))

                        const x1 = p1.x + ox
                        const y1 = p1.y + oy
                        const x2 = p2.x + ox
                        const y2 = p2.y + oy
                        const mx = (x1 + x2) / 2
                        const my = (y1 + y2) / 2

                        return (
                          <g key={`r-${rota.veiculoId}-s-${sIdx}`}>
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke={color}
                              strokeWidth={(isSelected ? 4 : 2.6) / Math.sqrt(zoom)}
                              strokeLinecap="round"
                            />
                            {len > 22 && (
                              <line
                                x1={x1}
                                y1={y1}
                                x2={mx}
                                y2={my}
                                stroke="transparent"
                                strokeWidth={2 / Math.sqrt(zoom)}
                                markerEnd={`url(#arrow-route-${rota.veiculoId})`}
                              />
                            )}
                          </g>
                        )
                      })}
                    </g>
                  )
                })}
              </g>

              {/* Customer Nodes */}
              <g>
                {customers.map((customer) => {
                  const pt = points.get(customer.id)
                  if (!pt) return null

                  const isUnserved = naoAtendidoById.has(customer.id)
                  const assigned = stopLookup.get(customer.id)
                  const isHighlighted =
                    selectedVeiculoId !== null &&
                    assigned?.veiculoId === selectedVeiculoId
                  const isDimmed =
                    selectedVeiculoId !== null &&
                    !isHighlighted &&
                    !isUnserved

                  const { fill, stroke } = getPriorityColors(customer.priority)
                  const r =
                    (isHighlighted ? nodeRadius * 1.25 : nodeRadius) /
                    Math.sqrt(zoom)

                  return (
                    <g
                      key={`c-${customer.id}`}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      opacity={isDimmed ? 0.25 : 1}
                      className="cursor-pointer transition-opacity duration-150"
                      onMouseEnter={(e) =>
                        handleNodeMouseEnter('customer', customer.id, e)
                      }
                      onMouseLeave={() => setHoveredNode(null)}
                      onClick={(e) => {
                        e.stopPropagation()
                        if (assigned && onSelectVeiculo) {
                          onSelectVeiculo(
                            selectedVeiculoId === assigned.veiculoId
                              ? null
                              : assigned.veiculoId,
                          )
                        }
                      }}
                    >
                      {isUnserved ? (
                        <>
                          <circle
                            r={r * 1.65}
                            fill="#fee2e2"
                            fillOpacity={0.8}
                            stroke="#dc2626"
                            strokeWidth={1.6 / Math.sqrt(zoom)}
                            strokeDasharray={`${3 / Math.sqrt(zoom)} ${2 / Math.sqrt(zoom)}`}
                          />
                          <path
                            d={`M ${-r * 0.55} ${-r * 0.55} L ${r * 0.55} ${r * 0.55} M ${r * 0.55} ${-r * 0.55} L ${-r * 0.55} ${r * 0.55}`}
                            stroke="#b91c1c"
                            strokeWidth={2 / Math.sqrt(zoom)}
                            strokeLinecap="round"
                          />
                        </>
                      ) : (
                        <>
                          {assigned && (
                            <circle
                              r={r * 1.42}
                              fill="none"
                              stroke={assigned.color}
                              strokeWidth={(isHighlighted ? 2.6 : 1.5) / Math.sqrt(zoom)}
                              strokeOpacity={isHighlighted ? 1 : 0.7}
                            />
                          )}
                          <circle
                            r={r}
                            fill={fill}
                            stroke={stroke}
                            strokeWidth={1.3 / Math.sqrt(zoom)}
                          />
                        </>
                      )}

                      {(showNodeIds || isHighlighted || isUnserved) && (
                        <text
                          y={-r - 4 / Math.sqrt(zoom)}
                          textAnchor="middle"
                          fill={isUnserved ? '#991b1b' : '#1e293b'}
                          fontSize={9.5 / Math.sqrt(zoom)}
                          fontWeight={isHighlighted || isUnserved ? 700 : 600}
                          className="pointer-events-none font-mono"
                        >
                          {isHighlighted && assigned
                            ? `#${customer.id} (${assigned.stopOrder}º)`
                            : customer.id}
                        </text>
                      )}
                    </g>
                  )
                })}
              </g>

              {/* Depot Node */}
              {(() => {
                const depotPt = points.get(depot.id)
                if (!depotPt) return null
                const size = 18 / Math.sqrt(zoom)
                return (
                  <g
                    transform={`translate(${depotPt.x}, ${depotPt.y})`}
                    className="cursor-pointer"
                    onMouseEnter={(e) =>
                      handleNodeMouseEnter('depot', depot.id, e)
                    }
                    onMouseLeave={() => setHoveredNode(null)}
                  >
                    <circle
                      r={size * 0.95}
                      fill="#0f172a"
                      fillOpacity={0.12}
                    />
                    <rect
                      x={-size / 2}
                      y={-size / 2}
                      width={size}
                      height={size}
                      rx={4 / Math.sqrt(zoom)}
                      fill="#0f172a"
                      stroke="#ffffff"
                      strokeWidth={2 / Math.sqrt(zoom)}
                    />
                    <text
                      y={3.5 / Math.sqrt(zoom)}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={10 / Math.sqrt(zoom)}
                      fontWeight={700}
                      className="pointer-events-none font-mono"
                    >
                      D
                    </text>
                  </g>
                )
              })()}
            </g>
          </svg>

          {/* Interactive Hover Tooltip */}
          {hoveredNode && (
            <div
              className="pointer-events-none absolute z-20 w-64 rounded-lg border bg-popover/95 p-3 text-xs text-popover-foreground shadow-lg backdrop-blur-xs"
              style={{
                left: Math.min(
                  hoveredNode.screenX + 14,
                  (containerRef.current?.clientWidth ?? 600) - 270,
                ),
                top: Math.max(12, hoveredNode.screenY - 16),
              }}
            >
              {hoveredNode.type === 'depot' ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">
                      Depósito Central #{depot.id}
                    </span>
                    <Badge variant="default" className="text-[10px]">
                      Origem/Retorno
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-muted-foreground">
                    <span>
                      Coord.: ({depot.x}, {depot.y})
                    </span>
                    <span>
                      Janela: [{depot.readyTime}, {depot.dueDate}]
                    </span>
                  </div>
                </div>
              ) : (
                (() => {
                  const customer = customerById.get(hoveredNode.id)
                  if (!customer) return null
                  const assigned = stopLookup.get(customer.id)
                  const unserved = naoAtendidoById.get(customer.id)
                  return (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">
                          Cliente #{customer.id}
                        </span>
                        <Badge
                          variant={
                            customer.priority === 1
                              ? 'destructive'
                              : customer.priority === 2
                                ? 'secondary'
                                : 'outline'
                          }
                          className="text-[10px]"
                        >
                          {getPriorityLabel(customer.priority)}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-muted-foreground tabular-nums">
                        <span>
                          Coord.: ({customer.x}, {customer.y})
                        </span>
                        <span>Demanda: {formatNumber(customer.demandKg, 0)} kg</span>
                        <span>
                          Janela: [{customer.readyTime}, {customer.dueDate}]
                        </span>
                        <span>Serviço: {customer.serviceTime} min</span>
                      </div>

                      {assigned && (
                        <div className="rounded-md border bg-muted/40 p-2 space-y-1">
                          <div className="flex items-center gap-1.5 font-medium text-foreground">
                            <span
                              className="inline-block size-2.5 rounded-full"
                              style={{ backgroundColor: assigned.color }}
                            />
                            Veículo #{assigned.veiculoId} · {assigned.stopOrder}ª
                            parada
                          </div>
                          <div className="grid grid-cols-2 gap-1 text-[11px] text-muted-foreground tabular-nums">
                            <span>
                              Chegada: {formatNumber(assigned.parada.chegadaMin, 1)}{' '}
                              min
                            </span>
                            <span>
                              Saída: {formatNumber(assigned.parada.saidaMin, 1)} min
                            </span>
                            <span className="col-span-2">
                              Peso restante:{' '}
                              {formatNumber(assigned.parada.pesoRestanteKg, 0)} kg
                            </span>
                          </div>
                        </div>
                      )}

                      {unserved && (
                        <div className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-[11px] font-medium text-destructive">
                          Não atendido: {unserved.motivo}
                        </div>
                      )}
                    </div>
                  )
                })()
              )}
            </div>
          )}
        </div>

        {/* Interactive Vehicle Route Legend */}
        {rotas.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Legenda interativa da frota — clique em um veículo para isolar a
                rota no mapa:
              </span>
              {selectedVeiculoId !== null && (
                <button
                  type="button"
                  onClick={() => onSelectVeiculo?.(null)}
                  className="font-medium text-primary hover:underline cursor-pointer"
                >
                  Mostrar todos os veículos
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onSelectVeiculo?.(null)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  selectedVeiculoId === null
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                Todos ({rotas.length})
              </button>
              {rotas.map((rota, idx) => {
                const color = getVehicleColor(idx)
                const isSelected = selectedVeiculoId === rota.veiculoId
                const clientesCount = Math.max(0, rota.paradas.length - 2)
                return (
                  <button
                    key={rota.veiculoId}
                    type="button"
                    onClick={() =>
                      onSelectVeiculo?.(isSelected ? null : rota.veiculoId)
                    }
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer tabular-nums',
                      isSelected
                        ? 'border-foreground bg-accent text-foreground shadow-xs ring-1 ring-foreground/20'
                        : 'border-border bg-background text-foreground hover:bg-accent/60',
                      selectedVeiculoId !== null && !isSelected && 'opacity-55',
                    )}
                  >
                    <span
                      className="inline-block size-2.5 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span>V{rota.veiculoId}</span>
                    <span className="text-muted-foreground">
                      · {clientesCount} cli · {formatNumber(rota.distanciaKm, 1)}{' '}
                      km · {formatCurrency(rota.custoTotalReais)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
