import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ShoppingBag, User, Menu, X, LayoutDashboard, Instagram, MessageCircle, Mail, ArrowUpRight } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { BRAND, CATEGORIES } from '../config/brand'
import { DEMO } from '../lib/api'
import { cn, waLink } from '../lib/utils'
import { Logo } from './ui'

function Navbar() {
  const { user, isTeam } = useAuth()
  const { count } = useCart()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { setOpen(false) }, [loc.pathname, loc.search])

  const links = [{ to: '/shop', label: 'Shop all' }, ...CATEGORIES.map((c) => ({ to: `/shop?c=${c.id}`, label: c.short }))]
  const isActive = (to) => loc.pathname + loc.search === to

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to}
              className={cn('rounded-full px-3.5 py-1.5 text-sm font-medium transition hover:bg-ink/5', isActive(l.to) && 'bg-ink text-paper hover:bg-ink')}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1.5">
          {isTeam && (
            <Link to="/admin" className="btn-light btn-sm hidden sm:inline-flex"><LayoutDashboard className="h-4 w-4" /> Studio HQ</Link>
          )}
          <Link to={user ? '/orders' : '/login'} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-ink/5" aria-label="Account">
            <User className="h-5 w-5" />
          </Link>
          <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-white shadow-pop-sm transition hover:-translate-y-0.5" aria-label="Cart">
            <ShoppingBag className="h-[18px] w-[18px]" />
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full border-2 border-ink bg-pop-pink px-1 text-[10px] font-bold">{count}</span>
            )}
          </Link>
          <button onClick={() => setOpen((o) => !o)} className="grid h-10 w-10 place-items-center md:hidden" aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t-2 border-ink bg-paper px-4 pb-5 pt-3 md:hidden">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="block border-b border-ink/10 py-3 text-lg font-semibold">{l.label}</Link>
          ))}
          <Link to="/orders" className="block border-b border-ink/10 py-3 text-lg font-semibold">My orders</Link>
          {isTeam && <Link to="/admin" className="btn-dark mt-4 w-full">Open Studio HQ</Link>}
        </div>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-24 border-t-2 border-ink bg-ink text-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="text-3xl font-bold tracking-tight">{BRAND.name}<span className="text-pop-lime">.</span></div>
          <p className="mt-2 max-w-xs font-serif text-2xl italic text-paper/70">{BRAND.tagline}</p>
          <p className="mt-4 text-sm text-paper/50">Small studio. Real people. Every order is designed, proofed and printed by hand in {BRAND.city}.</p>
        </div>
        <div>
          <div className="kicker mb-3 text-paper/40">Shop</div>
          {CATEGORIES.map((c) => <Link key={c.id} to={`/shop?c=${c.id}`} className="block py-1 text-sm text-paper/80 hover:text-pop-lime">{c.name}</Link>)}
        </div>
        <div>
          <div className="kicker mb-3 text-paper/40">Help</div>
          <Link to="/orders" className="block py-1 text-sm text-paper/80 hover:text-pop-lime">Track my order</Link>
          <a href="/#faq" className="block py-1 text-sm text-paper/80 hover:text-pop-lime">FAQ</a>
          <a href={waLink(BRAND.whatsapp, 'Hi! I have a bulk / custom order query')} target="_blank" rel="noreferrer" className="block py-1 text-sm text-paper/80 hover:text-pop-lime">Bulk orders</a>
        </div>
        <div>
          <div className="kicker mb-3 text-paper/40">Say hi</div>
          <a href={waLink(BRAND.whatsapp, 'Hi!')} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-1 text-sm text-paper/80 hover:text-pop-lime"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
          <a href={`https://instagram.com/${BRAND.instagram}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-1 text-sm text-paper/80 hover:text-pop-lime"><Instagram className="h-4 w-4" /> @{BRAND.instagram}</a>
          <a href={`mailto:${BRAND.email}`} className="flex items-center gap-2 py-1 text-sm text-paper/80 hover:text-pop-lime"><Mail className="h-4 w-4" /> {BRAND.email}</a>
        </div>
      </div>
      <div className="border-t border-paper/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-paper/40 sm:px-6">
          <span>© {new Date().getFullYear()} {BRAND.name}. Made with paper & caffeine.</span>
          <span className="font-mono">v1.0</span>
        </div>
      </div>
    </footer>
  )
}

export default function SiteLayout() {
  const loc = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  return (
    <div className="flex min-h-screen flex-col">
      {DEMO && (
        <div className="border-b-2 border-ink bg-pop-yellow px-4 py-1.5 text-center text-xs font-medium">
          Demo mode — data is saved in this browser only. Add Firebase keys in <code className="font-mono">.env</code> to go live.
          <Link to="/login" className="ml-2 inline-flex items-center font-bold underline">Try owner login <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
      )}
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  )
}
