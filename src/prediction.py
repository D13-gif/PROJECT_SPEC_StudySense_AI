import json
import joblib
import pandas as pd
import numpy as np
import sklearn
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = ROOT / "models" / "productivity_pipeline.joblib"
METADATA_PATH = ROOT / "models" / "model_metadata.json"
METRICS_PATH = ROOT / "models" / "metrics.json"

def load_model():
    model = joblib.load(MODEL_PATH)
    validate_model_metadata(model, load_metadata())
    return model

def load_metadata():
    return json.loads(METADATA_PATH.read_text(encoding="utf-8"))

def load_metrics():
    return json.loads(METRICS_PATH.read_text(encoding="utf-8"))

def predict(model, input_df):
    value = model.predict(input_df)[0]
    value = float(value)
    if not np.isfinite(value):
        raise ValueError("Model menghasilkan prediksi non-finite.")
    return value

def validate_model_metadata(model, metadata):
    features = metadata.get("features")
    if not isinstance(features, list) or not features:
        raise ValueError("Metadata model tidak memiliki daftar fitur yang valid.")
    model_features = getattr(model, "feature_names_in_", None)
    if model_features is not None and list(model_features) != features:
        raise ValueError("Daftar fitur metadata tidak sesuai dengan model tersimpan.")
    trained_sklearn = metadata.get("library_versions", {}).get("sklearn")
    if trained_sklearn and trained_sklearn != sklearn.__version__:
        raise ValueError(
            f"Pipeline dilatih dengan scikit-learn {trained_sklearn}; "
            f"versi aktif {sklearn.__version__}."
        )
    return True

def validate_input(input_df, metadata):
    if not isinstance(input_df, pd.DataFrame):
        raise TypeError("Input prediksi harus berupa pandas DataFrame.")

    features = metadata["features"]
    missing = [name for name in features if name not in input_df.columns]
    extra = [name for name in input_df.columns if name not in features]
    if missing:
        raise ValueError(f"Fitur wajib belum tersedia: {', '.join(missing)}")
    if extra:
        raise ValueError(f"Fitur tidak dikenali: {', '.join(extra)}")
    if len(input_df) != 1:
        raise ValueError("Input prediksi harus berisi tepat satu baris.")

    ordered = input_df.loc[:, features]
    ranges = metadata.get("ranges", {})
    categories = metadata.get("categories", {})

    for name in features:
        value = ordered.iloc[0][name]
        if pd.isna(value):
            raise ValueError(f"{name} wajib diisi.")
        if name in ranges:
            if isinstance(value, (bool, np.bool_)) or not isinstance(value, (int, float, np.integer, np.floating)):
                raise TypeError(f"{name} harus berupa angka.")
            number = float(value)
            if not np.isfinite(number):
                raise ValueError(f"{name} tidak boleh NaN atau infinity.")
            bounds = ranges[name]
            if number < bounds["min"] or number > bounds["max"]:
                raise ValueError(
                    f"{name} harus berada pada rentang {bounds['min']} sampai {bounds['max']}."
                )
        if name in categories:
            if str(value) not in categories[name]:
                raise ValueError(f"{name} memiliki kategori tidak dikenal: {value}")
    return ordered