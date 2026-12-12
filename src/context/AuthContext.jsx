import { createContext, useContext, useEffect, useState } from 'react'
import api from '../lib/api'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [state, setState] = useState({ user: undefined, member: null })

  useEffect(() => {
    let alive = true
    const unsub = api.onAuth(async (u) => {
      const member = u ? await api.getTeamMember(u.email) : null
      if (alive) setState({ user: u, member })
    })
    return () => { alive = false; unsub?.() }
  }, [])

  const value = {
    user: state.user || null,
    member: state.member,
    loading: state.user === undefined,
    isTeam: Boolean(state.member),
    isOwner: state.member?.role === 'owner',
  }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
