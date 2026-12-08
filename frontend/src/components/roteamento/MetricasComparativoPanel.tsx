import {
  ArrowDownRight,
  Clock,
  DollarSign,
  Fuel,
  Gauge,
  Route,
  Sparkles,
  TrendingDown,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
  CRITERIO_METADATA,
  formatCurrency,
  formatMinutes,
  formatNumber,
  type CriterioOtimizacao,
  type OtimizarRotasResponse,
} from '@/types/roteamento'

export interface MetricasComparativoPanelProps {
  resultado: OtimizarRotasResponse
  totalClientesDataset: number
}

interface ComparisonRow {
  label: string
  antes: number
  depois: number
  format: (v: number) => string
  formatDelta: (v: number) => string
}

function getCriterioLabel(criterio: string): string {
  if (criterio in CRITERIO_METADATA) {
    return CRITERIO_METADATA[criterio as CriterioOtimizacao].label
  }
  return criterio
}

export function MetricasComparativoPanel({
  resultado,
  totalClientesDataset,
}: MetricasComparativoPanelProps) {
  const { comparativo, tempoExecucaoMs, criterioUtilizado, rotas, naoAtendidos } =
    resultado
  const { antes2Opt, depois2Opt, economiaPercentual } = comparativo

  const clientesAtendidos = Math.max(0, totalClientesDataset - naoAtendidos.length)
  const taxaAtendimento =
    totalClientesDataset > 0
      ? (clientesAtendidos / totalClientesDataset) * 100
      : 100

  const rows: ComparisonRow[] = [
    {
      label: 'Distância Total',
      antes: antes2Opt.distanciaKm,
      depois: depois2Opt.distanciaKm,
      format: (v) => `${formatNumber(v, 2)} km`,
      formatDelta: (v) => `${v > 0 ? '+' : ''}${formatNumber(v, 2)} km`,
    },
    {
      label: 'Tempo Total',
      antes: antes2Opt.tempoTotalMin,
      depois: depois2Opt.tempoTotalMin,
      format: (v) => formatMinutes(v),
      formatDelta: (v) => `${v > 0 ? '+' : ''}${formatNumber(v, 1)} min`,
    },
    {
      label: 'Combustível Consumido',
      antes: antes2Opt.combustivelLitros,
      depois: depois2Opt.combustivelLitros,
      format: (v) => `${formatNumber(v, 2)} L`,
      formatDelta: (v) => `${v > 0 ? '+' : ''}${formatNumber(v, 2)} L`,
    },
    {
      label: 'Custo Operacional Total',
      antes: antes2Opt.custoTotalReais,
      depois: depois2Opt.custoTotalReais,
      format: (v) => formatCurrency(v),
      formatDelta: (v) =>
        `${v > 0 ? '+' : ''}${formatCurrency(v)}`,
    },
  ]

  const hasSavings = economiaPercentual > 0.005

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Custo Operacional Total</span>
              <DollarSign className="size-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {formatCurrency(depois2Opt.custoTotalReais)}
            </div>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              Antes do 2-Opt: {formatCurrency(antes2Opt.custoTotalReais)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Distância Total</span>
              <Route className="size-4 text-blue-600" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {formatNumber(depois2Opt.distanciaKm, 2)}{' '}
              <span className="text-sm font-medium text-muted-foreground">km</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
              {rotas.length} {rotas.length === 1 ? 'veículo ativo' : 'veículos ativos'} ·{' '}
              {clientesAtendidos}/{totalClientesDataset} clientes (
              {formatNumber(taxaAtendimento, 0)}%)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Combustível & Tempo</span>
              <Fuel className="size-4 text-amber-600" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {formatNumber(depois2Opt.combustivelLitros, 2)}{' '}
              <span className="text-sm font-medium text-muted-foreground">L</span>
            </div>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
              <Clock className="size-3" />
              Tempo total: {formatMinutes(depois2Opt.tempoTotalMin)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Tempo de Execução</span>
              <Gauge className="size-4 text-violet-600" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
              {formatNumber(tempoExecucaoMs, 2)}{' '}
              <span className="text-sm font-medium text-muted-foreground">ms</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Critério: <strong className="text-foreground">{getCriterioLabel(criterioUtilizado)}</strong>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Before vs After 2-Opt Refinement Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="size-4 text-primary" />
                Comparativo: Antes vs. Depois do Refinamento (2-Opt)
              </CardTitle>
              <CardDescription>
                Evolução da solução inicial (Vizinho Mais Próximo com Prioridade)
                após a busca local intra-rota 2-Opt.
              </CardDescription>
            </div>

            <Badge
              variant={hasSavings ? 'default' : 'secondary'}
              className={cn(
                'gap-1 px-3 py-1 text-xs tabular-nums',
                hasSavings && 'bg-emerald-600 text-white hover:bg-emerald-600',
              )}
            >
              <TrendingDown className="size-3.5" />
              Economia 2-Opt: {formatNumber(economiaPercentual, 2)}%
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Métrica</TableHead>
                <TableHead className="text-right">
                  Antes do 2-Opt (Inicial)
                </TableHead>
                <TableHead className="text-right">
                  Depois do 2-Opt (Refinado)
                </TableHead>
                <TableHead className="text-right">Diferença (Δ)</TableHead>
                <TableHead className="text-right">Variação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const delta = row.depois - row.antes
                const pct =
                  row.antes > 0 ? ((row.depois - row.antes) / row.antes) * 100 : 0
                const improved = delta < -0.005

                return (
                  <TableRow key={row.label}>
                    <TableCell className="font-medium">{row.label}</TableCell>
                    <TableCell className="text-right tabular-nums text-muted-foreground">
                      {row.format(row.antes)}
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {row.format(row.depois)}
                    </TableCell>
                    <TableCell
                      className={cn(
                        'text-right tabular-nums font-medium',
                        improved ? 'text-emerald-600' : 'text-muted-foreground',
                      )}
                    >
                      {row.formatDelta(delta)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span
                        className={cn(
                          'inline-flex items-center gap-0.5 rounded-md px-2 py-0.5 text-xs font-medium',
                          improved
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {improved && <ArrowDownRight className="size-3" />}
                        {pct > 0 ? '+' : ''}
                        {formatNumber(pct, 2)}%
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
