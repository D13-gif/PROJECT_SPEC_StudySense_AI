from pathlib import Path

import pandas as pd
import streamlit as st

from src.prediction import load_model, load_metadata, load_metrics
from src.ui import inject_styles, kpi

inject_styles()

st.set_page_config(page_title="StudySense AI", page_icon="📊", layout="wide")

root = Path(__file__).resolve().parent
dataset = pd.read_csv(root / "train.csv")

st.markdown(
    """
    <div class="ss-hero">
        <h1>StudySense AI</h1>
        <p>Dashboard analitik produktivitas mahasiswa berbasis Random Forest Regressor dengan Linear Regression sebagai baseline.</p>
    </div>
    """,
    unsafe_allow_html=True,
)

try:
    load_model()
    meta = load_metadata()
    metrics = load_metrics()
    st.success("Model berhasil dimuat.")

    columns = st.columns(4)
    with columns[0]:
        kpi("Jumlah data", f"{len(dataset):,}".replace(",", "."), "Baris data latih")
    with columns[1]:
        kpi("Fitur model", str(len(meta["features"])), "Fitur input")
    with columns[2]:
        kpi("Target", meta["target"], "Skala 0–100")
    with columns[3]:
        kpi("Algoritma utama", "Random Forest", "Model deployment")

    st.markdown('<div class="ss-section">Performa Random Forest</div>', unsafe_allow_html=True)
    model_metrics = metrics["random_forest"]
    score_columns = st.columns(3)
    score_columns[0].metric("MAE", f"{model_metrics['mae']:.4f}")
    score_columns[1].metric("RMSE", f"{model_metrics['rmse']:.4f}")
    score_columns[2].metric("R²", f"{model_metrics['r2']:.6f}")

    baseline = metrics["baseline_linear_regression"]
    if baseline["mae"] < model_metrics["mae"]:
        st.info("Linear Regression memiliki MAE holdout lebih rendah daripada Random Forest pada eksperimen saat ini.")

    st.caption("Gunakan navigasi di sidebar untuk mengisi prediksi, menjelajahi data, atau melihat evaluasi.")
except (OSError, ValueError, KeyError, EOFError, ImportError) as e:
    st.error(f"Gagal memuat model: {e}")
