import { useState } from 'react'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import { ApiError, postJson } from '../api'
import { useSite } from '../context/SiteData'

export default function Contact() {
  const { school } = useSite()
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)
  const [v, setV] = useState({ nom: '', email: '', telephone: '', sujet: '', message: '', website: '' })
  const [err, setErr] = useState('')
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (sending) return
    if (!v.nom.trim() || !v.sujet.trim() || !v.message.trim()) return setErr('Merci de renseigner le nom, le sujet et le message.')
    if (!v.email.trim() && !v.telephone.trim()) return setErr('Indiquez un e-mail ou un téléphone pour que nous puissions vous répondre.')
    setErr('')
    setSending(true)
    try {
      await postJson('/contact/', v)
      setSent(true)
    } catch (error) {
      const fields = error instanceof ApiError ? Object.values(error.fieldErrors).flat() : []
      setErr(fields.length ? fields.join(' ') : error instanceof Error ? error.message : 'Envoi impossible pour le moment.')
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <PageHero crumb="Contact" eyebrow={`${school.name} · Formation professionnelle`} title={`Contactez ${school.name}`}>
        Parlons de votre formation et de votre projet professionnel.
      </PageHero>
      <section className="container-page grid grid-cols-1 gap-8 py-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="card space-y-4 p-8">
            <h3 className="font-display text-lg font-bold">Localisation</h3>
            <div className="map-wrapper overflow-hidden rounded-md border border-line">
              <iframe
                title={`Localisation de ${school.name}`}
                width="100%"
                height="450"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${school.latitude},${school.longitude}&z=17&output=embed`}
              />
            </div>
            <p className="flex items-start gap-2 text-sm text-muted"><Icon name="location_on" className="text-xl text-brand" />{school.address}</p>
          </div>
        </div>

        <div className="card space-y-6 p-8 shadow-sm lg:col-span-7">
          {sent ? (
            <div className="space-y-3 py-10 text-center">
              <Icon name="check_circle" className="text-5xl text-brand" />
              <h2 className="font-display text-2xl font-bold">Message envoyé</h2>
              <p className="text-sm text-muted">Merci, votre message a bien été transmis à l’équipe. Nous vous répondrons dès que possible. Pour une demande urgente, appelez-nous au {school.mainPhone}.</p>
              <button className="btn-outline" onClick={() => { setSent(false); setV({ nom: '', email: '', telephone: '', sujet: '', message: '', website: '' }) }}>Écrire un autre message</button>
            </div>
          ) : (
            <>
              <div>
                <h2 className="font-display text-2xl font-bold">Écrivez-nous</h2>
                <p className="text-sm text-muted">Indiquez un e-mail ou un téléphone pour que notre équipe puisse vous répondre.</p>
              </div>
              <form onSubmit={submit} className="space-y-4" noValidate>
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label htmlFor="c-site">Ne pas remplir</label><input id="c-site" tabIndex={-1} autoComplete="off" value={v.website} onChange={set('website')} /></div>
                <div><label htmlFor="c-nom" className="label">Nom *</label><input id="c-nom" value={v.nom} onChange={set('nom')} placeholder="Votre nom complet" className="field" /></div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div><label htmlFor="c-email" className="label">E-mail</label><input id="c-email" type="email" value={v.email} onChange={set('email')} placeholder="vous@exemple.com" className="field" /></div>
                  <div><label htmlFor="c-tel" className="label">Téléphone</label><input id="c-tel" type="tel" value={v.telephone} onChange={set('telephone')} placeholder="+228 …" className="field" /></div>
                </div>
                <div><label htmlFor="c-sujet" className="label">Sujet *</label><input id="c-sujet" value={v.sujet} onChange={set('sujet')} className="field" /></div>
                <div><label htmlFor="c-msg" className="label">Message *</label><textarea id="c-msg" rows={5} value={v.message} onChange={set('message')} className="field" /></div>
                {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
                <p className="text-xs text-muted">Ces informations servent à traiter votre demande.</p>
                <button type="submit" disabled={sending} className="btn-primary disabled:opacity-60">{sending ? 'Envoi en cours…' : 'Envoyer mon message'} <Icon name="send" className="text-lg" /></button>
              </form>
            </>
          )}
        </div>
      </section>
    </>
  )
}
