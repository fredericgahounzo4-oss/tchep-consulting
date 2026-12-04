import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import { timeAgo } from './panelApi'
import { useDashboard, useSession } from './session'
import { ErrorBox, Spinner, StatusBadge } from './ui'

const BASE = '/espace-admin'

function Stat({ to, icon, label, value, hint, accent }: { to: string; icon: string; label: string; value: string | number; hint?: string; accent?: boolean }) {
  return (
    <Link to={to} className={`card flex items-start gap-4 p-5 transition-shadow hover:shadow-md ${accent ? 'border-accent/40 ring-1 ring-accent/30' : ''}`}>
      <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${accent ? 'bg-accent text-white' : 'bg-brand-container text-brand'}`}><Icon name={icon} className="text-2xl" /></span>
      <span className="min-w-0"><span className="block text-2xl font-bold leading-tight">{value}</span><span className="block text-sm font-semibold">{label}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span>
    </Link>
  )
}

export default function Dashboard() {
  const { session } = useSession()
  const { data, error, refresh } = useDashboard()
  if (!data) return error ? <ErrorBox text={error} onRetry={() => void refresh()} /> : <Spinner />
  const c = data.counts
  const next = data.next_rentree
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-2xl font-bold lg:text-3xl">Bonjour {session?.user.name} 👋</h1><p className="text-sm text-muted">Voici ce qui se passe sur le site.</p></div>
        <div className="flex flex-wrap gap-2">
          <Link to={`${BASE}/actualites?nouveau=1`} className="btn-primary !px-4 !py-2"><Icon name="add_photo_alternate" className="text-lg" />Publier une actualité</Link>
          <Link to={`${BASE}/rentrees`} className="btn-outline btn !px-4 !py-2"><Icon name="event" className="text-lg" />Dates de rentrée</Link>
        </div>
      </div>

      <section aria-label="Chiffres clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat to={`${BASE}/preinscriptions?status=nouveau`} icon="how_to_reg" label="Nouvelles préinscriptions" value={c.new_preinscriptions} hint={`${c.preinscriptions_week} cette semaine · ${c.total_preinscriptions} au total`} accent={c.new_preinscriptions > 0} />
        <Stat to={`${BASE}/messages?handled=0`} icon="mail" label="Messages à traiter" value={c.unhandled_messages} hint={`${c.total_messages} au total`} accent={c.unhandled_messages > 0} />
        <Stat to={`${BASE}/actualites`} icon="newspaper" label="Actualités publiées" value={c.published_events} hint={c.draft_events ? `${c.draft_events} brouillon${c.draft_events > 1 ? 's' : ''}` : undefined} />
        <Stat to={`${BASE}/rentrees`} icon="event" label="Prochaine rentrée" value={next ? next.label : 'Aucune'} hint={next ? (next.days_left === 0 ? 'C’est aujourd’hui' : `dans ${next.days_left} jour${next.days_left > 1 ? 's' : ''}`) : 'Ajoutez une date'} accent={!next} />
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card p-5" aria-label="Dernières préinscriptions">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-bold">Dernières préinscriptions</h2><Link to={`${BASE}/preinscriptions`} className="text-sm font-semibold text-brand hover:underline">Tout voir</Link></div>
          {data.latest_preinscriptions.length === 0 ? <p className="py-6 text-center text-sm text-muted">Aucune préinscription pour le moment.</p> : (
            <ul className="divide-y divide-line">
              {data.latest_preinscriptions.map((p) => (
                <li key={p.id}><Link to={`${BASE}/preinscriptions?open=${p.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-surface-low">
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{p.nom} {p.prenoms}</span><span className="block truncate text-xs text-muted">{p.formation_name} · {timeAgo(p.created_at)}</span></span>
                  <StatusBadge status={p.status} />
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-5" aria-label="Derniers messages">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-bold">Derniers messages</h2><Link to={`${BASE}/messages`} className="text-sm font-semibold text-brand hover:underline">Tout voir</Link></div>
          {data.latest_messages.length === 0 ? <p className="py-6 text-center text-sm text-muted">Aucun message pour le moment.</p> : (
            <ul className="divide-y divide-line">
              {data.latest_messages.map((m) => (
                <li key={m.id}><Link to={`${BASE}/messages?open=${m.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-surface-low">
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold">{m.sujet}</span><span className="block truncate text-xs text-muted">{m.nom} · {timeAgo(m.created_at)}</span></span>
                  {!m.is_handled && <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-white">À traiter</span>}
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
