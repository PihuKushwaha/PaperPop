import { Link } from 'react-router-dom'
import { ShoppingBag, Clock, Printer, IndianRupee, ArrowRight, AlertCircle } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useWatch } from '../lib/hooks'
import { STATUSES, COLOR_BG } from '../config/brand'
import { AdminHeader } from './AdminLayout'
import { StatusBadge, PageLoader } from '../components/ui'
import { cn, inr, timeAgo } from '../lib/utils'

const startOfDay = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() }
const startOfMonth = () => { const d = new Date(); d.setDate(1); d.setHours(0, 0, 0, 0); return d.getTime() }

export function OrderRow({ o }) {
  return (
    <Link to={`/admin/orders/${o.id}`} className="flex items-center gap-3 border-b border-ink/10 px-4 py-3 transition last:border-0 hover:bg-ink/[0.03]">
      <span className="w-20 font-mono text-xs font-semibold">{o.code}</span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{o.customer?.name}</div>
        <div className="truncate text-xs text-ink/50">{o.items?.map((i) => i.name).join(', ')}</div>
      </div>
      <StatusBadge status={o.status} className="hidden sm:inline-flex" />
      <span className="w-16 text-right text-sm font-bold">{inr(o.total)}</span>
      <span className="hidden w-16 text-right text-xs text-ink/40 md:inline">{timeAgo(o.createdAt)}</span>
    </Link>
  )
}

export default function Overview() {
  const { user, member } = useAuth()
  const orders = useWatch((cb) => api.watchAllOrders(cb), [])
  if (orders === undefined) return <PageLoader />

  const live = orders.filter((o) => o.status !== 'cancelled')
  const today = live.filter((o) => o.createdAt >= startOfDay())
  const pending = live.filter((o) => o.status === 'placed')
  const inProd = live.filter((o) => ['confirmed', 'designing', 'proof_sent', 'printing'].includes(o.status))
  const month = live.filter((o) => o.createdAt >= startOfMonth())
  const revenue = month.reduce((s, o) => s + (o.total || 0), 0)
  const mine = live.filter((o) => o.assignee === user.email && o.status !== 'delivered')
  const attention = live.filter((o) => o.proof?.status === 'changes' || o.payment?.status === 'verify' || (o.proof?.status === 'approved' && o.status === 'proof_sent'))

  const stats = [
    { label: 'Orders today', value: today.length, icon: ShoppingBag, c: 'lime' },
    { label: 'New / unconfirmed', value: pending.length, icon: Clock, c: 'yellow' },
    { label: 'In production', value: inProd.length, icon: Printer, c: 'lilac' },
    { label: 'This month', value: inr(revenue), icon: IndianRupee, c: 'pink', sub: `${month.length} orders` },
  ]
  const counts = STATUSES.map((s) => ({ ...s, n: orders.filter((o) => o.status === s.id).length }))
  const max = Math.max(1, ...counts.map((c) => c.n))

  return (
    <>
      <AdminHeader title={<>Hey {(member?.name || user.name).split(' ')[0]} <span className="font-serif font-normal italic">— let's print.</span></>}
        sub={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        actions={<Link to="/admin/orders" className="btn-dark">Open order board <ArrowRight className="h-4 w-4" /></Link>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, c, sub }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-ink/55">{label}</span>
              <span className={cn('grid h-8 w-8 place-items-center rounded-lg border-2 border-ink', COLOR_BG[c])}><Icon className="h-4 w-4" /></span>
            </div>
            <div className="mt-3 text-3xl font-bold">{value}</div>
            {sub && <div className="text-xs text-ink/50">{sub}</div>}
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {attention.length > 0 && (
            <section className="card border-ink bg-pop-pink/25">
              <div className="flex items-center gap-2 border-b-2 border-ink px-4 py-3 font-bold"><AlertCircle className="h-4 w-4" /> Needs attention <span className="chip ml-auto py-0">{attention.length}</span></div>
              {attention.slice(0, 6).map((o) => (
                <Link key={o.id} to={`/admin/orders/${o.id}`} className="flex items-center gap-3 border-b border-ink/10 px-4 py-2.5 text-sm last:border-0 hover:bg-white/50">
                  <span className="font-mono text-xs font-semibold">{o.code}</span>
                  <span className="flex-1 truncate">{o.customer?.name}</span>
                  <span className="text-xs font-semibold">
                    {o.proof?.status === 'changes' ? 'Changes requested' : o.payment?.status === 'verify' ? 'Verify UPI payment' : 'Proof approved → print'}
                  </span>
                </Link>
              ))}
            </section>
          )}
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3"><h2 className="font-bold">Recent orders</h2><Link to="/admin/orders" className="text-xs font-semibold underline">See all</Link></div>
            {orders.length ? orders.slice(0, 8).map((o) => <OrderRow key={o.id} o={o} />) : <p className="p-6 text-sm text-ink/50">No orders yet. Share your store link! 🚀</p>}
          </section>
        </div>

        <div className="space-y-6">
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3"><h2 className="font-bold">My queue</h2><span className="chip py-0">{mine.length}</span></div>
            {mine.length ? mine.slice(0, 6).map((o) => <OrderRow key={o.id} o={o} />) : <p className="p-5 text-sm text-ink/50">Nothing assigned to you. Chill (for now).</p>}
          </section>
          <section className="card p-4">
            <h2 className="mb-4 font-bold">Pipeline</h2>
            <div className="space-y-2">
              {counts.map((s) => (
                <div key={s.id} className="flex items-center gap-3 text-sm">
                  <span className="w-32 shrink-0 text-ink/70">{s.label}</span>
                  <div className="h-5 flex-1 overflow-hidden rounded-full border-2 border-ink/10 bg-ink/[0.03]">
                    <div className={cn('h-full rounded-full', s.dot)} style={{ width: `${(s.n / max) * 100}%` }} />
                  </div>
                  <span className="w-6 text-right font-semibold">{s.n}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
