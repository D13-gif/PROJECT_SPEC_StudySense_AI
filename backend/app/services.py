import json
import math
from pathlib import Path
from typing import Any

import pandas as pd

from src.prediction import (
    load_metadata,
    load_metrics,
    load_model,
    predict,
    validate_input,
)


ROOT = Path(__file__).resolve().parents[2]
DATASET_PATH = ROOT / "train.csv"


def to_json_safe(value: Any) -> Any:
    if isinstance(value, dict):
        return {str(key): to_json_safe(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [to_json_safe(item) for item in value]
    if hasattr(value, "item"):
        value = value.item()
    if isinstance(value, float) and not math.isfinite(value):
        return None
    return value


class ModelArtifactError(RuntimeError):
    pass


class ModelService:
    def __init__(self) -> None:
        self._model = None
        self._metadata = None
        self._metrics = None

    def load(self) -> None:
        if self._model is not None:
            return
        try:
            self._model = load_model()
            self._metadata = load_metadata()
            self._metrics = load_metrics()
        except (OSError, ValueError, KeyError, EOFError, ImportError) as exc:
            raise ModelArtifactError(f"Artefak model tidak dapat dimuat: {exc}") from exc

    @property
    def metadata(self) -> dict[str, Any]:
        self.load()
        assert self._metadata is not None
        return self._metadata

    @property
    def metrics(self) -> dict[str, Any]:
        self.load()
        assert self._metrics is not None
        return self._metrics

    def predict(self, values: dict[str, Any]) -> float:
        self.load()
        assert self._model is not None
        frame = pd.DataFrame([values], columns=self.metadata["features"])
        try:
            validated = validate_input(frame, self.metadata)
            score = predict(self._model, validated)
        except (TypeError, ValueError) as exc:
            raise ValueError(str(exc)) from exc
        if not math.isfinite(score):
            raise ValueError("Model menghasilkan prediksi non-finite.")
        return score


MODEL_SERVICE = ModelService()


class DatasetService:
    def __init__(self) -> None:
        self._frame: pd.DataFrame | None = None

    def load(self) -> pd.DataFrame:
        if self._frame is None:
            self._frame = pd.read_csv(DATASET_PATH)
        return self._frame

    def overview(self) -> dict[str, Any]:
        frame = self.load()
        metadata = MODEL_SERVICE.metadata
        metrics = MODEL_SERVICE.metrics
        target_values = frame[metadata["target"]].dropna()
        bins = pd.cut(target_values, bins=10, include_lowest=True)
        distribution = (
            bins.value_counts(sort=False)
            .rename_axis("range")
            .reset_index(name="count")
        )
        target_distribution = [
            {
                "range": f"{float(interval.left):.0f}-{float(interval.right):.0f}",
                "count": int(row["count"]),
            }
            for interval, row in zip(distribution["range"], distribution.to_dict("records"))
        ]
        return {
            "dataset": {
                "total_rows": int(len(frame)),
                "total_columns": int(frame.shape[1]),
                "missing_values": int(frame.isna().sum().sum()),
                "duplicate_rows": int(frame.duplicated().sum()),
            },
            "model": {
                "name": metadata["model_name"],
                "target": metadata["target"],
                "feature_count": len(metadata["features"]),
                "baseline": "LinearRegression",
            },
            "holdout_metrics": {
                "random_forest": metrics["random_forest"],
                "baseline_linear_regression": metrics["baseline_linear_regression"],
            },
            "target_distribution": target_distribution,
        }

    def summary(self) -> dict[str, Any]:
        frame = self.load()
        metadata = MODEL_SERVICE.metadata
        columns = [
            {
                "name": str(name),
                "dtype": str(dtype),
                "missing": int(frame[name].isna().sum()),
                "missing_percentage": round(float(frame[name].isna().mean() * 100), 2),
                "unique": int(frame[name].nunique(dropna=True)),
            }
            for name, dtype in frame.dtypes.items()
        ]
        descriptive_frame = frame.describe(include="all")
        descriptive_frame = descriptive_frame.astype(object).where(pd.notna(descriptive_frame), None)
        descriptive = to_json_safe(descriptive_frame.to_dict())
        target = metadata["target"]
        target_values = frame[target].dropna().tolist()
        return {
            "row_count": int(len(frame)),
            "column_count": int(frame.shape[1]),
            "missing_value_count": int(frame.isna().sum().sum()),
            "duplicate_count": int(frame.duplicated().sum()),
            "columns": columns,
            "descriptive_statistics": descriptive,
            "target": {
                "name": target,
                "minimum": float(min(target_values)) if target_values else None,
                "maximum": float(max(target_values)) if target_values else None,
                "mean": float(sum(target_values) / len(target_values)) if target_values else None,
            },
        }

    def preview(
        self,
        page: int,
        page_size: int,
        search: str,
        columns: str | None,
    ) -> dict[str, Any]:
        frame = self.load()
        selected = (
            [item for item in columns.split(",") if item in frame.columns]
            if columns
            else frame.columns.tolist()
        )
        filtered = frame[selected] if selected else frame
        if search:
            text = filtered.astype(str).apply(
                lambda row: row.str.contains(search, case=False, regex=False).any(),
                axis=1,
            )
            filtered = filtered[text]

        total_rows = int(len(filtered))
        total_pages = max(1, math.ceil(total_rows / page_size))
        safe_page = min(page, total_pages)
        start = (safe_page - 1) * page_size
        records = filtered.iloc[start:start + page_size].where(
            pd.notna(filtered.iloc[start:start + page_size]),
            None,
        ).to_dict(orient="records")
        return {
            "page": safe_page,
            "page_size": page_size,
            "total_rows": total_rows,
            "total_pages": total_pages,
            "columns": selected,
            "rows": records,
        }

    def distribution(self) -> dict[str, list[float]]:
        frame = self.load()
        return {
            "values": [float(value) for value in frame["productivity_score"].dropna().tolist()]
        }


DATASET_SERVICE = DatasetService()
