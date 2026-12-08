import { Eye, EyeOff, Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface MapaControlesProps {
  showRoadNetwork: boolean
  onToggleRoadNetwork: () => void
  showOneWay: boolean
  onToggleOneWay: () => void
  showTolls: boolean
  onToggleTolls: () => void
  showNodeIds: boolean
  onToggleNodeIds: () => void
  zoom: number
  onZoomIn: () => void
  onZoomOut: () => void
  onResetView: () => void
}

export function MapaControles({
  showRoadNetwork,
  onToggleRoadNetwork,
  showOneWay,
  onToggleOneWay,
  showTolls,
  onToggleTolls,
  showNodeIds,
  onToggleNodeIds,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetView,
}: MapaControlesProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Button
        type="button"
        variant={showRoadNetwork ? 'secondary' : 'outline'}
        size="sm"
        className="h-7 px-2.5 text-xs"
        onClick={onToggleRoadNetwork}
      >
        {showRoadNetwork ? (
          <Eye className="size-3.5" />
        ) : (
          <EyeOff className="size-3.5" />
        )}
        Malha
      </Button>
      <Button
        type="button"
        variant={showOneWay ? 'secondary' : 'outline'}
        size="sm"
        className="h-7 px-2.5 text-xs"
        onClick={onToggleOneWay}
        disabled={!showRoadNetwork}
      >
        Mão única
      </Button>
      <Button
        type="button"
        variant={showTolls ? 'secondary' : 'outline'}
        size="sm"
        className="h-7 px-2.5 text-xs"
        onClick={onToggleTolls}
        disabled={!showRoadNetwork}
      >
        Pedágios
      </Button>
      <Button
        type="button"
        variant={showNodeIds ? 'secondary' : 'outline'}
        size="sm"
        className="h-7 px-2.5 text-xs"
        onClick={onToggleNodeIds}
      >
        IDs
      </Button>

      <div className="ml-1 flex items-center rounded-md border bg-background">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 rounded-none rounded-l-md"
          onClick={onZoomOut}
          title="Diminuir zoom"
        >
          <ZoomOut className="size-3.5" />
        </Button>
        <span className="min-w-11 text-center text-[11px] font-medium tabular-nums text-muted-foreground">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 rounded-none"
          onClick={onZoomIn}
          title="Aumentar zoom"
        >
          <ZoomIn className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 rounded-none rounded-r-md border-l"
          onClick={onResetView}
          title="Centralizar visualização"
        >
          <Maximize2 className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
