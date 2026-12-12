import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Columns3, List } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useWatch } from '../lib/hooks'
import { STATUSES, FLOW } from '../config/brand'
import { AdminHeader } from './AdminLayout'
import { OrderRow } from './Overview'
import { PageLoader, Empty } from '../components/ui'
import { cn, inr, timeAgo } from '../lib/utils'

const initials = (e = '') => e.split('@')[0].slice(0, 2).toUpperCase()

function BoardCard({ o }) {
  return (
    <Link to={`/admin/orders/${o.id}`} className="block rounded-xl border-2 border-ink bg-white p-3 text-sm transition hover:-translate-y-0.5 hover:shadow-pop-sm">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-bold">{o.code}</span>
        <span className="text-[11px] text-ink/40">{timeAgo(o.createdAt)}</span>
      </div>
      <div className="mt-1.5 truncate font-semibold">{o.customer?.name}</div>
      <div className="line-clamp-2 text-xs text-ink/55">{o.items?.map((i) => `${i.qty}× ${i.name}`).join(', ')}</div>
      <div className="mt-2.5 flex items-center gap-1.5">
        <span className="font-bold">{inr(o.total)}</span>
        {o.payment?.status === 'paid' ? <span className="rounded bg-emerald-100 px-1.5 text-[10px] font-bold text-emerald-800">PAID</span>
          : o.payment?.status === 'verify' ? <span className="rounded bg-pop-yellow px-1.5 text-[10px] font-bold">VERIFY</span>
          : <span className="rounded bg-ink/5 px-1.5 text-[10px] font-bold text-ink/50">{o.payment?.method === 'cod' ? 'COD' : 'UNPAID'}</span>}
        {o.proof?.status === 'changes' && <span className="rounded bg-pop-orange px-1.5 text-[10px] font-bold">CHANGES</span>}
        {o.proof?.status === 'approved' && o.status === 'proof_sent' && <span className="rounded bg-pop-lime px-1.5 text-[10px] font-bold">APPROVED</span>}
        {o.assignee && <span title={o.assignee} className="ml-auto grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-pop-lilac text-[9px] font-bold">{initials(o.assignee)}</span>}
      </div>
    </Link>
  )
}

export default function AdminOrders() {
  const { user } = useAuth()
  const orders = useWatch((cb) => api.watchAllOrders(cb), [])
  const [view, setView] = useState('board')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [mine, setMine] = useState(false)

  const filtered = useMemo(() => (orders || []).filter((o) => {
    if (mine && o.assignee !== user.email) return false
    if (status !== 'all' && o.status !== status) return false
    if (q) {
      const s = `${o.code} ${o.customer?.name} ${o.customer?.phone} ${o.items?.map((i) => i.name).join(' ')}`.toLowerCase()
      if (!s.includes(q.toLowerCase())) return false
    }
    return true
  }), [orders, q, status, mine, user.email])

  if (orders === undefined) return <PageLoader />

  return (
    <>
      <AdminHeader title="Orders" sub={`${orders.length} total · live updates`}
        actions={
          <div className="flex rounded-full border-2 border-ink bg-white p-0.5">
            {[['board', Columns3], ['list', List]].map(([v, Icon]) => (
              <button key={v} onClick={() => setView(v)} className={cn('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize', view === v && 'bg-ink text-paper')}>
                <Icon className="h-3.5 w-3.5" /> {v}
              </button>
            ))}
          </div>
        } />

      <div className="mb-5 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search code, name, phone, product…" className="input py-2 pl-9" />
        </div>
        {view === 'list' && (
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto py-2">
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        )}
        <button onClick={() => setMine((m) => !m)} className={cn('chip px-4 py-2 text-sm', mine && 'bg-ink text-paper')}>Assigned to me</button>
      </div>

      {!orders.length ? <Empty title="No orders yet" text="New orders will appear here instantly." /> : view === 'board' ? (
        <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
          {[...FLOW, 'cancelled'].map((sid) => {
            const s = STATUSES.find((x) => x.id === sid)
            const col = filtered.filter((o) => o.status === sid)
            if (sid === 'cancelled' && !col.length) return null
            return (
              <div key={sid} className="w-64 shrink-0">
                <div className="mb-2 flex items-center gap-2 px-1 text-sm font-bold">
                  <span className={cn('h-2.5 w-2.5 rounded-full border border-ink', s.dot)} /> {s.label}
                  <span className="ml-auto rounded-full bg-ink/10 px-2 text-xs">{col.length}</span>
                </div>
                <div className="min-h-[120px] space-y-2 rounded-2xl border-2 border-dashed border-ink/15 bg-ink/[0.02] p-2">
                  {col.map((o) => <BoardCard key={o.id} o={o} />)}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card overflow-hidden">
          {filtered.length ? filtered.map((o) => <OrderRow key={o.id} o={o} />) : <p className="p-6 text-sm text-ink/50">No orders match.</p>}
        </div>
      )}
    </>
  )
}
