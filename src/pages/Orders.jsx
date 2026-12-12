import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Check, MessageCircle, PartyPopper, FileText, LogOut, ChevronRight } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useWatch } from '../lib/hooks'
import { BRAND, FLOW, statusOf } from '../config/brand'
import { StatusBadge, PageLoader, Empty, ProductArt } from '../components/ui'
import { cn, inr, fmtDate, timeAgo, isImage, waLink } from '../lib/utils'

export function MyOrders() {
  const { user } = useAuth()
  const orders = useWatch((cb) => api.watchMyOrders(user.uid, cb), [user.uid])

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="kicker">Hey {user.name?.split(' ')[0]} 👋</div>
          <h1 className="mt-1 text-4xl font-bold tracking-tight">My <span className="font-serif font-normal italic">orders</span></h1>
        </div>
        <button onClick={() => api.logout()} className="btn-ghost btn-sm"><LogOut className="h-4 w-4" /> Log out</button>
      </div>
      <div className="mt-8 space-y-3">
        {orders === undefined ? <PageLoader /> : !orders.length ? (
          <Empty title="No orders yet" text="Your printed era starts here." action={<Link to="/shop" className="btn-primary">Start shopping</Link>} />
        ) : orders.map((o) => (
          <Link key={o.id} to={`/orders/${o.id}`} className="card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-pop">
            <ProductArt product={o.items?.[0]} className="h-16 w-16 shrink-0" iconSize="h-5 w-5" showTag={false} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold">{o.code}</span>
                <StatusBadge status={o.status} customer />
                {o.proof?.status === 'pending' && <span className="chip animate-pulse bg-pop-pink">Action needed</span>}
              </div>
              <div className="mt-1 truncate text-sm text-ink/60">{o.items?.map((i) => i.name).join(', ')}</div>
              <div className="text-xs text-ink/40">{fmtDate(o.createdAt)}</div>
            </div>
            <div className="text-right font-bold">{inr(o.total)}</div>
            <ChevronRight className="h-5 w-5 text-ink/30" />
          </Link>
        ))}
      </div>
    </div>
  )
}

