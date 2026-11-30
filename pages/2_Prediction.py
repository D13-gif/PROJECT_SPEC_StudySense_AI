import pickle
import streamlit as st
import pandas as pd
from datetime import datetime

from src.prediction import load_model, load_metadata, validate_input, predict
from src.ui import inject_styles

inject_styles()
st.set_page_config(page_title="Prediksi", layout="wide")

st.markdown(
    """
    <div class="ss-hero">
        <h1>Prediksi Produktivitas</h1>
        <p>Masukkan kebiasaan harian untuk memperoleh estimasi model.</p>
    </div>
    """,
    unsafe_allow_html=True,
)

try:
    meta = load_metadata()
    model = load_model()
except (OSError, ValueError, KeyError, EOFError, ImportError, pickle.UnpicklingError) as exc:
    st.error(f"Artefak model tidak dapat dimuat: {exc}")
    st.stop()

features = meta["features"]
numeric = meta["numeric_features"]
categorical = meta["categorical_features"]

labels = {
    "age": ("Usia", "tahun"),
    "gender": ("Gender", ""),
    "study_hours_per_day": ("Jam belajar per hari", "jam/hari"),
    "sleep_hours": ("Durasi tidur", "jam/hari"),
    "phone_usage_hours": ("Penggunaan telepon", "jam/hari"),
    "social_media_hours": ("Penggunaan media sosial", "jam/hari"),
    "youtube_hours": ("Menonton YouTube", "jam/hari"),
    "gaming_hours": ("Waktu bermain game", "jam/hari"),
    "breaks_per_day": ("Jumlah istirahat", "kali/hari"),
    "coffee_intake_mg": ("Asupan kafein", "mg/hari"),
    "exercise_minutes": ("Waktu olahraga", "menit/hari"),
    "assignments_completed": ("Tugas yang diselesaikan", "tugas"),
    "attendance_percentage": ("Persentase kehadiran", "%"),
    "stress_level": ("Tingkat stres", "skala 1–10"),
    "focus_score": ("Skor fokus", "skor"),
}

def reset_prediction_form():
    for feature in features:
        st.session_state.pop(f"prediction_{feature}", None)

vals = {}
with st.form("pred_form"):
    groups = {
        "Profil Mahasiswa": ["age", "gender"],
        "Kebiasaan Belajar": ["study_hours_per_day", "breaks_per_day", "assignments_completed"],
        "Aktivitas Digital": ["phone_usage_hours", "social_media_hours", "youtube_hours", "gaming_hours"],
        "Kesehatan dan Aktivitas": ["sleep_hours", "exercise_minutes", "coffee_intake_mg"],
        "Faktor Akademik": ["attendance_percentage", "stress_level", "focus_score"],
    }
    rendered = set()
    for group_name, group_features in groups.items():
        present_features = [name for name in group_features if name in features]
        if not present_features:
            continue
        st.markdown(f"#### {group_name}")
        cols = st.columns(2)
        for index, f in enumerate(present_features):
            rendered.add(f)
            label, unit = labels.get(f, (f, ""))
            bounds = meta.get("ranges", {}).get(f)
            with cols[index % 2]:
                if f in numeric:
                    minimum = float(bounds["min"]) if bounds else 0.0
                    maximum = float(bounds["max"]) if bounds else 100.0
                    default = (minimum + maximum) / 2
                    vals[f] = st.number_input(
                        f"{label} ({unit})" if unit else label,
                        min_value=minimum,
                        max_value=maximum,
                        value=default,
                        key=f"prediction_{f}",
                        step=1.0 if f in {"age", "breaks_per_day", "coffee_intake_mg", "exercise_minutes", "assignments_completed", "stress_level", "focus_score"} else 0.1,
                        help=f"Rentang dataset: {minimum:g}–{maximum:g}",
                    )
                else:
                    options = meta.get("categories", {}).get(f, ["Male", "Female", "Other"])
                    vals[f] = st.selectbox(
                        f"{label} ({unit})" if unit else label,
                        options,
                        key=f"prediction_{f}",
                    )
    remaining = [name for name in features if name not in rendered]
    if remaining:
        st.markdown("#### Fitur lainnya")
        cols = st.columns(2)
        for index, f in enumerate(remaining):
            label, unit = labels.get(f, (f, ""))
            with cols[index % 2]:
                if f in numeric:
                    bounds = meta.get("ranges", {}).get(f, {"min": 0.0, "max": 100.0})
                    minimum, maximum = float(bounds["min"]), float(bounds["max"])
                    vals[f] = st.number_input(
                        f"{label} ({unit})" if unit else label,
                        min_value=minimum,
                        max_value=maximum,
                        value=(minimum + maximum) / 2,
                        key=f"prediction_{f}",
                        help=f"Rentang dataset: {minimum:g}–{maximum:g}",
                    )
                else:
                    vals[f] = st.selectbox(
                        f"{label} ({unit})" if unit else label,
                        meta.get("categories", {}).get(f, []),
                        key=f"prediction_{f}",
                    )
    st.progress(len(vals) / max(len(features), 1), text="Kelengkapan input")
    submitted = st.form_submit_button("Hitung estimasi", type="primary")
st.button("Reset formulir", on_click=reset_prediction_form)

if submitted:
    try:
        df = pd.DataFrame([vals], columns=features)
        df = validate_input(df, meta)
        with st.spinner("Menghitung estimasi..."):
            value = predict(model, df)
        st.success("Prediksi berhasil dihitung.")
        left, right = st.columns([1, 2])
        left.metric("Estimasi skor produktivitas", f"{value:.2f}")
        right.progress(min(max(int(value), 0), 100), text="Skor 0–100")
        st.subheader("Ringkasan input")
        input_summary = pd.DataFrame({
            "Fitur": df.columns,
            "Nilai": [str(value) for value in df.iloc[0].tolist()],
        })
        st.dataframe(input_summary, width="stretch", hide_index=True)
        st.warning(
            "Hasil ini merupakan estimasi statistik model, bukan nilai akademik resmi, "
            "diagnosis, atau jaminan performa."
        )
        if "prediction_history" not in st.session_state:
            st.session_state.prediction_history = []
        st.session_state.prediction_history.insert(0, {
            "Waktu": datetime.now().astimezone().strftime("%Y-%m-%d %H:%M"),
            "Estimasi": round(value, 2),
            "Input": {labels.get(k, (k, ""))[0]: v for k, v in vals.items()},
        })
    except (TypeError, ValueError) as exc:
        st.error(f"Input tidak valid: {exc}")
