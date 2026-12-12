import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ArrowRight, Truck } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { BRAND } from '../config/brand'
import { ProductArt, Empty } from '../components/ui'
import { inr } from '../lib/utils'

export function CartLine({ item, editable = true }) {
  const cart = useCart()
  const step = item.minQty >= 10 ? 5 : 1
  return (
    <div className="flex gap-4 py-5">
      <Link to={`/p/${item.productId}`} className="shrink-0">
        <ProductArt product={{ icon: item.icon, color: item.color, image: item.image }} className="h-20 w-20 sm:h-24 sm:w-24" iconSize="h-6 w-6" showTag={false} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link to={`/p/${item.productId}`} className="font-semibold leading-snug hover:underline">{item.name}</Link>
            {item.variant && <div className="text-sm text-ink/60">{item.variant}</div>}
          </div>
          <div className="text-right font-bold">{inr(item.unitPrice * item.qty)}</div>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {Object.entries(item.options || {}).slice(0, 4).map(([k, v]) => (
            <span key={k} className="max-w-[220px] truncate rounded-md bg-ink/5 px-2 py-0.5 text-xs text-ink/70">{k}: {String(v)}</span>
          ))}
          {item.files?.length > 0 && <span className="rounded-md bg-pop-lime/60 px-2 py-0.5 text-xs font-medium">{item.files.length} photo{item.files.length > 1 && 's'}</span>}
        </div>
        {editable ? (
          <div className="mt-3 flex items-center gap-3">
            <div className="inline-flex items-center rounded-full border-2 border-ink bg-white text-sm">
              <button onClick={() => cart.setQty(item.key, item.qty - step)} className="grid h-8 w-8 place-items-center"><Minus className="h-3.5 w-3.5" /></button>
              <span className="w-8 text-center font-semibold">{item.qty}</span>
              <button onClick={() => cart.setQty(item.key, item.qty + step)} className="grid h-8 w-8 place-items-center"><Plus className="h-3.5 w-3.5" /></button>
            </div>
            <span className="text-xs text-ink/50">{inr(item.unitPrice)} {item.unit}</span>
            <button onClick={() => cart.remove(item.key)} className="ml-auto text-ink/40 hover:text-red-600" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
          </div>
        ) : (
          <div className="mt-2 text-xs text-ink/50">Qty {item.qty} × {inr(item.unitPrice)}</div>
        )}
      </div>
    </div>
  )
}

export default function Cart() {
  const { items, subtotal } = useCart()
  if (!items.length)
    return <div className="px-4 py-20"><Empty title="Your cart is empty" text="Let's make something worth printing." action={<Link to="/shop" className="btn-primary">Browse products</Link>} /></div>

  const away = BRAND.freeDeliveryAbove - subtotal
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-bold tracking-tight">Your <span className="font-serif font-normal italic">cart</span></h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="card divide-y-2 divide-ink/10 px-5">
          {items.map((i) => <CartLine key={i.key} item={i} />)}
        </div>
        <aside className="card-pop h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-ink/60">Subtotal</span><span className="font-semibold">{inr(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-ink/60">Delivery</span><span>{away > 0 ? inr(BRAND.deliveryFee) : 'Free'}</span></div>
          </div>
          {away > 0 && (
            <div className="mt-4 rounded-xl border-2 border-ink bg-pop-yellow p-3 text-xs">
              <Truck className="mr-1 inline h-4 w-4" /> Add <b>{inr(away)}</b> more for free delivery
            </div>
          )}
          <div className="mt-4 flex justify-between border-t-2 border-ink pt-4 text-lg font-bold">
            <span>Total</span><span>{inr(subtotal + (away > 0 ? BRAND.deliveryFee : 0))}</span>
          </div>
          <Link to="/checkout" className="btn-primary mt-5 w-full py-3.5 text-base">Checkout <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/shop" className="mt-3 block text-center text-sm font-medium text-ink/60 hover:text-ink">Continue shopping</Link>
        </aside>
      </div>
    </div>
  )
}
