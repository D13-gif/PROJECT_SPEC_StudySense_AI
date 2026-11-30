import json
import platform
import sys
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import KFold, cross_validate, train_test_split
from sklearn.model_selection import RandomizedSearchCV
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from scipy.stats import randint

RANDOM_STATE = 42
ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "train.csv"
MODEL_PATH = ROOT / "models" / "productivity_pipeline.joblib"
METRICS_PATH = ROOT / "models" / "metrics.json"
METADATA_PATH = ROOT / "models" / "model_metadata.json"
DATASET_URL = "https://www.kaggle.com/competitions/student-performance-prediction-machine-learning-challenge/data"

df = pd.read_csv(DATA_PATH)
target = "productivity_score"
id_cols = ["id", "student_id"]
leakage_cols = ["final_grade"]
drop_cols = id_cols + leakage_cols + [target]
feature_cols = [c for c in df.columns if c not in drop_cols]
X = df[feature_cols]
y = df[target]

numeric_features = X.select_dtypes(include=[np.number]).columns.tolist()
categorical_features = X.select_dtypes(exclude=[np.number]).columns.tolist()

numeric_transformer = Pipeline([("imputer", SimpleImputer(strategy="median")), ("scaler", StandardScaler())])
categorical_transformer = Pipeline([("imputer", SimpleImputer(strategy="most_frequent")), ("onehot", OneHotEncoder(handle_unknown="ignore"))])
preprocessor = ColumnTransformer([("num", numeric_transformer, numeric_features), ("cat", categorical_transformer, categorical_features)])

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=RANDOM_STATE
)

# baseline
baseline = Pipeline([("preprocessor", preprocessor), ("model", LinearRegression())])
baseline.fit(X_train, y_train)
b_pred = baseline.predict(X_test)
baseline_metrics = {
    "mae": float(mean_absolute_error(y_test, b_pred)),
    "rmse": float(np.sqrt(mean_squared_error(y_test, b_pred))),
    "r2": float(r2_score(y_test, b_pred)),
}

# main model
rf = RandomForestRegressor(n_estimators=200, max_depth=15, min_samples_split=5, min_samples_leaf=2, random_state=RANDOM_STATE, n_jobs=-1)
pipeline = Pipeline([("preprocessor", preprocessor), ("model", rf)])
cv = KFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
search = RandomizedSearchCV(
    pipeline,
    {
        "model__n_estimators": randint(100, 301),
        "model__max_depth": randint(8, 21),
        "model__min_samples_split": randint(2, 8),
        "model__min_samples_leaf": randint(1, 4),
    },
    n_iter=5,
    cv=cv,
    scoring="neg_root_mean_squared_error",
    random_state=RANDOM_STATE,
    n_jobs=1,
    refit=True,
)
search.fit(X_train, y_train)
pipeline = search.best_estimator_
pred = pipeline.predict(X_test)
rf_metrics = {
    "mae": float(mean_absolute_error(y_test, pred)),
    "rmse": float(np.sqrt(mean_squared_error(y_test, pred))),
    "r2": float(r2_score(y_test, pred)),
}
cv_results = cross_validate(
    baseline,
    X_train,
    y_train,
    cv=cv,
    scoring={
        "mae": "neg_mean_absolute_error",
        "rmse": "neg_root_mean_squared_error",
        "r2": "r2",
    },
)
rf_cv_results = cross_validate(
    pipeline,
    X_train,
    y_train,
    cv=cv,
    scoring={
        "mae": "neg_mean_absolute_error",
        "rmse": "neg_root_mean_squared_error",
        "r2": "r2",
    },
)

def cv_summary(results):
    fold_mae = [-float(v) for v in results["test_mae"]]
    fold_rmse = [-float(v) for v in results["test_rmse"]]
    fold_r2 = [float(v) for v in results["test_r2"]]
    return {
        "mae": float(-results["test_mae"].mean()),
        "rmse": float(-results["test_rmse"].mean()),
        "r2": float(results["test_r2"].mean()),
        "std_mae": float(np.std(fold_mae, ddof=1)),
        "std_rmse": float(np.std(fold_rmse, ddof=1)),
        "std_r2": float(np.std(fold_r2, ddof=1)),
        "fold_mae": fold_mae,
        "fold_rmse": fold_rmse,
        "fold_r2": fold_r2,
    }

MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
joblib.dump(pipeline, MODEL_PATH, compress=3)

transformed_names = pipeline.named_steps["preprocessor"].get_feature_names_out()
importances = pipeline.named_steps["model"].feature_importances_
feature_importance = dict(sorted(
    zip(transformed_names, importances),
    key=lambda item: item[1],
    reverse=True,
))

metrics = {
    "baseline_linear_regression": baseline_metrics,
    "random_forest": rf_metrics,
    "cross_validation": {
        "baseline_linear_regression": cv_summary(cv_results),
        "random_forest": cv_summary(rf_cv_results),
        "folds": 5,
        "shuffle": True,
        "random_state": RANDOM_STATE,
    },
    "hyperparameter_search": {
        "method": "RandomizedSearchCV",
        "iterations": 5,
        "scoring": "neg_root_mean_squared_error",
        "best_params": search.best_params_,
        "best_cv_rmse": float(-search.best_score_),
    },
    "split": {"test_size": 0.2, "random_state": RANDOM_STATE, "method": "train_test_split"},
    "n_train": len(X_train),
    "n_test": len(X_test),
    "actual": [float(v) for v in y_test],
    "predicted": [float(v) for v in pred],
    "residual": [float(v) for v in (np.asarray(y_test) - np.asarray(pred))],
    "feature_importance": feature_importance,
}
with open(METRICS_PATH, "w") as f:
    json.dump(metrics, f, indent=2)

metadata = {
    "model_name": "RandomForestRegressor",
    "target": target,
    "features": feature_cols,
    "numeric_features": numeric_features,
    "categorical_features": categorical_features,
    "dropped_columns": drop_cols,
    "random_state": RANDOM_STATE,
    "parameters": pipeline.named_steps["model"].get_params(),
    "trained_at": datetime.now(timezone.utc).isoformat(),
    "source": {"name": "Student Productivity Prediction Challenge", "url": DATASET_URL},
    "evaluation": {"method": "holdout plus 5-fold cross-validation", "test_size": 0.2, "random_state": RANDOM_STATE},
    "library_versions": {
        "python": sys.version.split()[0],
        "sklearn": sklearn.__version__,
        "pandas": pd.__version__,
        "numpy": np.__version__,
        "platform": platform.platform(),
    },
    "ranges": {
        c: {"min": float(df[c].min()), "max": float(df[c].max())}
        for c in numeric_features
    },
    "categories": {c: sorted(df[c].dropna().astype(str).unique().tolist()) for c in categorical_features},
    "metrics": rf_metrics,
}
with open(METADATA_PATH, "w") as f:
    json.dump(metadata, f, indent=2)

print("baseline:", baseline_metrics)
print("rf:", rf_metrics)
print("saved", MODEL_PATH)