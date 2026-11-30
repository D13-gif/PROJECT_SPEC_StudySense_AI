import { useState, type FormEvent } from 'react'
import { ArrowLeft, CircleGauge, RotateCcw, Send, TriangleAlert } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { api } from '../services/api'
import type { PredictionHistoryItem, PredictionRequest, PredictionResponse } from '../types/api'

type NumericField = Exclude<keyof PredictionRequest, 'gender'>

interface FieldDefinition {
  key: NumericField
  label: string
  unit: string
  min: number
  max: number
  step: number
  help: string
  defaultValue: number
}

const groups: Array<{ title: string; fields: FieldDefinition[] }> = [
  {
    title: 'Profil Mahasiswa',
    fields: [
      { key: 'age', label: 'Usia', unit: 'tahun', min: 17, max: 29, step: 1, help: 'Rentang usia pada dataset.', defaultValue: 23 },
    ],
  },
  {
    title: 'Kebiasaan Belajar',
    fields: [
      { key: 'study_hours_per_day', label: 'Jam belajar per hari', unit: 'jam/hari', min: 0.5, max: 10, step: 0.1, help: 'Durasi belajar rata-rata setiap hari.', defaultValue: 5.3 },
      { key: 'breaks_per_day', label: 'Jumlah istirahat', unit: 'kali/hari', min: 1, max: 14, step: 1, help: 'Jumlah jeda belajar dalam satu hari.', defaultValue: 8 },
      { key: 'assignments_completed', label: 'Tugas selesai', unit: 'tugas', min: 0, max: 19, step: 1, help: 'Jumlah tugas yang telah diselesaikan.', defaultValue: 10 },
    ],
  },
  {
    title: 'Aktivitas Digital',
    fields: [
      { key: 'phone_usage_hours', label: 'Penggunaan telepon', unit: 'jam/hari', min: 0.5, max: 12, step: 0.1, help: 'Total waktu penggunaan telepon.', defaultValue: 6.3 },
      { key: 'social_media_hours', label: 'Media sosial', unit: 'jam/hari', min: 0, max: 8, step: 0.1, help: 'Waktu penggunaan platform media sosial.', defaultValue: 4 },
      { key: 'youtube_hours', label: 'Menonton YouTube', unit: 'jam/hari', min: 0, max: 6, step: 0.1, help: 'Waktu menonton video YouTube.', defaultValue: 3 },
      { key: 'gaming_hours', label: 'Bermain game', unit: 'jam/hari', min: 0, max: 6, step: 0.1, help: 'Waktu bermain game dalam satu hari.', defaultValue: 3 },
    ],
  },
  {
    title: 'Kesehatan dan Aktivitas',
    fields: [
      { key: 'sleep_hours', label: 'Durasi tidur', unit: 'jam/hari', min: 3, max: 10, step: 0.1, help: 'Durasi tidur rata-rata setiap malam.', defaultValue: 6.5 },
      { key: 'exercise_minutes', label: 'Waktu olahraga', unit: 'menit/hari', min: 0, max: 119, step: 1, help: 'Durasi aktivitas olahraga harian.', defaultValue: 60 },
      { key: 'coffee_intake_mg', label: 'Asupan kafein', unit: 'mg/hari', min: 0, max: 499, step: 1, help: 'Perkiraan kafein harian dalam miligram.', defaultValue: 250 },
    ],
  },
  {
    title: 'Faktor Akademik',
    fields: [
      { key: 'attendance_percentage', label: 'Persentase kehadiran', unit: '%', min: 40, max: 100, step: 0.1, help: 'Persentase kehadiran akademik.', defaultValue: 70 },
      { key: 'stress_level', label: 'Tingkat stres', unit: 'skala 1–10', min: 1, max: 10, step: 1, help: 'Nilai stres berdasarkan skala dataset.', defaultValue: 6 },
      { key: 'focus_score', label: 'Skor fokus', unit: 'skor', min: 30, max: 99, step: 1, help: 'Nilai subjektif tingkat fokus pada dataset.', defaultValue: 65 },
    ],
  },
]

const initialValues: PredictionRequest = {
  age: 23,
  gender: 'Male',
  study_hours_per_day: 5.3,
  sleep_hours: 6.5,
  phone_usage_hours: 6.3,
  social_media_hours: 4,
  youtube_hours: 3,
  gaming_hours: 3,
  breaks_per_day: 8,
  coffee_intake_mg: 250,
  exercise_minutes: 60,
  assignments_completed: 10,
  attendance_percentage: 70,
  stress_level: 6,
  focus_score: 65,
}

const historyKey = 'studysense-prediction-history'

