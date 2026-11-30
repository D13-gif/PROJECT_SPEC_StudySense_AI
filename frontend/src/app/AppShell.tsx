import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  Activity,
  BrainCircuit,
  Database,
  History,
  Info,
  LayoutDashboard,
  Menu,
  X,
} from 'lucide-react'

const navigation = [
  { to: '/overview', label: 'Overview', icon: LayoutDashboard },
  { to: '/prediction', label: 'Prediksi', icon: BrainCircuit },
  { to: '/evaluation', label: 'Performa Model', icon: Activity },
  { to: '/dataset', label: 'Dataset Explorer', icon: Database },
  { to: '/history', label: 'Riwayat', icon: History },
  { to: '/about', label: 'Tentang', icon: Info },
]

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center gap-3 px-6">
        <div className="grid size-9 place-items-center rounded-xl bg-blue-600 text-sm font-bold text-white shadow-lg shadow-blue-950/30">
          SS
        </div>
        <div>
          <div className="text-sm font-bold tracking-wide text-white">STUDYSENSE</div>
          <div className="text-xs text-slate-400">AI Analytics</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Navigasi utama">
        {navigation.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <Icon className="size-4.5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="m-4 rounded-xl border border-slate-700/70 bg-slate-800/60 p-3">
        <div className="text-xs text-slate-400">Model aktif</div>
        <div className="mt-1 text-sm font-semibold text-white">Random Forest</div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] bg-[#0f172a] lg:block">
        {sidebar}
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/50"
            aria-label="Tutup navigasi"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-[#0f172a] shadow-2xl">
            <button
              className="absolute right-3 top-5 grid size-9 place-items-center rounded-lg text-slate-300 hover:bg-slate-800"
              aria-label="Tutup menu"
              onClick={() => setDrawerOpen(false)}
            >
              <X className="size-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            className="grid size-10 place-items-center rounded-lg border border-slate-200 text-slate-700 lg:hidden"
            aria-label="Buka navigasi"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="size-5" />
          </button>
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-semibold text-slate-900">Analytic Workspace</div>
              <div className="text-xs text-slate-500">Student Productivity</div>
            </div>
            <div className="grid size-9 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
              SA
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
