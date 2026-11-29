import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import PhoneLines from '../components/PhoneLines'
import { useSite } from '../context/SiteData'

export default function Centres() {
  const { school, formations, annexes } = useSite()
  const [annexe, setAnnexe] = useState<string | null>(null)
  const current = annexes.find((a) => a.name === annexe)
  return (
    <>
      <PageHero crumb="Notre centre" eyebrow={`${school.nameUpper}, près de vous`} title="Notre centre de formation">
        Découvrez le centre de formation professionnelle {school.name} à Lomé, au Togo : formations, coordonnées et rentrées pour préparer votre parcours.
      </PageHero>

      <section className="container-page py-12">
        <article className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
          <img src="/assets/grh.jpg" alt={`Apprenants devant le centre ${school.name}`} style={{ objectPosition: 'center 40%' }} className="aspect-[16/9] w-full object-cover lg:aspect-[2/1]" />
          <div className="flex items-center justify-between gap-4 bg-navy p-8 text-white">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-widest text-accent-soft">Lomé, Togo</span>
              <h2 className="mt-1 font-display text-2xl font-bold">{school.nameUpper}</h2>
            </div>
            <span className="shrink-0 rounded-full border border-navy-line bg-navy-elevated px-4 py-1 text-xs font-semibold tabular-nums">{formations.length} formations</span>
          </div>
          <div className="space-y-6 p-8">
            <p className="text-pretty text-sm text-muted">
              À Agoè Légbassito, à Lomé au Togo, {school.name} vous accompagne dans le choix de votre formation professionnelle et la préparation de votre parcours. Diplômes d’État : modulaire, CFA, BT, BEP, CAP.
            </p>
            <div className="space-y-4 rounded-md border border-line bg-surface-low p-6 text-sm">
              <div className="flex items-start gap-3"><Icon name="location_on" className="shrink-0 text-2xl text-brand" /><span>{school.address}</span></div>
              <div className="flex items-start gap-3"><Icon name="phone" className="shrink-0 text-2xl text-brand" /><PhoneLines /></div>
              <div className="flex items-start gap-3"><Icon name="mail" className="shrink-0 text-2xl text-brand" /><a href={`mailto:${school.email}`} className="break-all font-semibold hover:text-brand">{school.email}</a></div>
              <div className="flex items-start gap-3"><Icon name="badge" className="shrink-0 text-2xl text-brand" /><span>Niveau requis : {school.requiredLevel}</span></div>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link to="/preinscription" className="btn-primary">Préparer ma préinscription <Icon name="arrow_forward" className="text-lg" /></Link>
              <Link to="/formations" className="btn-outline">Voir les formations</Link>
            </div>
          </div>
        </article>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[['cuisine-pratique.jpg', 'Pratique en cuisine / pâtisserie'], ['salle-informatique-tc.jpg', 'Cours en salle d’informatique'], ['hopital-dogta-lafie.jpg', 'Visite d’entreprise à l’Hôpital Dogta-Lafié']].map(([img, t]) => (
            <figure key={img} className="overflow-hidden rounded-md border border-line">
              <img src={`/assets/${img}`} alt={t} className="h-36 w-full object-cover md:h-52" />
              <figcaption className="p-2 text-xs font-semibold text-muted">{t}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="container-page pb-12">
        <div className="rounded-lg border border-line bg-white p-8 shadow-sm">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-brand">Site annexe</span>
          <h2 className="mt-1 font-display text-2xl font-bold">Nos annexes près de chez vous</h2>
          <p className="mt-2 text-sm text-muted">En plus du centre principal, {school.name} est présent dans plusieurs quartiers de Lomé et des environs.</p>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {annexes.map((a) => {
              const active = annexe === a.name
              return (
                <li key={a.name}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAnnexe(active ? null : a.name)}
                    className={`flex w-full items-center gap-2 rounded-md border p-4 text-left text-sm font-semibold transition-colors ${active ? 'border-brand bg-brand text-white' : 'border-line bg-surface-low hover:border-brand hover:text-brand'}`}
                  >
                    <Icon name="location_on" className={`shrink-0 text-2xl ${active ? 'text-white' : 'text-brand'}`} />
                    {a.name}
                  </button>
                </li>
              )
            })}
          </ul>
          {current && (
            <figure className="mx-auto mt-6 max-w-2xl overflow-hidden rounded-md border border-line">
              {current.img ? (
                <img src={current.img} alt={`Apprenants de l’annexe de ${current.name}`} style={{ objectPosition: 'center 30%' }} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-surface-low text-sm text-muted">
                  <Icon name="photo_camera" className="text-4xl text-brand" />
                  Photos de cette annexe bientôt disponibles
                </div>
              )}
              <figcaption className="bg-navy p-3 text-sm font-semibold text-white">Annexe de {current.name}</figcaption>
            </figure>
          )}
        </div>
      </section>

      <section className="bg-surface-low">
        <div className="container-page flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-brand">Un projet, un échange</span>
            <h2 className="mt-1 font-display text-2xl font-bold">Trouvez le parcours qui vous correspond.</h2>
            <p className="mt-2 max-w-xl text-sm text-muted">Notre équipe vous aide à préparer votre projet.</p>
          </div>
          <Link to="/contact" className="btn-primary">Parler à notre équipe <Icon name="arrow_forward" className="text-lg" /></Link>
        </div>
      </section>
    </>
  )
}
