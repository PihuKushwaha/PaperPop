import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Clock, Layers, Minus, Plus, ImagePlus, X, Lock, ShoppingBag, Zap, BadgeCheck } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { CATEGORIES } from '../config/brand'
import { ProductArt, PageLoader, Empty, Spinner } from '../components/ui'
import { cn, inr } from '../lib/utils'

function PhotoField({ field, value = [], onChange }) {
  const { user } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [busy, setBusy] = useState(0)

  if (!user)
    return (
      <button type="button" onClick={() => nav(`/login?next=${encodeURIComponent(loc.pathname)}`)}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-ink/30 bg-white py-6 text-sm font-semibold text-ink/70 hover:border-ink">
        <Lock className="h-4 w-4" /> Log in to upload photos
      </button>
    )

  async function pick(e) {
    const files = [...e.target.files].slice(0, Math.max(0, (field.max || 10) - value.length))
    e.target.value = ''
    if (!files.length) return toast.error(`Max ${field.max} files`)
    let acc = [...value]
    setBusy(files.length)
    for (const f of files) {
      try {
        if (f.size > 10 * 1024 * 1024) throw new Error(`${f.name} is over 10MB`)
        const up = await api.uploadFile(f, `uploads/${user.uid}`)
        acc = [...acc, up]
        onChange(acc)
      } catch (err) { toast.error(err.message || 'Upload failed') }
      setBusy((b) => b - 1)
    }
  }

  return (
    <div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
        {value.map((f, i) => (
          <div key={i} className="group relative aspect-square overflow-hidden rounded-lg border-2 border-ink bg-white">
            <img src={f.url} alt="" className="h-full w-full object-cover" />
            <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-paper opacity-90 hover:bg-pop-pink">
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        {Array(busy).fill(0).map((_, i) => <div key={'b' + i} className="grid aspect-square place-items-center rounded-lg border-2 border-dashed border-ink/30"><Spinner className="h-5 w-5" /></div>)}
        {value.length + busy < (field.max || 10) && (
          <label className="grid aspect-square cursor-pointer place-items-center rounded-lg border-2 border-dashed border-ink/30 bg-white text-ink/50 transition hover:border-ink hover:text-ink">
            <ImagePlus className="h-6 w-6" />
            <input type="file" accept="image/*" multiple onChange={pick} className="hidden" />
          </label>
        )}
      </div>
      <div className="mt-1.5 text-xs text-ink/50">{value.length}/{field.max || 10} uploaded · JPG/PNG up to 10MB each</div>
    </div>
  )
}

function CustomField({ field, value, onChange }) {
  if (field.type === 'photos') return <PhotoField field={field} value={value} onChange={onChange} />
  if (field.type === 'textarea')
    return <textarea rows={4} className="input" placeholder={field.placeholder} value={value || ''} onChange={(e) => onChange(e.target.value)} />
  if (field.type === 'select')
    return (
      <div className="flex flex-wrap gap-2">
        {(field.options || []).map((o) => (
          <button type="button" key={o} onClick={() => onChange(o)}
            className={cn('chip px-3.5 py-1.5 text-sm transition', value === o ? 'bg-ink text-paper' : 'hover:bg-ink/5')}>{o}</button>
        ))}
      </div>
    )
  return <input type={field.type === 'date' ? 'date' : 'text'} className="input" placeholder={field.placeholder} value={value || ''} onChange={(e) => onChange(e.target.value)} />
}

export default function Product() {
  const { id } = useParams()
  const nav = useNavigate()
  const cart = useCart()
  const [p, setP] = useState(undefined)
  const [variant, setVariant] = useState(0)
  const [qty, setQty] = useState(1)
  const [vals, setVals] = useState({})
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    setP(undefined)
    api.getProduct(id).then((prod) => {
      setP(prod)
      if (prod) { setQty(prod.minQty || 1); setVariant(0); setVals({}); setErrors({}) }
    })
  }, [id])

  if (p === undefined) return <PageLoader />
  if (!p || p.active === false) return <div className="py-20"><Empty title="Product not found" action={<Link to="/shop" className="btn-dark">Back to shop</Link>} /></div>

  const cat = CATEGORIES.find((c) => c.id === p.category)
  const v = p.variants?.[variant]
  const unitPrice = Number(v ? v.price : p.price) || 0
  const total = unitPrice * qty
  const min = p.minQty || 1
  const step = min >= 10 ? 5 : 1

  function addToCart(goCheckout) {
    const errs = {}
    ;(p.fields || []).forEach((f) => {
      const val = vals[f.key]
      if (f.required && (!val || (Array.isArray(val) && !val.length))) errs[f.key] = 'Required'
    })
    setErrors(errs)
    if (Object.keys(errs).length) return toast.error('Fill the required fields first')
    const options = {}
    const files = []
    ;(p.fields || []).forEach((f) => {
      const val = vals[f.key]
      if (f.type === 'photos') { if (val?.length) files.push(...val) }
      else if (val) options[f.label] = val
    })
    cart.add({
      productId: p.id, name: p.name, icon: p.icon || '', color: p.color || 'lime', image: p.image || '',
      category: p.category, variant: v?.label || '', unitPrice, qty, minQty: min, unit: p.unit || '',
      options, files, notes,
    })
    toast.success('Added to cart')
    if (goCheckout) nav('/cart')
    else { setVals({}); setNotes(''); setQty(min) }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Link to={cat ? `/shop?c=${cat.id}` : '/shop'} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> {cat?.name || 'Shop'}
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="card-pop p-3">
            <ProductArt product={p} className="aspect-square" iconSize="h-20 w-20" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
            <div className="card p-3"><Layers className="h-4 w-4" /><div className="mt-2 text-xs text-ink/50">Paper</div><div className="font-semibold leading-tight">{p.paper}</div></div>
            <div className="card p-3"><Clock className="h-4 w-4" /><div className="mt-2 text-xs text-ink/50">Ready in</div><div className="font-semibold">{p.turnaround || '2–4 days'}</div></div>
            <div className="card p-3"><BadgeCheck className="h-4 w-4" /><div className="mt-2 text-xs text-ink/50">Proof</div><div className="font-semibold">Before print</div></div>
          </div>
        </div>

        <div>
          {p.bestseller && <span className="chip mb-3 bg-pop-lime">Bestseller</span>}
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{p.name}</h1>
          <p className="mt-2 font-serif text-2xl italic text-ink/70">{p.tagline}</p>
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{inr(unitPrice)}</span>
            {p.mrp > unitPrice && <span className="text-ink/40 line-through">{inr(p.mrp)}</span>}
            {p.mrp > unitPrice && <span className="rounded-md bg-pop-lime px-2 py-0.5 text-xs font-bold">{Math.round((1 - unitPrice / p.mrp) * 100)}% off</span>}
            <span className="text-sm text-ink/50">{p.unit}</span>
          </div>
          <p className="mt-4 text-ink/70">{p.description}</p>

          <div className="mt-8 space-y-6 border-t-2 border-ink pt-6">
            {p.variants?.length > 0 && (
              <div>
                <span className="label">Size / pack</span>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {p.variants.map((vv, i) => (
                    <button key={i} onClick={() => setVariant(i)}
                      className={cn('rounded-xl border-2 p-3 text-left transition', variant === i ? 'border-ink bg-pop-lime shadow-pop-sm' : 'border-ink/15 bg-white hover:border-ink')}>
                      <div className="text-sm font-semibold">{vv.label}</div>
                      <div className="text-sm text-ink/60">{inr(vv.price)}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(p.fields || []).map((f) => (
              <div key={f.key}>
                <span className="label">{f.label}{f.required && <span className="text-red-500"> *</span>}</span>
                <CustomField field={f} value={vals[f.key]} onChange={(val) => { setVals((s) => ({ ...s, [f.key]: val })); setErrors((e) => ({ ...e, [f.key]: undefined })) }} />
                {errors[f.key] && <span className="mt-1 block text-xs font-semibold text-red-600">{errors[f.key]}</span>}
              </div>
            ))}

            <div>
              <span className="label">Anything else for our designer?</span>
              <textarea rows={2} className="input" placeholder="Colours, fonts, vibe, deadline…" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div>
                <span className="label">Quantity {min > 1 && <span className="normal-case tracking-normal text-ink/50">(min {min})</span>}</span>
                <div className="inline-flex items-center rounded-full border-2 border-ink bg-white">
                  <button onClick={() => setQty((q) => Math.max(min, q - step))} className="grid h-10 w-10 place-items-center"><Minus className="h-4 w-4" /></button>
                  <input value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))} onBlur={() => setQty((q) => Math.max(min, q))}
                    className="w-12 bg-transparent text-center font-semibold outline-none" />
                  <button onClick={() => setQty((q) => q + step)} className="grid h-10 w-10 place-items-center"><Plus className="h-4 w-4" /></button>
                </div>
              </div>
              <div className="ml-auto text-right">
                <div className="text-xs text-ink/50">Total</div>
                <div className="text-2xl font-bold">{inr(total)}</div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button onClick={() => addToCart(false)} className="btn-light py-3.5 text-base"><ShoppingBag className="h-4 w-4" /> Add to cart</button>
              <button onClick={() => addToCart(true)} className="btn-primary py-3.5 text-base"><Zap className="h-4 w-4" /> Buy now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
