# StudySense AI Deployment Guide

## Deployment Boundary

This repository does not perform push or deployment automatically. No provider account, secret, or credential is created by migration work.

Keep the existing Streamlit application until the new frontend and backend pass integration and final audit.

## Architecture

- Frontend: React/Vite on Vercel
- Backend: FastAPI/Uvicorn on Render or a compatible Python host
- Model artifacts: copied with the backend deployment
- Dataset: `train.csv` is used by read-only summary and preview endpoints

## Vercel multi-service project

The root `vercel.json` deploys one Vercel project with two services:

- `studysense-ai-api`: internal FastAPI service mounted by public `/api/*` rewrites
- `frontend`: public Vite service for the SPA and all non-`/api/*` routes

The frontend calls the same-origin `/api` paths. Local Vite development proxies `/api` to `http://127.0.0.1:8000`.

The frontend declares a `STUDYSENSE_API_URL` service binding to the API. Browser code uses the public `/api` route rather than that runtime-only binding, so no internal URL is exposed or embedded during the Vite build.

## Backend on Render

1. Create a new Render Web Service from this repository.
2. Use `render.yaml` Blueprint, or configure manually:
   - Runtime: Python
   - Build command: `pip install -r backend/requirements.txt`
   - Start command: `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT`
   - Health check: `/api/health`
3. Set `CORS_ALLOWED_ORIGINS` to the exact deployed frontend origin.
4. Deploy and verify:
   - `GET https://<backend-host>/api/health`
   - `GET https://<backend-host>/api/overview`
   - Swagger at `/docs`

Do not use wildcard CORS origins in production.

## Backend Container Alternative

Use `Dockerfile.backend` on a container-capable Python host:

```powershell
docker build -f Dockerfile.backend -t studysense-api .
docker run --rm -p 8000:8000 -e CORS_ALLOWED_ORIGINS=http://localhost:5173 studysense-api
```

## Frontend on Vercel

1. Import the repository in Vercel.
2. Set the project root to `frontend`.
3. Set `VITE_API_BASE_URL` to the public backend URL.
4. Deploy using the included `frontend/vercel.json`.
5. Verify every route, including `/prediction`, `/evaluation`, `/dataset`, `/history`, and `/about`, as direct URLs.

Example environment:

```text
VITE_API_BASE_URL=https://studysense-ai-api.example.com
```

After deployment, add the exact Vercel origin to backend `CORS_ALLOWED_ORIGINS`.

## Secret and CORS Checklist

- No provider credentials are stored in source.
- No API key is required for the public read/prediction service.
- Do not commit `.env` or `.env.local`.
- Use exact HTTPS origins for CORS.
- Avoid wildcard origins and credentials.

## Post-Deployment Verification

1. Open frontend `/overview`.
2. Confirm 16,000 dataset rows and 15 model features.
3. Submit a valid prediction.
4. Confirm the actual result remains in the Random Forest model response.
5. Open holdout and 5-fold cross-validation.
6. Confirm Linear Regression remains the better result in holdout.
7. Test dataset preview pagination and search.
8. Test browser history and deletion.
9. Repeat desktop and mobile route checks.

No deployment is complete until these smoke checks pass.
