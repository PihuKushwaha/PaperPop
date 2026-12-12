import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Phone, MessageCircle, Mail, Download, Upload, ArrowRight, FileText, Check, XCircle, MapPin, Store } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useWatch } from '../lib/hooks'
import { STATUSES, FLOW, ROLES, BRAND, statusOf } from '../config/brand'
import { StatusBadge, PageLoader, Empty, ProductArt, Spinner } from '../components/ui'
import { cn, inr, fmtDate, timeAgo, isImage, waLink } from '../lib/utils'

function Box({ title, children, className = '', right }) {
  return (
    <section className={cn('card', className)}>
      <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3"><h2 className="font-bold">{title}</h2>{right}</div>
      <div className="p-4">{children}</div>
    </section>
  )
}

export default function AdminOrderDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const order = useWatch((cb) => api.watchOrder(id, cb), [id])
  const [team, setTeam] = useState([])
  const [note, setNote] = useState('')
  const [internal, setInternal] = useState('')
  const [proofNote, setProofNote] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => { api.listTeam().then(setTeam).catch(() => {}) }, [])
  useEffect(() => { if (order) setInternal(order.internalNotes || '') }, [order?.id]) // eslint-disable-line

  if (order === undefined) return <PageLoader />
  if (!order) return <Empty title="Order not found" action={<Link to="/admin/orders" className="btn-dark">Back</Link>} />

  const by = user.email
  const idx = FLOW.indexOf(order.status)
  const next = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null

  async function setStatus(s, extra = {}) {
    await api.updateOrder(order.id, { status: s, ...extra }, { status: s, by, note: note.trim() || `Moved to ${statusOf(s).label}` })
    setNote('')
    toast.success(`Status → ${statusOf(s).label}`)
  }
  async function assign(email) {
    await api.updateOrder(order.id, { assignee: email }, { status: order.status, by, note: email ? `Assigned to ${email}` : 'Unassigned' })
    toast.success('Assignment updated')
  }
  async function setPayment(status) {
    await api.updateOrder(order.id, { payment: { ...order.payment, status } }, { status: order.status, by, note: `Payment marked ${status}` })
    toast.success(`Payment → ${status}`)
  }
  async function uploadProof(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    try {
      const up = await api.uploadFile(file, `proofs/${order.id}`)
      await api.updateOrder(order.id,
        { status: 'proof_sent', proof: { ...up, note: proofNote.trim(), status: 'pending', feedback: '', sentAt: Date.now() } },
        { status: 'proof_sent', by, note: 'Design proof sent to customer' })
      setProofNote('')
      toast.success('Proof sent! Tip: ping the customer on WhatsApp too')
    } catch (err) { toast.error(err.message || 'Upload failed') } finally { setUploading(false) }
  }
  async function saveInternal() {
    await api.updateOrder(order.id, { internalNotes: internal })
    toast.success('Notes saved')
  }

  const c = order.customer || {}
  const waMsg = `Hi ${c.name?.split(' ')[0] || ''}! ${BRAND.name} here about your order ${order.code} — `

  return (
    <>
      <Link to="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-ink"><ArrowLeft className="h-4 w-4" /> Orders</Link>
      <div className="mb-6 mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-mono text-3xl font-bold">{order.code}</h1>
          <p className="text-sm text-ink/55">Placed {fmtDate(order.createdAt, true)} · updated {timeAgo(order.updatedAt)}</p>
        </div>
        <StatusBadge status={order.status} className="px-4 py-1.5 text-sm" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* Workflow */}
          <Box title="Workflow">
            <div className="no-scrollbar mb-4 flex gap-1 overflow-x-auto">
              {FLOW.map((s, i) => (
                <div key={s} className={cn('flex-1 shrink-0 rounded-md px-2 py-1.5 text-center text-[10px] font-bold uppercase tracking-wide',
                  i < idx ? 'bg-ink text-paper' : i === idx ? 'bg-pop-lime ring-2 ring-ink' : 'bg-ink/5 text-ink/40')}>{statusOf(s).label}</div>
              ))}
            </div>
            <input className="input mb-3" placeholder="Optional note for history (e.g. 'Printed on 170 GSM')" value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="flex flex-wrap gap-2">
              {next && order.status !== 'cancelled' && (
                <button onClick={() => setStatus(next)} className="btn-primary">Move to {statusOf(next).label} <ArrowRight className="h-4 w-4" /></button>
              )}
              <select value="" onChange={(e) => e.target.value && setStatus(e.target.value)} className="input w-auto py-2">
                <option value="">Set status…</option>
                {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              {order.status !== 'cancelled' && (
                <button onClick={() => window.confirm('Cancel this order?') && setStatus('cancelled')} className="btn-ghost text-red-600"><XCircle className="h-4 w-4" /> Cancel</button>
              )}
            </div>
          </Box>

          {/* Items */}
          <Box title={`Items (${order.items?.length})`}>
            <div className="space-y-5">
              {order.items?.map((it, i) => (
                <div key={i} className="rounded-xl border-2 border-ink/10 p-4">
                  <div className="flex gap-3">
                    <ProductArt product={it} className="h-14 w-14 shrink-0" iconSize="h-5 w-5" showTag={false} />
                    <div className="flex-1">
                      <div className="flex justify-between gap-2"><Link to={`/p/${it.productId}`} target="_blank" className="font-semibold hover:underline">{it.name}</Link><span className="font-bold">{inr(it.lineTotal)}</span></div>
                      <div className="text-sm text-ink/60">{[it.variant, `Qty ${it.qty}`, `${inr(it.unitPrice)} each`].filter(Boolean).join(' · ')}</div>
                    </div>
                  </div>
                  {(Object.keys(it.options || {}).length > 0 || it.notes) && (
                    <dl className="mt-3 grid gap-x-4 gap-y-2 rounded-lg bg-ink/[0.03] p-3 text-sm sm:grid-cols-[160px_1fr]">
                      {Object.entries(it.options || {}).map(([k, v]) => (
                        <div key={k} className="contents"><dt className="font-semibold text-ink/60">{k}</dt><dd className="whitespace-pre-wrap">{String(v)}</dd></div>
                      ))}
                      {it.notes && <div className="contents"><dt className="font-semibold text-ink/60">Notes</dt><dd className="whitespace-pre-wrap">{it.notes}</dd></div>}
                    </dl>
                  )}
                  {it.files?.length > 0 && (
                    <div className="mt-3">
                      <div className="label">Customer uploads ({it.files.length})</div>
                      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                        {it.files.map((f, j) => (
                          <a key={j} href={f.url} download={f.name || `${order.code}-${i + 1}-${j + 1}.jpg`} target="_blank" rel="noreferrer"
                            className="group relative aspect-square overflow-hidden rounded-lg border-2 border-ink/20 hover:border-ink">
                            <img src={f.url} alt="" className="h-full w-full object-cover" />
                            <span className="absolute inset-0 grid place-items-center bg-ink/50 opacity-0 transition group-hover:opacity-100"><Download className="h-5 w-5 text-white" /></span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Box>

          {/* Proof */}
          <Box title="Design proof" right={order.proof && <span className={cn('chip', order.proof.status === 'approved' ? 'bg-pop-lime' : order.proof.status === 'changes' ? 'bg-pop-orange' : 'bg-pop-yellow')}>{order.proof.status === 'approved' ? 'Approved ✓' : order.proof.status === 'changes' ? 'Changes requested' : 'Waiting for customer'}</span>}>
            {order.proof?.url && (
              <div className="mb-4">
                <a href={order.proof.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border-2 border-ink/20">
                  {isImage(order.proof) ? <img src={order.proof.url} alt="Proof" className="max-h-72 w-full bg-white object-contain" /> : <div className="flex items-center gap-2 p-3 font-semibold"><FileText className="h-5 w-5" /> {order.proof.name}</div>}
                </a>
                {order.proof.status === 'changes' && <p className="mt-3 rounded-lg bg-pop-orange/30 p-3 text-sm"><b>Customer feedback:</b> {order.proof.feedback}</p>}
                {order.proof.status === 'approved' && order.status === 'proof_sent' && (
                  <button onClick={() => setStatus('printing')} className="btn-primary mt-3"><Check className="h-4 w-4" /> Approved — move to Printing</button>
                )}
              </div>
            )}
            <input className="input mb-3" placeholder="Message with the proof (optional)" value={proofNote} onChange={(e) => setProofNote(e.target.value)} />
            <label className={cn('btn-dark cursor-pointer', uploading && 'pointer-events-none opacity-60')}>
              {uploading ? <Spinner className="h-4 w-4 border-paper border-t-transparent" /> : <Upload className="h-4 w-4" />}
              {order.proof ? 'Upload new proof' : 'Upload proof (image / PDF)'}
              <input type="file" accept="image/*,application/pdf" onChange={uploadProof} className="hidden" />
            </label>
          </Box>

          {/* History */}
          <Box title="History">
            <ol className="space-y-3">
              {[...(order.history || [])].reverse().map((h, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className={cn('mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full border border-ink', statusOf(h.status).dot)} />
                  <div>
                    <div>{h.note}</div>
                    <div className="text-xs text-ink/45">{h.by} · {fmtDate(h.at, true)}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Box>
        </div>

        <div className="space-y-6">
          <Box title="Customer">
            <div className="text-lg font-bold">{c.name}</div>
            <div className="mt-1 space-y-1 text-sm text-ink/70">
              <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /> {c.phone}</div>
              <div className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" /> {c.email}</div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a href={waLink('91' + c.phone, waMsg)} target="_blank" rel="noreferrer" className="btn-primary btn-sm py-2"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
              <a href={`tel:${c.phone}`} className="btn-light btn-sm py-2"><Phone className="h-4 w-4" /> Call</a>
            </div>
            <div className="mt-4 rounded-xl bg-ink/[0.04] p-3 text-sm">
              {order.fulfilment === 'pickup' ? (
                <div className="flex items-center gap-2 font-semibold"><Store className="h-4 w-4" /> Pickup</div>
              ) : (
                <div className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" /><div>{[order.address?.line1, order.address?.line2, order.address?.landmark, `${order.address?.city} – ${order.address?.pincode}`].filter(Boolean).join(', ')}</div></div>
              )}
            </div>
          </Box>

          <Box title="Assigned to">
            <select value={order.assignee || ''} onChange={(e) => assign(e.target.value)} className="input">
              <option value="">— Unassigned —</option>
              {team.map((m) => <option key={m.email} value={m.email}>{m.name || m.email} · {ROLES.find((r) => r.id === m.role)?.label}</option>)}
            </select>
            {order.assignee !== user.email && <button onClick={() => assign(user.email)} className="mt-2 text-xs font-semibold underline">Assign to me</button>}
          </Box>

          <Box title="Payment">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span>{inr(order.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-ink/60">Delivery</span><span>{inr(order.deliveryFee)}</span></div>
              <div className="flex justify-between border-t-2 border-ink pt-2 text-base font-bold"><span>Total</span><span>{inr(order.total)}</span></div>
              <div className="flex justify-between pt-2"><span className="text-ink/60">Method</span><span className="font-semibold uppercase">{order.payment?.method}</span></div>
              {order.payment?.utr && <div className="flex justify-between"><span className="text-ink/60">UTR</span><span className="font-mono">{order.payment.utr}</span></div>}
              <div className="flex justify-between"><span className="text-ink/60">Status</span>
                <span className={cn('font-bold', order.payment?.status === 'paid' ? 'text-emerald-700' : order.payment?.status === 'verify' ? 'text-amber-600' : '')}>{order.payment?.status}</span></div>
            </div>
            <div className="mt-3 flex gap-2">
              {order.payment?.status !== 'paid'
                ? <button onClick={() => setPayment('paid')} className="btn-primary btn-sm flex-1 py-2"><Check className="h-4 w-4" /> Mark paid</button>
                : <button onClick={() => setPayment('pending')} className="btn-light btn-sm flex-1 py-2">Mark unpaid</button>}
            </div>
          </Box>

          <Box title="Internal notes" right={<span className="text-[11px] text-ink/40">team only</span>}>
            <textarea rows={4} className="input" placeholder="Paper stock, printer settings, who's packing…" value={internal} onChange={(e) => setInternal(e.target.value)} />
            <button onClick={saveInternal} disabled={internal === (order.internalNotes || '')} className="btn-dark btn-sm mt-2">Save notes</button>
          </Box>
        </div>
      </div>
    </>
  )
}
