# StudySense AI

StudySense AI adalah aplikasi analitik untuk memperkirakan skor produktivitas mahasiswa berdasarkan kebiasaan belajar, tidur, penggunaan perangkat digital, olahraga, kehadiran, stres, dan fokus.

## Tujuan dan judul penelitian

Judul: **Prediksi Tingkat Produktivitas Mahasiswa Berdasarkan Pola Belajar, Kebiasaan Digital, dan Faktor Akademik Menggunakan Algoritma Random Forest Regression**

Proyek merupakan tugas individu untuk regression supervised learning. Target adalah `productivity_score` pada rentang 0–100.

## Algoritma

- Model utama: `RandomForestRegressor`
- Baseline: `LinearRegression`
- Preprocessing: `ColumnTransformer`, imputasi, `StandardScaler`, dan `OneHotEncoder(handle_unknown="ignore")`

## Dataset

Sumber: Student Productivity Prediction Challenge — Kaggle  
<https://www.kaggle.com/competitions/student-performance-prediction-machine-learning-challenge/data>

Dataset aktual berisi 16.000 baris, 19 kolom, dan tidak memiliki missing values pada pemeriksaan awal. Kolom `id`, `student_id`, dan `final_grade` dikeluarkan dari model utama. File mentah tidak disalin ke direktori `data/`.

Lisensi dan syarat penggunaan harus diperiksa dari halaman resmi Kaggle sebelum publikasi atau distribusi dataset. Repository tidak menambahkan klaim lisensi di luar ketentuan sumber resmi.

## Struktur folder

```text
app.py
train_model.py
requirements.txt
models/
src/
pages/
tests/
notebooks/
reports/remediation/
data/
```

## Instalasi

Gunakan Python 3.11–3.14 yang memiliki paket scikit-learn, pandas, dan Streamlit yang kompatibel.
Scikit-learn dipatok pada versi `1.9.1` agar kompatibel dengan format pipeline tersimpan; loader menolak versi yang berbeda dengan error yang jelas.

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

## Menjalankan notebook

1. Buka `notebooks/student_productivity_ml.ipynb` di Jupyter atau Google Colab.
2. Jalankan seluruh sel dari awal.
3. Notebook membaca `../train.csv` dan `../test.csv`.
4. Notebook menyimpan pipeline, metadata, dan metrik ke `models/`.

## Training ulang

```powershell
python train_model.py
```

Training menggunakan seed 42, holdout 20%, serta 5-fold shuffled cross-validation pada training data.

## Menjalankan aplikasi

```powershell
streamlit run app.py
```

Halaman tersedia: Dashboard, Prediksi, Dataset Explorer, Evaluasi Model, dan Riwayat Prediksi.

## Pengujian

```powershell
python -m pytest -q
python -m compileall -q app.py src pages train_model.py tests
```

Pengujian mencakup load model, metadata, prediksi valid, fitur hilang/tambahan, kategori tidak dikenal, NaN, infinity, dan rentang angka.

## Hasil aktual

Aktual hasil holdout setelah RandomizedSearchCV (5 iterasi, 5-fold hanya pada training set) yang tersimpan pada `models/metrics.json`:

- Random Forest — MAE: 2.114337250902782
- Random Forest — RMSE: 2.6678347741018547
- Random Forest — R²: 0.9729205017174146
- Linear Regression — MAE: 0.0024890194932460346
- Linear Regression — RMSE: 0.002872610482457206
- Linear Regression — R²: 0.9999999686038614

Parameter Random Forest hasil pencarian: `max_depth=20`, `min_samples_leaf=1`, `min_samples_split=3`, `n_estimators=174`. Angka aktual dapat berubah jika data atau konfigurasi training diperbarui. Target pada dataset hampir sepenuhnya linear terhadap beberapa fitur, sehingga Linear Regression secara eksperimen lebih akurat pada pembagian data ini. Random Forest tetap menjadi model utama sesuai spesifikasi, tetapi kesimpulan artikel harus menyatakan temuan baseline secara jujur.

## Keterbatasan

- Prediksi merupakan estimasi statistik, bukan diagnosis atau penilaian akademik resmi.
- Relasi model tidak membuktikan kausalitas.
- Validasi range memakai rentang observasi; rentang tersebut bukan rekomendasi medis atau psikologis.
- Notifikasi hasil aplikasi dan mobile belum diuji pada URL publik sampai deployment dilakukan.

## Deployment

1. Pastikan `app.py`, `requirements.txt`, `models/`, `src/`, dan `pages/` berada di repository.
2. Hubungkan repository ke Streamlit Community Cloud.
3. Pilih `app.py` sebagai main file.
4. Setelah pengguna melakukan deployment, uji URL publik dan semua halaman.

Proses deployment atau push GitHub tidak dilakukan otomatis karena memerlukan akun dan persetujuan pengguna.

## Screenshot dan tautan

- Aplikasi lokal: `http://127.0.0.1:8501` ketika server lokal sedang berjalan.
- Screenshot: belum dimasukkan; ambil screenshot aktual dari aplikasi setelah UI ditinjau sebelum publikasi.
- URL publik: belum tersedia, deployment belum dilakukan.

## Migrasi frontend SaaS

Repository juga memuat implementasi migrasi baru:

- `backend/`: FastAPI API dan test
- `frontend/`: React, TypeScript, Vite, Tailwind, dan Recharts
- `DEPLOYMENT.md`: checklist deployment Vercel dan Render
- `render.yaml`: konfigurasi backend Render
- `Dockerfile.backend`: opsi deployment container backend
- `frontend/vercel.json`: konfigurasi frontend Vercel dan routing SPA

Perintah lokal:

```powershell
.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
cd frontend
npm run dev
```

Frontend dan backend masih harus dijalankan sebagai dua proses terpisah.