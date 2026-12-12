import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, Eye, EyeOff, Download } from 'lucide-react'
import api from '../lib/api'
import { useProducts } from '../lib/hooks'
import { CATEGORIES } from '../config/brand'
import { SEED_PRODUCTS } from '../data/seedProducts'
import { AdminHeader } from './AdminLayout'
import { ProductArt, PageLoader } from '../components/ui'
import { cn, inr, priceFrom } from '../lib/utils'

export default function AdminProducts() {
  const { products, reload } = useProducts({ includeHidden: true })
  const [cat, setCat] = useState('all')
  const [busy, setBusy] = useState(false)

  if (!products) return <PageLoader />
  const list = products.filter((p) => cat === 'all' || p.category === cat)

  async function seed() {
    if (products.length && !window.confirm('This adds/overwrites the 16 starter products (same IDs). Continue?')) return
    setBusy(true)
    try { await api.seedProducts(SEED_PRODUCTS); toast.success('Starter catalog loaded'); reload() }
    catch (e) { toast.error(e.message) } finally { setBusy(false) }
  }
  async function toggle(p) {
    await api.saveProduct({ ...p, active: p.active === false })
    toast.success(p.active === false ? 'Now visible in store' : 'Hidden from store')
    reload()
  }
  async function remove(p) {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return
    await api.deleteProduct(p.id)
    toast.success('Deleted')
    reload()
  }

  return (
    <>
      <AdminHeader title="Products" sub={`${products.length} products · ${products.filter((p) => p.active !== false).length} live`}
        actions={<>
          <button onClick={seed} disabled={busy} className="btn-light"><Download className="h-4 w-4" /> {products.length ? 'Re-load starter catalog' : 'Load starter catalog'}</button>
          <Link to="/admin/products/new" className="btn-primary"><Plus className="h-4 w-4" /> New product</Link>
        </>} />

      <div className="no-scrollbar mb-4 flex gap-2 overflow-x-auto">
        {[{ id: 'all', short: 'All' }, ...CATEGORIES].map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} className={cn('chip shrink-0 px-4 py-1.5 text-sm', cat === c.id && 'bg-ink text-paper')}>{c.short}</button>
        ))}
      </div>

      {!products.length ? (
        <div className="card-pop mx-auto max-w-md p-8 text-center">
          <h3 className="text-lg font-bold">Your store is empty</h3>
          <p className="mt-1 text-sm text-ink/60">Load the 16 starter products (gifts, stickers, wall decor, party) and edit them as you like.</p>
          <button onClick={seed} disabled={busy} className="btn-primary mt-5">Load starter catalog</button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {list.map((p) => (
            <div key={p.id} className={cn('flex items-center gap-3 border-b border-ink/10 p-3 last:border-0', p.active === false && 'opacity-50')}>
              <ProductArt product={p} className="h-12 w-12 shrink-0" iconSize="h-4 w-4" showTag={false} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{p.name}</div>
                <div className="truncate text-xs text-ink/50">{CATEGORIES.find((c) => c.id === p.category)?.short} · {p.paper}</div>
              </div>
              <div className="hidden text-right text-sm sm:block">
                <div className="font-bold">{p.variants?.length > 1 && <span className="text-xs font-normal text-ink/50">from </span>}{inr(priceFrom(p))}</div>
                <div className="text-xs text-ink/50">{p.variants?.length || 0} variants · {p.fields?.length || 0} fields</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => toggle(p)} title={p.active === false ? 'Show' : 'Hide'} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/5">{p.active === false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                <Link to={`/admin/products/${p.id}`} title="Edit" className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/5"><Pencil className="h-4 w-4" /></Link>
                <button onClick={() => remove(p)} title="Delete" className="grid h-9 w-9 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
