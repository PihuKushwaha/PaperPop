import { useCallback, useEffect, useState } from 'react'
import api from './api'

export function useProducts({ includeHidden = false } = {}) {
  const [products, setProducts] = useState(null)
  const reload = useCallback(async () => {
    try {
      const list = await api.listProducts()
      setProducts(includeHidden ? list : list.filter((p) => p.active !== false))
    } catch (e) { console.error(e); setProducts([]) }
  }, [includeHidden])
  useEffect(() => { reload() }, [reload])
  return { products, reload }
}

export function useWatch(watchFn, deps) {
  const [data, setData] = useState(undefined)
  useEffect(() => {
    if (!watchFn) return
    const unsub = watchFn(setData)
    return () => unsub?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return data
}
