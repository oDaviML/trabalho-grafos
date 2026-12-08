export interface MapaLegendaProps {
  depotId: number
  naoAtendidosCount: number
  oneWayEdgesCount: number
  tollEdgesCount: number
}

export function MapaLegenda({
  depotId,
  naoAtendidosCount,
  oneWayEdgesCount,
  tollEdgesCount,
}: MapaLegendaProps) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-lg border bg-muted/35 px-3 py-2 text-xs text-muted-foreground">
      <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
        <span className="inline-block size-3 rounded-[3px] border-2 border-slate-900 bg-slate-800" />
        Depósito ({depotId})
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block size-2.5 rounded-full bg-rose-600 ring-2 ring-rose-200" />
        P1 (Alta)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block size-2.5 rounded-full bg-amber-500" />
        P2 (Média)
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block size-2.5 rounded-full bg-sky-600" />
        P3 (Baixa)
      </span>
      <span className="inline-flex items-center gap-1.5 text-destructive">
        <span className="inline-flex size-3.5 items-center justify-center rounded-full border border-dashed border-destructive bg-destructive/15 text-[9px] font-bold">
          ×
        </span>
        Não atendido ({naoAtendidosCount})
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-0.5 w-4 bg-amber-600/80" />
        Mão única ({oneWayEdgesCount})
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-teal-600" />
        Pedágio ({tollEdgesCount})
      </span>
    </div>
  )
}
