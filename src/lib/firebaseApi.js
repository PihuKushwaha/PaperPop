import { auth, db, storage } from './firebase'
import {
  onAuthStateChanged, signInWithPopup, GoogleAuthProvider,
  signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, signOut,
} from 'firebase/auth'
import {
  collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  query, where, onSnapshot, arrayUnion, writeBatch,
} from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'
import { slugify, rand, sortByDate, sortProducts } from './utils'

const norm = (u) =>
  u ? { uid: u.uid, email: (u.email || '').toLowerCase(), name: u.displayName || (u.email || '').split('@')[0], photo: u.photoURL || '' } : null

// ── Auth
export const onAuth = (cb) => onAuthStateChanged(auth, (u) => cb(norm(u)))
export const loginGoogle = () => signInWithPopup(auth, new GoogleAuthProvider())
export const loginEmail = (email, pw) => signInWithEmailAndPassword(auth, email, pw)
export async function signupEmail(name, email, pw) {
  const c = await createUserWithEmailAndPassword(auth, email, pw)
  await updateProfile(c.user, { displayName: name })
}
export const logout = () => signOut(auth)
export const demoLogin = async () => { throw new Error('Demo login works only in demo mode') }

// ── Team (doc id = lowercase email)
export async function getTeamMember(email) {
  if (!email) return null
  try {
    const s = await getDoc(doc(db, 'team', email.toLowerCase()))
    return s.exists() ? { email: s.id, ...s.data() } : null
  } catch { return null }
}
export async function listTeam() {
  const s = await getDocs(collection(db, 'team'))
  return s.docs.map((d) => ({ email: d.id, ...d.data() }))
}
export const saveTeamMember = (m) =>
  setDoc(doc(db, 'team', m.email.toLowerCase().trim()), { name: m.name || '', role: m.role || 'designer', addedAt: m.addedAt || Date.now() }, { merge: true })
export const removeTeamMember = (email) => deleteDoc(doc(db, 'team', email))

// ── Products
export async function listProducts() {
  const s = await getDocs(collection(db, 'products'))
  return sortProducts(s.docs.map((d) => ({ id: d.id, ...d.data() })))
}
export async function getProduct(id) {
  const s = await getDoc(doc(db, 'products', id))
  return s.exists() ? { id: s.id, ...s.data() } : null
}
export async function saveProduct(p) {
  const { id, ...rest } = p
  const pid = id || `${slugify(p.name)}-${rand(4)}`
  await setDoc(doc(db, 'products', pid), { ...rest, updatedAt: Date.now() })
  return pid
}
export const deleteProduct = (id) => deleteDoc(doc(db, 'products', id))
export async function seedProducts(list) {
  const b = writeBatch(db)
  list.forEach(({ id, ...rest }) => b.set(doc(db, 'products', id), { ...rest, updatedAt: Date.now() }))
  await b.commit()
}

// ── Files
export async function uploadFile(file, folder) {
  const path = `${folder}/${Date.now()}-${file.name.replace(/[^\w.-]+/g, '_')}`
  const r = ref(storage, path)
  await uploadBytes(r, file, { contentType: file.type })
  return { url: await getDownloadURL(r), name: file.name, path, type: file.type || '' }
}

// ── Orders
export async function createOrder(order) {
  const r = await addDoc(collection(db, 'orders'), order)
  return r.id
}
const mapDocs = (s) => sortByDate(s.docs.map((d) => ({ id: d.id, ...d.data() })))
export const watchMyOrders = (uid, cb) =>
  onSnapshot(query(collection(db, 'orders'), where('uid', '==', uid)), (s) => cb(mapDocs(s)), (e) => { console.error(e); cb([]) })
export const watchOrder = (id, cb) =>
  onSnapshot(doc(db, 'orders', id), (s) => cb(s.exists() ? { id: s.id, ...s.data() } : null), (e) => { console.error(e); cb(null) })
export const watchAllOrders = (cb) =>
  onSnapshot(collection(db, 'orders'), (s) => cb(mapDocs(s)), (e) => { console.error(e); cb([]) })
export async function updateOrder(id, patch, log) {
  const data = { ...patch, updatedAt: Date.now() }
  if (log) data.history = arrayUnion({ ...log, at: Date.now() })
  await updateDoc(doc(db, 'orders', id), data)
}
