import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { STATUSES, download, errorText, fmtDate, fmtDateTime, panel, whatsappUrl, type Paginated, type PreinscriptionRow, type Status } from './panelApi'
import { useDashboard } from './session'
import { ConfirmButton, Detail, Empty, ErrorBox, Modal, Pagination, Spinner, StatusBadge, useDebounced, useToast } from './ui'
import { useQuery } from './useQuery'

type Page = Paginated<PreinscriptionRow> & { status_counts: Record<Status, number> }

export default function Preinscriptions() {
  const [params, setParams] = useSearchParams()
  const status = (STATUSES.some((s) => s.value === params.get('status')) ? params.get('status') : '') as Status | ''
  const openId = Number(params.get('open')) || null
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const dq = useDebounced(q)
  const toast = useToast()
  const { refresh } = useDashboard()
  const [selected, setSelected] = useState<PreinscriptionRow | null>(null)
  const [exporting, setExporting] = useState(false)

  useEffect(() => setPage(1), [dq, status])
  const { data, error, loading, reload } = useQuery(
    () => panel<Page>(`/preinscriptions/?page=${page}${status ? `&status=${status}` : ''}${dq ? `&q=${encodeURIComponent(dq)}` : ''}`),
    [page, status, dq],
  )

  // ouverture directe depuis le tableau de bord (?open=ID)
  useEffect(() => {
    if (!openId) return
    panel<PreinscriptionRow>(`/preinscriptions/${openId}/`).then(setSelected).catch(() => {})
    setParams((p) => { p.delete('open'); return p }, { replace: true })
  }, [openId, setParams])

  const total = data ? Object.values(data.status_counts).reduce((a, b) => a + b, 0) : 0
  const setStatus = (s: string) => setParams((p) => { if (s) p.set('status', s); else p.delete('status'); return p }, { replace: true })

  async function exportCsv() {
    setExporting(true)
    try { await download(`/preinscriptions/export/${status ? `?status=${status}` : ''}`, 'preinscriptions.csv') } catch (e) { toast(errorText(e), 'error') } finally { setExporting(false) }
  }
  const changed = () => { reload(); void refresh() }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-2xl font-bold lg:text-3xl">Préinscriptions</h1><p className="text-sm text-muted">Les dossiers envoyés depuis le site.</p></div>
        <button type="button" onClick={exportCsv} disabled={exporting} className="btn-outline btn !px-4 !py-2 disabled:opacity-60"><Icon name="download" className="text-lg" />{exporting ? 'Export…' : 'Exporter (Excel)'}</button>
      </div>

      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl text-muted" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un nom, un téléphone, une formation, une référence…" aria-label="Rechercher" className="field pl-11" />
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
        {[{ value: '', label: 'Tous' }, ...STATUSES].map((s) => {
          const n = data ? (s.value ? data.status_counts[s.value as Status] : total) : null
          const on = status === s.value
          return <button key={s.value || 'all'} type="button" aria-pressed={on} onClick={() => setStatus(s.value)} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors ${on ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}>{s.label}{n !== null && <span className={`ml-1.5 text-xs ${on ? 'text-white/80' : 'text-muted'}`}>{n}</span>}</button>
        })}
      </div>

      {error ? <ErrorBox text={error} onRetry={reload} /> : !data ? <Spinner /> : data.results.length === 0 ? <div className="card"><Empty icon="inbox" text={dq || status ? 'Aucun dossier ne correspond à votre recherche.' : 'Aucune préinscription pour le moment.'} /></div> : (
        <div className={loading ? 'opacity-60 transition-opacity' : ''}>
          <div className="card hidden overflow-hidden md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-mid text-xs uppercase tracking-wide text-muted"><tr><th className="px-4 py-3">Candidat</th><th className="px-4 py-3">Formation</th><th className="px-4 py-3">Rentrée</th><th className="px-4 py-3">Téléphone</th><th className="px-4 py-3">Statut</th><th className="px-4 py-3">Reçue</th></tr></thead>
              <tbody className="divide-y divide-line">
                {data.results.map((p) => (
                  <tr key={p.id} tabIndex={0} onClick={() => setSelected(p)} onKeyDown={(e) => { if (e.key === 'Enter') setSelected(p) }} className="cursor-pointer hover:bg-surface-low focus:bg-surface-low focus:outline-none">
                    <td className="px-4 py-3"><span className={`block ${p.status === 'nouveau' ? 'font-bold' : 'font-semibold'}`}>{p.nom} {p.prenoms}</span><span className="block font-mono text-xs text-muted">{p.reference}</span></td>
                    <td className="px-4 py-3">{p.formation_name}</td><td className="whitespace-nowrap px-4 py-3">{p.rentree_label}</td><td className="whitespace-nowrap px-4 py-3">{p.telephone}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td><td className="whitespace-nowrap px-4 py-3 text-muted">{fmtDateTime(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {data.results.map((p) => (
              <li key={p.id}><button type="button" onClick={() => setSelected(p)} className="card block w-full p-4 text-left">
                <span className="flex items-start justify-between gap-2"><span className={`${p.status === 'nouveau' ? 'font-bold' : 'font-semibold'}`}>{p.nom} {p.prenoms}</span><StatusBadge status={p.status} /></span>
                <span className="mt-1 block text-sm">{p.formation_name}</span>
                <span className="mt-1 block text-xs text-muted">{p.rentree_label} · {p.telephone}</span>
                <span className="mt-1 block text-xs text-muted">{fmtDateTime(p.created_at)}</span>
              </button></li>
            ))}
          </ul>
          <Pagination page={page} count={data.count} onChange={setPage} />
        </div>
      )}

      {selected && <PreinscriptionModal row={selected} onClose={() => setSelected(null)} onChanged={changed} onUpdate={setSelected} />}
    </div>
  )
}

function PreinscriptionModal({ row, onClose, onChanged, onUpdate }: { row: PreinscriptionRow; onClose: () => void; onChanged: () => void; onUpdate: (r: PreinscriptionRow) => void }) {
  const toast = useToast()
  const [notes, setNotes] = useState(row.notes)
  const [busy, setBusy] = useState(false)
  const wa = whatsappUrl(row.telephone)

  async function patch(body: Partial<Pick<PreinscriptionRow, 'status' | 'notes'>>, ok: string) {
    setBusy(true)
    try { const r = await panel<PreinscriptionRow>(`/preinscriptions/${row.id}/`, { method: 'PATCH', json: body }); onUpdate(r); setNotes(r.notes); toast(ok); onChanged() } catch (e) { toast(errorText(e), 'error') } finally { setBusy(false) }
  }
  async function remove() {
    setBusy(true)
    try { await panel(`/preinscriptions/${row.id}/`, { method: 'DELETE' }); toast('Dossier supprimé'); onChanged(); onClose() } catch (e) { toast(errorText(e), 'error'); setBusy(false) }
  }

  return (
    <Modal title={`${row.nom} ${row.prenoms}`} onClose={onClose} wide>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3"><span className="rounded bg-surface-mid px-2 py-1 font-mono text-xs">{row.reference}</span><StatusBadge status={row.status} /><span className="text-xs text-muted">Reçue le {fmtDateTime(row.created_at)}</span></div>

        <div className="flex flex-wrap gap-2">
          <a href={`tel:${row.telephone.replace(/[^\d+]/g, '')}`} className="btn-primary !px-4 !py-2"><Icon name="call" className="text-lg" />Appeler</a>
          {wa && <a href={wa} target="_blank" rel="noreferrer" className="btn-outline btn !px-4 !py-2"><Icon name="chat" className="text-lg" />WhatsApp</a>}
          <a href={`mailto:${row.email}?subject=${encodeURIComponent('Votre préinscription ' + row.reference)}`} className="btn-outline btn !px-4 !py-2"><Icon name="mail" className="text-lg" />E-mail</a>
        </div>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          <Detail label="Formation">{row.formation_name}{row.formation_level && <span className="block text-xs text-muted">{row.formation_level}</span>}</Detail>
          <Detail label="Rentrée">{row.rentree_label}</Detail>
          <Detail label="Centre">{row.centre_label}</Detail>
          <Detail label="Téléphone">{row.telephone}</Detail>
          <Detail label="E-mail">{row.email}</Detail>
          <Detail label="Nationalité">{row.nationalite}</Detail>
          <Detail label="Né(e) le">{fmtDate(row.naissance)}{row.lieu && ` à ${row.lieu}`}</Detail>
          <Detail label="Adresse">{row.adresse}</Detail>
        </dl>

        <div>
          <p className="label">Suivi du dossier</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Changer le statut">
            {STATUSES.map((s) => <button key={s.value} type="button" disabled={busy} aria-pressed={row.status === s.value} onClick={() => row.status !== s.value && patch({ status: s.value }, `Statut : ${s.label}`)} className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold ${row.status === s.value ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand'}`}>{s.label}</button>)}
          </div>
        </div>

        <div>
          <label htmlFor="pre-notes" className="label">Notes internes (non visibles du candidat)</label>
          <textarea id="pre-notes" rows={3} className="field" maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex. : appelé le 3/12, vient lundi avec ses pièces." />
          <div className="mt-2 flex justify-end"><button type="button" disabled={busy || notes === row.notes} onClick={() => patch({ notes }, 'Note enregistrée')} className="btn-primary !px-4 !py-2 disabled:opacity-50">Enregistrer la note</button></div>
        </div>

        <div className="flex justify-end border-t border-line pt-4"><ConfirmButton label="Supprimer ce dossier" confirmLabel="Oui, supprimer" disabled={busy} onConfirm={remove} /></div>
      </div>
    </Modal>
  )
}
