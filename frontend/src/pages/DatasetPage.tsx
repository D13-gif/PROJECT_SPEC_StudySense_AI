import { useEffect, useState } from 'react'
import { Search, TriangleAlert } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { api } from '../services/api'
import type { DatasetPreviewResponse, DatasetSummaryResponse } from '../types/api'

const labels: Record<string, string> = {
  age: 'Usia',
  gender: 'Gender',
  study_hours_per_day: 'Jam belajar',
  sleep_hours: 'Durasi tidur',
  phone_usage_hours: 'Penggunaan telepon',
  social_media_hours: 'Media sosial',
  youtube_hours: 'YouTube',
  gaming_hours: 'Game',
  breaks_per_day: 'Jumlah istirahat',
  coffee_intake_mg: 'Asupan kafein',
  exercise_minutes: 'Waktu olahraga',
  assignments_completed: 'Tugas selesai',
  attendance_percentage: 'Kehadiran',
  stress_level: 'Tingkat stres',
  focus_score: 'Skor fokus',
  final_grade: 'Nilai akhir',
  productivity_score: 'Skor produktivitas',
}

export function DatasetPage() {
  const [summary, setSummary] = useState<DatasetSummaryResponse | null>(null)
  const [preview, setPreview] = useState<DatasetPreviewResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [selectedColumns, setSelectedColumns] = useState<string[]>([])

  useEffect(() => {
    Promise.all([api.datasetSummary(), api.datasetPreview({ page: 1, pageSize: 25 })])
      .then(([summaryResult, previewResult]) => {
        setSummary(summaryResult)
        setPreview(previewResult)
        setSelectedColumns(previewResult.columns)
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Dataset gagal dimuat.'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (loading) return
    api.datasetPreview({
      page,
      pageSize,
      search,
      columns: selectedColumns,
    }).then(setPreview).catch((reason: unknown) =>
      setError(reason instanceof Error ? reason.message : 'Preview dataset gagal dimuat.')
    )
  }, [page, pageSize, search, selectedColumns, loading])

  const toggleColumn = (column: string) => {
    setSelectedColumns((current) => {
      if (current.includes(column)) {
        if (current.length === 1) return current
        return current.filter((item) => item !== column)
      }
      return [...current, column]
    })
  }

  if (loading) {
    return (
      <>
        <PageHeader title="Dataset Explorer" description="Memuat ringkasan dataset..." />
        <Card className="p-6"><div className="h-5 w-64 animate-pulse rounded bg-slate-100" /></Card>
      </>
    )
  }

  if (error && !summary) {
    return (
      <>
        <PageHeader title="Dataset Explorer" description="Ringkasan data, preview terstruktur, filter, dan distribusi variabel." />
        <Card className="border-red-200 bg-red-50 p-5">
          <div className="flex items-start gap-3 text-sm text-red-800">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" />
            <div><div className="font-semibold">Dataset tidak dapat dimuat</div><div className="mt-1">{error}</div></div>
          </div>
        </Card>
      </>
    )
  }

  const visibleColumns = preview?.columns ?? []

  return (
    <>
      <PageHeader
        title="Dataset Explorer"
        description="Ringkasan data, preview terstruktur, pencarian, dan statistik variabel."
      />

      {error && (
        <Card className="mb-6 border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</Card>
      )}

      {summary && (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Jumlah baris', summary.row_count.toLocaleString('id-ID')],
            ['Jumlah kolom', String(summary.column_count)],
            ['Nilai kosong', String(summary.missing_value_count)],
            ['Duplikat', String(summary.duplicate_count)],
          ].map(([label, value]) => (
            <Card key={label} className="p-5">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</div>
              <div className="mt-3 text-2xl font-bold text-slate-950">{value}</div>
            </Card>
          ))}
        </section>
      )}

      <Card className="mt-6 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full lg:max-w-md">
            <label className="text-sm font-medium text-slate-700" htmlFor="dataset-search">Cari data</label>
            <div className="mt-2 flex">
              <div className="flex h-11 flex-1 items-center rounded-l-lg border border-r-0 border-slate-200 bg-white px-3">
                <Search className="mr-2 size-4 text-slate-400" />
                <input
                  id="dataset-search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      setPage(1)
                      setSearch(searchInput.trim())
                    }
                  }}
                  placeholder="Cari semua kolom..."
                  className="w-full border-0 text-sm outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setPage(1)
                  setSearch(searchInput.trim())
                }}
                className="h-11 rounded-r-lg bg-blue-600 px-4 text-sm font-semibold text-white"
              >
                Cari
              </button>
            </div>
          </div>
          <label className="text-sm text-slate-700">
            Baris per halaman
            <select
              value={pageSize}
              onChange={(event) => {
                setPage(1)
                setPageSize(Number(event.target.value))
              }}
              className="ml-2 h-10 rounded-lg border border-slate-200 bg-white px-3"
            >
              {[10, 25, 50, 100].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        </div>
      </Card>

      {summary && (
        <div className="mt-6 grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
          <Card className="h-fit p-5">
            <h2 className="text-sm font-semibold text-slate-950">Kolom ditampilkan</h2>
            <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto">
              {summary.columns.map((column) => (
                <label key={column.name} className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={selectedColumns.includes(column.name)}
                    onChange={() => toggleColumn(column.name)}
                    className="size-4 accent-blue-600"
                  />
                  <span>{labels[column.name] ?? column.name}</span>
                </label>
              ))}
            </div>
          </Card>

          <Card className="min-w-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    {visibleColumns.map((column) => (
                      <th key={column} className="whitespace-nowrap px-4 py-3 font-semibold">
                        {labels[column] ?? column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview?.rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-t border-slate-100">
                      {visibleColumns.map((column) => (
                        <td key={column} className="max-w-[220px] px-4 py-3 text-slate-700">
                          <div className="truncate">{row[column] === null ? '—' : String(row[column])}</div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {preview && (
              <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-3 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
                <span>{preview.total_rows.toLocaleString('id-ID')} baris ditemukan</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={preview.page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="h-9 rounded-lg border border-slate-200 px-3 disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <span>Halaman {preview.page} / {preview.total_pages}</span>
                  <button
                    type="button"
                    disabled={preview.page >= preview.total_pages}
                    onClick={() => setPage((current) => current + 1)}
                    className="h-9 rounded-lg border border-slate-200 px-3 disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {summary && (
        <section className="mt-6 grid gap-6 xl:grid-cols-2">
          <Card className="overflow-hidden">
            <h2 className="border-b border-slate-100 px-5 py-4 text-base font-semibold text-slate-950">Missing values dan tipe data</h2>
            <div className="max-h-[380px] overflow-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr><th className="px-4 py-3 text-left">Kolom</th><th className="px-4 py-3 text-left">Tipe</th><th className="px-4 py-3 text-right">Kosong</th><th className="px-4 py-3 text-right">%</th></tr>
                </thead>
                <tbody>
                  {summary.columns.map((column) => (
                    <tr key={column.name} className="border-t border-slate-100">
                      <td className="px-4 py-3 font-medium text-slate-700">{labels[column.name] ?? column.name}</td>
                      <td className="px-4 py-3 text-slate-500">{column.dtype}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{column.missing}</td>
                      <td className="px-4 py-3 text-right text-slate-700">{column.missing_percentage.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base font-semibold text-slate-950">Target dan deskripsi</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-3"><dt className="text-slate-500">Skor minimum</dt><dd className="font-semibold text-slate-900">{summary.target.minimum?.toFixed(2)}</dd></div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-3"><dt className="text-slate-500">Skor maksimum</dt><dd className="font-semibold text-slate-900">{summary.target.maximum?.toFixed(2)}</dd></div>
              <div className="flex justify-between gap-4 border-b border-slate-100 pb-3"><dt className="text-slate-500">Rata-rata target</dt><dd className="font-semibold text-slate-900">{summary.target.mean?.toFixed(2)}</dd></div>
            </dl>
            <p className="mt-5 text-sm leading-6 text-slate-600">
              `productivity_score` adalah target regresi pada rentang 0–100. Kolom `id`, `student_id`, dan `final_grade`
              tidak digunakan sebagai fitur model utama.
            </p>
          </Card>
        </section>
      )}
    </>
  )
}
