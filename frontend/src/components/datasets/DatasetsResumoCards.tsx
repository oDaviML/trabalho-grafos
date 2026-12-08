import { useMemo } from 'react'
import { Database, GitBranch, Users, Weight } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { formatNumber, type DatasetResumo } from '@/types/roteamento'

export interface DatasetsResumoCardsProps {
  datasets: DatasetResumo[]
}

export function DatasetsResumoCards({ datasets }: DatasetsResumoCardsProps) {
  const stats = useMemo(() => {
    if (datasets.length === 0) {
      return {
        totalDatasets: 0,
        maxCustomers: 0,
        totalEdges: 0,
        avgCapacity: 0,
      }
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
  )
}
