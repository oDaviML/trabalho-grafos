import { Badge } from '@/components/ui/badge'
import type { AssignedStopInfo } from '@/lib/mapaGeometria'
import {
  formatNumber,
  getPriorityLabel,
  type ClienteNaoAtendido,
  type CustomerNode,
  type DepotNode,
} from '@/types/roteamento'

export interface HoveredNodeInfo {
  type: 'depot' | 'customer'
  id: number
  screenX: number
  screenY: number
}

export interface MapaTooltipProps {
  hoveredNode: HoveredNodeInfo
  containerWidth: number
  depot: DepotNode
  customerById: Map<number, CustomerNode>
  stopLookup: Map<number, AssignedStopInfo>
  naoAtendidoById: Map<number, ClienteNaoAtendido>
}

export function MapaTooltip({
  hoveredNode,
  containerWidth,
  depot,
  customerById,
  stopLookup,
  naoAtendidoById,
}: MapaTooltipProps) {
  const maxLeft = Math.max(12, containerWidth - 270)
  const left = Math.max(12, Math.min(hoveredNode.screenX + 14, maxLeft))
  const top = Math.max(12, hoveredNode.screenY - 16)

  if (hoveredNode.type === 'depot') {
    return (
      <div
        className="pointer-events-none absolute z-20 w-64 max-w-[calc(100%-24px)] rounded-lg border bg-popover/95 p-3 text-xs text-popover-foreground shadow-lg backdrop-blur-xs"
        style={{ left, top }}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold">Depósito Central #{depot.id}</span>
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
      </div>
    )
  }

  const customer = customerById.get(hoveredNode.id)
  if (!customer) return null

  const assigned = stopLookup.get(customer.id)
  const unserved = naoAtendidoById.get(customer.id)

  return (
    <div
      className="pointer-events-none absolute z-20 w-64 max-w-[calc(100%-24px)] rounded-lg border bg-popover/95 p-3 text-xs text-popover-foreground shadow-lg backdrop-blur-xs"
      style={{ left, top }}
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-semibold">Cliente #{customer.id}</span>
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
          <div className="space-y-1 rounded-md border bg-muted/40 p-2">
            <div className="flex items-center gap-1.5 font-medium text-foreground">
              <span
                className="inline-block size-2.5 rounded-full"
                style={{ backgroundColor: assigned.color }}
              />
              Veículo #{assigned.veiculoId} · {assigned.stopOrder}ª parada
            </div>
            <div className="grid grid-cols-2 gap-1 text-[11px] text-muted-foreground tabular-nums">
              <span>
                Chegada: {formatNumber(assigned.parada.chegadaMin, 1)} min
              </span>
              <span>Saída: {formatNumber(assigned.parada.saidaMin, 1)} min</span>
              <span className="col-span-2">
                Peso restante: {formatNumber(assigned.parada.pesoRestanteKg, 0)}{' '}
                kg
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
    </div>
  )
}
