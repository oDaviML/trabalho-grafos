import { useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { DatasetsResumoCards } from '@/components/datasets/DatasetsResumoCards'
import { DatasetsTabelaCard } from '@/components/datasets/DatasetsTabelaCard'
import { GrafoMapaCanvas } from '@/components/roteamento/GrafoMapaCanvas'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { fetchDatasetById, fetchDatasets } from '@/lib/api'
import type { DatasetDetalhe, DatasetResumo } from '@/types/roteamento'

export const Route = createFileRoute('/datasets')({
  component: DatasetsPage,
})

function DatasetsPage() {
  const [datasets, setDatasets] = useState<DatasetResumo[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [previewId, setPreviewId] = useState<string | null>(null)
  const [previewData, setPreviewData] = useState<DatasetDetalhe | null>(null)
  const [loadingPreview, setLoadingPreview] = useState(false)
  const [errorPreview, setErrorPreview] = useState<string | null>(null)

  async function loadDatasets(signal?: AbortSignal) {
    setLoading(true)
    setError(null)
    try {
      const list = await fetchDatasets(signal)
      setDatasets(list)
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível carregar os datasets de GET /api/datasets.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    void loadDatasets(controller.signal)
    return () => controller.abort()
  }, [])

  async function handleInspectDataset(id: string) {
    if (previewId === id && previewData) {
      setPreviewId(null)
      setPreviewData(null)
      return
    }

    setPreviewId(id)
    setLoadingPreview(true)
    setErrorPreview(null)
    try {
      const detalhe = await fetchDatasetById(id)
      setPreviewData(detalhe)
    } catch (err: unknown) {
      setPreviewData(null)
      setErrorPreview(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar os detalhes do dataset.',
      )
    } finally {
      setLoadingPreview(false)
    }
  }

  const filteredDatasets = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return datasets
    return datasets.filter(
      (ds) =>
        ds.id.toLowerCase().includes(query) ||
        ds.name.toLowerCase().includes(query) ||
        ds.source.toLowerCase().includes(query),
    )
  }, [datasets, searchTerm])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge variant="secondary">GET /api/datasets</Badge>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Catálogo de Datasets Logísticos
          </h1>
          <p className="text-sm text-muted-foreground">
            Cenários de benchmark derivados do Solomon VRPTW com malha viária
            esparsa direcionada (k-NN), vias de mão única e pedágios.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadDatasets()}
          disabled={loading}
        >
          <RefreshCw className={loading ? 'size-4 animate-spin' : 'size-4'} />
          Atualizar lista
        </Button>
      </div>

      <DatasetsResumoCards datasets={datasets} />

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadDatasets()}
          >
            Tentar novamente
          </Button>
        </div>
      )}

      <DatasetsTabelaCard
        datasets={filteredDatasets}
        searchTerm={searchTerm}
        onSearchTermChange={setSearchTerm}
        loading={loading}
        previewId={previewId}
        onInspectDataset={(id) => void handleInspectDataset(id)}
      />

      {previewId && (
        <div className="space-y-2">
          {loadingPreview ? (
            <Card>
              <CardContent className="flex h-[420px] items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-5 animate-spin text-primary" />
                Carregando malha viária de {previewId}...
              </CardContent>
            </Card>
          ) : errorPreview ? (
            <div className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorPreview}</span>
            </div>
          ) : previewData ? (
            <GrafoMapaCanvas
              key={previewData.id}
              depot={previewData.depot}
              customers={previewData.customers}
              edges={previewData.edges}
              rotas={[]}
              naoAtendidos={[]}
              selectedVeiculoId={null}
              title={`Pré-visualização do Grafo — ${previewData.name}`}
            />
          ) : null}
        </div>
      )}
    </div>
  )
}
