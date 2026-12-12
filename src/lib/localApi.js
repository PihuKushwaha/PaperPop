// DEMO MODE — same API as firebaseApi.js but stored in localStorage.
import { SEED_PRODUCTS } from '../data/seedProducts'
import { slugify, rand, sortByDate, sortProducts, compressImage } from './utils'

const K = { products: 'pp_products', orders: 'pp_orders', team: 'pp_team', user: 'pp_user' }
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const emit = (name) => window.dispatchEvent(new Event(name))
const write = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { throw new Error('Demo storage full — clear site data or connect Firebase') }
  emit('pp-db')
}
const subscribe = (evt, fn) => {
  fn()
  const h = () => fn()
  window.addEventListener(evt, h)
  window.addEventListener('storage', h)
  return () => { window.removeEventListener(evt, h); window.removeEventListener('storage', h) }
}
const tick = () => new Promise((r) => setTimeout(r, 150))

if (!localStorage.getItem(K.products)) localStorage.setItem(K.products, JSON.stringify(SEED_PRODUCTS))
if (!localStorage.getItem(K.team))
  localStorage.setItem(K.team, JSON.stringify([{ email: 'owner@demo.local', name: 'Demo Owner', role: 'owner', addedAt: Date.now() }]))

// ── Auth
const DEMO_USERS = {
  customer: { uid: 'demo-customer', email: 'customer@demo.local', name: 'Demo Customer', photo: '' },
  owner: { uid: 'demo-owner', email: 'owner@demo.local', name: 'Demo Owner', photo: '' },
}
const setUser = (u) => { localStorage.setItem(K.user, JSON.stringify(u)); emit('pp-auth') }
export const onAuth = (cb) => subscribe('pp-auth', () => cb(read(K.user, null)))
export const demoLogin = async (role) => setUser(DEMO_USERS[role])
export const loginGoogle = async () => setUser(DEMO_USERS.customer)
export const loginEmail = async (email) => setUser({ uid: 'u-' + slugify(email), email: email.toLowerCase(), name: email.split('@')[0], photo: '' })
export const signupEmail = async (name, email) => setUser({ uid: 'u-' + slugify(email), email: email.toLowerCase(), name, photo: '' })
export const logout = async () => { localStorage.removeItem(K.user); emit('pp-auth') }

// ── Team
export const getTeamMember = async (email) => read(K.team, []).find((m) => m.email === email?.toLowerCase()) || null
export const listTeam = async () => read(K.team, [])
export async function saveTeamMember(m) {
  const email = m.email.toLowerCase().trim()
  const list = read(K.team, []).filter((x) => x.email !== email)
  write(K.team, [...list, { addedAt: Date.now(), ...m, email }])
}
export const removeTeamMember = async (email) => write(K.team, read(K.team, []).filter((m) => m.email !== email))

// ── Products
export const listProducts = async () => { await tick(); return sortProducts(read(K.products, [])) }
export const getProduct = async (id) => { await tick(); return read(K.products, []).find((p) => p.id === id) || null }
export async function saveProduct(p) {
  const id = p.id || `${slugify(p.name)}-${rand(4)}`
  const list = read(K.products, []).filter((x) => x.id !== id)
  write(K.products, [...list, { ...p, id, updatedAt: Date.now() }])
  return id
}
export const deleteProduct = async (id) => write(K.products, read(K.products, []).filter((p) => p.id !== id))
export async function seedProducts(list) {
  const ids = new Set(list.map((p) => p.id))
  write(K.products, [...read(K.products, []).filter((p) => !ids.has(p.id)), ...list])
}

// ── Files
export async function uploadFile(file) {
  if (file.type.startsWith('image/')) {
    return { url: await compressImage(file), name: file.name, path: '', type: 'image/jpeg' }
  }
  if (file.size > 1.5 * 1024 * 1024) throw new Error('Demo mode only supports files < 1.5MB')
  const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file) })
  return { url, name: file.name, path: '', type: file.type }
}

// ── Orders
export async function createOrder(order) {
  const id = 'o' + Date.now().toString(36) + rand(3)
  write(K.orders, [...read(K.orders, []), { ...order, id }])
  return id
}
export const watchMyOrders = (uid, cb) => subscribe('pp-db', () => cb(sortByDate(read(K.orders, []).filter((o) => o.uid === uid))))
export const watchOrder = (id, cb) => subscribe('pp-db', () => cb(read(K.orders, []).find((o) => o.id === id) || null))
export const watchAllOrders = (cb) => subscribe('pp-db', () => cb(sortByDate(read(K.orders, []))))
export async function updateOrder(id, patch, log) {
  write(K.orders, read(K.orders, []).map((o) =>
    o.id !== id ? o : { ...o, ...patch, updatedAt: Date.now(), history: log ? [...(o.history || []), { ...log, at: Date.now() }] : o.history }))
}
