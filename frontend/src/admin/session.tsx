import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { LOGOUT_EVENT, clearSession, loadSession, loginRequest, panel, saveSession, type Dashboard, type Session } from './panelApi'

interface SessionValue {
  session: Session | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
}
const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(() => loadSession())
  useEffect(() => {
    const onLogout = () => setSession(null)
    window.addEventListener(LOGOUT_EVENT, onLogout)
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout)
  }, [])
  const login = useCallback(async (u: string, p: string) => {
    const s = await loginRequest(u, p)
    saveSession(s)
    setSession(s)
  }, [])
  const logout = useCallback(() => { clearSession(); setSession(null) }, [])
  const value = useMemo(() => ({ session, login, logout }), [session, login, logout])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession doit être utilisé dans <SessionProvider>')
  return ctx
}

// ---------- tableau de bord partagé (pastilles du menu + page d'accueil de l'espace) ----------
interface DashValue { data: Dashboard | null; error: string; refresh: () => Promise<void> }
const DashContext = createContext<DashValue>({ data: null, error: '', refresh: async () => {} })
export const useDashboard = () => useContext(DashContext)

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')
  const alive = useRef(true)
  const refresh = useCallback(async () => {
    try {
      const d = await panel<Dashboard>('/dashboard/')
      if (alive.current) { setData(d); setError('') }
    } catch (e) {
      if (alive.current) setError(e instanceof Error ? e.message : 'Erreur')
    }
  }, [])
  useEffect(() => {
    alive.current = true
    void refresh()
    const t = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh() }, 60_000)
    const onFocus = () => void refresh()
    window.addEventListener('focus', onFocus)
    return () => { alive.current = false; window.clearInterval(t); window.removeEventListener('focus', onFocus) }
  }, [refresh])
  const value = useMemo(() => ({ data, error, refresh }), [data, error, refresh])
  return <DashContext.Provider value={value}>{children}</DashContext.Provider>
}
