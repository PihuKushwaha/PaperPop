// ✏️ Change everything about your brand from this one file.
export const BRAND = {
  name: 'PaperPop',
  initial: 'P',
  tagline: 'printed feelings, delivered.',
  city: 'Your City',
  whatsapp: '919999999999', // country code + number, no "+"
  instagram: 'paperpop.studio',
  email: 'hello@paperpop.in',
  upiId: 'yourname@okaxis',
  upiName: 'PaperPop',
  deliveryFee: 49,
  freeDeliveryAbove: 499,
  pickupAddress: 'Pickup point address goes here',
}

export const CATEGORIES = [
  { id: 'gifting', name: 'Gifting & Keepsakes', short: 'Gifts', color: 'pink', blurb: 'Feelings, but make it printed.' },
  { id: 'stickers', name: 'Stickers & Stationery', short: 'Stickers', color: 'lime', blurb: 'Slap it on everything.' },
  { id: 'wall', name: 'Wall Decor & Posters', short: 'Wall', color: 'blue', blurb: 'Room glow-up, zero frames.' },
  { id: 'party', name: 'Party & Event Paper', short: 'Party', color: 'orange', blurb: 'Farewells, birthdays, house parties.' },
]

// Order pipeline (order matters — it is the production flow)
export const STATUSES = [
  { id: 'placed', label: 'Placed', customer: 'Order placed', dot: 'bg-pop-yellow' },
  { id: 'confirmed', label: 'Confirmed', customer: 'Confirmed', dot: 'bg-pop-blue' },
  { id: 'designing', label: 'Designing', customer: 'Being designed', dot: 'bg-pop-lilac' },
  { id: 'proof_sent', label: 'Proof sent', customer: 'Proof ready for you', dot: 'bg-pop-pink' },
  { id: 'printing', label: 'Printing', customer: 'Printing', dot: 'bg-pop-orange' },
  { id: 'ready', label: 'Ready / packed', customer: 'Packed', dot: 'bg-pop-lime' },
  { id: 'out_for_delivery', label: 'Out for delivery', customer: 'On the way', dot: 'bg-pop-blue' },
  { id: 'delivered', label: 'Delivered', customer: 'Delivered', dot: 'bg-emerald-400' },
  { id: 'cancelled', label: 'Cancelled', customer: 'Cancelled', dot: 'bg-red-400' },
]
export const FLOW = STATUSES.filter((s) => s.id !== 'cancelled').map((s) => s.id)
export const statusOf = (id) => STATUSES.find((s) => s.id === id) || STATUSES[0]

export const ROLES = [
  { id: 'owner', label: 'Owner', desc: 'Everything incl. team & products' },
  { id: 'designer', label: 'Designer', desc: 'Designs, proofs' },
  { id: 'editor', label: 'Editor', desc: 'Photo edits, layouts' },
  { id: 'printer', label: 'Print & pack', desc: 'Printing, packing, delivery' },
]

// Literal class names so Tailwind keeps them
export const COLOR_BG = {
  lime: 'bg-pop-lime', pink: 'bg-pop-pink', blue: 'bg-pop-blue',
  orange: 'bg-pop-orange', lilac: 'bg-pop-lilac', yellow: 'bg-pop-yellow',
}
export const COLOR_OPTIONS = Object.keys(COLOR_BG)
