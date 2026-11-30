import type {
  DatasetPreviewResponse,
  DatasetSummaryResponse,
  EvaluationResponse,
  OverviewResponse,
  PredictionRequest,
  PredictionResponse,
} from '../types/api'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000'
).replace(/\/$/, '')

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })

  const body = (await response.json().catch(() => ({
    detail: 'Respons server tidak dapat dibaca.',
  }))) as unknown

  if (!response.ok) {
    const detail =
      typeof body === 'object' &&
      body !== null &&
      'detail' in body &&
      typeof body.detail === 'string'
        ? body.detail
        : 'Permintaan gagal.'
    throw new Error(detail)
  }

  return body as T
}

export const api = {
  health: () => request<{ status: string; service: string }>('/api/health'),
  overview: () => request<OverviewResponse>('/api/overview'),
  evaluation: () => request<EvaluationResponse>('/api/model/evaluation'),
  datasetSummary: () => request<DatasetSummaryResponse>('/api/dataset/summary'),
  predict: (payload: PredictionRequest) =>
    request<PredictionResponse>('/api/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  datasetPreview: (params: {
    page?: number
    pageSize?: number
    search?: string
    columns?: string[]
  }) => {
    const query = new URLSearchParams({
      page: String(params.page ?? 1),
      page_size: String(params.pageSize ?? 25),
    })
    if (params.search) query.set('search', params.search)
    if (params.columns?.length) query.set('columns', params.columns.join(','))
    return request<DatasetPreviewResponse>(
      `/api/dataset/preview?${query.toString()}`,
    )
  },
}
