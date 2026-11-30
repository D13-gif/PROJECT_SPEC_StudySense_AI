import pandas as pd
import pytest
import src.prediction as prediction_module
from src.prediction import load_model, load_metadata, validate_input, validate_model_metadata, predict

def test_model_loads():
    model = load_model()
    meta = load_metadata()
    assert model is not None
    assert "features" in meta

def test_prediction_shape():
    model = load_model()
    meta = load_metadata()
    features = meta["features"]
    df = pd.DataFrame([[0.0]*len(features)], columns=features)
    pred = model.predict(df)
    assert len(pred) == 1

def test_valid_input_passes_validation():
    model = load_model()
    meta = load_metadata()
    features = meta["features"]
    values = {
        "age": 20,
        "gender": "Male",
        "study_hours_per_day": 5,
        "sleep_hours": 7,
        "phone_usage_hours": 3,
        "social_media_hours": 2,
        "youtube_hours": 1,
        "gaming_hours": 1,
        "breaks_per_day": 5,
        "coffee_intake_mg": 100,
        "exercise_minutes": 30,
        "assignments_completed": 10,
        "attendance_percentage": 80,
        "stress_level": 5,
        "focus_score": 70,
    }
    df = pd.DataFrame([{f: values[f] for f in features}], columns=features)
    validated = validate_input(df, meta)
    assert validated.columns.tolist() == features
    assert predict(model, validated) >= 0

@pytest.mark.parametrize("field,value,error", [
    ("age", float("nan"), "wajib diisi"),
    ("age", float("inf"), "infinity"),
    ("attendance_percentage", 101, "rentang"),
    ("gender", "Unknown", "tidak dikenal"),
])
def test_invalid_input_is_rejected(field, value, error):
    meta = load_metadata()
    features = meta["features"]
    values = {f: 0 for f in features}
    values.update({
        "age": 20,
        "gender": "Male",
        "attendance_percentage": 80,
    })
    values[field] = value
    df = pd.DataFrame([values], columns=features)
    with pytest.raises((TypeError, ValueError), match=error):
        validate_input(df, meta)

def test_missing_and_extra_features_are_rejected():
    meta = load_metadata()
    df = pd.DataFrame([{"age": 20}])
    with pytest.raises(ValueError, match="Fitur wajib"):
        validate_input(df, meta)
    df = pd.DataFrame([{f: 0 for f in meta["features"]}])
    df["unexpected"] = 1
    with pytest.raises(ValueError, match="Fitur tidak dikenali"):
        validate_input(df, meta)

def test_model_metadata_mismatch_is_rejected():
    model = load_model()
    meta = load_metadata()
    meta["features"] = ["unexpected_feature"]
    with pytest.raises(ValueError, match="tidak sesuai"):
        validate_model_metadata(model, meta)

def test_sklearn_version_mismatch_is_rejected():
    model = load_model()
    meta = load_metadata()
    meta["library_versions"]["sklearn"] = "0.0"
    with pytest.raises(ValueError, match="scikit-learn"):
        validate_model_metadata(model, meta)

def test_input_columns_are_reordered_to_metadata():
    meta = load_metadata()
    features = meta["features"]
    values = {
        feature: (
            (meta["ranges"][feature]["min"] + meta["ranges"][feature]["max"]) / 2
            if feature in meta["ranges"]
            else meta["categories"][feature][0]
        )
        for feature in features
    }
    df = pd.DataFrame([{feature: values[feature] for feature in reversed(features)}])
    assert validate_input(df, meta).columns.tolist() == features

def test_non_dataframe_and_multiple_rows_are_rejected():
    meta = load_metadata()
    with pytest.raises(TypeError, match="DataFrame"):
        validate_input([], meta)
    df = pd.DataFrame([{feature: 0 for feature in meta["features"]}] * 2)
    with pytest.raises(ValueError, match="tepat satu baris"):
        validate_input(df, meta)

def test_numeric_string_is_rejected():
    meta = load_metadata()
    values = {feature: 0 for feature in meta["features"]}
    values.update({"age": "20", "gender": "Male", "attendance_percentage": 80})
    with pytest.raises(TypeError, match="harus berupa angka"):
        validate_input(pd.DataFrame([values]), meta)

def test_missing_model_file_raises_clear_os_error(monkeypatch, tmp_path):
    monkeypatch.setattr(prediction_module, "MODEL_PATH", tmp_path / "missing.joblib")
    with pytest.raises(FileNotFoundError):
        prediction_module.load_model()

def test_missing_metadata_file_raises_clear_os_error(monkeypatch, tmp_path):
    monkeypatch.setattr(prediction_module, "METADATA_PATH", tmp_path / "missing.json")
    with pytest.raises(FileNotFoundError):
        prediction_module.load_metadata()