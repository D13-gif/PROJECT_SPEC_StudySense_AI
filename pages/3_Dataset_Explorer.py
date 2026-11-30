import streamlit as st
import pandas as pd
import plotly.express as px
from pathlib import Path

from src.ui import inject_styles

inject_styles()
st.set_page_config(page_title="Dataset Explorer", layout="wide")

root = Path(__file__).resolve().parent.parent
train = pd.read_csv(root / "train.csv")

st.markdown(
    """
    <div class="ss-hero">
        <h1>Dataset Explorer</h1>
        <p>Jelajahi data latih, tipe kolom, dan distribusi variabel.</p>
    </div>
    """,
    unsafe_allow_html=True,
)

c1, c2, c3, c4 = st.columns(4)
c1.metric("Jumlah baris", f"{train.shape[0]:,}".replace(",", "."))
c2.metric("Jumlah kolom", train.shape[1])
c3.metric("Nilai kosong", int(train.isna().sum().sum()))
c4.metric("Duplikat", int(train.duplicated().sum()))

tab1, tab2, tab3, tab4 = st.tabs(["Preview", "Tipe & statistik", "Missing values", "Distribusi"])
with tab1:
    selected_columns = st.multiselect(
        "Kolom yang ditampilkan",
        train.columns.tolist(),
        default=train.columns[:8].tolist(),
    )
    if selected_columns:
        st.dataframe(train[selected_columns].head(50), width="stretch", hide_index=True)
    else:
        st.info("Pilih satu atau beberapa kolom untuk menampilkan preview.")
with tab2:
    st.markdown('<div class="ss-section">Tipe data</div>', unsafe_allow_html=True)
    st.dataframe(
        pd.DataFrame({"Kolom": train.dtypes.index, "Tipe": train.dtypes.astype(str).values}),
        width="stretch",
        hide_index=True,
    )
    st.markdown('<div class="ss-section">Statistik deskriptif</div>', unsafe_allow_html=True)
    st.dataframe(train.describe(include="all").T, width="stretch")
with tab3:
    missing = train.isna().sum().rename("Jumlah kosong").to_frame()
    missing["Persentase"] = (missing["Jumlah kosong"] / len(train) * 100).round(2)
    missing = missing.reset_index().rename(columns={"index": "Kolom"})
    st.dataframe(missing, width="stretch", hide_index=True)
with tab4:
    column = st.selectbox("Pilih kolom numerik", train.select_dtypes(include="number").columns)
    fig = px.histogram(train, x=column, nbins=30, marginal="box", labels={column: column})
    fig.update_layout(margin=dict(l=20, r=20, t=20, b=20))
    st.plotly_chart(fig, width="stretch")

st.markdown('<div class="ss-section">Distribusi target</div>', unsafe_allow_html=True)
target_fig = px.histogram(train, x="productivity_score", nbins=30,
                          labels={"productivity_score": "Skor produktivitas"})
st.plotly_chart(target_fig, width="stretch")

descriptions = {
    "age": "Usia mahasiswa dalam tahun.",
    "gender": "Kategori gender sesuai dataset.",
    "study_hours_per_day": "Lama belajar setiap hari dalam jam.",
    "sleep_hours": "Durasi tidur dalam jam.",
    "phone_usage_hours": "Lama penggunaan telepon dalam jam.",
    "social_media_hours": "Lama penggunaan media sosial dalam jam.",
    "youtube_hours": "Lama menonton YouTube dalam jam.",
    "gaming_hours": "Lama bermain game dalam jam.",
    "breaks_per_day": "Jumlah jeda belajar dalam sehari.",
    "coffee_intake_mg": "Asupan kafein dalam miligram.",
    "exercise_minutes": "Durasi olahraga dalam menit.",
    "assignments_completed": "Jumlah tugas yang diselesaikan.",
    "attendance_percentage": "Persentase kehadiran.",
    "stress_level": "Tingkat stres menurut skala pada dataset.",
    "focus_score": "Skor fokus pada dataset.",
    "final_grade": "Nilai akhir; tidak digunakan sebagai fitur model utama.",
    "productivity_score": "Target numerik yang diprediksi model.",
}
st.markdown('<div class="ss-section">Deskripsi variabel</div>', unsafe_allow_html=True)
description_frame = pd.DataFrame({
    "Fitur": train.columns,
    "Deskripsi": [descriptions.get(c, "Deskripsi tidak tersedia pada spesifikasi dataset.") for c in train.columns],
})
st.dataframe(description_frame, width="stretch", hide_index=True)

st.markdown('<div class="ss-section">Korelasi fitur numerik dengan target</div>', unsafe_allow_html=True)
numeric = train.select_dtypes(include="number")
correlations = numeric.corr()["productivity_score"].drop(
    ["productivity_score", "id", "student_id"], errors="ignore"
).sort_values()
correlation_fig = px.bar(
    x=correlations.values,
    y=correlations.index,
    orientation="h",
    labels={"x": "Korelasi Pearson", "y": "Fitur"},
)
correlation_fig.update_layout(title="Korelasi linear dengan productivity_score")
st.plotly_chart(correlation_fig, width="stretch")
