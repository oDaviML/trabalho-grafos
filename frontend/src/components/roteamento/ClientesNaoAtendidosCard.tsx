import { AlertTriangle, CheckCircle2, Package } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  formatNumber,
  getPriorityLabel,
  type ClienteNaoAtendido,
  type CustomerNode,
} from '@/types/roteamento'

export interface ClientesNaoAtendidosCardProps {
  naoAtendidos: ClienteNaoAtendido[]
  customerById: Map<number, CustomerNode>
}

export function ClientesNaoAtendidosCard({
  naoAtendidos,
  customerById,
}: ClientesNaoAtendidosCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base">
              {naoAtendidos.length > 0 ? (
                <AlertTriangle className="size-4 text-destructive" />
              ) : (
                <CheckCircle2 className="size-4 text-emerald-600" />
              )}
              Clientes Não Atendidos ({naoAtendidos.length})
            </CardTitle>
            <CardDescription>
              Relatório de inviabilidades detectadas por conectividade (BFS),
              capacidade, autonomia, janelas de tempo ou limite de frota.
            </CardDescription>
          </div>
          <Badge variant={naoAtendidos.length > 0 ? 'destructive' : 'secondary'}>
            {naoAtendidos.length > 0
              ? `${naoAtendidos.length} pendente(s)`
              : '100% atendido'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {naoAtendidos.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800">
            <Package className="size-4 shrink-0" />
            Todos os clientes do cenário foram atendidos respeitando capacidade,
            autonomia e janelas de tempo.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Prioridade</TableHead>
                <TableHead className="text-right">Demanda</TableHead>
                <TableHead className="text-right">Janela [e, l]</TableHead>
                <TableHead>Motivo da Inviabilidade</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {naoAtendidos.map((item) => {
                const customer = customerById.get(item.clienteId)
                return (
                  <TableRow key={item.clienteId}>
                    <TableCell className="font-medium">
                      Cliente #{item.clienteId}
                    </TableCell>
                    <TableCell>
                      {customer ? (
                        <Badge
                          variant={
                            customer.priority === 1
                              ? 'destructive'
                              : customer.priority === 2
                                ? 'secondary'
                                : 'outline'
                          }
                          className="text-[11px]"
                        >
                          {getPriorityLabel(customer.priority)}
                        </Badge>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {customer
                        ? `${formatNumber(customer.demandKg, 0)} kg`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums text-muted-foreground">
                      {customer
                        ? `[${customer.readyTime}, ${customer.dueDate}]`
                        : '—'}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="border-destructive/40 bg-destructive/5 font-normal text-destructive"
                      >
                        {item.motivo}
                      </Badge>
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
