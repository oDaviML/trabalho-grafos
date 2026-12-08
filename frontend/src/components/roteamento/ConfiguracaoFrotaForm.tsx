import type { FormEvent } from 'react'
import {
  Clock,
  DollarSign,
  Play,
  RotateCcw,
  Route,
  SlidersHorizontal,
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { cn } from '@/lib/utils'
import {
  CRITERIO_METADATA,
  type CriterioOtimizacao,
  type DatasetResumo,
  type FrotaConfig,
  type OtimizarRotasRequest,
} from '@/types/roteamento'

export interface ConfiguracaoFrotaFormProps {
  datasets: DatasetResumo[]
  selectedDatasetId: string
  onDatasetChange: (datasetId: string) => void
  criterio: CriterioOtimizacao
  onCriterioChange: (criterio: CriterioOtimizacao) => void
  pesoPrioridade: number
  onPesoPrioridadeChange: (peso: number) => void
  frota: FrotaConfig
  onFrotaChange: (frota: FrotaConfig) => void
  onResetFrota: () => void
  onSubmit: (request: OtimizarRotasRequest) => void
  loadingDatasets: boolean
  loadingOtimizacao: boolean
}

const CRITERIOS: {
  value: CriterioOtimizacao
  icon: typeof Route
}[] = [
  { value: 'Distancia', icon: Route },
  { value: 'Tempo', icon: Clock },
  { value: 'CustoOperacional', icon: DollarSign },
]

export function ConfiguracaoFrotaForm({
  datasets,
  selectedDatasetId,
  onDatasetChange,
  criterio,
  onCriterioChange,
  pesoPrioridade,
  onPesoPrioridadeChange,
  frota,
  onFrotaChange,
  onResetFrota,
  onSubmit,
  loadingDatasets,
  loadingOtimizacao,
}: ConfiguracaoFrotaFormProps) {
  function updateFrotaField<K extends keyof FrotaConfig>(
    field: K,
    rawValue: string,
  ) {
    const parsed = Number(rawValue)
    onFrotaChange({
      ...frota,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedDatasetId) return
    onSubmit({
      datasetId: selectedDatasetId,
      criterioOtimizacao: criterio,
      pesoPrioridade,
      frota,
    })
  }

  return (
    <Card className="h-fit">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="size-4 text-primary" />
            Configuração do Planejamento
          </CardTitle>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetFrota}
            className="h-7 px-2 text-xs text-muted-foreground"
            title="Restaurar parâmetros padrão da frota"
          >
            <RotateCcw className="size-3.5" />
            Padrão
          </Button>
        </div>
        <CardDescription>
          Defina o cenário logístico, o critério de otimização e os parâmetros da
          frota para executar o núcleo em grafos.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Dataset */}
          <div className="space-y-2">
            <Label htmlFor="dataset-select">Dataset Logístico</Label>
            <Select
              id="dataset-select"
              value={selectedDatasetId}
              onChange={(e) => onDatasetChange(e.target.value)}
              disabled={loadingDatasets || datasets.length === 0}
            >
              {datasets.length === 0 ? (
                <option value="">
                  {loadingDatasets
                    ? 'Carregando datasets...'
                    : 'Nenhum dataset disponível'}
                </option>
              ) : (
                datasets.map((dataset) => (
                  <option key={dataset.id} value={dataset.id}>
                    {dataset.name} ({dataset.customerCount} clientes ·{' '}
                    {dataset.edgeCount} arestas)
                  </option>
                ))
              )}
            </Select>
          </div>

          {/* Critério de Otimização */}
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

          {/* Peso da Prioridade */}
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
              <Input
                id="peso-prioridade-input"
                type="number"
                min={0}
                max={10}
                step={0.1}
                value={pesoPrioridade}
                onChange={(e) => {
                  const val = Number(e.target.value)
                  onPesoPrioridadeChange(
                    Number.isFinite(val) ? Math.max(0, val) : 0,
                  )
                }}
                className="w-20 text-right tabular-nums"
              />
            </div>
            <p className="text-[11px] leading-relaxed text-muted-foreground">
              <code>0.0</code> ignora prioridade; valores maiores favorecem
              clientes de prioridade <strong>P1 (Alta)</strong> no Vizinho Mais
              Próximo.
            </p>
          </div>

          <Separator />

          {/* Parâmetros de Frota e Restrições */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Truck className="size-3.5" />
              Frota e Restrições
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="qtd-veiculos">Qtd. Veículos</Label>
                <Input
                  id="qtd-veiculos"
                  type="number"
                  min={1}
                  max={100}
                  step={1}
                  value={frota.quantidadeVeiculos}
                  onChange={(e) =>
                    updateFrotaField('quantidadeVeiculos', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="capacidade-max">Capacidade (kg)</Label>
                <Input
                  id="capacidade-max"
                  type="number"
                  min={1}
                  step={50}
                  value={frota.capacidadeMaximaKg}
                  onChange={(e) =>
                    updateFrotaField('capacidadeMaximaKg', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>

              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="autonomia-max">Autonomia Máxima (km)</Label>
                <Input
                  id="autonomia-max"
                  type="number"
                  min={1}
                  step={50}
                  value={frota.autonomiaMaximaKm}
                  onChange={(e) =>
                    updateFrotaField('autonomiaMaximaKm', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Parâmetros de Consumo e Custo Operacional */}
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <DollarSign className="size-3.5" />
              Consumo e Custos (R$)
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="consumo-vazio">Consumo Vazio (L/km)</Label>
                <Input
                  id="consumo-vazio"
                  type="number"
                  min={0}
                  step={0.01}
                  value={frota.consumoVazioLitrosPorKm}
                  onChange={(e) =>
                    updateFrotaField('consumoVazioLitrosPorKm', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fator-ton-km">Fator Carga (L/t·km)</Label>
                <Input
                  id="fator-ton-km"
                  type="number"
                  min={0}
                  step={0.01}
                  value={frota.fatorConsumoPorTonKm}
                  onChange={(e) =>
                    updateFrotaField('fatorConsumoPorTonKm', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="preco-diesel">Preço Diesel (R$/L)</Label>
                <Input
                  id="preco-diesel"
                  type="number"
                  min={0}
                  step={0.05}
                  value={frota.precoCombustivelReais}
                  onChange={(e) =>
                    updateFrotaField('precoCombustivelReais', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="custo-hora">Hora Motorista (R$/h)</Label>
                <Input
                  id="custo-hora"
                  type="number"
                  min={0}
                  step={1}
                  value={frota.custoHoraMotoristaReais}
                  onChange={(e) =>
                    updateFrotaField('custoHoraMotoristaReais', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>

              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="custo-fixo">
                  Custo Fixo de Saída por Veículo (R$)
                </Label>
                <Input
                  id="custo-fixo"
                  type="number"
                  min={0}
                  step={10}
                  value={frota.custoFixoSaidaReais}
                  onChange={(e) =>
                    updateFrotaField('custoFixoSaidaReais', e.target.value)
                  }
                  className="tabular-nums"
                />
              </div>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            size="lg"
            disabled={!selectedDatasetId || loadingDatasets || loadingOtimizacao}
          >
            <Play className={cn('size-4', loadingOtimizacao && 'animate-pulse')} />
            {loadingOtimizacao ? 'Otimizando rotas...' : 'Otimizar Rotas'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
