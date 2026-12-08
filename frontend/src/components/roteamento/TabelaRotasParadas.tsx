import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Crosshair,
  ListTree,
  Package,
  Truck,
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
  getVehicleColor,
  type ClienteNaoAtendido,
  type CustomerNode,
  type DepotNode,
  type RotaDetalhada,
} from '@/types/roteamento'

export interface TabelaRotasParadasProps {
  rotas: RotaDetalhada[]
  naoAtendidos: ClienteNaoAtendido[]
  depot: DepotNode
  customers: CustomerNode[]
  capacidadeMaximaKg: number
  selectedVeiculoId: number | null
  onSelectVeiculo?: (veiculoId: number | null) => void
}

export function TabelaRotasParadas({
  rotas,
  naoAtendidos,
  depot,
  customers,
  capacidadeMaximaKg,
  selectedVeiculoId,
  onSelectVeiculo,
}: TabelaRotasParadasProps) {
  const [expandedIds, setExpandedIds] = useState<Set<number>>(
    () => new Set(rotas.length > 0 ? [rotas[0].veiculoId] : []),
  )

  const customerById = useMemo(() => {
    const map = new Map<number, CustomerNode>()
    for (const c of customers) {
      map.set(c.id, c)
    }
    return map
  }, [customers])

  function toggleExpanded(veiculoId: number) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(veiculoId)) {
        next.delete(veiculoId)
      } else {
        next.add(veiculoId)
      }
      return next
    })
  }

  function expandAll() {
    setExpandedIds(new Set(rotas.map((r) => r.veiculoId)))
  }

  function collapseAll() {
    setExpandedIds(new Set())
  }

  return (
    <div className="space-y-4">
      {/* Rotas por Veículo (Acordeão) */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Truck className="size-4 text-primary" />
                Detalhamento das Rotas por Veículo ({rotas.length})
              </CardTitle>
              <CardDescription>
                Sequência cronológica de paradas, horários de chegada/saída,
                carga restante e caminho completo percorrido na malha viária.
              </CardDescription>
            </div>

            {rotas.length > 1 && (
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-xs"
                  onClick={expandAll}
                >
                  Expandir todas
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-xs"
                  onClick={collapseAll}
                >
                  Recolher todas
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-2.5 pt-0">
          {rotas.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Nenhuma rota viável foi gerada para os parâmetros informados.
            </div>
          ) : (
            rotas.map((rota, idx) => {
              const color = getVehicleColor(idx)
              const isExpanded = expandedIds.has(rota.veiculoId)
              const isSelected = selectedVeiculoId === rota.veiculoId
              const clientesCount = Math.max(0, rota.paradas.length - 2)
              const loadPct =
                capacidadeMaximaKg > 0
                  ? Math.min(100, (rota.cargaInicialKg / capacidadeMaximaKg) * 100)
                  : 0

              return (
                <div
                  key={rota.veiculoId}
                  className={cn(
                    'overflow-hidden rounded-lg border transition-colors',
                    isSelected
                      ? 'border-foreground/50 bg-accent/20 ring-1 ring-foreground/15'
                      : 'border-border bg-card',
                  )}
                >
                  {/* Accordion Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleExpanded(rota.veiculoId)}
                      className="flex flex-1 items-center gap-3 text-left cursor-pointer"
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
                          <span className="font-semibold text-sm">
                            Veículo #{rota.veiculoId}
                          </span>
                          <Badge variant="secondary" className="text-[11px]">
                            {clientesCount}{' '}
                            {clientesCount === 1 ? 'cliente' : 'clientes'}
                          </Badge>
                        </div>

                        {/* Load Bar */}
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
                          onClick={() =>
                            onSelectVeiculo(isSelected ? null : rota.veiculoId)
                          }
                        >
                          <Crosshair className="size-3.5" />
                          {isSelected ? 'Isolado' : 'No mapa'}
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Accordion Body */}
                  {isExpanded && (
                    <div className="border-t bg-muted/20 px-4 py-3 space-y-3">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-12">#</TableHead>
                            <TableHead>Parada</TableHead>
                            <TableHead>Prioridade</TableHead>
                            <TableHead className="text-right">Demanda</TableHead>
                            <TableHead className="text-right">
                              Janela [e, l]
                            </TableHead>
                            <TableHead className="text-right">
                              Chegada (min)
                            </TableHead>
                            <TableHead className="text-right">
                              Saída (min)
                            </TableHead>
                            <TableHead className="text-right">
                              Peso Restante (kg)
                            </TableHead>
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
                                    <span className="text-xs text-muted-foreground">
                                      —
                                    </span>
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

                      {/* Caminho Completo na Malha Viária (Dijkstra) */}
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
                                      ? 'bg-slate-900 text-white font-semibold'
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
            })
          )}
        </CardContent>
      </Card>

      {/* Clientes Não Atendidos */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                {naoAtendidos.length > 0 ? (
                  <AlertTriangle className="size-4 text-destructive" />
                ) : (
                  <CheckCircle2 className="size-4 text-emerald-600" />
                )}
                Clientes Não Atendidos ({naoAtendidos.length})
              </CardTitle>
              <CardDescription>
                Relatório de inviabilidades detectadas por conectividade (BFS),
                capacidade, autonomia, janelas de tempo ou limite de frota.
              </CardDescription>
            </div>
            <Badge
              variant={naoAtendidos.length > 0 ? 'destructive' : 'secondary'}
            >
              {naoAtendidos.length > 0
                ? `${naoAtendidos.length} pendente(s)`
                : '100% atendido'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          {naoAtendidos.length === 0 ? (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800">
              <Package className="size-4 shrink-0" />
              Todos os clientes do cenário foram atendidos respeitando
              capacidade, autonomia e janelas de tempo.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Prioridade</TableHead>
                  <TableHead className="text-right">Demanda</TableHead>
                  <TableHead className="text-right">Janela [e, l]</TableHead>
                  <TableHead>Motivo da Inviabilidade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {naoAtendidos.map((item) => {
                  const customer = customerById.get(item.clienteId)
                  return (
                    <TableRow key={item.clienteId}>
                      <TableCell className="font-medium">
                        Cliente #{item.clienteId}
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
                          '—'
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {customer
                          ? `${formatNumber(customer.demandKg, 0)} kg`
                          : '—'}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                        {customer
                          ? `[${customer.readyTime}, ${customer.dueDate}]`
                          : '—'}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className="border-destructive/40 bg-destructive/5 text-destructive font-normal"
                        >
                          {item.motivo}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
