import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ShoppingBag, LayoutDashboard } from 'lucide-react'
import api, { DEMO } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { BRAND } from '../config/brand'
import { Logo, Field } from '../components/ui'
import { cn } from '../lib/utils'

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="h-5 w-5"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
)

export default function Login() {
  const [params] = useSearchParams()
  const next = params.get('next') || '/'
  const nav = useNavigate()
  const { user, isTeam } = useAuth()
  const [mode, setMode] = useState('login')
  const [f, setF] = useState({ name: '', email: '', pw: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (user) nav(next === '/' && isTeam ? '/admin' : next, { replace: true })
  }, [user, isTeam, next, nav])

  async function run(fn) {
    setBusy(true)
    try { await fn() } catch (e) { toast.error(e.message?.replace('Firebase: ', '') || 'Something went wrong') } finally { setBusy(false) }
  }

  const submit = (e) => {
    e.preventDefault()
    run(() => (mode === 'login' ? api.loginEmail(f.email, f.pw) : api.signupEmail(f.name, f.email, f.pw)))
  }

  return (
    <div className="grid min-h-[80vh] place-items-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="card-pop p-8">
          <Logo className="mb-6" />
          <h1 className="text-3xl font-bold tracking-tight">{mode === 'login' ? <>Welcome <span className="font-serif font-normal italic">back.</span></> : <>Join the <span className="font-serif font-normal italic">club.</span></>}</h1>
          <p className="mt-1 text-sm text-ink/60">Log in to upload photos, place orders and track them.</p>

          {DEMO && (
            <div className="mt-6 rounded-xl border-2 border-dashed border-ink/40 bg-pop-yellow/50 p-4">
              <div className="kicker mb-3 text-ink/70">Demo mode — one-tap login</div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => run(() => api.demoLogin('customer'))} className="btn-light btn-sm py-2"><ShoppingBag className="h-4 w-4" /> Customer</button>
                <button onClick={() => run(() => api.demoLogin('owner'))} className="btn-dark btn-sm py-2"><LayoutDashboard className="h-4 w-4" /> Owner</button>
              </div>
            </div>
          )}

          <button disabled={busy} onClick={() => run(api.loginGoogle)} className="btn-light mt-6 w-full py-3"><GoogleIcon /> Continue with Google</button>
          <div className="my-5 flex items-center gap-3 text-xs text-ink/40"><span className="h-px flex-1 bg-ink/15" /> or <span className="h-px flex-1 bg-ink/15" /></div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && <Field label="Name"><input required className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>}
            <Field label="Email"><input type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
            <Field label="Password"><input type="password" required minLength={6} className="input" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} /></Field>
            <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
          </form>
          <p className="mt-5 text-center text-sm text-ink/60">
            {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
            <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} className={cn('font-semibold text-ink underline')}>{mode === 'login' ? 'Create an account' : 'Log in'}</button>
          </p>
        </div>
        <p className="mt-6 text-center text-xs text-ink/40">By continuing you agree to let {BRAND.name} use your uploads only to make your order. <Link to="/" className="underline">Home</Link></p>
      </div>
    </div>
  )
}
