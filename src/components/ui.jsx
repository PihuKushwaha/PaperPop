import { Link } from 'react-router-dom'
import {
  BookOpen, Newspaper, Spade, Mail, Sticker, NotebookPen, Bookmark, CalendarCheck, LayoutGrid,
  Clapperboard, Camera, Sparkles, Candy, Ticket, CakeSlice, MessageCircle, Package, Gift, Heart, Star, Image as ImageIcon, PartyPopper,
} from 'lucide-react'
import { BRAND, COLOR_BG, statusOf } from '../config/brand'
import { cn, paperShort, inr, priceFrom } from '../lib/utils'

export const ICONS = {
  BookOpen, Newspaper, Spade, Mail, Sticker, NotebookPen, Bookmark, CalendarCheck, LayoutGrid,
  Clapperboard, Camera, Sparkles, Candy, Ticket, CakeSlice, MessageCircle, Package, Gift, Heart, Star, ImageIcon, PartyPopper,
}

export function Logo({ to = '/', className = '' }) {
  return (
    <Link to={to} className={cn('group flex items-center gap-2 text-xl font-bold tracking-tight', className)}>
      <span className="grid h-9 w-9 -rotate-6 place-items-center rounded-xl border-2 border-ink bg-pop-lime font-serif text-xl italic shadow-pop-sm transition group-hover:rotate-0">
        {BRAND.initial}
      </span>
      <span>{BRAND.name}</span>
    </Link>
  )
}

export function ProductArt({ product, className = '', iconSize = 'h-10 w-10', showTag = true }) {
  const Icon = ICONS[product?.icon] || Package
  return (
    <div className={cn('relative overflow-hidden rounded-xl border-2 border-ink', COLOR_BG[product?.color] || 'bg-pop-lime', className)}>
      {product?.image ? (
        <img src={product.image} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <>
          <div className="bg-dots absolute inset-0 opacity-[0.10]" />
          <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full border-2 border-ink/20" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="-rotate-3 rounded-2xl border-2 border-ink bg-paper p-4 shadow-pop transition duration-300 group-hover:rotate-3 group-hover:scale-105">
              <Icon className={iconSize} strokeWidth={1.6} />
            </div>
          </div>
        </>
      )}
      {showTag && product?.paper && (
        <span className="absolute left-2.5 top-2.5 rounded-full border-2 border-ink bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold uppercase">
          {paperShort(product.paper)}
        </span>
      )}
    </div>
  )
}

export function ProductCard({ product }) {
  const from = priceFrom(product)
  return (
    <Link to={`/p/${product.id}`} className="group card flex flex-col p-2.5 transition hover:-translate-y-1 hover:shadow-pop">
      <div className="relative">
        <ProductArt product={product} className="aspect-[4/3]" />
        {product.bestseller && (
          <span className="absolute right-2.5 top-2.5 rotate-3 rounded-md border-2 border-ink bg-ink px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-pop-lime">
            Bestseller
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-3">
        <h3 className="font-semibold leading-snug">{product.name}</h3>
        <p className="mt-1 line-clamp-1 text-sm text-ink/55">{product.tagline}</p>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold">
              {product.variants?.length > 1 && <span className="mr-1 text-xs font-medium text-ink/50">from</span>}
              {inr(from)}
            </span>
            {product.mrp > from && <span className="text-xs text-ink/40 line-through">{inr(product.mrp)}</span>}
          </div>
          {product.minQty > 1 && <span className="text-[11px] text-ink/50">{product.unit}</span>}
        </div>
      </div>
    </Link>
  )
}

export function StatusBadge({ status, customer = false, className = '' }) {
  const s = statusOf(status)
  return (
    <span className={cn('chip whitespace-nowrap', className)}>
      <span className={cn('h-2 w-2 rounded-full border border-ink', s.dot)} />
      {customer ? s.customer : s.label}
    </span>
  )
}

export function Spinner({ className = '' }) {
  return <div className={cn('h-6 w-6 animate-spin rounded-full border-2 border-ink border-t-transparent', className)} />
}

export function PageLoader() {
  return <div className="grid min-h-[50vh] place-items-center"><Spinner /></div>
}

export function Empty({ title, text, action }) {
  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <div className="mx-auto mb-4 grid h-14 w-14 rotate-6 place-items-center rounded-2xl border-2 border-ink bg-pop-yellow shadow-pop-sm">
        <Package className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="mt-1 text-sm text-ink/60">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function Field({ label, children, hint, className = '' }) {
  return (
    <label className={cn('block', className)}>
      {label && <span className="label">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/50">{hint}</span>}
    </label>
  )
}
