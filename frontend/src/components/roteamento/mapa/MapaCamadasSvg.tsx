import {
  PAD_X,
  PAD_Y,
  SVG_HEIGHT,
  SVG_WIDTH,
  getPriorityColors,
  type AssignedStopInfo,
  type GraphProjection,
  type RouteSegmentGroup,
} from '@/lib/mapaGeometria'
import type {
  ClienteNaoAtendido,
  CustomerNode,
  DepotNode,
  RoadEdge,
} from '@/types/roteamento'

export interface MapaCamadasSvgProps {
  projection: GraphProjection
  depot: DepotNode
  customers: CustomerNode[]
  bidirectionalEdges: RoadEdge[]
  oneWayEdges: RoadEdge[]
  routeSegments: RouteSegmentGroup[]
  stopLookup: Map<number, AssignedStopInfo>
  naoAtendidoById: Map<number, ClienteNaoAtendido>
  selectedVeiculoId: number | null
  onSelectVeiculo?: (veiculoId: number | null) => void
  onNodeHover: (
    type: 'depot' | 'customer',
    id: number,
    event: React.MouseEvent<SVGGElement>,
  ) => void
  onNodeLeave: () => void
  showRoadNetwork: boolean
  showOneWay: boolean
  showTolls: boolean
  showNodeIds: boolean
  zoom: number
  nodeRadius: number
}

export function MapaCamadasSvg({
  projection,
  depot,
  customers,
  bidirectionalEdges,
  oneWayEdges,
  routeSegments,
  stopLookup,
  naoAtendidoById,
  selectedVeiculoId,
  onSelectVeiculo,
  onNodeHover,
  onNodeLeave,
  showRoadNetwork,
  showOneWay,
  showTolls,
  showNodeIds,
  zoom,
  nodeRadius,
}: MapaCamadasSvgProps) {
  const { points, gridTicksX, gridTicksY } = projection
  const depotPoint = points.get(depot.id)
  const depotSize = 18 / Math.sqrt(zoom)

  return (
    <>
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
                strokeDasharray={
                  isToll ? `${4 / zoom} ${3 / zoom}` : undefined
                }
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
                  strokeDasharray={
                    isToll ? `${4 / zoom} ${2.5 / zoom}` : undefined
                  }
                  markerEnd="url(#arrow-oneway)"
                />
              )
            })}
        </g>
      )}

      <g>
        {routeSegments.map(({ rota, color, positionedSegments }) => {
          const isSelected = selectedVeiculoId === rota.veiculoId
          const isDimmed = selectedVeiculoId !== null && !isSelected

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
            selectedVeiculoId !== null && !isHighlighted && !isUnserved

          const { fill, stroke } = getPriorityColors(customer.priority)
          const r =
            (isHighlighted ? nodeRadius * 1.25 : nodeRadius) / Math.sqrt(zoom)

          return (
            <g
              key={`c-${customer.id}`}
              transform={`translate(${pt.x}, ${pt.y})`}
              opacity={isDimmed ? 0.25 : 1}
              className="cursor-pointer transition-opacity duration-150"
              onMouseEnter={(e) => onNodeHover('customer', customer.id, e)}
              onMouseLeave={onNodeLeave}
              onClick={(e) => {
                e.stopPropagation()
                onNodeHover('customer', customer.id, e)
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

      {depotPoint && (
        <g
          transform={`translate(${depotPoint.x}, ${depotPoint.y})`}
          className="cursor-pointer"
          onMouseEnter={(e) => onNodeHover('depot', depot.id, e)}
          onMouseLeave={onNodeLeave}
          onClick={(e) => {
            e.stopPropagation()
            onNodeHover('depot', depot.id, e)
          }}
        >
          <circle r={depotSize * 0.95} fill="#0f172a" fillOpacity={0.12} />
          <rect
            x={-depotSize / 2}
            y={-depotSize / 2}
            width={depotSize}
            height={depotSize}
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
      )}
    </>
  )
}
