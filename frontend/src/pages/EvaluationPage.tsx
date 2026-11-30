import { useEffect, useMemo, useState } from 'react'
import { TriangleAlert } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { api } from '../services/api'
import type { EvaluationResponse, MetricValues } from '../types/api'

type ChartTab = 'actual' | 'residual' | 'importance'

const featureLabels: Record<string, string> = {
  age: 'Usia',
  gender: 'Gender',
  study_hours_per_day: 'Jam belajar',
  sleep_hours: 'Durasi tidur',
  phone_usage_hours: 'Penggunaan telepon',
  social_media_hours: 'Media sosial',
  youtube_hours: 'YouTube',
  gaming_hours: 'Game',
  breaks_per_day: 'Istirahat',
  coffee_intake_mg: 'Kafein',
  exercise_minutes: 'Olahraga',
  assignments_completed: 'Tugas selesai',
  attendance_percentage: 'Kehadiran',
  stress_level: 'Stres',
  focus_score: 'Fokus',
}

function formatMetric(value: number, digits = 6) {
  return value.toFixed(digits)
}

function MetricTable({
  title,
  subtitle,
  linear,
  forest,
  crossValidation = false,
}: {
  title: string
  subtitle: string
  linear: MetricValues
  forest: MetricValues
  crossValidation?: boolean
}) {
  const rows = [
    { model: 'Linear Regression', ...linear },
    { model: 'Random Forest', ...forest },
  ]

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-left text-xs uppercase tracking-wide text-slate-500">
              <th className="px-5 py-3 font-semibold">Model</th>
              <th className="px-5 py-3 font-semibold">MAE</th>
              <th className="px-5 py-3 font-semibold">RMSE</th>
              <th className="px-5 py-3 font-semibold">R²</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.model} className="border-b border-slate-100 last:border-0">
                <td className="px-5 py-4 font-semibold text-slate-900">{row.model}</td>
                <td className="px-5 py-4 text-slate-700">
                  {formatMetric(row.mae, 6)}
                  {crossValidation && row.std_mae !== undefined && (
                    <span className="block text-xs text-slate-400">± {formatMetric(row.std_mae, 6)}</span>
                  )}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {formatMetric(row.rmse, 6)}
                  {crossValidation && row.std_rmse !== undefined && (
                    <span className="block text-xs text-slate-400">± {formatMetric(row.std_rmse, 6)}</span>
                  )}
                </td>
                <td className="px-5 py-4 text-slate-700">
                  {formatMetric(row.r2, 9)}
                  {crossValidation && row.std_r2 !== undefined && (
                    <span className="block text-xs text-slate-400">± {formatMetric(row.std_r2, 9)}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export function EvaluationPage() {
  const [evaluation, setEvaluation] = useState<EvaluationResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tab, setTab] = useState<ChartTab>('actual')

  useEffect(() => {
    api.evaluation()
      .then(setEvaluation)
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Evaluasi model gagal dimuat.'))
      .finally(() => setLoading(false))
  }, [])

  const chartData = useMemo(() => {
    if (!evaluation) return []
    return evaluation.actual_vs_predicted.actual.map((actual, index) => ({
      actual,
      predicted: evaluation.actual_vs_predicted.predicted[index],
      residual: evaluation.actual_vs_predicted.residual[index],
    })).filter((_, index) => index % 8 === 0)
  }, [evaluation])

  const importanceData = useMemo(() => {
    if (!evaluation) return []
    return Object.entries(evaluation.feature_importance)
      .map(([name, value]) => ({
        name: featureLabels[name] ?? name.replace(/^.*__/, ''),
        value,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 15)
  }, [evaluation])

  if (loading) {
    return (
      <>
        <PageHeader title="Performa Model" description="Memuat hasil evaluasi..." />
        <Card className="p-6"><div className="h-5 w-64 animate-pulse rounded bg-slate-100" /></Card>
      </>
    )
  }

  if (error || !evaluation) {
    return (
      <>
        <PageHeader title="Performa Model" description="Hasil holdout, cross-validation, residual, dan feature importance." />
        <Card className="border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3 text-sm text-red-800">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <div><div className="font-semibold">Evaluasi tidak dapat dimuat</div><div className="mt-1">{error}</div></div>
          </div>
        </Card>
      </>
    )
  }

  const linearWins =
    evaluation.holdout.baseline_linear_regression.mae < evaluation.holdout.random_forest.mae &&
    evaluation.holdout.baseline_linear_regression.rmse < evaluation.holdout.random_forest.rmse

  const perfectLine = chartData.length
    ? [
        { actual: Math.min(...chartData.map((item) => item.actual)), predicted: Math.min(...chartData.map((item) => item.actual)) },
        { actual: Math.max(...chartData.map((item) => item.actual)), predicted: Math.max(...chartData.map((item) => item.actual)) },
      ]
    : []

  return (
    <>
      <PageHeader
        title="Performa Model"
        description="Hasil holdout, cross-validation, residual, dan feature importance."
      />

      <section className="grid gap-6 xl:grid-cols-2">
        <MetricTable
          title="Hasil Holdout"
          subtitle={`${Math.round(evaluation.split.test_size * 100)}% test set; random_state=${evaluation.split.random_state}`}
          linear={evaluation.holdout.baseline_linear_regression}
          forest={evaluation.holdout.random_forest}
        />
        <MetricTable
          title="Cross-Validation"
          subtitle={`${evaluation.cross_validation.folds}-fold pada data training; random_state=${evaluation.cross_validation.random_state}`}
          linear={evaluation.cross_validation.baseline_linear_regression}
          forest={evaluation.cross_validation.random_forest}
          crossValidation
        />
      </section>

      {linearWins && (
        <Card className="mt-6 border-blue-100 bg-blue-50 p-5">
          <div className="text-sm leading-6 text-blue-900">
            <strong>Temuan holdout:</strong> Linear Regression mengungguli Random Forest berdasarkan MAE dan RMSE pada pembagian data saat ini.
            Random Forest tetap model utama sesuai rancangan, dan hasil baseline ditampilkan secara terbuka.
          </div>
        </Card>
      )}

      <Card className="mt-6 overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-950">Analisis Visual</h2>
            <p className="mt-1 text-sm text-slate-500">Representasi holdout Random Forest.</p>
          </div>
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1">
            {([
              ['actual', 'Aktual vs Prediksi'],
              ['residual', 'Residual'],
              ['importance', 'Feature Importance'],
            ] as Array<[ChartTab, string]>).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value)}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition ${
                  tab === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[420px] p-3 sm:p-5">
          {tab === 'actual' && (
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
                <CartesianGrid stroke="#e2e8f0" />
                <XAxis type="number" dataKey="actual" name="Aktual" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis type="number" dataKey="predicted" name="Prediksi" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Legend />
                <Scatter name="Holdout" data={chartData} fill="#2563eb" fillOpacity={0.55} />
                <Line name="Garis sempurna" data={perfectLine} type="linear" dataKey="predicted" stroke="#94a3b8" dot={false} strokeDasharray="5 5" />
              </ScatterChart>
            </ResponsiveContainer>
          )}

          {tab === 'residual' && (
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
                <CartesianGrid stroke="#e2e8f0" />
                <XAxis type="number" dataKey="predicted" name="Prediksi" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis type="number" dataKey="residual" name="Residual" tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Scatter name="Residual" data={chartData} fill="#0ea5e9" fillOpacity={0.55} />
                <Line data={[{ predicted: 0, residual: 0 }]} dataKey="residual" stroke="none" />
              </ScatterChart>
            </ResponsiveContainer>
          )}

          {tab === 'importance' && (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={importanceData} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 35 }}>
                <CartesianGrid stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={105} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="value" name="Importance" fill="#2563eb" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-950">Interpretasi Metrik</h2>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            <p><strong className="text-slate-900">MAE:</strong> rata-rata kesalahan absolut; semakin rendah semakin baik.</p>
            <p><strong className="text-slate-900">RMSE:</strong> kesalahan berpembobot yang lebih sensitif terhadap galat besar; semakin rendah semakin baik.</p>
            <p><strong className="text-slate-900">R²:</strong> proporsi variasi target yang dijelaskan; mendekati 1 lebih baik.</p>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-950">Konfigurasi Evaluasi</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div className="text-slate-500">Pencarian parameter</div>
            <div className="text-right font-semibold text-slate-900">{evaluation.hyperparameter_search.method}</div>
            <div className="text-slate-500">Iterasi</div>
            <div className="text-right font-semibold text-slate-900">{evaluation.hyperparameter_search.iterations}</div>
            <div className="text-slate-500">Best CV RMSE</div>
            <div className="text-right font-semibold text-slate-900">{formatMetric(evaluation.hyperparameter_search.best_cv_rmse, 6)}</div>
          </div>
        </Card>
      </div>
    </>
  )
}
