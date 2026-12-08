import { ChevronDown, ChevronRight, Crosshair, ListTree } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import {
  formatCurrency,
  formatMinutes,
  formatNumber,
  getPriorityLabel,
  type CustomerNode,
  type DepotNode,
  type RotaDetalhada,
} from '@/types/roteamento'

export interface RotaVeiculoAccordionItemProps {
  rota: RotaDetalhada
  color: string
  depot: DepotNode
  customerById: Map<number, CustomerNode>
  capacidadeMaximaKg: number
  isExpanded: boolean
  isSelected: boolean
  onToggleExpand: () => void
  onSelectVeiculo?: () => void
}

export function RotaVeiculoAccordionItem({
  rota,
  color,
  depot,
  customerById,
  capacidadeMaximaKg,
  isExpanded,
  isSelected,
  onToggleExpand,
  onSelectVeiculo,
}: RotaVeiculoAccordionItemProps) {
  const clientesCount = Math.max(0, rota.paradas.length - 2)
  const loadPct =
    capacidadeMaximaKg > 0
      ? Math.min(100, (rota.cargaInicialKg / capacidadeMaximaKg) * 100)
      : 0

  return (
    <div
      className={cn(
        'overflow-hidden rounded-lg border transition-colors',
        isSelected
          ? 'border-foreground/50 bg-accent/20 ring-1 ring-foreground/15'
          : 'border-border bg-card',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onToggleExpand}
          className="flex flex-1 cursor-pointer items-center gap-3 text-left"
        >
          {isExpanded ? (
            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
          )}

          <span
            className="inline-block size-3.5 shrink-0 rounded-full ring-2 ring-background shadow-xs"
            style={{ backgroundColor: color }}
          />

          <div className="min-w-28">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">
                Veículo #{rota.veiculoId}
              </span>
              <Badge variant="secondary" className="text-[11px]">
                {clientesCount} {clientesCount === 1 ? 'cliente' : 'clientes'}
              </Badge>
            </div>

            <div className="mt-1 flex items-center gap-2">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${loadPct}%`,
                    backgroundColor: color,
                  }}
                />
              </div>
              <span className="text-[11px] tabular-nums text-muted-foreground">
                {formatNumber(rota.cargaInicialKg, 0)} /{' '}
                {formatNumber(capacidadeMaximaKg, 0)} kg (
                {formatNumber(loadPct, 0)}%)
              </span>
            </div>
          </div>
        </button>

        <div className="flex flex-wrap items-center gap-4 text-xs tabular-nums">
          <div>
            <span className="text-muted-foreground">Dist.: </span>
            <span className="font-medium">
              {formatNumber(rota.distanciaKm, 2)} km
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Tempo: </span>
            <span className="font-medium">
              {formatMinutes(rota.tempoTotalMin)}
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Comb.: </span>
            <span className="font-medium">
              {formatNumber(rota.combustivelLitros, 2)} L
            </span>
          </div>
          <div>
            <span className="text-muted-foreground">Custo: </span>
            <span className="font-semibold text-foreground">
              {formatCurrency(rota.custoTotalReais)}
            </span>
          </div>

          {onSelectVeiculo && (
            <Button
              type="button"
              variant={isSelected ? 'default' : 'outline'}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={onSelectVeiculo}
            >
              <Crosshair className="size-3.5" />
              {isSelected ? 'Isolado' : 'No mapa'}
            </Button>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="space-y-3 border-t bg-muted/20 px-4 py-3">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Parada</TableHead>
                <TableHead>Prioridade</TableHead>
                <TableHead className="text-right">Demanda</TableHead>
                <TableHead className="text-right">Janela [e, l]</TableHead>
                <TableHead className="text-right">Chegada (min)</TableHead>
                <TableHead className="text-right">Saída (min)</TableHead>
                <TableHead className="text-right">Peso Restante (kg)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rota.paradas.map((parada, pIdx) => {
                const isDepot = parada.noId === depot.id
                const customer = customerById.get(parada.noId)
                return (
                  <TableRow key={`${rota.veiculoId}-p-${pIdx}`}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {pIdx === 0
                        ? 'Ini'
                        : pIdx === rota.paradas.length - 1
                          ? 'Fim'
                          : `${pIdx}º`}
                    </TableCell>
                    <TableCell className="font-medium">
                      {isDepot ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Badge variant="default" className="text-[10px]">
                            Depósito
                          </Badge>
                          <span>#{depot.id}</span>
                        </span>
                      ) : (
                        <span>Cliente #{parada.noId}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {customer ? (
                        <Badge
                          variant={
                            customer.priority === 1
                              ? 'destructive'
                              : customer.priority === 2
                                ? 'secondary'
                                : 'outline'
                          }
                          className="text-[11px]"
                        >
                          {getPriorityLabel(customer.priority)}
                        </Badge>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {customer
                        ? `${formatNumber(customer.demandKg, 0)} kg`
                        : '0 kg'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {isDepot
                        ? `[${depot.readyTime}, ${depot.dueDate}]`
                        : customer
                          ? `[${customer.readyTime}, ${customer.dueDate}]`
                          : '—'}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNumber(parada.chegadaMin, 1)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNumber(parada.saidaMin, 1)}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatNumber(parada.pesoRestanteKg, 0)} kg
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>

          {rota.caminhoCompletoNos.length > 0 && (
            <div className="rounded-md border bg-background px-3 py-2">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <ListTree className="size-3.5" />
                Caminho completo expandido na malha viária (
                {rota.caminhoCompletoNos.length} vértices):
              </div>
              <div className="flex flex-wrap items-center gap-1 font-mono text-xs">
                {rota.caminhoCompletoNos.map((noId, nIdx) => (
                  <span
                    key={`${rota.veiculoId}-n-${nIdx}`}
                    className="inline-flex items-center gap-1"
                  >
                    <span
                      className={cn(
                        'rounded px-1.5 py-0.5',
                        noId === depot.id
                          ? 'bg-slate-900 font-semibold text-white'
                          : 'bg-secondary text-secondary-foreground',
                      )}
                    >
                      {noId}
                    </span>
                    {nIdx < rota.caminhoCompletoNos.length - 1 && (
                      <span className="text-muted-foreground">→</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
