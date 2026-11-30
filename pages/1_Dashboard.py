import json
from pathlib import Path

import pandas as pd
import plotly.express as px
import streamlit as st

from src.ui import inject_styles

inject_styles()
st.set_page_config(page_title="Dashboard", layout="wide")

root = Path(__file__).resolve().parent.parent
train = pd.read_csv(root / "train.csv")

st.markdown(
    """
    <div class="ss-hero">
        <h1>Dashboard</h1>
        <p>Ringkasan data, model, dan evaluasi StudySense AI.</p>
    </div>
    """,
    unsafe_allow_html=True,
)

c1, c2, c3, c4 = st.columns(4)
c1.metric("Jumlah data", f"{len(train):,}".replace(",", "."))
metadata = json.loads((root / "models" / "model_metadata.json").read_text(encoding="utf-8"))
c2.metric("Fitur model", str(len(metadata["features"])))
c3.metric("Baris duplikat", int(train.duplicated().sum()))
c4.metric("Nilai kosong", int(train.isna().sum().sum()))

st.markdown('<div class="ss-section">Performa Random Forest</div>', unsafe_allow_html=True)
try:
    m = json.loads((root / "models" / "metrics.json").read_text(encoding="utf-8"))
    c1, c2, c3 = st.columns(3)
    c1.metric("MAE", f"{m['random_forest']['mae']:.4f}")
    c2.metric("RMSE", f"{m['random_forest']['rmse']:.4f}")
    c3.metric("R²", f"{m['random_forest']['r2']:.6f}")
    baseline = m["baseline_linear_regression"]
    if baseline["mae"] < m["random_forest"]["mae"]:
        st.info("Linear Regression memiliki MAE holdout lebih rendah daripada Random Forest pada eksperimen saat ini.")
except (OSError, ValueError, KeyError) as e:
    st.warning(f"Metrik model belum dapat dimuat: {e}")

st.markdown('<div class="ss-section">Distribusi skor produktivitas</div>', unsafe_allow_html=True)
fig = px.histogram(train, x="productivity_score", nbins=30, marginal="box",
                   labels={"productivity_score": "Skor produktivitas"})
fig.update_layout(margin=dict(l=20, r=20, t=20, b=20))
st.plotly_chart(fig, width="stretch")

st.markdown('<div class="ss-section">Informasi model</div>', unsafe_allow_html=True)
col1, col2 = st.columns(2)
with col1:
    st.markdown("**Target**  \nSkor produktivitas (0–100)")
    st.markdown("**Model utama**  \nRandom Forest Regressor")
with col2:
    st.markdown("**Baseline**  \nLinear Regression")
    st.markdown(
        "**Jumlah prediksi sesi**  \n"
        f"{len(st.session_state.get('prediction_history', []))}"
    )
