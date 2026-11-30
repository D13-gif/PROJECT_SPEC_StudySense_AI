import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'

const sections = [
  {
    title: 'Deskripsi penelitian',
    content:
      'StudySense AI memperkirakan skor produktivitas mahasiswa dari kebiasaan belajar, penggunaan perangkat digital, kesehatan, dan faktor akademik.',
  },
  {
    title: 'Tujuan',
    content:
      'Menganalisis pola kebiasaan yang berkaitan dengan productivity_score dan menyediakan antarmuka prediksi yang dapat diuji secara konsisten.',
  },
  {
    title: 'Dataset',
    content:
      'Student Productivity Prediction Challenge melalui Kaggle. Repository menggunakan 16.000 baris latih dan tidak menyertakan klaim lisensi tambahan.',
  },
  {
    title: 'Metode',
    content:
      'Supervised regression dengan holdout 20% dan 5-fold shuffled cross-validation pada data training.',
  },
  {
    title: 'Algoritma',
    content:
      'Random Forest Regressor adalah model utama; Linear Regression digunakan sebagai baseline. Pipeline menyertakan imputasi, scaling, dan one-hot encoding.',
  },
  {
    title: 'Teknologi',
    content:
      'FastAPI, Pydantic, Joblib, scikit-learn, React, TypeScript, Vite, Tailwind CSS, Recharts, dan React Router.',
  },
]

export function AboutPage() {
  return (
    <>
      <PageHeader
        title="Tentang Project"
        description="Tujuan penelitian, dataset, metode, teknologi, dan batasan model."
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
        <section className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <Card key={section.title} className="p-5">
              <h2 className="text-sm font-semibold text-slate-950">{section.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{section.content}</p>
            </Card>
          ))}
        </section>

        <Card className="h-fit p-5">
          <h2 className="text-base font-semibold text-slate-950">Batasan dan interpretasi</h2>
          <div className="mt-4 space-y-4 text-sm leading-6 text-slate-600">
            <p>
              Hasil adalah estimasi statistik, bukan diagnosis, nilai akademik resmi, atau jaminan performa.
            </p>
            <p>
              Relasi model tidak membuktikan kausalitas. Rentang input berasal dari observasi dataset dan bukan rekomendasi medis atau psikologis.
            </p>
            <p>
              Pada holdout saat ini, Linear Regression lebih unggul daripada Random Forest berdasarkan MAE dan RMSE. Temuan ini harus dipresentasikan secara jujur.
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-base font-semibold text-slate-950">Informasi pengembang</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          StudySense AI dikembangkan sebagai proyek tugas pembelajaran mesin. Informasi referensi akademik tidak ditampilkan bila tidak terverifikasi.
        </p>
      </Card>
    </>
  )
}
