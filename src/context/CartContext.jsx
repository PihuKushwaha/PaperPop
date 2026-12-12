import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { rand } from '../lib/utils'

const CartCtx = createContext(null)
const KEY = 'pp_cart'

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
  })

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)) } catch { /* storage full */ }
  }, [items])

  const api = useMemo(() => ({
    items,
    count: items.reduce((n, i) => n + (i.minQty > 1 ? 1 : i.qty), 0),
    subtotal: items.reduce((s, i) => s + i.unitPrice * i.qty, 0),
    add: (item) => setItems((l) => [...l, { ...item, key: rand(8) }]),
    setQty: (key, qty) => setItems((l) => l.map((i) => (i.key === key ? { ...i, qty: Math.max(i.minQty || 1, qty) } : i))),
    remove: (key) => setItems((l) => l.filter((i) => i.key !== key)),
    clear: () => setItems([]),
  }), [items])

  return <CartCtx.Provider value={api}>{children}</CartCtx.Provider>
}

export const useCart = () => useContext(CartCtx)
