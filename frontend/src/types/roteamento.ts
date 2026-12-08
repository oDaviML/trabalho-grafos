export type CriterioOtimizacao = 'Distancia' | 'Tempo' | 'CustoOperacional'

export interface HealthResponse {
  status: string
  service: string
  timestampUtc: string
}

export interface DatasetResumo {
  id: string
  name: string
  source: string
  customerCount: number
  edgeCount: number
  vehicleCapacityKg: number
}

export interface DepotNode {
  id: number
  x: number
  y: number
  readyTime: number
  dueDate: number
}

export interface CustomerNode {
  id: number
  x: number
  y: number
  demandKg: number
  readyTime: number
  dueDate: number
  serviceTime: number
  priority: number
}

export interface RoadEdge {
  from: number
  to: number
  distanceKm: number
  travelTimeMinutes: number
  tollCostReais: number
  isOneWay: boolean
}

export interface DatasetDetalhe {
  id: string
  name: string
  source: string
  vehicleCapacityKg: number
  depot: DepotNode
  customers: CustomerNode[]
  edges: RoadEdge[]
}

export interface FrotaConfig {
  quantidadeVeiculos: number
  capacidadeMaximaKg: number
  autonomiaMaximaKm: number
  consumoVazioLitrosPorKm: number
  fatorConsumoPorTonKm: number
  precoCombustivelReais: number
  custoHoraMotoristaReais: number
  custoFixoSaidaReais: number
}

export interface OtimizarRotasRequest {
  datasetId: string
  criterioOtimizacao: CriterioOtimizacao
  pesoPrioridade: number
  frota: FrotaConfig
}

export interface MetricasResumo {
  distanciaKm: number
  tempoTotalMin: number
  combustivelLitros: number
  custoTotalReais: number
}

export interface ComparativoRefinamento {
  antes2Opt: MetricasResumo
  depois2Opt: MetricasResumo
  economiaPercentual: number
}

export interface ParadaRota {
  noId: number
  chegadaMin: number
  saidaMin: number
  pesoRestanteKg: number
}

export interface RotaDetalhada {
  veiculoId: number
  cargaInicialKg: number
  distanciaKm: number
  tempoTotalMin: number
  combustivelLitros: number
  custoTotalReais: number
  paradas: ParadaRota[]
  caminhoCompletoNos: number[]
}

export interface ClienteNaoAtendido {
  clienteId: number
  motivo: string
}

export interface OtimizarRotasResponse {
  criterioUtilizado: string
  tempoExecucaoMs: number
  comparativo: ComparativoRefinamento
  rotas: RotaDetalhada[]
  naoAtendidos: ClienteNaoAtendido[]
}

export const DEFAULT_FROTA_CONFIG: FrotaConfig = {
  quantidadeVeiculos: 10,
  capacidadeMaximaKg: 2000,
  autonomiaMaximaKm: 1200,
  consumoVazioLitrosPorKm: 0.25,
  fatorConsumoPorTonKm: 0.04,
  precoCombustivelReais: 6.15,
  custoHoraMotoristaReais: 42.0,
  custoFixoSaidaReais: 150.0,
}

export const CRITERIO_METADATA: Record<
  CriterioOtimizacao,
  { label: string; shortLabel: string; description: string }
> = {
  Distancia: {
    label: 'Menor Distância',
    shortLabel: 'Distância',
    description: 'Minimiza a quilometragem total percorrida na malha viária (km).',
  },
  Tempo: {
    label: 'Menor Tempo',
    shortLabel: 'Tempo',
    description: 'Minimiza o tempo de deslocamento respeitando janelas de entrega (min).',
  },
  CustoOperacional: {
    label: 'Menor Custo Operacional',
    shortLabel: 'Custo (R$)',
    description: 'Minimiza combustível, hora do motorista, pedágios e saída da frota (R$).',
  },
}

export const VEHICLE_ROUTE_COLORS = [
  '#2563eb', // blue-600
  '#059669', // emerald-600
  '#d97706', // amber-600
  '#7c3aed', // violet-600
  '#db2777', // pink-600
  '#0891b2', // cyan-600
  '#ea580c', // orange-600
  '#4f46e5', // indigo-600
  '#65a30d', // lime-600
  '#0d9488', // teal-600
  '#c026d3', // fuchsia-600
  '#b45309', // amber-700
  '#1d4ed8', // blue-700
  '#15803d', // green-700
  '#9333ea', // purple-600
] as const

export function getVehicleColor(index: number): string {
  return VEHICLE_ROUTE_COLORS[index % VEHICLE_ROUTE_COLORS.length]
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

export function formatMinutes(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return `${formatNumber(value, 1)} min`
}

export function getPriorityLabel(priority: number): string {
  switch (priority) {
    case 1:
      return 'P1 · Alta'
    case 2:
      return 'P2 · Média'
    case 3:
      return 'P3 · Baixa'
    default:
      return `P${priority}`
  }
}
