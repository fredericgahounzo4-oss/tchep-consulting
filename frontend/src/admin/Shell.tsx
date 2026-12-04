import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import Icon from '../components/Icon'
import { useDashboard, useSession } from './session'

const BASE = '/espace-admin'

export default function Shell() {
  const { session, logout } = useSession()
  const { data } = useDashboard()
  const [open, setOpen] = useState(false)
  const c = data?.counts
  const items: { to: string; label: string; icon: string; badge?: number; end?: boolean }[] = [
    { to: BASE, label: 'Tableau de bord', icon: 'dashboard', end: true },
    { to: `${BASE}/preinscriptions`, label: 'Préinscriptions', icon: 'how_to_reg', badge: c?.new_preinscriptions },
    { to: `${BASE}/messages`, label: 'Messages', icon: 'mail', badge: c?.unhandled_messages },
    { to: `${BASE}/actualites`, label: 'Actualités', icon: 'newspaper' },
    { to: `${BASE}/rentrees`, label: 'Dates de rentrée', icon: 'event' },
  ]
  const link = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 rounded px-3 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-navy-elevated text-white' : 'text-muted-dark hover:bg-navy-elevated/60 hover:text-white'}`

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Navigation de l’espace d’administration">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end={i.end} className={link} onClick={() => setOpen(false)}>
          <Icon name={i.icon} className="text-xl" />
          <span className="flex-1">{i.label}</span>
          {!!i.badge && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-bold text-white" aria-label={`${i.badge} à traiter`}>{i.badge}</span>}
        </NavLink>
      ))}
      <div className="mt-auto space-y-1 border-t border-navy-line pt-3">
        <Link to="/" className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-muted-dark hover:bg-navy-elevated/60 hover:text-white"><Icon name="open_in_new" className="text-xl" />Voir le site</Link>
        {session?.user.is_superuser && <a href="/admin/" className="flex items-center gap-3 rounded px-3 py-2.5 text-sm text-muted-dark hover:bg-navy-elevated/60 hover:text-white"><Icon name="settings" className="text-xl" />Administration avancée</a>}
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-left text-sm text-muted-dark hover:bg-navy-elevated/60 hover:text-white"><Icon name="logout" className="text-xl" />Se déconnecter</button>
      </div>
    </nav>
  )
  const brand = (
    <div className="flex items-center gap-3 px-4 py-4">
      <img src="/assets/logo-tc.jpeg" alt="" className="h-10 w-10 rounded bg-white object-contain" />
      <div className="leading-tight text-white"><p className="font-display text-sm font-bold">TCHEP Consulting</p><p className="text-xs text-muted-dark">Espace d’administration</p></div>
    </div>
  )

  return (
    <div className="min-h-screen bg-surface-low lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col bg-navy lg:flex lg:sticky lg:top-0 lg:h-screen">{brand}{nav}</aside>
      <header className="sticky top-0 z-40 flex items-center justify-between bg-navy px-4 py-2 text-white lg:hidden">
        <div className="flex items-center gap-2"><img src="/assets/logo-tc.jpeg" alt="" className="h-9 w-9 rounded bg-white object-contain" /><span className="font-display text-sm font-bold">Administration</span></div>
        <button type="button" onClick={() => setOpen(true)} aria-label="Ouvrir le menu" className="relative inline-flex h-10 w-10 items-center justify-center rounded border border-navy-line">
          <Icon name="menu" className="text-2xl" />
          {!!((c?.new_preinscriptions ?? 0) + (c?.unhandled_messages ?? 0)) && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-accent" />}
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false) }}>
          <div className="absolute inset-0 bg-black/50" />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-navy">
            <div className="flex items-center justify-between">{brand}<button type="button" onClick={() => setOpen(false)} aria-label="Fermer le menu" className="mr-3 inline-flex h-9 w-9 items-center justify-center rounded text-white hover:bg-navy-elevated"><Icon name="close" className="text-xl" /></button></div>
            {nav}
          </aside>
        </div>
      )}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8"><div className="mx-auto max-w-6xl"><Outlet /></div></main>
    </div>
  )
}
