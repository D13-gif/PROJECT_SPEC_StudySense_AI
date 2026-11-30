import json
from pathlib import Path

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

from src.prediction import load_metadata
from src.ui import inject_styles

inject_styles()
st.set_page_config(page_title="Model Evaluation", layout="wide")

root = Path(__file__).resolve().parent.parent
m = json.loads((root / "models" / "metrics.json").read_text(encoding="utf-8"))

st.markdown(
    """
    <div class="ss-hero">
        <h1>Evaluasi Model</h1>
        <p>Perbandingan Linear Regression dan Random Forest pada data holdout.</p>
    </div>
    """,
    unsafe_allow_html=True,
)

st.markdown('<div class="ss-section">Perbandingan model</div>', unsafe_allow_html=True)
comparison = pd.DataFrame([
    {"Model": "Linear Regression", **m["baseline_linear_regression"]},
    {"Model": "Random Forest", **m["random_forest"]},
])
st.dataframe(comparison, width="stretch", hide_index=True)

c1, c2, c3 = st.columns(3)
c1.metric("MAE Random Forest", f"{m['random_forest']['mae']:.4f}")
c2.metric("RMSE Random Forest", f"{m['random_forest']['rmse']:.4f}")
c3.metric("R² Random Forest", f"{m['random_forest']['r2']:.6f}")
st.caption(
    "MAE adalah rata-rata kesalahan absolut (lebih rendah lebih baik); "
    "RMSE memberi penalti lebih besar pada kesalahan besar (lebih rendah lebih baik); "
    "R² mengukur variasi target yang dijelaskan model (lebih tinggi lebih baik)."
)

baseline = m["baseline_linear_regression"]
forest = m["random_forest"]
if baseline["mae"] < forest["mae"]:
    st.info(
        "Pada holdout saat ini, Linear Regression mengungguli Random Forest "
        "berdasarkan MAE dan RMSE. Random Forest tetap model utama sesuai rancangan, "
        "namun baseline tidak boleh disembunyikan."
    )

actual = m.get("actual", [])
predicted = m.get("predicted", [])
if actual and predicted:
    evaluation = pd.DataFrame({"Aktual": actual, "Prediksi": predicted})
    evaluation["Residual"] = evaluation["Aktual"] - evaluation["Prediksi"]
    tab1, tab2, tab3 = st.tabs(["Aktual vs Prediksi", "Residual", "Feature importance"])
    with tab1:
        fig = px.scatter(evaluation, x="Aktual", y="Prediksi", opacity=0.55)
        fig.add_trace(go.Scatter(
            x=[min(actual), max(actual)],
            y=[min(actual), max(actual)],
            mode="lines",
            name="Garis sempurna",
        ))
        fig.update_layout(title="Nilai Aktual vs Prediksi", xaxis_title="Aktual", yaxis_title="Prediksi", height=420)
        fig.update_layout(margin=dict(l=20, r=20, t=40, b=20))
        st.plotly_chart(fig, width="stretch")
    with tab2:
        residual_distribution = px.histogram(evaluation, x="Residual", nbins=40,
                                               title="Distribusi Residual")
        residual_distribution.update_layout(height=380)
        st.plotly_chart(residual_distribution, width="stretch")
        residual_plot = px.scatter(evaluation, x="Prediksi", y="Residual", opacity=0.55,
                                   title="Residual vs Prediksi")
        residual_plot.add_hline(y=0, line_dash="dash", line_color="red", name="Residual nol")
        residual_plot.update_layout(xaxis_title="Prediksi", yaxis_title="Residual", height=380)
        st.plotly_chart(residual_plot, width="stretch")
    with tab3:
        importance = pd.DataFrame(
            [(name, value) for name, value in m.get("feature_importance", {}).items()],
            columns=["Fitur", "Importance"],
        ).sort_values("Importance", ascending=True).tail(20)
        importance_plot = px.bar(importance, x="Importance", y="Fitur", orientation="h",
                                 title="Feature Importance Random Forest", height=520)
        st.plotly_chart(importance_plot, width="stretch")

st.markdown('<div class="ss-section">Konfigurasi evaluasi</div>', unsafe_allow_html=True)
metadata = load_metadata()
st.write(
    f"Holdout: {m['split']['test_size']:.0%} test set; "
    f"random_state={m['split']['random_state']}."
)
parameters = metadata["parameters"]
st.write(
    "Random Forest: "
    f"{parameters['n_estimators']} pohon, max_depth={parameters['max_depth']}, "
    f"min_samples_split={parameters['min_samples_split']}, "
    f"min_samples_leaf={parameters['min_samples_leaf']}."
)
if "cross_validation" in m:
    st.markdown('<div class="ss-section">Cross-validation 5-fold</div>', unsafe_allow_html=True)
    cv = m["cross_validation"]
    cv_table = pd.DataFrame([
        {"Model": "Linear Regression", **{
            key: cv["baseline_linear_regression"][key] for key in ["mae", "rmse", "r2"]
        }},
        {"Model": "Random Forest", **{
            key: cv["random_forest"][key] for key in ["mae", "rmse", "r2"]
        }},
    ])
    st.dataframe(cv_table, width="stretch", hide_index=True)
    st.caption("CV dilakukan pada data training; holdout tetap digunakan untuk evaluasi final.")
if "hyperparameter_search" in m:
    search = m["hyperparameter_search"]
    st.caption(
        f"Tuning {search['method']}: {search['iterations']} iterasi; "
        f"best CV RMSE={search['best_cv_rmse']:.4f}."
    )
