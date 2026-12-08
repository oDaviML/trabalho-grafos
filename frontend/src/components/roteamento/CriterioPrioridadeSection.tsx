import { Clock, DollarSign, Route } from 'lucide-react'
import { NumericInput } from '@/components/roteamento/NumericInput'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import {
  CRITERIO_METADATA,
  type CriterioOtimizacao,
} from '@/types/roteamento'

export interface CriterioPrioridadeSectionProps {
  criterio: CriterioOtimizacao
  onCriterioChange: (criterio: CriterioOtimizacao) => void
  pesoPrioridade: number
  onPesoPrioridadeChange: (peso: number) => void
}

const CRITERIOS: {
  value: CriterioOtimizacao
  icon: typeof Route
}[] = [
  { value: 'Distancia', icon: Route },
  { value: 'Tempo', icon: Clock },
  { value: 'CustoOperacional', icon: DollarSign },
]

export function CriterioPrioridadeSection({
  criterio,
  onCriterioChange,
  pesoPrioridade,
  onPesoPrioridadeChange,
}: CriterioPrioridadeSectionProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>Critério de Otimização</Label>
        <div className="grid grid-cols-3 gap-2">
          {CRITERIOS.map(({ value, icon: Icon }) => {
            const meta = CRITERIO_METADATA[value]
            const active = criterio === value
            return (
              <button
                key={value}
                type="button"
                onClick={() => onCriterioChange(value)}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-center transition-all cursor-pointer',
                  active
                    ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                    : 'border-border bg-background text-foreground hover:bg-accent',
                )}
              >
                <Icon className="size-4" />
                <span className="text-xs font-medium leading-tight">
                  {meta.shortLabel}
                </span>
              </button>
            )
          })}
        </div>
        <p className="text-xs text-muted-foreground">
          {CRITERIO_METADATA[criterio].description}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="peso-prioridade-input">
            Peso da Prioridade (P1 → P3)
          </Label>
          <Badge variant="secondary" className="tabular-nums font-mono">
            {pesoPrioridade.toFixed(1)}
          </Badge>
        </div>
        <div className="flex items-center gap-3">
          <Slider
            aria-label="Peso da Prioridade"
            min={0}
            max={5}
            step={0.1}
            value={Math.min(5, Math.max(0, pesoPrioridade))}
            onValueChange={onPesoPrioridadeChange}
            className="flex-1"
          />
          <NumericInput
            id="peso-prioridade-input"
            min={0}
            max={10}
            step={0.1}
            value={pesoPrioridade}
            onValueChange={onPesoPrioridadeChange}
            className="w-20 text-right tabular-nums"
          />
        </div>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          <code>0.0</code> ignora prioridade; valores maiores favorecem clientes
          de prioridade <strong>P1 (Alta)</strong> no Vizinho Mais Próximo.
        </p>
      </div>
    </div>
  )
}
