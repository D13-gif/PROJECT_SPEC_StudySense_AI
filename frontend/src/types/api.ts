export interface OverviewResponse {
  dataset: {
    total_rows: number
    total_columns: number
    missing_values: number
    duplicate_rows: number
  }
  model: {
    name: string
    target: string
    feature_count: number
    baseline: string
  }
  holdout_metrics: {
    random_forest: MetricValues
    baseline_linear_regression: MetricValues
  }
  target_distribution: Array<{
    range: string
    count: number
  }>
}

export interface MetricValues {
  mae: number
  rmse: number
  r2: number
  std_mae?: number
  std_rmse?: number
  std_r2?: number
}

export interface PredictionRequest {
  age: number
  gender: 'Female' | 'Male' | 'Other'
  study_hours_per_day: number
  sleep_hours: number
  phone_usage_hours: number
  social_media_hours: number
  youtube_hours: number
  gaming_hours: number
  breaks_per_day: number
  coffee_intake_mg: number
  exercise_minutes: number
  assignments_completed: number
  attendance_percentage: number
  stress_level: number
  focus_score: number
}

export interface PredictionResponse {
  predicted_score: number
  target: string
  model_name: string
  input_summary: Record<string, number | string>
  limitation: string
}

export interface EvaluationResponse {
  holdout: {
    random_forest: MetricValues
    baseline_linear_regression: MetricValues
  }
  cross_validation: {
    baseline_linear_regression: MetricValues & {
      fold_mae?: number[]
      fold_rmse?: number[]
      fold_r2?: number[]
    }
    random_forest: MetricValues & {
      fold_mae?: number[]
      fold_rmse?: number[]
      fold_r2?: number[]
    }
    folds: number
    random_state: number
  }
  actual_vs_predicted: {
    actual: number[]
    predicted: number[]
    residual: number[]
  }
  feature_importance: Record<string, number>
  hyperparameter_search: {
    method: string
    iterations: number
    best_params: Record<string, number>
    best_cv_rmse: number
  }
  parameters: Record<string, unknown>
  split: {
    test_size: number
    random_state: number
  }
}

export interface DatasetPreviewResponse {
  page: number
  page_size: number
  total_rows: number
  total_pages: number
  columns: string[]
  rows: Record<string, string | number | null>[]
}

export interface ApiError {
  detail: string
  code?: string
}

export interface PredictionHistoryItem {
  id: string
  timestamp: string
  score: number
  input: Record<string, number | string>
  model_name: string
}

export interface DatasetSummaryResponse {
  row_count: number
  column_count: number
  missing_value_count: number
  duplicate_count: number
  columns: Array<{
    name: string
    dtype: string
    missing: number
    missing_percentage: number
    unique: number
  }>
  descriptive_statistics: Record<string, Record<string, number | string | null>>
  target: {
    name: string
    minimum: number | null
    maximum: number | null
    mean: number | null
  }
}
