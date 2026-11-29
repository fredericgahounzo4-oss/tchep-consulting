import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import { ApiError, postJson } from '../api'
import { useSite } from '../context/SiteData'

interface Data {
  nom: string
  prenoms: string
  naissance: string
  lieu: string
  email: string
  telephone: string
  nationalite: string
  adresse: string
  centre: string
  rentree: string
  formation: string
}

/** étape du formulaire où se trouve chaque champ (pour revenir sur l'étape fautive après une erreur du serveur) */
const FIELD_STEP: Record<string, number> = {
  nom: 0, prenoms: 0, naissance: 0, lieu: 0, email: 0, telephone: 0, nationalite: 0, adresse: 0,
  centre: 1, rentree: 2, formation: 3,
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const STEPS = ['Mes informations personnelles', 'Choix du centre', 'Choix de la rentrée', 'Choix de la formation', 'Récapitulatif et validation']

export default function Preinscription() {
  const { school, annexes, rentrees, formations, domains, nextRentree } = useSite()
  const [params] = useSearchParams()
  const [step, setStep] = useState(0)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [reference, setReference] = useState('')
  const [website, setWebsite] = useState('') // champ piège anti-robots : doit rester vide

  const CENTRES = useMemo(
    () => [
      { id: 'principal', title: school.nameUpper, detail: school.address, tag: 'Centre principal', recap: school.nameUpper },
      ...annexes.map((a) => ({
        id: a.name,
        title: `Annexe de ${a.name}`,
        detail: `${school.name} · Site annexe`,
        tag: 'Site annexe',
        recap: `${school.nameUpper} — Annexe de ${a.name}`,
      })),
    ],
    [school, annexes],
  )
  const [q, setQ] = useState('')
  const [errors, setErrors] = useState<Partial<Record<keyof Data, string>>>({})
  const [d, setD] = useState<Data>({
    nom: '', prenoms: '', naissance: '', lieu: '', email: '', telephone: '', nationalite: 'Togolaise', adresse: '',
    centre: 'principal', rentree: nextRentree?.id ?? '', formation: params.get('formation') ?? '',
  })

  const set = (k: keyof Data) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value })

  function validate(): boolean {
    const e: Partial<Record<keyof Data, string>> = {}
    if (step === 0) {
      if (!d.nom.trim()) e.nom = 'Champ obligatoire'
      if (!d.prenoms.trim()) e.prenoms = 'Champ obligatoire'
      if (!d.naissance) e.naissance = 'Champ obligatoire'
      if (!/^\S+@\S+\.\S+$/.test(d.email)) e.email = 'E-mail invalide'
      if (d.telephone.replace(/\D/g, '').length < 8) e.telephone = 'Téléphone invalide'
      if (!d.nationalite.trim()) e.nationalite = 'Champ obligatoire'
    }
    if (step === 2 && !rentrees.some((r) => r.id === d.rentree)) e.rentree = 'Choisissez une rentrée'
    if (step === 3 && !formations.some((f) => f.slug === d.formation)) e.formation = 'Choisissez une formation'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  // si la liste des rentrées change (contenu venant de l'API), on garde un choix valide
  useEffect(() => {
    setD((cur) => (rentrees.some((r) => r.id === cur.rentree) ? cur : { ...cur, rentree: nextRentree?.id ?? '' }))
  }, [rentrees, nextRentree])

  async function submit() {
    if (submitting) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await postJson<{ reference: string }>('/preinscriptions/', { ...d, website })
      setReference(res.reference)
      setDone(true)
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
        const fe = error.fieldErrors
        const known = Object.keys(fe).filter((k) => k in FIELD_STEP)
        const e: Partial<Record<keyof Data, string>> = {}
        known.forEach((k) => { e[k as keyof Data] = fe[k][0] })
        setErrors(e)
        if (known.length > 0) setStep(Math.min(...known.map((k) => FIELD_STEP[k])))
        setSubmitError(Object.values(fe).flat().join(' · '))
      } else {
        setSubmitError(error instanceof Error ? error.message : 'Envoi impossible pour le moment.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const next = () => { if (validate()) setStep((s) => Math.min(s + 1, STEPS.length - 1)) }
  const formation = formations.find((f) => f.slug === d.formation)
  const rentree = rentrees.find((r) => r.id === d.rentree)
  const centre = CENTRES.find((c) => c.id === d.centre) ?? CENTRES[0]
  const tokens = norm(q).split(/\s+/).filter(Boolean)
  const results = formations.filter((f) => {
    const hay = norm(`${f.name} ${f.level} ${f.domain}`)
    return tokens.every((t) => hay.includes(t))
  })

  const text = (k: keyof Data, label: string, type = 'text', req = true) => (
    <div>
      <label htmlFor={k} className="label">{label}{req && ' *'}</label>
      <input id={k} type={type} value={d[k]} onChange={set(k)} className={`field ${errors[k] ? '!border-red-600' : ''}`} />
      {errors[k] && <p className="mt-1 text-xs text-red-700">{errors[k]}</p>}
    </div>
  )

  if (done) {
    return (
      <section className="container-page py-20">
        <div className="card mx-auto max-w-xl space-y-4 p-10 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-container text-brand"><Icon name="check_circle" className="text-4xl" /></span>
          <h1 className="font-display text-2xl font-bold">Préinscription envoyée</h1>
          <p className="text-sm text-muted">Merci {d.prenoms}. Votre demande a bien été transmise au centre. Elle ne réserve pas encore de place : l’équipe vous contactera pour confirmer votre inscription à la rentrée du {rentree?.label} {rentree?.year}.</p>
          <p className="rounded-md border border-line bg-surface-low p-3 text-sm">Votre référence : <strong className="font-mono tracking-wide">{reference}</strong><span className="block text-xs text-muted">Conservez-la si vous appelez le centre.</span></p>
          <a href={school.mainTel} className="btn-primary"><Icon name="phone" className="text-lg" />{school.mainPhone}</a>
          <div><Link to="/" className="text-sm font-semibold text-brand hover:underline">Retour à l’accueil</Link></div>
        </div>
      </section>
    )
  }

  return (
    <section className="container-page py-12">
      <div className="mx-auto max-w-3xl space-y-8">
        <h1 className="font-display text-3xl font-bold">Ma préinscription {school.name}</h1>
        <div className="flex items-start gap-3 rounded-md border border-line bg-brand-container p-4 text-sm text-on-brand-container">
          <Icon name="info" className="text-xl" />
          <p>Votre demande est transmise au centre, qui vous recontacte pour la confirmer. Elle ne vaut pas inscription définitive ni réservation de place.</p>
        </div>

        <ol className="grid grid-cols-5 gap-1" aria-label="Étapes">
          {STEPS.map((s, i) => (
            <li key={s} className="text-center" aria-current={i === step ? 'step' : undefined}>
              <span className={`mx-auto mb-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${i <= step ? 'bg-brand text-white' : 'bg-surface-mid text-muted'}`}>{i + 1}</span>
              <span className="hidden text-[10px] font-semibold leading-tight text-muted md:block">{s}</span>
            </li>
          ))}
        </ol>

        <div className="card space-y-6 p-8">
          <div>
            <p className="text-xs font-semibold text-muted">Étape {step + 1} sur {STEPS.length}</p>
            <h2 className="font-display text-xl font-bold">{STEPS[step]}</h2>
          </div>

          {step === 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {text('nom', 'Nom officiel')}{text('prenoms', 'Prénoms officiels')}
              {text('naissance', 'Date de naissance', 'date')}{text('lieu', 'Lieu de naissance', 'text', false)}
              {text('email', 'Email', 'email')}{text('telephone', 'Téléphone', 'tel')}
              {text('nationalite', 'Nationalité')}{text('adresse', 'Adresse', 'text', false)}
            </div>
          )}

          {step === 1 && (
            <div role="radiogroup" aria-label="Centre" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CENTRES.map((c) => {
                const active = d.centre === c.id
                return (
                  <label
                    key={c.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-md border-2 p-4 transition focus-within:ring-2 focus-within:ring-brand/40 ${active ? 'border-brand bg-brand-container/40' : 'border-line hover:border-brand'} ${c.id === 'principal' ? 'sm:col-span-2' : ''}`}
                  >
                    <input type="radio" name="centre" value={c.id} checked={active} onChange={set('centre')} className="sr-only" />
                    <Icon name={active ? 'radio_button_checked' : 'radio_button_unchecked'} className="mt-0.5 shrink-0 text-2xl text-brand" />
                    <span>
                      <span className="block text-[11px] font-semibold uppercase tracking-widest text-brand">{c.tag}</span>
                      <span className="block font-bold">{c.title}</span>
                      <span className="mt-1 block text-sm text-muted">{c.detail}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          )}

          {step === 2 && rentrees.length === 0 && (
            <p className="rounded-md border border-line bg-surface-low p-4 text-sm text-muted">Aucune date de rentrée n’est annoncée pour le moment. Appelez le centre au {school.mainPhone} pour connaître la prochaine session.</p>
          )}
          {step === 2 && (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {rentrees.map((r) => (
                <label key={r.id} className={`cursor-pointer rounded-md border px-3 py-3 text-center transition ${d.rentree === r.id ? 'border-brand bg-brand text-white' : 'border-line hover:border-brand'}`}>
                  <input type="radio" name="rentree" value={r.id} checked={d.rentree === r.id} onChange={set('rentree')} className="sr-only" />
                  <span className="block text-sm font-bold tabular-nums">{r.label}</span>
                  <span className="block text-xs tabular-nums opacity-80">{r.year}</span>
                </label>
              ))}
            </div>
          )}

          {step === 2 && errors.rentree && <p className="text-xs text-red-700">{errors.rentree}</p>}

          {step === 3 && (
            <div className="space-y-3">
              <label htmlFor="formation-search" className="label">Formation *</label>

              {formation && (
                <div className="flex items-center justify-between gap-3 rounded-md border-2 border-brand bg-brand-container/40 p-3 text-sm">
                  <span>
                    <span className="block text-[11px] font-semibold uppercase tracking-widest text-brand">Formation choisie</span>
                    <span className="font-bold">{formation.name}</span>
                    <span className="block text-xs text-muted">{formation.level}</span>
                  </span>
                  <button type="button" aria-label="Retirer la formation choisie" onClick={() => setD({ ...d, formation: '' })} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-white hover:border-brand">
                    <Icon name="close" className="text-lg" />
                  </button>
                </div>
              )}

              <div className="relative">
                <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xl text-muted" />
                <input
                  id="formation-search"
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Rechercher une formation (ex : électricité, pharmacie, anglais…)"
                  autoComplete="off"
                  className={`field !pl-10 ${errors.formation ? '!border-red-600' : ''}`}
                />
              </div>
              <p className="text-xs text-muted" aria-live="polite">{results.length} formation{results.length > 1 ? 's' : ''} {q.trim() ? 'trouvée' + (results.length > 1 ? 's' : '') : 'disponibles'}</p>

              <div role="listbox" aria-label="Formations" className="max-h-72 overflow-y-auto rounded-md border border-line">
                {results.length === 0 && <p className="p-4 text-sm text-muted">Aucune formation ne correspond à « {q} ». Essayez un autre mot.</p>}
                {domains.map((dom) => {
                  const list = results.filter((f) => f.domain === dom)
                  if (list.length === 0) return null
                  return (
                    <div key={dom}>
                      <p className="sticky top-0 bg-surface-low px-4 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-muted">{dom}</p>
                      {list.map((f) => {
                        const active = d.formation === f.slug
                        return (
                          <button
                            key={f.slug}
                            type="button"
                            role="option"
                            aria-selected={active}
                            onClick={() => { setD({ ...d, formation: f.slug }); setErrors({}) }}
                            className={`flex w-full items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-left text-sm transition ${active ? 'bg-brand text-white' : 'hover:bg-brand-container/40'}`}
                          >
                            <span>
                              <span className="block font-semibold">{f.name}</span>
                              <span className={`block text-xs ${active ? 'text-white/80' : 'text-muted'}`}>{f.level}</span>
                            </span>
                            {active && <Icon name="check" className="text-xl" />}
                          </button>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
              {errors.formation && <p className="text-xs text-red-700">{errors.formation}</p>}
            </div>
          )}

          {step === 4 && (
            <dl className="divide-y divide-line text-sm">
              {([
                ['Nom', `${d.nom} ${d.prenoms}`], ['Naissance', `${d.naissance}${d.lieu ? ' à ' + d.lieu : ''}`], ['Email', d.email], ['Téléphone', d.telephone],
                ['Nationalité', d.nationalite], ['Adresse', d.adresse || '—'], ['Centre', centre.recap], ['Rentrée', `${rentree?.label} ${rentree?.year}`],
                ['Formation', formation ? `${formation.name} (${formation.level})` : '—'],
              ] as const).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
              ))}
            </dl>
          )}

          <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label htmlFor="pre-site">Ne pas remplir</label><input id="pre-site" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
          {submitError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{submitError}</p>}
          <div className="flex justify-between gap-4 pt-2">
            <button type="button" className="btn-outline" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>Retour</button>
            {step < STEPS.length - 1 ? (
              <button type="button" className="btn-primary" onClick={next}>Continuer <Icon name="arrow_forward" className="text-lg" /></button>
            ) : (
              <button type="button" className="btn-primary disabled:opacity-60" disabled={submitting} onClick={submit}>{submitting ? 'Envoi en cours…' : 'Valider mon dossier'} <Icon name="check" className="text-lg" /></button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
