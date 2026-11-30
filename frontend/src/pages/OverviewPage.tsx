import { useEffect, useState } from 'react'
import { ArrowRight, Database, Layers3, Target, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { Button } from '../components/ui/Button'
import { api } from '../services/api'
import type { OverviewResponse } from '../types/api'

export function OverviewPage() {
  const [overview, setOverview] = useState<OverviewResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.overview()
      .then(setOverview)
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Ringkasan dashboard gagal dimuat.')
      })
      .finally(() => setLoading(false))
  }, [])

  const datasetCount = overview
    ? new Intl.NumberFormat('id-ID').format(overview.dataset.total_rows)
    : '16.000'
  const featureCount = overview?.model.feature_count ?? 15
  const modelName = overview?.model.name === 'RandomForestRegressor'
    ? 'Random Forest'
    : (overview?.model.name ?? 'Random Forest')
  const forest = overview?.holdout_metrics.random_forest
  const baseline = overview?.holdout_metrics.baseline_linear_regression
  const linearWins = Boolean(
    forest &&
      baseline &&
      baseline.mae < forest.mae &&
      baseline.rmse < forest.rmse,
  )

  return (
    <>
      <PageHeader
        title="Selamat datang"
        description="Ringkasan dataset, model, dan performa StudySense AI."
        action={
          <Link to="/prediction">
            <Button>
              Buat prediksi
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </Link>
        }
      />

      {loading && (
        <Card className="mb-6 p-5">
          <div className="h-4 w-52 animate-pulse rounded bg-slate-100" />
        </Card>
      )}

      {error && (
        <Card className="mb-6 border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3 text-sm text-amber-900">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <div>
              <div className="font-semibold">Backend belum dapat dimuat</div>
              <div className="mt-1 text-amber-800">{error}</div>
            </div>
          </div>
        </Card>
      )}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total dataset', value: datasetCount, hint: 'Baris data latih', icon: Database },
          { label: 'Fitur model', value: String(featureCount), hint: 'Input prediksi', icon: Layers3 },
          { label: 'Target prediksi', value: '0–100', hint: 'Skor produktivitas', icon: Target },
          { label: 'Model utama', value: modelName, hint: 'Regressor', icon: ArrowRight },
        ].map(({ label, value, hint, icon: Icon }) => (
          <Card key={label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
                <div className="mt-3 whitespace-nowrap text-2xl font-bold text-slate-950">{value}</div>
                <div className="mt-1 text-xs text-slate-500">{hint}</div>
              </div>
              <div className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-600">
                <Icon className="size-4.5" />
              </div>
            </div>
          </Card>
        ))}
      </section>

      {forest && baseline && (
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { label: 'MAE Random Forest', value: forest.mae, digits: 4 },
            { label: 'RMSE Random Forest', value: forest.rmse, digits: 4 },
            { label: 'R² Random Forest', value: forest.r2, digits: 6 },
          ].map((metric) => (
            <Card key={metric.label} className="p-5">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {metric.label}
              </div>
              <div className="mt-3 text-2xl font-bold text-slate-950">
                {metric.value.toFixed(metric.digits)}
              </div>
              <div className="mt-1 text-xs text-slate-500">Evaluasi holdout</div>
            </Card>
          ))}
        </section>
      )}

      <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(280px,.75fr)]">
        <Card className="min-w-0 p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-950">Distribusi Produktivitas</h2>
            <p className="mt-1 text-sm text-slate-500">Jumlah data berdasarkan rentang skor target.</p>
          </div>
          <div className="h-[300px] w-full">
            {overview?.target_distribution ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={overview.target_distribution} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="range" tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    cursor={{ fill: '#eff6ff' }}
                    contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  />
                  <Bar dataKey="count" name="Jumlah data" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="grid h-full place-items-center text-sm text-slate-400">Belum ada data</div>
            )}
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-base font-semibold text-slate-950">Ringkasan Eksperimen</h2>
          {forest && baseline ? (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-100 pb-3 text-sm">
                <span className="text-slate-500">Linear Regression</span>
                <span className="font-semibold text-slate-950">MAE {baseline.mae.toFixed(6)}</span>
              </div>
              <div className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-slate-100 pb-3 text-sm">
                <span className="text-slate-500">Random Forest</span>
                <span className="font-semibold text-slate-950">MAE {forest.mae.toFixed(4)}</span>
              </div>
              {linearWins && (
                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-900">
                  Linear Regression unggul pada hasil holdout saat ini berdasarkan MAE dan RMSE.
                  Random Forest tetap menjadi model utama sesuai rancangan proyek.
                </div>
              )}
              <Link
                to="/evaluation"
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Lihat evaluasi lengkap
              </Link>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500">Metrik belum tersedia.</p>
          )}
        </Card>
      </section>

      <Card className="mt-6 p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-slate-950">Mulai prediksi baru</div>
            <p className="mt-1 text-sm text-slate-500">Masukkan parameter yang digunakan model secara terstruktur.</p>
          </div>
          <Link
            to="/prediction"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Buka formulir
          </Link>
        </div>
      </Card>
    </>
  )
}
