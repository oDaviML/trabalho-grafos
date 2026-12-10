import { DollarSign, Truck } from 'lucide-react'
import { NumericInput } from '@/components/roteamento/NumericInput'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import type { FrotaConfig } from '@/types/roteamento'

export interface FrotaParametrosSectionProps {
  frota: FrotaConfig
  onFrotaChange: (frota: FrotaConfig) => void
}

export function FrotaParametrosSection({
  frota,
  onFrotaChange,
}: FrotaParametrosSectionProps) {
  function updateField<K extends keyof FrotaConfig>(field: K, value: number) {
    onFrotaChange({
      ...frota,
      [field]: value,
    })
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <Truck className="size-3.5" />
          Frota e Restrições
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="qtd-veiculos">Qtd. Veículos</Label>
            <NumericInput
              id="qtd-veiculos"
              min={1}
              max={100}
              step={1}
              integer
              value={frota.quantidadeVeiculos}
              onValueChange={(v) => updateField('quantidadeVeiculos', v)}
              className="tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="capacidade-max">Capacidade (kg)</Label>
            <NumericInput
              id="capacidade-max"
              min={1}
              step="any"
              value={frota.capacidadeMaximaKg}
              onValueChange={(v) => updateField('capacidadeMaximaKg', v)}
              className="tabular-nums"
            />
          </div>

          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="autonomia-max">Autonomia Máxima (km)</Label>
            <NumericInput
              id="autonomia-max"
              min={1}
              step="any"
              value={frota.autonomiaMaximaKm}
              onValueChange={(v) => updateField('autonomiaMaximaKm', v)}
              className="tabular-nums"
            />
          </div>
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <DollarSign className="size-3.5" />
          Consumo e Custos (R$)
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="consumo-vazio">Consumo Vazio (L/km)</Label>
            <NumericInput
              id="consumo-vazio"
              min={0}
              step={0.01}
              value={frota.consumoVazioLitrosPorKm}
              onValueChange={(v) => updateField('consumoVazioLitrosPorKm', v)}
              className="tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="fator-ton-km">Fator Carga (L/t·km)</Label>
            <NumericInput
              id="fator-ton-km"
              min={0}
              step={0.01}
              value={frota.fatorConsumoPorTonKm}
              onValueChange={(v) => updateField('fatorConsumoPorTonKm', v)}
              className="tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="preco-diesel">Preço Diesel (R$/L)</Label>
            <NumericInput
              id="preco-diesel"
              min={0}
              step={0.05}
              value={frota.precoCombustivelReais}
              onValueChange={(v) => updateField('precoCombustivelReais', v)}
              className="tabular-nums"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="custo-hora">Hora Motorista (R$/h)</Label>
            <NumericInput
              id="custo-hora"
              min={0}
              step={1}
              value={frota.custoHoraMotoristaReais}
              onValueChange={(v) => updateField('custoHoraMotoristaReais', v)}
              className="tabular-nums"
            />
          </div>

          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="custo-fixo">
              Custo Fixo de Saída por Veículo (R$)
            </Label>
            <NumericInput
              id="custo-fixo"
              min={0}
              step={10}
              value={frota.custoFixoSaidaReais}
              onValueChange={(v) => updateField('custoFixoSaidaReais', v)}
              className="tabular-nums"
            />
          </div>
        </div>
      </div>
    </div>
  )
}
