import { useState } from 'react'
import Icon from '../components/Icon'
import { errorText, panel, type RentreeRow } from './panelApi'
import { useDashboard } from './session'
import { ConfirmButton, Empty, ErrorBox, Spinner, useToast } from './ui'
import { useQuery } from './useQuery'

const today = () => new Date().toISOString().slice(0, 10)

export default function Rentrees() {
  const toast = useToast()
  const { refresh } = useDashboard()
  const { data, error, reload } = useQuery(() => panel<RentreeRow[]>('/rentrees/'), [])
  const [date, setDate] = useState('')
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')

  const upcoming = (data ?? []).filter((r) => !r.is_past)
  const past = (data ?? []).filter((r) => r.is_past).reverse()
  const nextId = upcoming.find((r) => r.is_active)?.id
  const changed = () => { reload(); void refresh() }

  async function add(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!date) return setFormError('Choisissez une date.')
    setBusy(true); setFormError('')
    try { await panel('/rentrees/', { method: 'POST', json: { date } }); setDate(''); toast('Date de rentrée ajoutée'); changed() } catch (err) { setFormError(errorText(err)) } finally { setBusy(false) }
  }
  async function run(fn: () => Promise<unknown>, ok: string) {
    try { await fn(); toast(ok); changed() } catch (err) { toast(errorText(err), 'error') }
  }

  const row = (r: RentreeRow) => (
    <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5">
      <div className="min-w-0 flex-1">
        <p className={`font-semibold ${r.is_active && !r.is_past ? '' : 'text-muted'}`}>{r.label_full}{r.id === nextId && <span className="ml-2 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-white">Prochaine rentrée</span>}{!r.is_active && !r.is_past && <span className="ml-2 rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-semibold text-gray-700">Masquée</span>}</p>
        <p className="text-xs text-muted">{r.preinscriptions_count} préinscription{r.preinscriptions_count > 1 ? 's' : ''}</p>
      </div>
      {!r.is_past && (
        <label className="flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-brand" checked={r.is_active} onChange={(e) => run(() => panel(`/rentrees/${r.id}/`, { method: 'PATCH', json: { is_active: e.target.checked } }), e.target.checked ? 'Date affichée sur le site' : 'Date masquée du site')} />Affichée sur le site</label>
      )}
      <ConfirmButton label="Supprimer" confirmLabel="Confirmer" onConfirm={() => run(() => panel(`/rentrees/${r.id}/`, { method: 'DELETE' }), 'Date supprimée')} />
    </li>
  )

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold lg:text-3xl">Dates de rentrée</h1><p className="text-sm text-muted">Ces dates alimentent le bandeau du site, la page Intégration et le formulaire de préinscription. Une date passée disparaît d’elle-même du site.</p></div>

      <form onSubmit={add} noValidate className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
        <div className="flex-1"><label htmlFor="rt-date" className="label">Ajouter une date de rentrée</label><input id="rt-date" type="date" min={today()} className="field" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <button type="submit" disabled={busy} className="btn-primary !px-5 !py-2.5 disabled:opacity-60"><Icon name="add" className="text-xl" />{busy ? 'Ajout…' : 'Ajouter'}</button>
        {formError && <p role="alert" className="text-sm text-red-700 sm:basis-full">{formError}</p>}
      </form>

      {error ? <ErrorBox text={error} onRetry={reload} /> : !data ? <Spinner /> : (
        <>
          {upcoming.length === 0 && <p role="status" className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Aucune rentrée à venir : le site affiche « Dates bientôt annoncées ». Ajoutez la prochaine date ci-dessus.</p>}
          <section aria-label="Rentrées à venir"><h2 className="mb-2 font-display text-lg font-bold">À venir <span className="text-sm font-normal text-muted">({upcoming.length})</span></h2>
            {upcoming.length === 0 ? <div className="card"><Empty icon="event" text="Aucune date à venir." /></div> : <ul className="card divide-y divide-line">{upcoming.map(row)}</ul>}
          </section>
          {past.length > 0 && (
            <details className="card"><summary className="cursor-pointer px-4 py-3.5 font-display text-lg font-bold">Passées <span className="text-sm font-normal text-muted">({past.length})</span></summary><ul className="divide-y divide-line border-t border-line">{past.map(row)}</ul></details>
          )}
        </>
      )}
    </div>
  )
}
