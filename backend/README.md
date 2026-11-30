# StudySense AI FastAPI Backend

## Run locally

From the repository root:

```powershell
.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation:

- Swagger UI: `http://127.0.0.1:8000/api/docs`
- OpenAPI JSON: `http://127.0.0.1:8000/api/openapi.json`

## Environment

Copy `backend/.env.example` to the environment configuration used by the hosting service. Set `CORS_ALLOWED_ORIGINS` as a comma-separated list of frontend origins.

Do not commit secrets or production credentials.

## Endpoints

- `GET /api/health`
- `GET /api/overview`
- `GET /api/metrics`
- `GET /api/model/evaluation`
- `GET /api/dataset/summary`
- `GET /api/dataset/preview?page=1&page_size=25&search=&columns=`
- `POST /api/predict`

The prediction endpoint validates all 15 model features in strict Pydantic format, then reuses `src/prediction.py` validation and the existing Joblib pipeline.

## Test

```powershell
.venv\Scripts\python.exe -m pytest backend/tests/test_api.py -q
```
