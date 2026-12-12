export const cn = (...a) => a.filter(Boolean).join(' ')

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN')

export const slugify = (s = '') =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40)

export const rand = (n = 6) => Math.random().toString(36).slice(2, 2 + n)

export const orderCode = () =>
  'PP-' + Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('')

export const sortByDate = (list) => [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))

export const sortProducts = (list) => [...list].sort((a, b) => (a.sort ?? 999) - (b.sort ?? 999))

export const priceFrom = (p) =>
  p?.variants?.length ? Math.min(...p.variants.map((v) => Number(v.price) || 0)) : Number(p?.price) || 0

export const paperShort = (paper = '') => {
  const m = paper.match(/\d+(?:\s?[–-]\s?\d+)?\s?GSM/i)
  return m ? m[0].replace(/\s/g, '') : paper.split(' ').slice(0, 2).join(' ')
}

export function timeAgo(ts) {
  if (!ts) return ''
  const s = Math.floor((Date.now() - ts) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`
  return fmtDate(ts)
}

export const fmtDate = (ts, withTime = false) =>
  ts
    ? new Date(ts).toLocaleString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
        ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
      })
    : ''

export const isImage = (f) => (f?.type || '').startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(f?.name || '') || (f?.url || '').startsWith('data:image')

export const waLink = (number, text) =>
  `https://wa.me/${String(number).replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

// Downscale an image (used in demo mode so localStorage doesn't explode)
export function compressImage(file, max = 1000, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', quality))
    }
    img.onerror = reject
    img.src = url
  })
}
