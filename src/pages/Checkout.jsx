import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import QRCode from 'qrcode'
import toast from 'react-hot-toast'
import { Truck, Store, Smartphone, Banknote, ArrowRight, Copy } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { BRAND } from '../config/brand'
import { Field, Empty } from '../components/ui'
import { CartLine } from './Cart'
import { cn, inr, orderCode } from '../lib/utils'

function Option({ active, onClick, icon: Icon, title, text }) {
  return (
    <button type="button" onClick={onClick}
      className={cn('flex items-start gap-3 rounded-xl border-2 p-4 text-left transition', active ? 'border-ink bg-pop-lime shadow-pop-sm' : 'border-ink/15 bg-white hover:border-ink')}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div><div className="font-semibold">{title}</div><div className="text-xs text-ink/60">{text}</div></div>
    </button>
  )
}

export default function Checkout() {
  const { user } = useAuth()
  const cart = useCart()
  const nav = useNavigate()
  const saved = (() => { try { return JSON.parse(localStorage.getItem('pp_checkout')) || {} } catch { return {} } })()
  const [f, setF] = useState({
    name: user?.name || '', phone: '', email: user?.email || '',
    line1: '', line2: '', city: '', pincode: '', landmark: '', ...saved,
  })
  const [fulfilment, setFulfilment] = useState('delivery')
  const [method, setMethod] = useState('upi')
  const [utr, setUtr] = useState('')
  const [qr, setQr] = useState('')
  const [busy, setBusy] = useState(false)

  const fee = fulfilment === 'pickup' || cart.subtotal >= BRAND.freeDeliveryAbove ? 0 : BRAND.deliveryFee
  const total = cart.subtotal + fee
  const upiLink = `upi://pay?pa=${BRAND.upiId}&pn=${encodeURIComponent(BRAND.upiName)}&am=${total}&cu=INR`

  useEffect(() => { QRCode.toDataURL(upiLink, { margin: 1, width: 220 }).then(setQr).catch(() => {}) }, [upiLink])

  if (!cart.items.length) return <div className="px-4 py-20"><Empty title="Nothing to checkout" action={<Link to="/shop" className="btn-primary">Shop now</Link>} /></div>

  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }))

  async function place(e) {
    e.preventDefault()
    if (!/^\d{10}$/.test(f.phone.replace(/\D/g, '').slice(-10))) return toast.error('Enter a valid 10-digit phone number')
    if (fulfilment === 'delivery' && (!f.line1 || !f.city || !/^\d{6}$/.test(f.pincode))) return toast.error('Complete your address (6-digit pincode)')
    setBusy(true)
    try {
      const now = Date.now()
      localStorage.setItem('pp_checkout', JSON.stringify({ name: f.name, phone: f.phone, line1: f.line1, line2: f.line2, city: f.city, pincode: f.pincode, landmark: f.landmark }))
      const order = {
        code: orderCode(),
        uid: user.uid,
        customer: { name: f.name.trim(), phone: f.phone.replace(/\D/g, '').slice(-10), email: f.email.trim() },
        fulfilment,
        address: fulfilment === 'delivery' ? { line1: f.line1, line2: f.line2, city: f.city, pincode: f.pincode, landmark: f.landmark } : null,
        items: cart.items.map(({ key, ...i }) => ({ ...i, lineTotal: i.unitPrice * i.qty })),
        subtotal: cart.subtotal, deliveryFee: fee, total,
        payment: { method, status: method === 'upi' && utr ? 'verify' : 'pending', utr: utr.trim() },
        status: 'placed', assignee: '', proof: null, internalNotes: '',
        history: [{ status: 'placed', at: now, by: 'customer', note: 'Order placed' }],
        createdAt: now, updatedAt: now,
      }
      const id = await api.createOrder(order)
      cart.clear()
      toast.success('Order placed! 🎉')
      nav(`/orders/${id}?new=1`, { replace: true })
    } catch (err) {
      console.error(err)
      toast.error(err.message || 'Could not place order')
    } finally { setBusy(false) }
  }

  return (
    <form onSubmit={place} className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight">Checkout</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="font-bold">1. Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input required className="input" value={f.name} onChange={set('name')} /></Field>
              <Field label="Phone (WhatsApp)"><input required className="input" inputMode="numeric" placeholder="10-digit number" value={f.phone} onChange={set('phone')} /></Field>
              <Field label="Email" className="sm:col-span-2"><input type="email" required className="input" value={f.email} onChange={set('email')} /></Field>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="font-bold">2. How do you want it?</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Option active={fulfilment === 'delivery'} onClick={() => setFulfilment('delivery')} icon={Truck} title="Home delivery"
                text={cart.subtotal >= BRAND.freeDeliveryAbove ? 'Free for this order' : `${inr(BRAND.deliveryFee)} · free above ${inr(BRAND.freeDeliveryAbove)}`} />
              <Option active={fulfilment === 'pickup'} onClick={() => setFulfilment('pickup')} icon={Store} title="Pickup" text="Free · we'll WhatsApp when ready" />
            </div>
            {fulfilment === 'delivery' ? (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="House / flat, street" className="sm:col-span-2"><input className="input" value={f.line1} onChange={set('line1')} /></Field>
                <Field label="Area / locality" className="sm:col-span-2"><input className="input" value={f.line2} onChange={set('line2')} /></Field>
                <Field label="City"><input className="input" value={f.city} onChange={set('city')} /></Field>
                <Field label="Pincode"><input className="input" inputMode="numeric" maxLength={6} value={f.pincode} onChange={set('pincode')} /></Field>
                <Field label="Landmark (optional)" className="sm:col-span-2"><input className="input" value={f.landmark} onChange={set('landmark')} /></Field>
              </div>
            ) : (
              <p className="mt-4 rounded-xl bg-ink/5 p-3 text-sm">Pickup from: <b>{BRAND.pickupAddress}</b></p>
            )}
          </section>

          <section className="card p-6">
            <h2 className="font-bold">3. Payment</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Option active={method === 'upi'} onClick={() => setMethod('upi')} icon={Smartphone} title="UPI" text="GPay, PhonePe, Paytm — any app" />
              <Option active={method === 'cod'} onClick={() => setMethod('cod')} icon={Banknote} title="Cash / UPI on delivery" text="Pay when you receive it" />
            </div>
            {method === 'upi' && (
              <div className="mt-4 grid items-center gap-5 rounded-xl border-2 border-dashed border-ink/30 p-4 sm:grid-cols-[auto_1fr]">
                {qr && <img src={qr} alt="UPI QR" className="mx-auto h-40 w-40 rounded-lg border-2 border-ink" />}
                <div className="space-y-3 text-sm">
                  <p>Scan the QR or tap the button to pay <b>{inr(total)}</b>.</p>
                  <div className="flex items-center gap-2">
                    <code className="rounded-md bg-ink/5 px-2 py-1 font-mono text-xs">{BRAND.upiId}</code>
                    <button type="button" onClick={() => { navigator.clipboard?.writeText(BRAND.upiId); toast.success('UPI ID copied') }} className="text-ink/50 hover:text-ink"><Copy className="h-4 w-4" /></button>
                  </div>
                  <a href={upiLink} className="btn-dark btn-sm sm:hidden">Open UPI app</a>
                  <Field label="UTR / transaction ID (after paying)" hint="You can also add it later — we'll verify manually.">
                    <input className="input" placeholder="12-digit UTR" value={utr} onChange={(e) => setUtr(e.target.value)} />
                  </Field>
                </div>
              </div>
            )}
          </section>
        </div>

        <aside className="card-pop h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="max-h-72 divide-y divide-ink/10 overflow-y-auto">
            {cart.items.map((i) => <CartLine key={i.key} item={i} editable={false} />)}
          </div>
          <div className="mt-2 space-y-2 border-t-2 border-ink pt-4 text-sm">
            <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span>{inr(cart.subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink/60">Delivery</span><span>{fee ? inr(fee) : 'Free'}</span></div>
            <div className="flex justify-between pt-2 text-lg font-bold"><span>Total</span><span>{inr(total)}</span></div>
          </div>
          <button disabled={busy} className="btn-primary mt-5 w-full py-3.5 text-base">
            {busy ? 'Placing order…' : <>Place order <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="mt-3 text-center text-xs text-ink/50">You'll approve a design proof before we print.</p>
        </aside>
      </div>
    </form>
  )
}
