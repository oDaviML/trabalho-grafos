import { useEffect, useMemo, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowRight,
  Database,
  Eye,
  GitBranch,
  Loader2,
  RefreshCw,
  Search,
  Users,
  Weight,
} from 'lucide-react'
import { GrafoMapaCanvas } from '@/components/roteamento/GrafoMapaCanvas'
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { fetchDatasetById, fetchDatasets } from '@/lib/api'
import {
  formatNumber,
  type DatasetDetalhe,
  type DatasetResumo,
} from '@/types/roteamento'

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

  const stats = useMemo(() => {
    if (datasets.length === 0) {
      return { totalDatasets: 0, maxCustomers: 0, totalEdges: 0, avgCapacity: 0 }
    }
    const maxCustomers = Math.max(...datasets.map((d) => d.customerCount))
    const totalEdges = datasets.reduce((sum, d) => sum + d.edgeCount, 0)
    const avgCapacity =
      datasets.reduce((sum, d) => sum + d.vehicleCapacityKg, 0) /
      datasets.length
    return {
      totalDatasets: datasets.length,
      maxCustomers,
      totalEdges,
      avgCapacity,
    }
  }, [datasets])

  return (
    <div className="space-y-6">
      {/* Header */}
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

      {/* Summary Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Cenários Carregados</span>
              <Database className="size-4 text-primary" />
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums">
              {stats.totalDatasets}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Arquivos JSON em <code>backend/data/</code>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Maior Instância</span>
              <Users className="size-4 text-blue-600" />
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums">
              {stats.maxCustomers}{' '}
              <span className="text-sm font-medium text-muted-foreground">
                clientes
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Além do vértice de depósito central
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Arestas Catalogadas</span>
              <GitBranch className="size-4 text-amber-600" />
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums">
              {stats.totalEdges.toLocaleString('pt-BR')}
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Arcos direcionados ponderados nos cenários
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Capacidade Média</span>
              <Weight className="size-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-2xl font-bold tabular-nums">
              {formatNumber(stats.avgCapacity, 0)}{' '}
              <span className="text-sm font-medium text-muted-foreground">
                kg
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Capacidade padrão por veículo
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Error State */}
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

      {/* Datasets Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base">
                Cenários Disponíveis na API
              </CardTitle>
              <CardDescription>
                Inspecione a topologia da malha viária ou abra diretamente no
                planejador de rotas.
              </CardDescription>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Filtrar por ID, nome ou origem..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-5 animate-spin text-primary" />
              Carregando datasets de GET /api/datasets...
            </div>
          ) : filteredDatasets.length === 0 ? (
            <div className="rounded-lg border border-dashed py-10 text-center text-sm text-muted-foreground">
              Nenhum dataset encontrado para o filtro informado.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID do Dataset</TableHead>
                  <TableHead>Nome do Cenário</TableHead>
                  <TableHead>Origem / Benchmark</TableHead>
                  <TableHead className="text-right">Clientes</TableHead>
                  <TableHead className="text-right">Arestas</TableHead>
                  <TableHead className="text-right">
                    Capacidade Padrão
                  </TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDatasets.map((ds) => {
                  const isPreviewing = previewId === ds.id
                  const isBlockedScenario = ds.id.includes('bloqueado')

                  return (
                    <TableRow key={ds.id}>
                      <TableCell className="font-mono text-xs font-medium">
                        <div className="flex items-center gap-1.5">
                          <span>{ds.id}</span>
                          {isBlockedScenario && (
                            <Badge variant="destructive" className="text-[10px]">
                              Bloqueio
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{ds.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {ds.source}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {ds.customerCount}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {ds.edgeCount}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatNumber(ds.vehicleCapacityKg, 0)} kg
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant={isPreviewing ? 'secondary' : 'outline'}
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => void handleInspectDataset(ds.id)}
                          >
                            <Eye className="size-3.5" />
                            {isPreviewing ? 'Ocultar mapa' : 'Inspecionar'}
                          </Button>
                          <Link to="/" search={{ dataset: ds.id }}>
                            <Button size="sm" className="h-8 text-xs">
                              Planejar
                              <ArrowRight className="size-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Inline Graph Preview */}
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
