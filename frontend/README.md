# StudySense AI Frontend

React, TypeScript, Vite, Tailwind CSS, React Router, Recharts, and reusable shadcn-style UI components.

## Local development

```powershell
cd frontend
npm install
npm run dev
```

The app uses same-origin `/api` requests. In local development, Vite proxies `/api` to `http://127.0.0.1:8000`.

Copy `.env.example` to `.env.local` only if a different API origin is intentionally needed.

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
