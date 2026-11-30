from fastapi.testclient import TestClient

from backend.app.main import app


client = TestClient(app)


def test_cors_origin_header_is_configured():
    response = client.get(
        "/api/health",
        headers={"Origin": "http://localhost:5173"},
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def valid_payload():
    return {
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


def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_overview_contains_real_artifact_metrics():
    response = client.get("/api/overview")
    assert response.status_code == 200
    body = response.json()
    assert body["dataset"]["total_rows"] == 16000
    assert body["model"]["feature_count"] == 15
    assert body["holdout_metrics"]["random_forest"]["mae"] > body["holdout_metrics"]["baseline_linear_regression"]["mae"]
    assert len(body["target_distribution"]) == 10


def test_prediction_uses_model():
    response = client.post("/api/predict", json=valid_payload())
    assert response.status_code == 200
    body = response.json()
    assert body["target"] == "productivity_score"
    assert body["model_name"] == "RandomForestRegressor"
    assert 0 <= body["predicted_score"] <= 100


def test_prediction_rejects_unknown_category():
    payload = valid_payload()
    payload["gender"] = "Unknown"
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422
    assert response.json()["code"] == "VALIDATION_ERROR"


def test_prediction_rejects_missing_and_extra_fields():
    payload = valid_payload()
    payload.pop("age")
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422

    payload = valid_payload()
    payload["unexpected"] = 1
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422


def test_prediction_rejects_out_of_range():
    payload = valid_payload()
    payload["attendance_percentage"] = 101
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422


def test_prediction_rejects_numeric_strings():
    payload = valid_payload()
    payload["age"] = "20"
    response = client.post("/api/predict", json=payload)
    assert response.status_code == 422


def test_metrics_split_holdout_and_cv():
    response = client.get("/api/metrics")
    assert response.status_code == 200
    body = response.json()
    assert "holdout" in body
    assert body["cross_validation"]["folds"] == 5
    assert body["n_test"] == 3200


def test_evaluation_contains_real_chart_data():
    response = client.get("/api/model/evaluation")
    assert response.status_code == 200
    body = response.json()
    assert len(body["actual_vs_predicted"]["actual"]) == 3200
    assert len(body["feature_importance"]) == 17


def test_dataset_summary_is_bounded():
    response = client.get("/api/dataset/summary")
    assert response.status_code == 200
    body = response.json()
    assert body["row_count"] == 16000
    assert body["duplicate_count"] == 0


def test_dataset_preview_pagination_and_search():
    response = client.get("/api/dataset/preview?page=1&page_size=25")
    assert response.status_code == 200
    body = response.json()
    assert body["page"] == 1
    assert len(body["rows"]) <= 25

    search = client.get("/api/dataset/preview?page=1&page_size=25&search=Male")
    assert search.status_code == 200
    assert len(search.json()["rows"]) <= 25
