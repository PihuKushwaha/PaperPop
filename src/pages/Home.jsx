import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MousePointerClick, Upload, BadgeCheck, Truck, Plus, Minus, MessageCircle, Sparkles, Layers, MapPin } from 'lucide-react'
import { BRAND, CATEGORIES, COLOR_BG } from '../config/brand'
import { useProducts } from '../lib/hooks'
import { ProductArt, ProductCard, ICONS } from '../components/ui'
import { cn, waLink } from '../lib/utils'

const CAT_ICON = { gifting: 'Gift', stickers: 'Sticker', wall: 'ImageIcon', party: 'PartyPopper' }

const MARQUEE = ['Custom magazines', 'Die-cut stickers', 'Polaroid prints', '52 reasons decks', 'Wall collage kits', 'Ticket invites', 'Open-when letters', 'Farewell wrappers']

const FAQ = [
  ['How does customisation work?', 'Pick a product, fill in names / dates / notes and upload your photos. Our designer makes it, sends you a digital proof, and we print only after you approve.'],
  ['How long does it take?', 'Most orders are ready in 1–4 days (shown on every product). Party and bulk orders — message us early so we can plan.'],
  ['Can I make changes after ordering?', 'Yes. When the proof arrives you can approve it or request changes right from your order page.'],
  ['How do I pay?', 'UPI (scan & pay, then share the UTR) or cash on delivery. We confirm payments manually within a few hours.'],
  ['Do you do bulk / school orders?', `Totally — farewells, fests, birthday return gifts. WhatsApp us and we’ll quote a bulk price.`],
  ['What about my photos?', 'Your photos are used only to make your order, visible only to our team, and never posted without your permission.'],
]

