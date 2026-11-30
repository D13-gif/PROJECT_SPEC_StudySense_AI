from fastapi import APIRouter, HTTPException, Query, status

from backend.app.schemas import PredictionRequest, PredictionResponse
from backend.app.services import DATASET_SERVICE, MODEL_SERVICE, ModelArtifactError


router = APIRouter(prefix="/api")


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "studysense-ai"}


@router.get("/overview")
def overview():
    try:
        return DATASET_SERVICE.overview()
    except ModelArtifactError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.get("/metrics")
def metrics():
    try:
        values = MODEL_SERVICE.metrics
        return {
            "holdout": {
                "random_forest": values["random_forest"],
                "baseline_linear_regression": values["baseline_linear_regression"],
            },
            "cross_validation": values["cross_validation"],
            "hyperparameter_search": values["hyperparameter_search"],
            "split": values["split"],
            "n_train": values["n_train"],
            "n_test": values["n_test"],
        }
    except ModelArtifactError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=500, detail=f"Metrik model tidak valid: {exc}") from exc


@router.get("/model/evaluation")
def model_evaluation():
    try:
        values = MODEL_SERVICE.metrics
        return {
            "holdout": {
                "random_forest": values["random_forest"],
                "baseline_linear_regression": values["baseline_linear_regression"],
            },
            "cross_validation": values["cross_validation"],
            "actual_vs_predicted": {
                "actual": values["actual"],
                "predicted": values["predicted"],
                "residual": values["residual"],
            },
            "feature_importance": values.get("feature_importance", {}),
            "hyperparameter_search": values["hyperparameter_search"],
            "parameters": MODEL_SERVICE.metadata["parameters"],
            "split": values["split"],
        }
    except ModelArtifactError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (KeyError, ValueError) as exc:
        raise HTTPException(status_code=500, detail=f"Evaluasi model tidak valid: {exc}") from exc


@router.get("/dataset/summary")
def dataset_summary():
    try:
        return DATASET_SERVICE.summary()
    except ModelArtifactError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except (OSError, KeyError, ValueError) as exc:
        raise HTTPException(status_code=500, detail=f"Ringkasan dataset gagal dimuat: {exc}") from exc


@router.get("/dataset/preview")
def dataset_preview(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=25, ge=1, le=100),
    search: str = Query(default="", max_length=200),
    columns: str | None = Query(default=None, max_length=500),
):
    try:
        return DATASET_SERVICE.preview(page, page_size, search, columns)
    except (OSError, KeyError, ValueError) as exc:
        raise HTTPException(status_code=500, detail=f"Preview dataset gagal dimuat: {exc}") from exc


@router.post("/predict", response_model=PredictionResponse)
def predict(request: PredictionRequest):
    try:
        score = MODEL_SERVICE.predict(request.model_dump())
    except ModelArtifactError as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference model gagal: {exc}",
        ) from exc

    metadata = MODEL_SERVICE.metadata
    return PredictionResponse(
        predicted_score=round(score, 6),
        target=metadata["target"],
        model_name=metadata["model_name"],
        input_summary=request.model_dump(),
        limitation="Estimasi statistik, bukan nilai akademik resmi atau diagnosis.",
    )
