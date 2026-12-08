import type { FormEvent } from 'react'
import { Play, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { CriterioPrioridadeSection } from '@/components/roteamento/CriterioPrioridadeSection'
import { FrotaParametrosSection } from '@/components/roteamento/FrotaParametrosSection'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import type {
  CriterioOtimizacao,
  DatasetResumo,
  FrotaConfig,
  OtimizarRotasRequest,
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

          <CriterioPrioridadeSection
            criterio={criterio}
            onCriterioChange={onCriterioChange}
            pesoPrioridade={pesoPrioridade}
            onPesoPrioridadeChange={onPesoPrioridadeChange}
          />

          <Separator />

          <FrotaParametrosSection
            frota={frota}
            onFrotaChange={onFrotaChange}
          />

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
