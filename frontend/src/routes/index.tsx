import { useEffect, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import {
  AlertCircle,
  Database,
  Loader2,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { ConfiguracaoFrotaForm } from '@/components/roteamento/ConfiguracaoFrotaForm'
import { GrafoMapaCanvas } from '@/components/roteamento/GrafoMapaCanvas'
import { MetricasComparativoPanel } from '@/components/roteamento/MetricasComparativoPanel'
import { TabelaRotasParadas } from '@/components/roteamento/TabelaRotasParadas'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { fetchDatasetById, fetchDatasets, otimizarRotas } from '@/lib/api'
import {
  DEFAULT_FROTA_CONFIG,
  type CriterioOtimizacao,
  type DatasetDetalhe,
  type DatasetResumo,
  type FrotaConfig,
  type OtimizarRotasRequest,
  type OtimizarRotasResponse,
} from '@/types/roteamento'

interface RoteamentoSearch {
  dataset?: string
}

export const Route = createFileRoute('/')({
  validateSearch: (search: Record<string, unknown>): RoteamentoSearch => ({
    dataset: typeof search.dataset === 'string' ? search.dataset : undefined,
  }),
  component: RoteamentoPage,
})

function RoteamentoPage() {
  const { dataset: initialDatasetParam } = Route.useSearch()

  const [datasets, setDatasets] = useState<DatasetResumo[]>([])
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(
    initialDatasetParam ?? '',
  )
  const [datasetDetalhe, setDatasetDetalhe] = useState<DatasetDetalhe | null>(
    null,
  )
  const [criterio, setCriterio] = useState<CriterioOtimizacao>('Distancia')
  const [pesoPrioridade, setPesoPrioridade] = useState<number>(0.5)
  const [frota, setFrota] = useState<FrotaConfig>({ ...DEFAULT_FROTA_CONFIG })
  const [resultado, setResultado] = useState<OtimizarRotasResponse | null>(null)
  const [selectedVeiculoId, setSelectedVeiculoId] = useState<number | null>(null)

  const [loadingDatasets, setLoadingDatasets] = useState(true)
  const [loadingDetalhe, setLoadingDetalhe] = useState(false)
  const [loadingOtimizacao, setLoadingOtimizacao] = useState(false)
  const [errorDatasets, setErrorDatasets] = useState<string | null>(null)
  const [errorOtimizacao, setErrorOtimizacao] = useState<string | null>(null)

  async function loadDatasets(signal?: AbortSignal) {
    setLoadingDatasets(true)
    setErrorDatasets(null)
    try {
      const list = await fetchDatasets(signal)
      setDatasets(list)
      setSelectedDatasetId((current) => {
        if (current && list.some((d) => d.id === current)) {
          return current
        }
        if (
          initialDatasetParam &&
          list.some((d) => d.id === initialDatasetParam)
        ) {
          return initialDatasetParam
        }
        const preferred = list.find((d) => d.id === 'solomon-c101-15')
        return preferred?.id ?? list[0]?.id ?? ''
      })
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return
      setErrorDatasets(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar a lista de datasets da API.',
      )
    } finally {
      setLoadingDatasets(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    void loadDatasets(controller.signal)
    return () => controller.abort()
  }, [])

  useEffect(() => {
    if (initialDatasetParam && datasets.some((d) => d.id === initialDatasetParam)) {
      setSelectedDatasetId(initialDatasetParam)
    }
  }, [initialDatasetParam, datasets])

  useEffect(() => {
    if (!selectedDatasetId) {
      setDatasetDetalhe(null)
      return
    }

    const controller = new AbortController()
    setLoadingDetalhe(true)
    setErrorOtimizacao(null)
    setResultado(null)
    setSelectedVeiculoId(null)

    fetchDatasetById(selectedDatasetId, controller.signal)
      .then((detalhe) => {
        setDatasetDetalhe(detalhe)
        setFrota((prev) => ({
          ...prev,
          capacidadeMaximaKg: detalhe.vehicleCapacityKg,
        }))
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setDatasetDetalhe(null)
        setErrorOtimizacao(
          err instanceof Error
            ? err.message
            : 'Erro ao carregar os detalhes do dataset selecionado.',
        )
      })
      .finally(() => {
        setLoadingDetalhe(false)
      })

    return () => controller.abort()
  }, [selectedDatasetId])

  function handleResetFrota() {
    setCriterio('Distancia')
    setPesoPrioridade(0.5)
    setFrota({
      ...DEFAULT_FROTA_CONFIG,
      capacidadeMaximaKg:
        datasetDetalhe?.vehicleCapacityKg ??
        DEFAULT_FROTA_CONFIG.capacidadeMaximaKg,
    })
  }

  async function onOtimizar(request: OtimizarRotasRequest) {
    setLoadingOtimizacao(true)
    setErrorOtimizacao(null)
    setSelectedVeiculoId(null)
    try {
      const response = await otimizarRotas(request)
      setResultado(response)
    } catch (err: unknown) {
      setResultado(null)
      setErrorOtimizacao(
        err instanceof Error
          ? err.message
          : 'Erro inesperado ao otimizar rotas na API.',
      )
    } finally {
      setLoadingOtimizacao(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Etapa 2 · Núcleo GraphCore + Minimal API</Badge>
            {datasetDetalhe && (
              <Badge variant="outline" className="font-mono text-xs">
                {datasetDetalhe.id}
              </Badge>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Planejamento e Visualização de Rotas Logísticas
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure a frota, escolha o critério de otimização (Distância, Tempo
            ou Custo Operacional) e compare a heurística inicial com o
            refinamento 2-Opt.
          </p>
        </div>

        <Link to="/datasets">
          <Button variant="outline" size="sm">
            <Database className="size-4" />
            Explorar Datasets ({datasets.length})
          </Button>
        </Link>
      </div>

      {/* API Dataset Error Banner */}
      {errorDatasets && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{errorDatasets}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadDatasets()}
          >
            <RefreshCw className="size-3.5" />
            Tentar novamente
          </Button>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
        {/* Left Panel: Configuration Form */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <ConfiguracaoFrotaForm
            datasets={datasets}
            selectedDatasetId={selectedDatasetId}
            onDatasetChange={setSelectedDatasetId}
            criterio={criterio}
            onCriterioChange={setCriterio}
            pesoPrioridade={pesoPrioridade}
            onPesoPrioridadeChange={setPesoPrioridade}
            frota={frota}
            onFrotaChange={setFrota}
            onResetFrota={handleResetFrota}
            onSubmit={onOtimizar}
            loadingDatasets={loadingDatasets}
            loadingOtimizacao={loadingOtimizacao}
          />
        </aside>

        {/* Right Panel: Interactive Graph Map + Metrics + Route Tables */}
        <section className="min-w-0 space-y-6">
          {errorOtimizacao && (
            <div className="flex items-center gap-2.5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              <span>{errorOtimizacao}</span>
            </div>
          )}

          {/* Graph Map */}
          {loadingDetalhe ? (
            <Card>
              <CardContent className="flex h-[520px] flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="size-6 animate-spin text-primary" />
                <span>Carregando vértices e arestas do cenário...</span>
              </CardContent>
            </Card>
          ) : datasetDetalhe ? (
            <GrafoMapaCanvas
              key={datasetDetalhe.id}
              depot={datasetDetalhe.depot}
              customers={datasetDetalhe.customers}
              edges={datasetDetalhe.edges}
              rotas={resultado?.rotas ?? []}
              naoAtendidos={resultado?.naoAtendidos ?? []}
              selectedVeiculoId={selectedVeiculoId}
              onSelectVeiculo={setSelectedVeiculoId}
              title={`${datasetDetalhe.name} — Malha Viária e Rotas`}
            />
          ) : (
            <Card>
              <CardContent className="flex h-[420px] flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
                <Database className="size-8 opacity-40" />
                <p className="font-medium text-foreground">
                  Nenhum cenário carregado
                </p>
                <p className="max-w-md">
                  Inicie a API em <code>http://localhost:5080</code> e selecione
                  um dataset no painel lateral para visualizar a malha viária.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Optimization Results */}
          {resultado && datasetDetalhe ? (
            <>
              <MetricasComparativoPanel
                resultado={resultado}
                totalClientesDataset={datasetDetalhe.customers.length}
              />

              <TabelaRotasParadas
                key={`${datasetDetalhe.id}-${resultado.criterioUtilizado}-${resultado.tempoExecucaoMs}`}
                rotas={resultado.rotas}
                naoAtendidos={resultado.naoAtendidos}
                depot={datasetDetalhe.depot}
                customers={datasetDetalhe.customers}
                capacidadeMaximaKg={frota.capacidadeMaximaKg}
                selectedVeiculoId={selectedVeiculoId}
                onSelectVeiculo={setSelectedVeiculoId}
              />
            </>
          ) : (
            datasetDetalhe && (
              <Card className="border-dashed">
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 font-semibold text-sm">
                      <Sparkles className="size-4 text-primary" />
                      Pronto para calcular as rotas de {datasetDetalhe.name}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Ajuste os parâmetros de frota, prioridade ou critério à
                      esquerda e clique em <strong>Otimizar Rotas</strong> para
                      executar BFS, Dijkstra, Vizinho Mais Próximo e 2-Opt na
                      API.
                    </p>
                  </div>
                  <Button
                    type="button"
                    disabled={loadingOtimizacao}
                    onClick={() =>
                      void onOtimizar({
                        datasetId: datasetDetalhe.id,
                        criterioOtimizacao: criterio,
                        pesoPrioridade,
                        frota,
                      })
                    }
                  >
                    {loadingOtimizacao ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Otimizando...
                      </>
                    ) : (
                      'Executar Otimização Agora'
                    )}
                  </Button>
                </CardContent>
              </Card>
            )
          )}
        </section>
      </div>
    </div>
  )
}
