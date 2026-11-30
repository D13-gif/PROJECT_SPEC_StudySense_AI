import { afterEach, describe, expect, it, vi } from 'vitest'
import { api } from './api'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('API client', () => {
  it('loads backend health', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok', service: 'studysense-ai' }),
    }))

    await expect(api.health()).resolves.toEqual({
      status: 'ok',
      service: 'studysense-ai',
    })
  })

  it('posts a prediction payload and receives a score', async () => {
    const payload = {
      age: 20,
      gender: 'Male' as const,
      study_hours_per_day: 5,
      sleep_hours: 7,
      phone_usage_hours: 3,
      social_media_hours: 2,
      youtube_hours: 1,
      gaming_hours: 1,
      breaks_per_day: 5,
      coffee_intake_mg: 100,
      exercise_minutes: 30,
      assignments_completed: 10,
      attendance_percentage: 80,
      stress_level: 5,
      focus_score: 70,
    }
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        predicted_score: 58.797761,
        target: 'productivity_score',
        model_name: 'RandomForestRegressor',
        input_summary: payload,
        limitation: 'Estimasi statistik',
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await api.predict(payload)
    expect(result.predicted_score).toBe(58.797761)
    expect(fetchMock).toHaveBeenCalledOnce()
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.method).toBe('POST')
    expect(JSON.parse(String(init.body))).toEqual(payload)
  })

  it('builds bounded dataset preview parameters', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        page: 2,
        page_size: 50,
        total_rows: 100,
        total_pages: 2,
        columns: ['age', 'gender'],
        rows: [],
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await api.datasetPreview({
      page: 2,
      pageSize: 50,
      search: 'Male',
      columns: ['age', 'gender'],
    })

    const [url] = fetchMock.mock.calls[0] as [string]
    expect(url).toContain('/api/dataset/preview')
    expect(url).toContain('page=2')
    expect(url).toContain('page_size=50')
    expect(url).toContain('search=Male')
    expect(url).toContain('columns=age%2Cgender')
  })

  it('turns backend errors into readable exceptions', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({
        detail: 'Artefak model tidak dapat dimuat.',
        code: 'MODEL_ERROR',
      }),
    }))

    await expect(api.health()).rejects.toThrow('Artefak model tidak dapat dimuat.')
  })
})
