import { Database, Loader2, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export function RoteamentoCarregandoCard() {
  return (
    <Card>
      <CardContent className="flex h-[520px] flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-primary" />
        <span>Carregando vértices e arestas do cenário...</span>
      </CardContent>
    </Card>
  )
}

export function RoteamentoVazioCard() {
  return (
    <Card>
      <CardContent className="flex h-[420px] flex-col items-center justify-center gap-2 text-center text-sm text-muted-foreground">
        <Database className="size-8 opacity-40" />
        <p className="font-medium text-foreground">Nenhum cenário carregado</p>
        <p className="max-w-md">
          Inicie a API em <code>http://localhost:5080</code> e selecione um
          dataset no painel lateral para visualizar a malha viária.
        </p>
      </CardContent>
    </Card>
  )
}

export interface RoteamentoPromptCardProps {
  datasetName: string
  loadingOtimizacao: boolean
  onOtimizarAgora: () => void
}

export function RoteamentoPromptCard({
  datasetName,
  loadingOtimizacao,
  onOtimizarAgora,
}: RoteamentoPromptCardProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="size-4 text-primary" />
            Pronto para calcular as rotas de {datasetName}
          </div>
          <p className="text-sm text-muted-foreground">
            Ajuste os parâmetros de frota, prioridade ou critério à esquerda e
            clique em <strong>Otimizar Rotas</strong> para executar BFS,
            Dijkstra, Vizinho Mais Próximo e 2-Opt na API.
          </p>
        </div>
        <Button
          type="button"
          disabled={loadingOtimizacao}
          onClick={onOtimizarAgora}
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
}
