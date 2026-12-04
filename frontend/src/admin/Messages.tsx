import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { errorText, fmtDateTime, panel, whatsappUrl, type MessageRow, type Paginated } from './panelApi'
import { useDashboard } from './session'
import { ConfirmButton, Detail, Empty, ErrorBox, Modal, Pagination, Spinner, useDebounced, useToast } from './ui'
import { useQuery } from './useQuery'

type Page = Paginated<MessageRow> & { handled_counts: { '0': number; '1': number } }

export default function Messages() {
  const [params, setParams] = useSearchParams()
  const handled = params.get('handled') === '0' || params.get('handled') === '1' ? params.get('handled') : ''
  const openId = Number(params.get('open')) || null
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const dq = useDebounced(q)
  const { refresh } = useDashboard()
  const [selected, setSelected] = useState<MessageRow | null>(null)

  useEffect(() => setPage(1), [dq, handled])
  const { data, error, loading, reload } = useQuery(
    () => panel<Page>(`/messages/?page=${page}${handled ? `&handled=${handled}` : ''}${dq ? `&q=${encodeURIComponent(dq)}` : ''}`),
    [page, handled, dq],
  )
  useEffect(() => {
    if (!openId) return
    panel<MessageRow>(`/messages/${openId}/`).then(setSelected).catch(() => {})
    setParams((p) => { p.delete('open'); return p }, { replace: true })
  }, [openId, setParams])

  const set = (v: string) => setParams((p) => { if (v) p.set('handled', v); else p.delete('handled'); return p }, { replace: true })
  const filters = [{ v: '', label: 'Tous', n: data ? data.handled_counts['0'] + data.handled_counts['1'] : null }, { v: '0', label: 'À traiter', n: data?.handled_counts['0'] ?? null }, { v: '1', label: 'Traités', n: data?.handled_counts['1'] ?? null }]
  const changed = () => { reload(); void refresh() }

  return (
    <div className="space-y-5">
      <div><h1 className="font-display text-2xl font-bold lg:text-3xl">Messages</h1><p className="text-sm text-muted">Les messages envoyés depuis la page Contact.</p></div>
      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl text-muted" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un nom, un sujet, un mot du message…" aria-label="Rechercher" className="field pl-11" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les messages">
        {filters.map((f) => <button key={f.v || 'all'} type="button" aria-pressed={handled === f.v} onClick={() => set(f.v)} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${handled === f.v ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}>{f.label}{f.n !== null && <span className={`ml-1.5 text-xs ${handled === f.v ? 'text-white/80' : 'text-muted'}`}>{f.n}</span>}</button>)}
      </div>

      {error ? <ErrorBox text={error} onRetry={reload} /> : !data ? <Spinner /> : data.results.length === 0 ? <div className="card"><Empty icon="mail" text={dq || handled ? 'Aucun message ne correspond.' : 'Aucun message pour le moment.'} /></div> : (
        <div className={loading ? 'opacity-60 transition-opacity' : ''}>
          <ul className="card divide-y divide-line overflow-hidden">
            {data.results.map((m) => (
              <li key={m.id}><button type="button" onClick={() => setSelected(m)} className="flex w-full items-start gap-3 px-4 py-3.5 text-left hover:bg-surface-low">
                <span className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${m.is_handled ? 'bg-line' : 'bg-accent'}`} aria-label={m.is_handled ? 'Traité' : 'À traiter'} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3"><span className={`truncate ${m.is_handled ? 'font-semibold' : 'font-bold'}`}>{m.sujet}</span><span className="shrink-0 text-xs text-muted">{fmtDateTime(m.created_at)}</span></span>
                  <span className="block truncate text-sm text-muted">{m.nom} — {m.message}</span>
                </span>
              </button></li>
            ))}
          </ul>
          <Pagination page={page} count={data.count} onChange={setPage} />
        </div>
      )}
      {selected && <MessageModal row={selected} onClose={() => setSelected(null)} onChanged={changed} onUpdate={setSelected} />}
    </div>
  )
}

function MessageModal({ row, onClose, onChanged, onUpdate }: { row: MessageRow; onClose: () => void; onChanged: () => void; onUpdate: (r: MessageRow) => void }) {
  const toast = useToast()
  const [notes, setNotes] = useState(row.notes)
  const [busy, setBusy] = useState(false)
  const wa = row.telephone ? whatsappUrl(row.telephone) : null

  async function patch(body: Partial<Pick<MessageRow, 'is_handled' | 'notes'>>, ok: string) {
    setBusy(true)
    try { const r = await panel<MessageRow>(`/messages/${row.id}/`, { method: 'PATCH', json: body }); onUpdate(r); setNotes(r.notes); toast(ok); onChanged() } catch (e) { toast(errorText(e), 'error') } finally { setBusy(false) }
  }
  async function remove() {
    setBusy(true)
    try { await panel(`/messages/${row.id}/`, { method: 'DELETE' }); toast('Message supprimé'); onChanged(); onClose() } catch (e) { toast(errorText(e), 'error'); setBusy(false) }
  }

  return (
    <Modal title={row.sujet} onClose={onClose} wide>
      <div className="space-y-5">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-3">
          <Detail label="De">{row.nom}</Detail><Detail label="E-mail">{row.email}</Detail><Detail label="Téléphone">{row.telephone}</Detail>
        </dl>
        <p className="text-xs text-muted">Reçu le {fmtDateTime(row.created_at)}</p>
        <p className="whitespace-pre-wrap rounded-md border border-line bg-surface-low p-4 text-sm leading-relaxed">{row.message}</p>
        <div className="flex flex-wrap gap-2">
          {row.email && <a href={`mailto:${row.email}?subject=${encodeURIComponent('Re: ' + row.sujet)}`} className="btn-primary !px-4 !py-2"><Icon name="reply" className="text-lg" />Répondre par e-mail</a>}
          {row.telephone && <a href={`tel:${row.telephone.replace(/[^\d+]/g, '')}`} className="btn-outline btn !px-4 !py-2"><Icon name="call" className="text-lg" />Appeler</a>}
          {wa && <a href={wa} target="_blank" rel="noreferrer" className="btn-outline btn !px-4 !py-2"><Icon name="chat" className="text-lg" />WhatsApp</a>}
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-line p-3">
          <input type="checkbox" className="h-5 w-5 accent-brand" checked={row.is_handled} disabled={busy} onChange={(e) => patch({ is_handled: e.target.checked }, e.target.checked ? 'Marqué comme traité' : 'Remis à traiter')} />
          <span className="text-sm font-semibold">Message traité</span>
        </label>
        <div>
          <label htmlFor="msg-notes" className="label">Notes internes</label>
          <textarea id="msg-notes" rows={3} className="field" maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="mt-2 flex justify-end"><button type="button" disabled={busy || notes === row.notes} onClick={() => patch({ notes }, 'Note enregistrée')} className="btn-primary !px-4 !py-2 disabled:opacity-50">Enregistrer la note</button></div>
        </div>
        <div className="flex justify-end border-t border-line pt-4"><ConfirmButton label="Supprimer ce message" confirmLabel="Oui, supprimer" disabled={busy} onConfirm={remove} /></div>
      </div>
    </Modal>
  )
}
