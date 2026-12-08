import { useMemo, useState } from 'react'
import { Truck } from 'lucide-react'
import { ClientesNaoAtendidosCard } from '@/components/roteamento/ClientesNaoAtendidosCard'
import { RotaVeiculoAccordionItem } from '@/components/roteamento/RotaVeiculoAccordionItem'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  getVehicleColor,
  type ClienteNaoAtendido,
  type CustomerNode,
  type DepotNode,
  type RotaDetalhada,
} from '@/types/roteamento'

export interface TabelaRotasParadasProps {
  rotas: RotaDetalhada[]
  naoAtendidos: ClienteNaoAtendido[]
  depot: DepotNode
  customers: CustomerNode[]
  capacidadeMaximaKg: number
  selectedVeiculoId: number | null
  onSelectVeiculo?: (veiculoId: number | null) => void
}

export function TabelaRotasParadas({
  rotas,
  naoAtendidos,
  depot,
  customers,
  capacidadeMaximaKg,
  selectedVeiculoId,
  onSelectVeiculo,
}: TabelaRotasParadasProps) {
  const [expandedIds, setExpandedIds] = useState<Set<number>>(
    () => new Set(rotas.length > 0 ? [rotas[0].veiculoId] : []),
  )

  const customerById = useMemo(() => {
    const map = new Map<number, CustomerNode>()
    for (const c of customers) {
      map.set(c.id, c)
    }
    return map
  }, [customers])

  function toggleExpanded(veiculoId: number) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(veiculoId)) {
        next.delete(veiculoId)
      } else {
        next.add(veiculoId)
      }
      return next
    })
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Truck className="size-4 text-primary" />
                Detalhamento das Rotas por Veículo ({rotas.length})
              </CardTitle>
              <CardDescription>
                Sequência cronológica de paradas, horários de chegada/saída,
                carga restante e caminho completo percorrido na malha viária.
              </CardDescription>
            </div>

            {rotas.length > 1 && (
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-xs"
                  onClick={() =>
                    setExpandedIds(new Set(rotas.map((r) => r.veiculoId)))
                  }
                >
                  Expandir todas
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 text-xs"
                  onClick={() => setExpandedIds(new Set())}
                >
                  Recolher todas
                </Button>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-2.5 pt-0">
          {rotas.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Nenhuma rota viável foi gerada para os parâmetros informados.
            </div>
          ) : (
            rotas.map((rota, idx) => (
              <RotaVeiculoAccordionItem
                key={rota.veiculoId}
                rota={rota}
                color={getVehicleColor(idx)}
                depot={depot}
                customerById={customerById}
                capacidadeMaximaKg={capacidadeMaximaKg}
                isExpanded={expandedIds.has(rota.veiculoId)}
                isSelected={selectedVeiculoId === rota.veiculoId}
                onToggleExpand={() => toggleExpanded(rota.veiculoId)}
                onSelectVeiculo={
                  onSelectVeiculo
                    ? () =>
                        onSelectVeiculo(
                          selectedVeiculoId === rota.veiculoId
                            ? null
                            : rota.veiculoId,
                        )
                    : undefined
                }
              />
            ))
          )}
        </CardContent>
      </Card>

      <ClientesNaoAtendidosCard
        naoAtendidos={naoAtendidos}
        customerById={customerById}
      />
    </div>
  )
}
