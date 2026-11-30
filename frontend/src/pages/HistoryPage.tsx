import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import type { PredictionHistoryItem } from '../types/api'

const historyKey = 'studysense-prediction-history'

function readHistory(): PredictionHistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(historyKey) ?? '[]') as PredictionHistoryItem[]
  } catch {
    return []
  }
}

export function HistoryPage() {
  const [history, setHistory] = useState<PredictionHistoryItem[]>(readHistory)
  const [selectedId, setSelectedId] = useState<string | null>(history[0]?.id ?? null)
  const selected = history.find((item) => item.id === selectedId) ?? history[0]

  const clearHistory = () => {
    localStorage.removeItem(historyKey)
    setHistory([])
    setSelectedId(null)
  }

  const removeSelected = () => {
    if (!selected) return
    const next = history.filter((item) => item.id !== selected.id)
    localStorage.setItem(historyKey, JSON.stringify(next))
    setHistory(next)
    setSelectedId(next[0]?.id ?? null)
  }

  return (
    <>
      <PageHeader
        title="Riwayat Prediksi"
        description="Riwayat disimpan hanya pada browser ini dan dibatasi maksimal 50 prediksi."
        action={
          history.length > 0
            ? <Button variant="secondary" onClick={clearHistory}><Trash2 className="mr-2 size-4" />Hapus semua</Button>
            : undefined
        }
      />

      {history.length === 0 ? (
        <Card className="p-6">
          <p className="text-sm text-slate-500">Belum ada prediksi yang disimpan.</p>
        </Card>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(260px,.72fr)_minmax(0,1.28fr)]">
          <Card className="h-fit overflow-hidden">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-semibold text-slate-950">{history.length} prediksi tersimpan</h2>
            </div>
            <div className="max-h-[560px] overflow-y-auto">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`flex w-full items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 text-left transition last:border-0 ${
                    selected?.id === item.id ? 'bg-blue-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-950">{item.score.toFixed(2)}</div>
                    <div className="mt-1 text-xs text-slate-500">
                      {new Date(item.timestamp).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                  </div>
                  <div className="size-2 rounded-full bg-blue-600" />
                </button>
              ))}
            </div>
          </Card>

          {selected && (
            <Card className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Skor prediksi</div>
                  <div className="mt-2 text-4xl font-bold text-slate-950">{selected.score.toFixed(2)}</div>
                </div>
                <Button variant="secondary" onClick={removeSelected}>
                  <Trash2 className="mr-2 size-4" />Hapus
                </Button>
              </div>
              <div className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {Object.entries(selected.input).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3 text-sm">
                    <span className="text-slate-500">{key}</span>
                    <span className="font-semibold text-slate-900">{String(value)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
                Penyimpanan lokal browser tidak sinkron antar perangkat. Hapus riwayat untuk menghilangkan data dari browser ini.
              </p>
            </Card>
          )}
        </div>
      )}
    </>
  )
}