function Hero({ products }) {
  const pick = (id) => products?.find((p) => p.id === id)
  const floats = [
    { p: pick('custom-magazine'), cls: 'left-0 top-6 -rotate-6 w-44 sm:w-52' },
    { p: pick('polaroid-prints'), cls: 'right-2 top-0 rotate-6 w-40 sm:w-48 [animation-delay:1.5s]' },
    { p: pick('sticker-pack'), cls: 'left-10 bottom-2 rotate-3 w-40 sm:w-48 [animation-delay:3s]' },
    { p: pick('ticket-invites'), cls: 'right-6 bottom-10 -rotate-3 w-36 sm:w-44 [animation-delay:.8s]' },
  ]
  return (
    <section className="relative overflow-hidden border-b-2 border-ink">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-[0.06]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="chip bg-pop-lime"><Sparkles className="h-3.5 w-3.5" /> Made-to-order print studio</span>
          <h1 className="mt-6 text-[2.75rem] font-bold leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            Print your <span className="font-serif font-normal italic">feelings.</span>
            <br />
            We&rsquo;ll handle <span className="relative inline-block">
              the rest
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" preserveAspectRatio="none"><path d="M2 8 Q50 2 100 7 T198 5" fill="none" stroke="#FF9ACD" strokeWidth="5" strokeLinecap="round" /></svg>
            </span>.
          </h1>
          <p className="mt-6 max-w-lg text-lg text-ink/65">
            Custom magazines, sticker packs, wall collages & party paper — designed around your photos and inside jokes,
            proofed before printing, delivered to your door.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop" className="btn-primary px-7 py-3.5 text-base">Start creating <ArrowRight className="h-4 w-4" /></Link>
            <a href="#how" className="btn-light px-7 py-3.5 text-base">How it works</a>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {[['Proof', 'before every print'], ['1–4 days', 'turnaround'], ['16+', 'customisable products']].map(([a, b]) => (
              <div key={a}><div className="text-xl font-bold">{a}</div><div className="text-ink/55">{b}</div></div>
            ))}
          </div>
        </div>

        <div className="relative mx-auto hidden h-[440px] w-full max-w-[480px] sm:block">
          <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pop-lime/60 blur-3xl" />
          {floats.map(({ p, cls }, i) => p && (
            <Link key={i} to={`/p/${p.id}`} className={cn('group absolute animate-floaty', cls)}>
              <div className="card-pop p-2 transition hover:rotate-0">
                <ProductArt product={p} className="aspect-square" showTag={false} />
                <div className="px-1 pb-0.5 pt-2 text-xs font-semibold leading-tight">{p.name.split('—')[0]}</div>
              </div>
            </Link>
          ))}
          <div className="absolute left-1/2 top-1/2 grid h-28 w-28 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink bg-ink text-paper shadow-pop">
            <svg viewBox="0 0 100 100" className="absolute inset-0 animate-spinslow">
              <defs><path id="c" d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" /></defs>
              <text fontSize="10.5" fill="#F5F1E8" letterSpacing="2.4" fontFamily="JetBrains Mono"><textPath href="#c">100% CUSTOM • 100% YOU • </textPath></text>
            </svg>
            <span className="font-serif text-3xl italic text-pop-lime">{BRAND.initial}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

function Marquee() {
  const row = [...MARQUEE, ...MARQUEE]
  return (
    <div className="overflow-hidden border-b-2 border-ink bg-ink py-3 text-paper">
      <div className="flex w-max animate-marquee gap-8 whitespace-nowrap">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-8 text-sm font-semibold uppercase tracking-widest">
            {t} <span className="text-pop-lime">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function SectionHead({ kicker, title, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="kicker">{kicker}</div>
        <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export default function Home() {
  const { products } = useProducts()
  const best = (products || []).filter((p) => p.bestseller).slice(0, 8)
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <>
      <Hero products={products} />
      <Marquee />

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <SectionHead kicker="01 — Browse" title={<>Pick your <span className="font-serif font-normal italic">era.</span></>} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c, i) => {
            const Icon = ICONS[CAT_ICON[c.id]]
            const n = (products || []).filter((p) => p.category === c.id).length
            return (
              <Link key={c.id} to={`/shop?c=${c.id}`}
                className={cn('group relative flex min-h-[220px] flex-col justify-between overflow-hidden rounded-2xl border-2 border-ink p-5 transition hover:-translate-y-1 hover:shadow-pop', COLOR_BG[c.color])}>
                <div className="bg-dots absolute inset-0 opacity-[0.08]" />
                <div className="relative flex items-start justify-between">
                  <span className="font-mono text-xs font-semibold">0{i + 1}</span>
                  <span className="grid h-12 w-12 rotate-6 place-items-center rounded-xl border-2 border-ink bg-paper transition group-hover:rotate-0"><Icon className="h-6 w-6" /></span>
                </div>
                <div className="relative">
                  <h3 className="text-xl font-bold leading-tight">{c.name}</h3>
                  <p className="mt-1 text-sm text-ink/70">{c.blurb}</p>
                  <div className="mt-4 flex items-center justify-between text-sm font-semibold">
                    <span>{n} products</span>
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <SectionHead kicker="02 — Trending" title="What everyone's ordering"
          action={<Link to="/shop" className="btn-light">View all <ArrowRight className="h-4 w-4" /></Link>} />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {(products ? best : Array(4).fill(null)).map((p, i) =>
            p ? <ProductCard key={p.id} product={p} /> : <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-ink/5" />)}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-24 sm:px-6">
        <div className="card-pop overflow-hidden">
          <div className="grid lg:grid-cols-[1fr_2fr]">
            <div className="border-b-2 border-ink bg-ink p-8 text-paper lg:border-b-0 lg:border-r-2">
              <div className="kicker text-paper/50">03 — Process</div>
              <h2 className="mt-3 text-4xl font-bold leading-tight">From camera roll to <span className="font-serif font-normal italic text-pop-lime">real paper.</span></h2>
              <p className="mt-4 text-paper/60">No surprises. You see the design before a single sheet hits the printer.</p>
            </div>
            <div className="grid sm:grid-cols-2">
              {[
                [MousePointerClick, 'Pick', 'Choose a product and size.'],
                [Upload, 'Personalise', 'Add names, dates, notes and upload your photos.'],
                [BadgeCheck, 'Approve the proof', 'We send a digital preview. Approve or ask for tweaks.'],
                [Truck, 'Printed & delivered', 'Printed on the right paper, packed with love, delivered.'],
              ].map(([Icon, t, d], i) => (
                <div key={t} className={cn('p-7', i % 2 === 0 && 'sm:border-r-2 sm:border-ink', i < 2 && 'border-b-2 border-ink', i === 2 && 'border-b-2 border-ink sm:border-b-0')}>
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-pop-lime"><Icon className="h-5 w-5" /></span>
                    <span className="font-mono text-xs text-ink/50">STEP 0{i + 1}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold">{t}</h3>
                  <p className="mt-1 text-sm text-ink/60">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Why us */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            [Layers, 'pink', 'The right paper, always', 'Glossy art paper for magazines, 350 GSM board for props, real vinyl for stickers. Listed on every product.'],
            [BadgeCheck, 'lime', 'Proof before print', 'Nothing gets printed until you say "yes, that’s the one".'],
            [MapPin, 'blue', 'Small team, real humans', `A designer, an editor and a print nerd in ${BRAND.city}. You can literally WhatsApp us.`],
          ].map(([Icon, c, t, d]) => (
            <div key={t} className="card p-6">
              <span className={cn('grid h-11 w-11 place-items-center rounded-xl border-2 border-ink', COLOR_BG[c])}><Icon className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-bold">{t}</h3>
              <p className="mt-1 text-sm text-ink/60">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto grid max-w-7xl scroll-mt-24 gap-10 px-4 pt-24 sm:px-6 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <div className="kicker">04 — FAQ</div>
          <h2 className="mt-2 text-4xl font-bold tracking-tight">Questions? <span className="font-serif font-normal italic">Valid.</span></h2>
          <p className="mt-3 text-ink/60">Still confused? We reply fast on WhatsApp.</p>
          <a href={waLink(BRAND.whatsapp, 'Hi! I had a question')} target="_blank" rel="noreferrer" className="btn-dark mt-6"><MessageCircle className="h-4 w-4" /> Chat with us</a>
        </div>
        <div className="divide-y-2 divide-ink overflow-hidden rounded-2xl border-2 border-ink bg-white">
          {FAQ.map(([q, a], i) => (
            <button key={q} onClick={() => setOpenFaq(openFaq === i ? -1 : i)} className="block w-full px-6 py-5 text-left">
              <div className="flex items-center justify-between gap-4 font-semibold">
                {q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-ink">{openFaq === i ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}</span>
              </div>
              {openFaq === i && <p className="mt-3 pr-10 text-sm text-ink/65">{a}</p>}
            </button>
          ))}
        </div>
      </section>

      {/* Bulk CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-24 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl border-2 border-ink bg-pop-pink p-8 shadow-pop-lg sm:p-12">
          <div className="bg-dots absolute inset-0 opacity-[0.08]" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-5xl">Farewell? Fest? <span className="font-serif font-normal italic">Whole class?</span></h2>
              <p className="mt-3 max-w-xl text-ink/70">Bulk orders for schools, clubs and parties get special pricing and a dedicated designer.</p>
            </div>
            <a href={waLink(BRAND.whatsapp, 'Hi! I want a bulk quote for ')} target="_blank" rel="noreferrer" className="btn-dark shrink-0 px-7 py-3.5 text-base">
              Get a bulk quote <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
