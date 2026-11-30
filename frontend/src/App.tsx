import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './app/AppShell'

const OverviewPage = lazy(() =>
  import('./pages/OverviewPage').then((module) => ({ default: module.OverviewPage })),
)
const PredictionPage = lazy(() =>
  import('./pages/PredictionPage').then((module) => ({ default: module.PredictionPage })),
)
const EvaluationPage = lazy(() =>
  import('./pages/EvaluationPage').then((module) => ({ default: module.EvaluationPage })),
)
const DatasetPage = lazy(() =>
  import('./pages/DatasetPage').then((module) => ({ default: module.DatasetPage })),
)
const HistoryPage = lazy(() =>
  import('./pages/HistoryPage').then((module) => ({ default: module.HistoryPage })),
)
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })),
)

function PageLoader() {
  return (
    <div className="grid min-h-[280px] place-items-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-blue-600" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/overview" replace />} />
          <Route
            path="/overview"
            element={<Suspense fallback={<PageLoader />}><OverviewPage /></Suspense>}
          />
          <Route
            path="/prediction"
            element={<Suspense fallback={<PageLoader />}><PredictionPage /></Suspense>}
          />
          <Route
            path="/evaluation"
            element={<Suspense fallback={<PageLoader />}><EvaluationPage /></Suspense>}
          />
          <Route
            path="/dataset"
            element={<Suspense fallback={<PageLoader />}><DatasetPage /></Suspense>}
          />
          <Route
            path="/history"
            element={<Suspense fallback={<PageLoader />}><HistoryPage /></Suspense>}
          />
          <Route
            path="/about"
            element={<Suspense fallback={<PageLoader />}><AboutPage /></Suspense>}
          />
          <Route path="*" element={<Navigate to="/overview" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
