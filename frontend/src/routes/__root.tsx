import { useEffect, useState } from 'react'
import { Link, Outlet, createRootRoute } from '@tanstack/react-router'
import { Activity, Database, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { fetchHealth } from '@/lib/api'
import type { HealthResponse } from '@/types/roteamento'

export const Route = createRootRoute({
  component: RootLayout,
})

function RootLayout() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [apiOnline, setApiOnline] = useState<boolean | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetchHealth(controller.signal)
      .then((res) => {
        setHealth(res)
        setApiOnline(true)
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setHealth(null)
        setApiOnline(false)
      })
    return () => controller.abort()
  }, [])

  return (
    <div className="min-h-screen bg-muted/20 text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2 sm:gap-x-6">
            <Link
              to="/"
              className="flex min-w-0 items-center gap-2.5 text-sm font-semibold tracking-tight sm:text-base"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <MapPin className="size-4" />
              </span>
              <span className="flex flex-col leading-tight">
                <span>Roteamento Logístico · Grafos</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  PUC Minas · Tema 10 (CVRPTW)
                </span>
              </span>
            </Link>

            <nav className="flex items-center gap-1" aria-label="Navegação principal">
              <Link
                to="/"
                activeOptions={{ exact: true }}
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:px-3 [&.active]:bg-secondary [&.active]:text-foreground"
              >
                <MapPin className="size-4" />
                Planejamento
              </Link>
              <Link
                to="/datasets"
                className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground sm:px-3 [&.active]:bg-secondary [&.active]:text-foreground"
              >
                <Database className="size-4" />
                Datasets
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 px-2.5 py-1 text-xs font-normal"
              title={
                health
                  ? `${health.service} · ${health.timestampUtc}`
                  : 'Status da Minimal API em http://localhost:5080'
              }
            >
              <Activity
                className={
                  apiOnline === true
                    ? 'size-3.5 text-emerald-600'
                    : apiOnline === false
                      ? 'size-3.5 text-destructive'
                      : 'size-3.5 text-muted-foreground'
                }
              />
              {apiOnline === true
                ? `API ${health?.status ?? 'Online'}`
                : apiOnline === false
                  ? 'API Offline'
                  : 'Verificando API...'}
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
        <Outlet />
      </main>
    </div>
  )
}
