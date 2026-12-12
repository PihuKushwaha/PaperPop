import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { CATEGORIES } from '../config/brand'
import { useProducts } from '../lib/hooks'
import { ProductCard, Empty } from '../components/ui'
import { cn, priceFrom } from '../lib/utils'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('c') || 'all'
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('popular')
  const { products } = useProducts()
  const current = CATEGORIES.find((c) => c.id === cat)

  const list = useMemo(() => {
    let l = (products || []).filter((p) => cat === 'all' || p.category === cat)
    if (q) l = l.filter((p) => (p.name + p.tagline + p.description).toLowerCase().includes(q.toLowerCase()))
    if (sort === 'low') l = [...l].sort((a, b) => priceFrom(a) - priceFrom(b))
    if (sort === 'high') l = [...l].sort((a, b) => priceFrom(b) - priceFrom(a))
    if (sort === 'popular') l = [...l].sort((a, b) => (b.bestseller ? 1 : 0) - (a.bestseller ? 1 : 0))
    return l
  }, [products, cat, q, sort])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="kicker">Shop</div>
      <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
        {current ? current.name : <>Everything <span className="font-serif font-normal italic">printable.</span></>}
      </h1>
      {current && <p className="mt-2 text-ink/60">{current.blurb}</p>}

      <div className="sticky top-16 z-30 -mx-4 mt-8 border-y-2 border-ink bg-paper/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border-2 sm:px-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {[{ id: 'all', short: 'All' }, ...CATEGORIES].map((c) => (
              <button key={c.id} onClick={() => setParams(c.id === 'all' ? {} : { c: c.id })}
                className={cn('chip shrink-0 px-4 py-1.5 text-sm transition', cat === c.id ? 'bg-ink text-paper' : 'hover:bg-ink/5')}>
                {c.short}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="relative flex-1 lg:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search magazines, stickers…" className="input py-2 pl-9" />
            </div>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input w-auto py-2">
              <option value="popular">Popular</option>
              <option value="low">Price: low → high</option>
              <option value="high">Price: high → low</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {!products ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{Array(8).fill(0).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-ink/5" />)}</div>
        ) : list.length ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <Empty title="Nothing here (yet)" text="Try another category or search term." />
        )}
      </div>
    </div>
  )
}
