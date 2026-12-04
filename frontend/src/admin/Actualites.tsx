import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { compressImage } from './image'
import { errorText, fmtDate, panel, type EventRow, type TagRow } from './panelApi'
import { useDashboard } from './session'
import { ConfirmButton, Empty, ErrorBox, Modal, Spinner, useToast } from './ui'
import { useQuery } from './useQuery'

const today = () => new Date().toISOString().slice(0, 10)
const sizeLabel = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`)

export default function Actualites() {
  const [params, setParams] = useSearchParams()
  const toast = useToast()
  const { refresh } = useDashboard()
  const events = useQuery(() => panel<EventRow[]>('/events/'), [])
  const tags = useQuery(() => panel<TagRow[]>('/event-tags/'), [])
  const [form, setForm] = useState<{ event: EventRow | null } | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    if (params.get('nouveau') === '1') { setForm({ event: null }); setParams((p) => { p.delete('nouveau'); return p }, { replace: true }) }
  }, [params, setParams])

  const list = events.data ?? []
  const featuredId = useMemo(() => list.find((e) => e.is_published)?.id, [list])
  const changed = () => { events.reload(); tags.reload(); void refresh() }

  async function act(e: EventRow, fn: () => Promise<unknown>, ok: string) {
    setBusyId(e.id)
    try { await fn(); toast(ok); changed() } catch (err) { toast(errorText(err), 'error') } finally { setBusyId(null) }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-2xl font-bold lg:text-3xl">Actualités</h1><p className="text-sm text-muted">Publiez les événements du centre avec leurs photos. Ils apparaissent aussitôt sur la page <Link to="/actualites" className="font-semibold text-brand underline">Actualités</Link> du site.</p></div>
        <button type="button" onClick={() => setForm({ event: null })} className="btn-primary !px-5 !py-2.5"><Icon name="add_photo_alternate" className="text-xl" />Publier une actualité</button>
      </div>

      {events.error ? <ErrorBox text={events.error} onRetry={events.reload} /> : !events.data ? <Spinner /> : list.length === 0 ? <div className="card"><Empty icon="newspaper" text="Aucune actualité. Publiez la première !" /></div> : (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((e) => (
            <li key={e.id} className={`card flex flex-col overflow-hidden ${e.is_published ? '' : 'opacity-80'}`}>
              <div className="relative aspect-[16/10] bg-surface-mid">
                {e.img ? <img src={e.img} alt="" loading="lazy" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-line"><Icon name="image" className="text-5xl" /></div>}
                <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
                  {e.id === featuredId && <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-white">À la une</span>}
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${e.is_published ? 'bg-emerald-100 text-emerald-900' : 'bg-gray-200 text-gray-700'}`}>{e.is_published ? 'Publié' : 'Brouillon'}</span>
                </div>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-brand">{e.tag_name}{e.date_label && <span className="font-normal normal-case text-muted"> · {e.date_label}</span>}</p>
                <h2 className="font-display text-base font-bold leading-snug">{e.title}</h2>
                <p className="line-clamp-3 text-sm text-muted">{e.text}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  <button type="button" onClick={() => setForm({ event: e })} className="btn-outline btn !px-3 !py-1.5 text-sm"><Icon name="edit" className="text-base" />Modifier</button>
                  <button type="button" disabled={busyId === e.id} onClick={() => act(e, () => panel(`/events/${e.id}/`, { method: 'PATCH', json: { is_published: !e.is_published } }), e.is_published ? 'Actualité masquée du site' : 'Actualité publiée')} className="btn-outline btn !px-3 !py-1.5 text-sm"><Icon name={e.is_published ? 'visibility_off' : 'visibility'} className="text-base" />{e.is_published ? 'Masquer' : 'Publier'}</button>
                  {e.is_published && e.id !== featuredId && <button type="button" disabled={busyId === e.id} onClick={() => act(e, () => panel(`/events/${e.id}/feature/`, { method: 'POST' }), 'Mise à la une')} className="btn-outline btn !px-3 !py-1.5 text-sm"><Icon name="star" className="text-base" />À la une</button>}
                  <ConfirmButton label="Supprimer" confirmLabel="Confirmer" disabled={busyId === e.id} onConfirm={() => act(e, () => panel(`/events/${e.id}/`, { method: 'DELETE' }), 'Actualité supprimée')} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {form && <EventForm event={form.event} tags={tags.data ?? []} onClose={() => setForm(null)} onSaved={() => { setForm(null); changed() }} />}
    </div>
  )
}