function Timeline({ order }) {
  if (order.status === 'cancelled') return <div className="rounded-xl border-2 border-ink bg-red-100 p-4 font-semibold">This order was cancelled.</div>
  const flow = FLOW.filter((s) => !(order.fulfilment === 'pickup' && s === 'out_for_delivery'))
  const idx = flow.indexOf(order.status)
  return (
    <ol className="relative grid gap-0">
      {flow.map((s, i) => {
        const done = i < idx, now = i === idx
        const label = order.fulfilment === 'pickup' && s === 'ready' ? 'Ready for pickup' : order.fulfilment === 'pickup' && s === 'delivered' ? 'Picked up' : statusOf(s).customer
        const at = [...(order.history || [])].reverse().find((h) => h.status === s)?.at
        return (
          <li key={s} className="relative flex gap-4 pb-5 last:pb-0">
            {i < flow.length - 1 && <span className={cn('absolute left-[13px] top-7 h-[calc(100%-16px)] w-0.5', done ? 'bg-ink' : 'bg-ink/15')} />}
            <span className={cn('relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border-2',
              done ? 'border-ink bg-ink text-pop-lime' : now ? 'border-ink bg-pop-lime shadow-pop-sm' : 'border-ink/20 bg-white')}>
              {done ? <Check className="h-3.5 w-3.5" /> : now ? <span className="h-2 w-2 animate-ping rounded-full bg-ink" /> : null}
            </span>
            <div className="pt-0.5">
              <div className={cn('text-sm font-semibold', !done && !now && 'text-ink/40')}>{label}</div>
              {at && (done || now) && <div className="text-xs text-ink/50">{fmtDate(at, true)}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function ProofBox({ order }) {
  const [feedback, setFeedback] = useState('')
  const [mode, setMode] = useState(null)
  const p = order.proof
  if (!p?.url) return null

  async function respond(status) {
    if (status === 'changes' && !feedback.trim()) return toast.error('Tell us what to change')
    await api.updateOrder(order.id, { proof: { ...p, status, feedback: feedback.trim(), respondedAt: Date.now() } },
      { status: order.status, by: 'customer', note: status === 'approved' ? 'Customer approved the proof ✓' : `Customer requested changes: ${feedback.trim()}` })
    toast.success(status === 'approved' ? 'Approved! Sending to print 🖨️' : 'Sent to our designer')
    setMode(null); setFeedback('')
  }

  return (
    <section className={cn('card p-5', p.status === 'pending' && 'border-ink bg-pop-pink/30 shadow-pop')}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-bold">Your design proof</h2>
        <span className={cn('chip', p.status === 'approved' ? 'bg-pop-lime' : p.status === 'changes' ? 'bg-pop-orange' : 'bg-pop-pink')}>
          {p.status === 'approved' ? 'Approved' : p.status === 'changes' ? 'Changes requested' : 'Waiting for you'}
        </span>
      </div>
      {p.note && <p className="mt-2 text-sm text-ink/70">“{p.note}”</p>}
      <a href={p.url} target="_blank" rel="noreferrer" className="mt-4 block overflow-hidden rounded-xl border-2 border-ink bg-white">
        {isImage(p) ? <img src={p.url} alt="Proof" className="max-h-[480px] w-full object-contain" /> :
          <div className="flex items-center gap-3 p-4 font-semibold"><FileText className="h-6 w-6" /> {p.name || 'Open proof file'}</div>}
      </a>
      {p.status === 'changes' && p.feedback && <p className="mt-3 text-sm"><b>You asked:</b> {p.feedback}</p>}
      {p.status === 'pending' && (
        mode === 'changes' ? (
          <div className="mt-4 space-y-3">
            <textarea rows={3} className="input" placeholder="What should we change?" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            <div className="flex gap-2"><button onClick={() => respond('changes')} className="btn-dark">Send feedback</button><button onClick={() => setMode(null)} className="btn-ghost">Cancel</button></div>
          </div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button onClick={() => respond('approved')} className="btn-primary py-3"><Check className="h-4 w-4" /> Looks perfect — print it</button>
            <button onClick={() => setMode('changes')} className="btn-light py-3">Request changes</button>
          </div>
        )
      )}
    </section>
  )
}

export function OrderDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const order = useWatch((cb) => api.watchOrder(id, cb), [id])

  if (order === undefined) return <PageLoader />
  if (!order) return <div className="py-20"><Empty title="Order not found" action={<Link to="/orders" className="btn-dark">My orders</Link>} /></div>

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-ink"><ArrowLeft className="h-4 w-4" /> All orders</Link>

      {params.get('new') && (
        <div className="mt-5 flex items-center gap-4 rounded-2xl border-2 border-ink bg-pop-lime p-5 shadow-pop">
          <PartyPopper className="h-8 w-8 shrink-0" />
          <div><div className="text-lg font-bold">Order placed — you're iconic.</div><div className="text-sm text-ink/70">We'll confirm soon and send a design proof before printing. Save your order code: <b className="font-mono">{order.code}</b></div></div>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="kicker">Order</div>
          <h1 className="font-mono text-3xl font-bold">{order.code}</h1>
          <div className="mt-1 text-sm text-ink/50">Placed {timeAgo(order.createdAt)}</div>
        </div>
        <StatusBadge status={order.status} customer className="px-4 py-1.5 text-sm" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <ProofBox order={order} />
          <section className="card px-5 py-2">
            {order.items.map((it, i) => (
              <div key={i} className="flex gap-4 border-b border-ink/10 py-4 last:border-0">
                <ProductArt product={it} className="h-16 w-16 shrink-0" iconSize="h-5 w-5" showTag={false} />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2"><span className="font-semibold">{it.name}</span><span className="font-bold">{inr(it.lineTotal)}</span></div>
                  <div className="text-sm text-ink/60">{[it.variant, `Qty ${it.qty}`].filter(Boolean).join(' · ')}</div>
                  <div className="mt-2 space-y-0.5 text-xs text-ink/60">
                    {Object.entries(it.options || {}).map(([k, v]) => <div key={k} className="line-clamp-2"><b className="text-ink/80">{k}:</b> {String(v)}</div>)}
                    {it.notes && <div><b className="text-ink/80">Notes:</b> {it.notes}</div>}
                  </div>
                  {it.files?.length > 0 && (
                    <div className="mt-2 flex gap-1.5 overflow-x-auto">
                      {it.files.map((f, j) => <img key={j} src={f.url} alt="" className="h-12 w-12 shrink-0 rounded-md border border-ink/20 object-cover" />)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </section>
        </div>

        <aside className="space-y-4">
          <section className="card p-5"><h2 className="mb-4 font-bold">Tracking</h2><Timeline order={order} /></section>
          <section className="card space-y-2 p-5 text-sm">
            <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span>{inr(order.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink/60">Delivery</span><span>{order.deliveryFee ? inr(order.deliveryFee) : 'Free'}</span></div>
            <div className="flex justify-between border-t-2 border-ink pt-2 text-base font-bold"><span>Total</span><span>{inr(order.total)}</span></div>
            <div className="pt-2 text-xs text-ink/60">
              {order.payment?.method === 'upi' ? 'UPI' : 'Pay on delivery'} ·{' '}
              <b className={order.payment?.status === 'paid' ? 'text-emerald-700' : ''}>{order.payment?.status === 'paid' ? 'Paid' : order.payment?.status === 'verify' ? 'Verifying payment' : 'Payment pending'}</b>
            </div>
          </section>
          <a href={waLink(BRAND.whatsapp, `Hi! About my order ${order.code}: `)} target="_blank" rel="noreferrer" className="btn-dark w-full"><MessageCircle className="h-4 w-4" /> Need help?</a>
        </aside>
      </div>
    </div>
  )
}