function saveHistory(result: PredictionResponse) {
  const item: PredictionHistoryItem = {
    id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}`,
    timestamp: new Date().toISOString(),
    score: result.predicted_score,
    input: result.input_summary,
    model_name: result.model_name,
  }
  const existing = JSON.parse(localStorage.getItem(historyKey) ?? '[]') as PredictionHistoryItem[]
  localStorage.setItem(historyKey, JSON.stringify([item, ...existing].slice(0, 50)))
}

export function PredictionPage() {
  const [values, setValues] = useState<PredictionRequest>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<PredictionResponse | null>(null)

  const updateNumeric = (field: NumericField, rawValue: string) => {
    setValues((current) => ({ ...current, [field]: rawValue === '' ? 0 : Number(rawValue) }))
  }

  const reset = () => {
    setValues(initialValues)
    setErrors({})
    setError('')
    setResult(null)
  }

  const validate = () => {
    const nextErrors: Record<string, string> = {}
    groups.forEach((group) => {
      group.fields.forEach((field) => {
        const value = values[field.key]
        if (!Number.isFinite(value) || value < field.min || value > field.max) {
          nextErrors[field.key] = `Masukkan nilai ${field.min}–${field.max}.`
        }
      })
    })
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setResult(null)
    if (!validate()) return
    setSubmitting(true)
    try {
      const prediction = await api.predict(values)
      setResult(prediction)
      saveHistory(prediction)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Prediksi gagal dijalankan.')
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    const score = Math.max(0, Math.min(100, result.predicted_score))
    return (
      <>
        <PageHeader title="Hasil Prediksi" description="Estimasi skor produktivitas dari input yang Anda berikan." />
        <div className="grid gap-6 xl:grid-cols-[minmax(280px,.72fr)_minmax(0,1.28fr)]">
          <Card className="p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <CircleGauge className="size-5" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skor prediksi</div>
                <div className="mt-1 text-4xl font-bold tracking-tight text-slate-950">{score.toFixed(2)}</div>
              </div>
            </div>
            <div className="mt-7">
              <div className="mb-2 flex justify-between text-xs text-slate-500"><span>0</span><span>100</span></div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-600 transition-[width] duration-700" style={{ width: `${score}%` }} />
              </div>
            </div>
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
              Model <strong className="text-slate-900">{result.model_name}</strong> menghasilkan estimasi untuk target{' '}
              <strong className="text-slate-900">{result.target}</strong>.
            </div>
          </Card>
          <Card className="p-6">
            <h2 className="text-base font-semibold text-slate-950">Ringkasan Input</h2>
            <div className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {Object.entries(result.input_summary).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 text-sm">
                  <span className="text-slate-500">{key}</span>
                  <span className="font-semibold text-slate-900">{String(value)}</span>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              {result.limitation} Relasi model tidak membuktikan kausalitas dan tidak menggantikan penilaian akademik.
            </div>
          </Card>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button onClick={() => setResult(null)}><ArrowLeft className="mr-2 size-4" />Kembali</Button>
          <Button variant="secondary" onClick={reset}><RotateCcw className="mr-2 size-4" />Prediksi ulang</Button>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader title="Prediksi Produktivitas" description="Masukkan faktor profil, kebiasaan belajar, aktivitas digital, kesehatan, dan akademik." />
      {error && (
        <Card className="mb-6 border-red-200 bg-red-50 p-4">
          <div className="flex items-start gap-3 text-sm text-red-800">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <div><div className="font-semibold">Prediksi tidak dapat dijalankan</div><div className="mt-1">{error}</div></div>
          </div>
        </Card>
      )}
      <form onSubmit={submit}>
        <div className="space-y-6">
          {groups.map((group) => (
            <Card key={group.title} className="p-5 sm:p-6">
              <h2 className="border-b border-slate-100 pb-4 text-base font-semibold text-slate-950">{group.title}</h2>
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {group.fields.map((field) => (
                  <label key={field.key} className="block" title={field.help}>
                    <span className="mb-2 block text-sm font-medium text-slate-700">
                      {field.label}<span className="ml-1 text-xs font-normal text-slate-400">({field.unit})</span>
                    </span>
                    <input
                      type="number"
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      value={values[field.key]}
                      onChange={(event) => updateNumeric(field.key, event.target.value)}
                      title={field.help}
                      className={`h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 shadow-sm transition ${
                        errors[field.key] ? 'border-red-400' : 'border-slate-200 focus:border-blue-500'
                      }`}
                    />
                    {errors[field.key]
                      ? <span className="mt-1.5 block text-xs text-red-600">{errors[field.key]}</span>
                      : <span className="mt-1.5 block text-xs text-slate-400">Rentang: {field.min}–{field.max}</span>}
                  </label>
                ))}
                {group.title === 'Profil Mahasiswa' && (
                  <label className="block" title="Kategori gender sesuai metadata model.">
                    <span className="mb-2 block text-sm font-medium text-slate-700">Gender</span>
                    <select
                      value={values.gender}
                      onChange={(event) => setValues((current) => ({ ...current, gender: event.target.value as PredictionRequest['gender'] }))}
                      className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                    <span className="mt-1.5 block text-xs text-slate-400">Kategori: Female, Male, atau Other</span>
                  </label>
                )}
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={reset} disabled={submitting}>
            <RotateCcw className="mr-2 size-4" />Reset
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting
              ? <><span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />Menghitung...</>
              : <><Send className="mr-2 size-4" />Hitung estimasi</>}
          </Button>
        </div>
      </form>
    </>
  )
}
