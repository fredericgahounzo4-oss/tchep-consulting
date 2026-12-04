import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Actualites from './Actualites'
import Dashboard from './Dashboard'
import Login from './Login'
import Messages from './Messages'
import Preinscriptions from './Preinscriptions'
import Rentrees from './Rentrees'
import Shell from './Shell'
import { DashboardProvider, SessionProvider, useSession } from './session'
import { ToastProvider } from './ui'

function Gate() {
  const { session } = useSession()
  if (!session) return <Login />
  return (
    <DashboardProvider>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Dashboard />} />
          <Route path="preinscriptions" element={<Preinscriptions />} />
          <Route path="messages" element={<Messages />} />
          <Route path="actualites" element={<Actualites />} />
          <Route path="rentrees" element={<Rentrees />} />
          <Route path="*" element={<Navigate to="/espace-admin" replace />} />
        </Route>
      </Routes>
    </DashboardProvider>
  )
}

/** Espace d'administration (chargé à la demande : n'alourdit pas le site public). */
export default function AdminApp() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Administration — TCHEP Consulting Services'
    const meta = document.createElement('meta')
    meta.name = 'robots'; meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    return () => { document.title = previous; meta.remove() }
  }, [])
  return (
    <SessionProvider>
      <ToastProvider>
        <Gate />
      </ToastProvider>
    </SessionProvider>
  )
}
