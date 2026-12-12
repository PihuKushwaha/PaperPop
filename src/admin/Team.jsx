import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { UserPlus, Trash2 } from 'lucide-react'
import api from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../config/brand'
import { AdminHeader } from './AdminLayout'
import { PageLoader, Field } from '../components/ui'

export default function Team() {
  const { isOwner, user } = useAuth()
  const [team, setTeam] = useState(null)
  const [f, setF] = useState({ name: '', email: '', role: 'designer' })
  const load = () => api.listTeam().then(setTeam).catch(() => setTeam([]))
  useEffect(() => { load() }, [])

  async function add(e) {
    e.preventDefault()
    try { await api.saveTeamMember(f); toast.success(`${f.email} added`); setF({ name: '', email: '', role: 'designer' }); load() }
    catch (err) { toast.error(err.message) }
  }
  async function changeRole(m, role) { await api.saveTeamMember({ ...m, role }); load() }
  async function remove(m) {
    if (m.email === user.email) return toast.error("You can't remove yourself")
    if (!window.confirm(`Remove ${m.email} from the team?`)) return
    await api.removeTeamMember(m.email); load()
  }

  if (!team) return <PageLoader />
  return (
    <>
      <AdminHeader title="Team" sub="People who can open Studio HQ. They log in with the same email." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          {team.map((m) => (
            <div key={m.email} className="flex items-center gap-3 border-b border-ink/10 p-4 last:border-0">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 border-ink bg-pop-lilac text-sm font-bold">{(m.name || m.email)[0].toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold">{m.name || '—'} {m.email === user.email && <span className="text-xs text-ink/40">(you)</span>}</div>
                <div className="truncate text-xs text-ink/50">{m.email}</div>
              </div>
              {isOwner ? (
                <select value={m.role} onChange={(e) => changeRole(m, e.target.value)} className="input w-auto py-1.5 text-xs">
                  {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
              ) : <span className="chip">{ROLES.find((r) => r.id === m.role)?.label}</span>}
              {isOwner && <button onClick={() => remove(m)} className="grid h-9 w-9 place-items-center rounded-full text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>}
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {isOwner ? (
            <form onSubmit={add} className="card-pop space-y-4 p-5">
              <h2 className="font-bold">Add teammate</h2>
              <Field label="Name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
              <Field label="Email (their login)"><input type="email" required className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
              <Field label="Role">
                <select className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
                  {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
              </Field>
              <button className="btn-primary w-full"><UserPlus className="h-4 w-4" /> Add to team</button>
            </form>
          ) : <p className="card p-5 text-sm text-ink/60">Only the owner can add or remove teammates.</p>}
          <div className="card p-5 text-sm">
            <h3 className="mb-2 font-bold">Roles</h3>
            {ROLES.map((r) => <div key={r.id} className="py-1"><b>{r.label}</b> <span className="text-ink/55">— {r.desc}</span></div>)}
          </div>
        </div>
      </div>
    </>
  )
}
