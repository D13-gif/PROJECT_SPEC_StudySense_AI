# StudySense AI Frontend

React, TypeScript, Vite, Tailwind CSS, React Router, Recharts, and reusable shadcn-style UI components.

## Local development

```powershell
cd frontend
npm install
npm run dev
```

The app uses `VITE_API_BASE_URL`, defaulting to `http://127.0.0.1:8000`.

Copy `.env.example` to `.env.local` and adjust it when the FastAPI backend is hosted elsewhere.

## Validation

```powershell
npm run lint
npm run build
```

## Routes

- `/overview`
- `/prediction`
- `/evaluation`
- `/dataset`
- `/history`
- `/about`
