import streamlit as st
import pandas as pd
from pathlib import Path

from src.ui import inject_styles

inject_styles()
st.set_page_config(page_title="Riwayat", layout="wide")

st.markdown(
    """
    <div class="ss-hero">
        <h1>Riwayat Prediksi</h1>
        <p>Riwayat hanya disimpan selama sesi browser ini.</p>
    </div>
    """,
    unsafe_allow_html=True,
)

history = st.session_state.get("prediction_history", [])
if not history:
    st.info("Belum ada prediksi pada sesi ini.")
else:
    table = pd.DataFrame([
        {"Waktu": row.get("Waktu", "-"), "Estimasi": row["Estimasi"]}
        for row in history
    ])
    st.dataframe(table, width="stretch", hide_index=True)

    selected = st.selectbox(
        "Pilih hasil untuk melihat input",
        range(len(history)),
        format_func=lambda index: (
            f"{history[index].get('Waktu', '-')} — {history[index]['Estimasi']:.2f}"
        ),
    )
    selected_row = history[selected]
    details = selected_row.get(
        "Input",
        {key: value for key, value in selected_row.items() if key not in {"Waktu", "Estimasi"}},
    )
    input_details = pd.DataFrame(details.items(), columns=["Fitur", "Nilai"])
    st.dataframe(input_details, width="stretch", hide_index=True)

    if st.button("Hapus riwayat", type="secondary"):
        st.session_state.prediction_history = []
        st.rerun()
