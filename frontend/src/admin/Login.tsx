import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { errorText } from './panelApi'
import { useSession } from './session'

export default function Login() {
  const { login } = useSession()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!username.trim() || !password) return setError('Saisissez votre identifiant et votre mot de passe.')
    setBusy(true); setError('')
    try { await login(username.trim(), password) } catch (err) { setError(errorText(err)); setBusy(false) }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-navy px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center text-white">
          <img src="/assets/logo-tc.jpeg" alt="" className="h-16 w-16 rounded-md bg-white object-contain" />
          <div>
            <p className="font-display text-xl font-bold">TCHEP Consulting Services</p>
            <p className="text-sm text-muted-dark">Espace d’administration</p>
          </div>
        </div>
        <form onSubmit={submit} noValidate className="card space-y-4 p-6">
          <div>
            <label htmlFor="pl-user" className="label">Identifiant</label>
            <input id="pl-user" className="field" autoComplete="username" autoCapitalize="none" autoFocus value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div>
            <label htmlFor="pl-pass" className="label">Mot de passe</label>
            <div className="relative">
              <input id="pl-pass" className="field pr-11" type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-muted hover:bg-surface-mid">
                <Icon name={show ? 'visibility_off' : 'visibility'} className="text-xl" />
              </button>
            </div>
          </div>
          {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">{busy ? 'Connexion…' : 'Se connecter'}</button>
        </form>
        <p className="mt-5 text-center text-sm"><Link to="/" className="text-muted-dark underline underline-offset-4 hover:text-white">← Retour au site</Link></p>
      </div>
    </main>
  )
}
