import { Clock, DollarSign, Fuel, Gauge, Route } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import {
  CRITERIO_METADATA,
  formatCurrency,
  formatMinutes,
  formatNumber,
  type CriterioOtimizacao,
  type OtimizarRotasResponse,
} from '@/types/roteamento'

export interface MetricasKpiCardsProps {
  resultado: OtimizarRotasResponse
  totalClientesDataset: number
}

function getCriterioLabel(criterio: string): string {
  if (criterio in CRITERIO_METADATA) {
    return CRITERIO_METADATA[criterio as CriterioOtimizacao].label
  }
  return criterio
}

export function MetricasKpiCards({
  resultado,
  totalClientesDataset,
}: MetricasKpiCardsProps) {
  const { comparativo, tempoExecucaoMs, criterioUtilizado, rotas, naoAtendidos } =
    resultado
  const { antes2Opt, depois2Opt } = comparativo

  const clientesAtendidos = Math.max(
    0,
    totalClientesDataset - naoAtendidos.length,
  )
  const taxaAtendimento =
    totalClientesDataset > 0
      ? (clientesAtendidos / totalClientesDataset) * 100
      : 100

  return (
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
          <p className="mt-1 text-xs tabular-nums text-muted-foreground">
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
            <span className="text-sm font-medium text-muted-foreground">
              km
            </span>
          </div>
          <p className="mt-1 text-xs tabular-nums text-muted-foreground">
            {rotas.length}{' '}
            {rotas.length === 1 ? 'veículo ativo' : 'veículos ativos'} ·{' '}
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
          <p className="mt-1 flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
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
            <span className="text-sm font-medium text-muted-foreground">
              ms
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Critério:{' '}
            <strong className="text-foreground">
              {getCriterioLabel(criterioUtilizado)}
            </strong>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
