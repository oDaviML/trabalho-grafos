import type {
  DatasetDetalhe,
  DatasetResumo,
  HealthResponse,
  OtimizarRotasRequest,
  OtimizarRotasResponse,
} from '@/types/roteamento'

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  const fallback = `Erro HTTP ${response.status} (${response.statusText || 'falha na requisição'}).`
  try {
    const contentType = response.headers.get('content-type') ?? ''
    if (contentType.includes('application/json') || contentType.includes('problem+json')) {
      const data = (await response.json()) as {
        erro?: string
        message?: string
        detail?: string
        title?: string
        error?: string
      }
      return (
        data.erro ??
        data.message ??
        data.detail ??
        data.error ??
        data.title ??
        fallback
      )
    }
    const text = (await response.text()).trim()
    return text.length > 0 ? text : fallback
  } catch {
    return fallback
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, init)
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err
    }
    throw new ApiError(
      'Não foi possível conectar à API em http://localhost:5080. Verifique se o backend está em execução.',
      0,
    )
  }

  if (!response.ok) {
    const message = await extractErrorMessage(response)
    throw new ApiError(message, response.status)
  }

  return (await response.json()) as T
}

export function fetchHealth(signal?: AbortSignal): Promise<HealthResponse> {
  return requestJson<HealthResponse>('/api/health', { signal })
}

export function fetchDatasets(signal?: AbortSignal): Promise<DatasetResumo[]> {
  return requestJson<DatasetResumo[]>('/api/datasets', { signal })
}

export function fetchDatasetById(
  id: string,
  signal?: AbortSignal,
): Promise<DatasetDetalhe> {
  return requestJson<DatasetDetalhe>(
    `/api/datasets/${encodeURIComponent(id)}`,
    { signal },
  )
}

export function otimizarRotas(
  payload: OtimizarRotasRequest,
  signal?: AbortSignal,
): Promise<OtimizarRotasResponse> {
  return requestJson<OtimizarRotasResponse>('/api/rotas/otimizar', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal,
  })
}
