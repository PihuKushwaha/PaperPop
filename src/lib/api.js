// Single entry point for all data. Uses Firebase if .env is filled, otherwise demo (localStorage).
import { isFirebaseConfigured } from './firebase'
import * as fb from './firebaseApi'
import * as local from './localApi'

export const DEMO = !isFirebaseConfigured
const api = DEMO ? local : fb
export default api
