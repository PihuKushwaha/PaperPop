import { NavLink, Outlet, Link } from 'react-router-dom'
import { LayoutGrid, ClipboardList, Package, Users, Store, LogOut } from 'lucide-react'
import api, { DEMO } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../config/brand'
import { Logo } from '../components/ui'
import { cn } from '../lib/utils'

const NAV = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutGrid },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/team', label: 'Team', icon: Users },
]

export default function AdminLayout() {
  const { user, member } = useAuth()
  const role = ROLES.find((r) => r.id === member?.role)
  return (
    <div className="min-h-screen bg-[#EFEBE2] lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b-2 border-ink bg-paper px-4 py-3 lg:h-screen lg:flex-col lg:items-stretch lg:justify-start lg:border-b-0 lg:border-r-2 lg:p-5">
        <div className="flex items-center gap-2 lg:mb-8 lg:flex-col lg:items-start">
          <Logo to="/admin" />
          <span className="hidden rounded-md bg-ink px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-pop-lime lg:inline">Studio HQ</span>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
          {NAV.map(({ to, end, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => cn('flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition',
                isActive ? 'bg-ink text-paper' : 'text-ink/70 hover:bg-ink/5 hover:text-ink')}>
              <Icon className="h-4 w-4" /> <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="hidden lg:mt-auto lg:block">
          <Link to="/" className="mb-3 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-ink/70 hover:bg-ink/5"><Store className="h-4 w-4" /> View store</Link>
          <div className="card p-3">
            <div className="truncate text-sm font-semibold">{member?.name || user?.name}</div>
            <div className="truncate text-xs text-ink/50">{user?.email}</div>
            <div className="mt-2 flex items-center justify-between">
              <span className="chip bg-pop-lime py-0.5 text-[10px]">{role?.label || member?.role}</span>
              <button onClick={() => api.logout()} className="text-ink/40 hover:text-ink" title="Log out"><LogOut className="h-4 w-4" /></button>
            </div>
          </div>
          {DEMO && <p className="mt-3 text-[11px] text-ink/50">Demo mode · local data</p>}
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-6 lg:p-8"><Outlet /></main>
    </div>
  )
}

export function AdminHeader({ title, sub, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink/55">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
