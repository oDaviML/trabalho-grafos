import { useEffect, useMemo, useRef, useState } from 'react'
import { Compass } from 'lucide-react'
import { MapaCamadasSvg } from '@/components/roteamento/mapa/MapaCamadasSvg'
import { MapaControles } from '@/components/roteamento/mapa/MapaControles'
import { MapaFrotaLegenda } from '@/components/roteamento/mapa/MapaFrotaLegenda'
import { MapaLegenda } from '@/components/roteamento/mapa/MapaLegenda'
import {
  MapaTooltip,
  type HoveredNodeInfo,
} from '@/components/roteamento/mapa/MapaTooltip'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  SVG_HEIGHT,
  SVG_WIDTH,
  buildRouteSegments,
  buildStopLookup,
  classifyRoadEdges,
  projectGraphNodes,
} from '@/lib/mapaGeometria'
import { cn } from '@/lib/utils'
import {
  getVehicleColor,
  type ClienteNaoAtendido,
  type CustomerNode,
  type DepotNode,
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

  const panOriginRef = useRef<{
    x: number
    y: number
    panX: number
    panY: number
  } | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    const svgElement = svgRef.current
    if (!svgElement) return

    function handleNativeWheel(event: WheelEvent) {
      event.preventDefault()
      const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15
      setZoom((prev) => Math.min(4.5, Math.max(0.6, prev * factor)))
    }

    svgElement.addEventListener('wheel', handleNativeWheel, { passive: false })
    return () => {
      svgElement.removeEventListener('wheel', handleNativeWheel)
    }
  }, [])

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

  const stopLookup = useMemo(
    () => buildStopLookup(rotas, depot.id),
    [rotas, depot.id],
  )

  const projection = useMemo(
    () => projectGraphNodes(depot, customers),
    [depot, customers],
  )

  const { bidirectionalEdges, oneWayEdges, tollEdgesCount } = useMemo(
    () => classifyRoadEdges(edges),
    [edges],
  )

  const routeSegments = useMemo(() => buildRouteSegments(rotas), [rotas])

  function handleResetView() {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  function handlePointerDown(event: React.PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return
    if (event.pointerType === 'touch' && zoom <= 1) return
    setIsPanning(true)
    panOriginRef.current = {
      x: event.clientX,
      y: event.clientY,
      panX: pan.x,
      panY: pan.y,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!isPanning || !panOriginRef.current) return
    const dx = event.clientX - panOriginRef.current.x
    const dy = event.clientY - panOriginRef.current.y
    setPan({
      x: panOriginRef.current.panX + dx,
      y: panOriginRef.current.panY + dy,
    })
  }

  function handlePointerUp() {
    setIsPanning(false)
    panOriginRef.current = null
  }

  function handleNodeHover(
    type: 'depot' | 'customer',
    id: number,
    event: React.MouseEvent<SVGGElement>,
  ) {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    setHoveredNode({
      type,
      id,
      screenX: event.clientX - rect.left,
      screenY: event.clientY - rect.top,
    })
  }

  const nodeRadius = customers.length > 60 ? 5.2 : customers.length > 30 ? 6.5 : 8
  const { bounds } = projection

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

          <MapaControles
            showRoadNetwork={showRoadNetwork}
            onToggleRoadNetwork={() => setShowRoadNetwork((v) => !v)}
            showOneWay={showOneWay}
            onToggleOneWay={() => setShowOneWay((v) => !v)}
            showTolls={showTolls}
            onToggleTolls={() => setShowTolls((v) => !v)}
            showNodeIds={showNodeIds}
            onToggleNodeIds={() => setShowNodeIds((v) => !v)}
            zoom={zoom}
            onZoomIn={() => setZoom((z) => Math.min(4.5, z * 1.2))}
            onZoomOut={() => setZoom((z) => Math.max(0.6, z / 1.2))}
            onResetView={handleResetView}
          />
        </div>

        <MapaLegenda
          depotId={depot.id}
          naoAtendidosCount={naoAtendidos.length}
          oneWayEdgesCount={oneWayEdges.length}
          tollEdgesCount={tollEdgesCount}
        />
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        <div
          ref={containerRef}
          className="relative overflow-hidden rounded-xl border bg-slate-50/80 select-none"
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            className={cn(
              'block h-[380px] w-full sm:h-[460px] lg:h-[540px]',
              zoom > 1 ? 'touch-none' : 'touch-pan-y',
              isPanning ? 'cursor-grabbing' : 'cursor-grab',
            )}
            onClick={() => setHoveredNode(null)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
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
                <path
                  d="M 0 1.5 L 9 5 L 0 8.5 z"
                  fill="#d97706"
                  fillOpacity="0.85"
                />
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
              <MapaCamadasSvg
                projection={projection}
                depot={depot}
                customers={customers}
                bidirectionalEdges={bidirectionalEdges}
                oneWayEdges={oneWayEdges}
                routeSegments={routeSegments}
                stopLookup={stopLookup}
                naoAtendidoById={naoAtendidoById}
                selectedVeiculoId={selectedVeiculoId}
                onSelectVeiculo={onSelectVeiculo}
                onNodeHover={handleNodeHover}
                onNodeLeave={() => setHoveredNode(null)}
                showRoadNetwork={showRoadNetwork}
                showOneWay={showOneWay}
                showTolls={showTolls}
                showNodeIds={showNodeIds}
                zoom={zoom}
                nodeRadius={nodeRadius}
              />
            </g>
          </svg>

          {hoveredNode && (
            <MapaTooltip
              hoveredNode={hoveredNode}
              containerWidth={containerRef.current?.clientWidth ?? 600}
              depot={depot}
              customerById={customerById}
              stopLookup={stopLookup}
              naoAtendidoById={naoAtendidoById}
            />
          )}
        </div>

        <MapaFrotaLegenda
          rotas={rotas}
          selectedVeiculoId={selectedVeiculoId}
          onSelectVeiculo={onSelectVeiculo}
        />
      </CardContent>
    </Card>
  )
}
