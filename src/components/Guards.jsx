import { Navigate, useLocation, Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { PageLoader } from './ui'

export function RequireAuth({ children }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  return children
}

export function RequireTeam({ children }) {
  const { user, isTeam, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />
  if (!isTeam)
    return (
      <div className="grid min-h-screen place-items-center bg-paper p-6">
        <div className="card-pop max-w-sm p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10" />
          <h1 className="mt-3 text-xl font-bold">Team only</h1>
          <p className="mt-1 text-sm text-ink/60">
            <b>{user.email}</b> is not on the team. Ask the owner to add this email in Dashboard → Team.
          </p>
          <Link to="/" className="btn-dark mt-5">Back to shop</Link>
        </div>
      </div>
    )
  return children
}
