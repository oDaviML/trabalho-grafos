import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { Activity, RefreshCw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

interface HealthResponse {
  status: string
  service: string
  timestampUtc: string
}

export const Route = createFileRoute('/')({
  component: IndexPage,
})

function IndexPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function checkApiHealth() {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/health')
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const data: HealthResponse = await response.json()
      setHealth(data)
    } catch (err) {
      setHealth(null)
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível conectar com a API.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Badge variant="secondary">Base do Monorepo</Badge>
        <h1 className="text-3xl font-bold tracking-tight">
          Roteamento e Carga de Veículos em Centros Logísticos
        </h1>
        <p className="text-muted-foreground">
          Estrutura inicial do projeto em React, Vite, TanStack Router,
          shadcn/ui e ASP.NET Minimal API.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="size-4" />
            Verificação de Saúde da API
          </CardTitle>
          <CardDescription>
            Exemplo genérico de integração entre o frontend e o endpoint GET
            /api/health.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button onClick={checkApiHealth} disabled={loading}>
            <RefreshCw className={loading ? 'animate-spin' : ''} />
            {loading ? 'Consultando...' : 'Testar /api/health'}
          </Button>

          {health && (
            <div className="rounded-lg border bg-muted/40 p-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-medium">Status:</span>
                <Badge>{health.status}</Badge>
              </div>
              <p className="mt-2 text-muted-foreground">
                Serviço: {health.service} · Timestamp UTC: {health.timestampUtc}
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
              Erro ao consultar API: {error}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
