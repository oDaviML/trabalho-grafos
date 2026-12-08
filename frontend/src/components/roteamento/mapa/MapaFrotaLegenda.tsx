import { cn } from '@/lib/utils'
import {
  formatCurrency,
  formatNumber,
  getVehicleColor,
  type RotaDetalhada,
} from '@/types/roteamento'

export interface MapaFrotaLegendaProps {
  rotas: RotaDetalhada[]
  selectedVeiculoId: number | null
  onSelectVeiculo?: (veiculoId: number | null) => void
}

export function MapaFrotaLegenda({
  rotas,
  selectedVeiculoId,
  onSelectVeiculo,
}: MapaFrotaLegendaProps) {
  if (rotas.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Legenda interativa da frota — clique em um veículo para isolar a rota
          no mapa:
        </span>
        {selectedVeiculoId !== null && (
          <button
            type="button"
            onClick={() => onSelectVeiculo?.(null)}
            className="cursor-pointer font-medium text-primary hover:underline"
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
            'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors',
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
                'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums transition-all',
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
                · {clientesCount} cli · {formatNumber(rota.distanciaKm, 1)} km ·{' '}
                {formatCurrency(rota.custoTotalReais)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
