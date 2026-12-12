import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, Plus, Trash2, Upload, X } from 'lucide-react'
import api from '../lib/api'
import { CATEGORIES, COLOR_OPTIONS, COLOR_BG } from '../config/brand'
import { AdminHeader } from './AdminLayout'
import { ProductArt, PageLoader, Field, ICONS } from '../components/ui'
import { cn, slugify } from '../lib/utils'

const BLANK = {
  name: '', tagline: '', description: '', category: 'gifting', paper: '', turnaround: '2–3 days',
  price: 199, mrp: 0, minQty: 1, unit: 'per piece', icon: 'Gift', color: 'lime', image: '',
  bestseller: false, active: true, sort: 100, variants: [], fields: [],
}
const FIELD_TYPES = [['text', 'Short text'], ['textarea', 'Long text'], ['select', 'Choice chips'], ['date', 'Date'], ['photos', 'Photo upload']]

export default function ProductEditor() {
  const { id } = useParams()
  const isNew = !id
  const nav = useNavigate()
  const [p, setP] = useState(isNew ? BLANK : null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { if (!isNew) api.getProduct(id).then((x) => setP(x ? { ...BLANK, ...x } : BLANK)) }, [id, isNew])
  if (!p) return <PageLoader />

  const set = (k, v) => setP((s) => ({ ...s, [k]: v }))
  const setVariant = (i, k, v) => set('variants', p.variants.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const setFieldRow = (i, patch) => set('fields', p.fields.map((x, j) => (j === i ? { ...x, ...patch } : x)))

  async function uploadImage(e) {
    const f = e.target.files?.[0]; e.target.value = ''
    if (!f) return
    try { const up = await api.uploadFile(f, 'products'); set('image', up.url); toast.success('Image uploaded') } catch (err) { toast.error(err.message) }
  }

  async function save(e) {
    e.preventDefault()
    if (!p.name.trim()) return toast.error('Name is required')
    setSaving(true)
    try {
      const clean = {
        ...p,
        price: Number(p.price) || 0, mrp: Number(p.mrp) || 0, minQty: Math.max(1, Number(p.minQty) || 1), sort: Number(p.sort) || 100,
        variants: p.variants.filter((v) => v.label).map((v) => ({ label: v.label, price: Number(v.price) || 0 })),
        fields: p.fields.filter((f) => f.label).map((f) => ({
          key: f.key || slugify(f.label) || 'field', label: f.label, type: f.type, required: !!f.required,
          placeholder: f.placeholder || '',
          ...(f.type === 'select' ? { options: (Array.isArray(f.options) ? f.options : String(f.options || '').split(',')).map((o) => o.trim()).filter(Boolean) } : {}),
          ...(f.type === 'photos' ? { max: Number(f.max) || 10 } : {}),
        })),
      }
      if (isNew) delete clean.id
      const pid = await api.saveProduct(clean)
      toast.success('Saved')
      nav(isNew ? `/admin/products/${pid}` : '/admin/products', { replace: isNew })
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  return (
    <form onSubmit={save}>
      <Link to="/admin/products" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/60 hover:text-ink"><ArrowLeft className="h-4 w-4" /> Products</Link>
      <div className="mt-3">
        <AdminHeader title={isNew ? 'New product' : 'Edit product'} sub={!isNew && <span className="font-mono">{id}</span>}
          actions={<>
            {!isNew && <Link to={`/p/${id}`} target="_blank" className="btn-light">Preview</Link>}
            <button disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save product'}</button>
          </>} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="card space-y-4 p-5">
            <h2 className="font-bold">Basics</h2>
            <Field label="Name"><input className="input" value={p.name} onChange={(e) => set('name', e.target.value)} /></Field>
            <Field label="Tagline (one fun line)"><input className="input" value={p.tagline} onChange={(e) => set('tagline', e.target.value)} /></Field>
            <Field label="Description"><textarea rows={3} className="input" value={p.description} onChange={(e) => set('description', e.target.value)} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <select className="input" value={p.category} onChange={(e) => set('category', e.target.value)}>
                  {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Paper / material"><input className="input" placeholder="e.g. 300 GSM Matte Cardstock" value={p.paper} onChange={(e) => set('paper', e.target.value)} /></Field>
              <Field label="Turnaround"><input className="input" value={p.turnaround} onChange={(e) => set('turnaround', e.target.value)} /></Field>
              <Field label="Sort order" hint="Lower shows first"><input type="number" className="input" value={p.sort} onChange={(e) => set('sort', e.target.value)} /></Field>
            </div>
          </section>

          <section className="card space-y-4 p-5">
            <h2 className="font-bold">Pricing</h2>
            <div className="grid gap-4 sm:grid-cols-4">
              <Field label="Base price ₹" hint="Used if no variants"><input type="number" className="input" value={p.price} onChange={(e) => set('price', e.target.value)} /></Field>
              <Field label="MRP ₹ (strike)"><input type="number" className="input" value={p.mrp} onChange={(e) => set('mrp', e.target.value)} /></Field>
              <Field label="Min qty"><input type="number" className="input" value={p.minQty} onChange={(e) => set('minQty', e.target.value)} /></Field>
              <Field label="Unit label"><input className="input" value={p.unit} onChange={(e) => set('unit', e.target.value)} /></Field>
            </div>
            <div>
              <span className="label">Variants (sizes / packs)</span>
              <div className="space-y-2">
                {p.variants.map((v, i) => (
                  <div key={i} className="flex gap-2">
                    <input className="input" placeholder="Label e.g. Pack of 25" value={v.label} onChange={(e) => setVariant(i, 'label', e.target.value)} />
                    <input type="number" className="input w-32" placeholder="₹" value={v.price} onChange={(e) => setVariant(i, 'price', e.target.value)} />
                    <button type="button" onClick={() => set('variants', p.variants.filter((_, j) => j !== i))} className="px-2 text-ink/40 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => set('variants', [...p.variants, { label: '', price: '' }])} className="btn-light btn-sm mt-2"><Plus className="h-3.5 w-3.5" /> Add variant</button>
            </div>
          </section>

          <section className="card space-y-3 p-5">
            <div>
              <h2 className="font-bold">Customisation form</h2>
              <p className="text-sm text-ink/55">What the customer fills in on the product page.</p>
            </div>
            {p.fields.map((f, i) => (
              <div key={i} className="rounded-xl border-2 border-ink/10 p-3">
                <div className="grid gap-2 sm:grid-cols-[1fr_160px_auto]">
                  <input className="input" placeholder="Question / label" value={f.label} onChange={(e) => setFieldRow(i, { label: e.target.value, key: f.key || '' })} />
                  <select className="input" value={f.type} onChange={(e) => setFieldRow(i, { type: e.target.value })}>
                    {FIELD_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-sm"><input type="checkbox" checked={!!f.required} onChange={(e) => setFieldRow(i, { required: e.target.checked })} /> Required</label>
                    <button type="button" onClick={() => set('fields', p.fields.filter((_, j) => j !== i))} className="text-ink/40 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                {f.type === 'select' && (
                  <input className="input mt-2" placeholder="Options, comma separated" value={Array.isArray(f.options) ? f.options.join(', ') : f.options || ''} onChange={(e) => setFieldRow(i, { options: e.target.value })} />
                )}
                {f.type === 'photos' && (
                  <input type="number" className="input mt-2 w-40" placeholder="Max photos" value={f.max || 10} onChange={(e) => setFieldRow(i, { max: e.target.value })} />
                )}
                {['text', 'textarea'].includes(f.type) && (
                  <input className="input mt-2" placeholder="Placeholder (optional)" value={f.placeholder || ''} onChange={(e) => setFieldRow(i, { placeholder: e.target.value })} />
                )}
              </div>
            ))}
            <button type="button" onClick={() => set('fields', [...p.fields, { key: '', label: '', type: 'text', required: false }])} className="btn-light btn-sm"><Plus className="h-3.5 w-3.5" /> Add field</button>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card space-y-4 p-5">
            <h2 className="font-bold">Look</h2>
            <ProductArt product={p} className="aspect-square" />
            <div className="flex flex-wrap gap-2">
              <label className="btn-light btn-sm cursor-pointer"><Upload className="h-3.5 w-3.5" /> Upload photo<input type="file" accept="image/*" onChange={uploadImage} className="hidden" /></label>
              {p.image && <button type="button" onClick={() => set('image', '')} className="btn-ghost btn-sm"><X className="h-3.5 w-3.5" /> Remove photo</button>}
            </div>
            <div>
              <span className="label">Card colour</span>
              <div className="flex gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button type="button" key={c} onClick={() => set('color', c)} className={cn('h-8 w-8 rounded-full border-2 border-ink', COLOR_BG[c], p.color === c && 'ring-2 ring-ink ring-offset-2')} />
                ))}
              </div>
            </div>
            <div>
              <span className="label">Icon (when no photo)</span>
              <div className="grid grid-cols-7 gap-1.5">
                {Object.entries(ICONS).map(([name, Icon]) => (
                  <button type="button" key={name} onClick={() => set('icon', name)} title={name}
                    className={cn('grid aspect-square place-items-center rounded-lg border-2', p.icon === name ? 'border-ink bg-pop-lime' : 'border-transparent hover:bg-ink/5')}>
                    <Icon className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          </section>
          <section className="card space-y-3 p-5">
            <h2 className="font-bold">Visibility</h2>
            <label className="flex items-center justify-between text-sm font-medium">Visible in store <input type="checkbox" checked={p.active !== false} onChange={(e) => set('active', e.target.checked)} className="h-5 w-5 accent-ink" /></label>
            <label className="flex items-center justify-between text-sm font-medium">Bestseller badge <input type="checkbox" checked={!!p.bestseller} onChange={(e) => set('bestseller', e.target.checked)} className="h-5 w-5 accent-ink" /></label>
          </section>
        </aside>
      </div>
    </form>
  )
}