function EventForm({ event, tags, onClose, onSaved }: { event: EventRow | null; tags: TagRow[]; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const editing = !!event
  const [title, setTitle] = useState(event?.title ?? '')
  const [text, setText] = useState(event?.text ?? '')
  const [tag, setTag] = useState(event ? String(event.tag) : '')
  const [newTag, setNewTag] = useState('')
  const [addingTag, setAddingTag] = useState(false)
  const [date, setDate] = useState(event ? event.date ?? '' : today())
  const [published, setPublished] = useState(event?.is_published ?? true)
  const [featured, setFeatured] = useState(!editing)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [preparing, setPreparing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => { if (!tag && tags.length && !addingTag) setTag(String(tags[0].id)) }, [tags, tag, addingTag])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (!f.type.startsWith('image/')) return setError('Choisissez une photo (JPG, PNG ou WebP).')
    setError(''); setPreparing(true)
    const ready = await compressImage(f)
    setFile(ready); setRemoveImage(false); setPreview(URL.createObjectURL(ready)); setPreparing(false)
  }
  function clearPhoto() { setFile(null); setPreview(null); if (event?.img) setRemoveImage(true) }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (busy || preparing) return
    if (!title.trim()) return setError('Donnez un titre à l’actualité.')
    if (!text.trim()) return setError('Écrivez le texte de l’actualité.')
    if (addingTag ? !newTag.trim() : !tag) return setError('Choisissez une rubrique.')
    setBusy(true); setError('')
    try {
      let tagId = tag
      if (addingTag) tagId = String((await panel<TagRow>('/event-tags/', { method: 'POST', json: { name: newTag.trim() } })).id)
      const fd = new FormData()
      fd.set('title', title.trim()); fd.set('text', text.trim()); fd.set('tag', tagId); fd.set('date', date)
      fd.set('is_published', String(published))
      if (featured && published) fd.set('featured', 'true')
      if (file) fd.set('image', file, file.name)
      else if (removeImage) fd.set('remove_image', 'true')
      await panel(editing ? `/events/${event!.id}/` : '/events/', { method: editing ? 'PATCH' : 'POST', form: fd })
      toast(editing ? 'Actualité mise à jour' : published ? 'Actualité publiée sur le site' : 'Brouillon enregistré')
      onSaved()
    } catch (err) {
      setError(errorText(err)); setBusy(false)
    }
  }

  const shown = preview ?? (!removeImage ? event?.img ?? null : null)
  return (
    <Modal title={editing ? 'Modifier l’actualité' : 'Publier une actualité'} onClose={onClose} wide>
      <form onSubmit={submit} noValidate className="space-y-5">
        <div>
          <p className="label">Photo</p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex aspect-[16/10] w-full items-center justify-center overflow-hidden rounded-md border border-dashed border-line bg-surface-low sm:w-60">
              {shown ? <img src={shown} alt="Aperçu de la photo" className="h-full w-full object-cover" /> : <span className="flex flex-col items-center gap-1 text-sm text-muted"><Icon name="add_photo_alternate" className="text-4xl text-line" />Aucune photo</span>}
            </div>
            <div className="space-y-2 text-sm">
              <input ref={input} type="file" accept="image/*" onChange={pick} className="sr-only" id="ev-photo" />
              <button type="button" onClick={() => input.current?.click()} disabled={preparing} className="btn-outline btn !px-4 !py-2"><Icon name="upload" className="text-lg" />{preparing ? 'Préparation…' : shown ? 'Changer la photo' : 'Choisir une photo'}</button>
              {shown && <button type="button" onClick={clearPhoto} className="ml-2 text-sm font-semibold text-red-700 hover:underline">Retirer</button>}
              <p className="text-xs text-muted">{file ? `Photo prête : ${sizeLabel(file.size)}. ` : ''}Elle est réduite automatiquement pour charger vite sur téléphone.</p>
            </div>
          </div>
        </div>

        <div><label htmlFor="ev-title" className="label">Titre *</label><input id="ev-title" className="field" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex. : Cérémonie de remise des diplômes" /></div>
        <div><label htmlFor="ev-text" className="label">Texte *</label><textarea id="ev-text" rows={5} maxLength={5000} className="field" value={text} onChange={(e) => setText(e.target.value)} placeholder="Racontez l’événement en quelques phrases." /><p className="mt-1 text-right text-xs text-muted">{text.length} / 5000</p></div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ev-tag" className="label">Rubrique *</label>
            {addingTag ? (
              <div className="flex gap-2"><input id="ev-tag" className="field" maxLength={80} autoFocus value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Nom de la rubrique" /><button type="button" onClick={() => { setAddingTag(false); setNewTag('') }} className="btn-outline btn !px-3" aria-label="Annuler la nouvelle rubrique"><Icon name="close" className="text-lg" /></button></div>
            ) : (
              <><select id="ev-tag" className="field" value={tag} onChange={(e) => setTag(e.target.value)}>{tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
                <button type="button" onClick={() => setAddingTag(true)} className="mt-1.5 text-xs font-semibold text-brand hover:underline">+ Nouvelle rubrique</button></>
            )}
          </div>
          <div><label htmlFor="ev-date" className="label">Date de l’événement</label><input id="ev-date" type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} />{date && <p className="mt-1 text-xs text-muted">{fmtDate(date)}</p>}</div>
        </div>

        <div className="space-y-2 rounded-md border border-line p-3">
          <label className="flex cursor-pointer items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-brand" checked={published} onChange={(e) => setPublished(e.target.checked)} /><span className="text-sm"><span className="font-semibold">Visible sur le site</span><span className="block text-xs text-muted">Décochez pour garder un brouillon.</span></span></label>
          <label className={`flex items-center gap-3 ${published ? 'cursor-pointer' : 'opacity-50'}`}><input type="checkbox" className="h-5 w-5 accent-brand" disabled={!published} checked={featured && published} onChange={(e) => setFeatured(e.target.checked)} /><span className="text-sm"><span className="font-semibold">Mettre « À la une »</span><span className="block text-xs text-muted">Affichée en premier, en grand, en haut de la page Actualités.</span></span></label>
        </div>

        {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <div className="flex justify-end gap-3 border-t border-line pt-4">
          <button type="button" onClick={onClose} className="btn-outline btn !px-5 !py-2.5">Annuler</button>
          <button type="submit" disabled={busy || preparing} className="btn-primary !px-5 !py-2.5 disabled:opacity-60">{busy ? 'Envoi en cours…' : editing ? 'Enregistrer' : published ? 'Publier' : 'Enregistrer le brouillon'}</button>
        </div>
      </form>
    </Modal>
  )
}
