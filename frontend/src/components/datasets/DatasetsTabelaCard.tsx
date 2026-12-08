import { Link } from '@tanstack/react-router'
import { ArrowRight, Eye, Loader2, Search } from 'lucide-react'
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
import { formatNumber, type DatasetResumo } from '@/types/roteamento'

export interface DatasetsTabelaCardProps {
  datasets: DatasetResumo[]
  searchTerm: string
  onSearchTermChange: (value: string) => void
  loading: boolean
  previewId: string | null
  onInspectDataset: (id: string) => void
}

export function DatasetsTabelaCard({
  datasets,
  searchTerm,
  onSearchTermChange,
  loading,
  previewId,
  onInspectDataset,
}: DatasetsTabelaCardProps) {
  return (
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
              onChange={(e) => onSearchTermChange(e.target.value)}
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
        ) : datasets.length === 0 ? (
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
                <TableHead className="text-right">Capacidade Padrão</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {datasets.map((ds) => {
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
                          onClick={() => onInspectDataset(ds.id)}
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
  )
}
