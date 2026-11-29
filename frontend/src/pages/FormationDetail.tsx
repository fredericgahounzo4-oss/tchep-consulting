import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import FormationCard, { DOMAIN_ICON } from '../components/FormationCard'
import FormationVisual from '../components/FormationVisual'
import { useSite } from '../context/SiteData'

export default function FormationDetail() {
  const { school, formations, advantages, documents } = useSite()
  const { slug } = useParams()
  const f = formations.find((x) => x.slug === slug)

  if (!f) {
    return (
      <section className="container-page py-20 text-center">
        <h1 className="font-display text-3xl font-bold">Formation introuvable</h1>
        <Link to="/formations" className="btn-primary mt-6">Retour aux formations</Link>
      </section>
    )
  }
  const similar = formations.filter((x) => x.domain === f.domain && x.slug !== f.slug).slice(0, 3)

  return (
    <>
      <PageHero crumb={f.name} eyebrow={f.domain} title={f.name}>
        {f.level} · Durée : {f.duration}
      </PageHero>
      <section className="container-page grid grid-cols-1 gap-8 py-12 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <div className="overflow-hidden rounded-md border border-line"><FormationVisual formation={f} fallbackClass="h-72 md:h-96" photoClass="max-h-[32rem]" iconSize="text-7xl" /></div>
          <div className="card space-y-4 p-6">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-container text-brand"><Icon name={DOMAIN_ICON[f.domain] ?? 'category'} className="text-2xl" /></span>
              <h2 className="font-display text-xl font-bold">À retenir</h2>
            </div>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div><dt className="text-muted">Domaine</dt><dd className="font-semibold">{f.domain}</dd></div>
              <div><dt className="text-muted">Niveau / diplôme</dt><dd className="font-semibold">{f.level}</dd></div>
              <div><dt className="text-muted">Durée</dt><dd className="font-semibold">{f.duration}</dd></div>
              <div><dt className="text-muted">Niveau requis</dt><dd className="font-semibold">{school.requiredLevel}</dd></div>
            </dl>
            <p className="text-sm text-muted">Les stages sont obligatoires et sanctionnés par un rapport. Contactez l’équipe pour connaître le programme détaillé et les sessions disponibles.</p>
          </div>
          <div className="card p-6">
            <h2 className="mb-3 font-display text-xl font-bold">Pièces à fournir</h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted">{documents.map((d) => <li key={d}>{d}</li>)}</ul>
          </div>
        </div>
        <aside className="space-y-6">
          <div className="rounded-lg bg-navy p-6 text-white">
            <h2 className="font-display text-lg font-bold">Je suis intéressé(e)</h2>
            <p className="mt-2 text-sm text-muted-dark">Préparez votre dossier en ligne ou appelez notre équipe.</p>
            <div className="mt-4 flex flex-col gap-3">
              <Link to={`/preinscription?formation=${f.slug}`} className="btn-primary">Se préinscrire <Icon name="arrow_forward" className="text-lg" /></Link>
              <a href={school.mainTel} className="btn-dark"><Icon name="phone" className="text-lg" />{school.mainPhone}</a>
            </div>
          </div>
          <div className="card p-6">
            <h3 className="mb-2 font-bold">Le centre vous offre</h3>
            <ul className="space-y-2 text-sm text-muted">
              {advantages.map((a) => <li key={a} className="flex gap-2"><Icon name="check_circle" className="text-lg text-brand" />{a}</li>)}
            </ul>
          </div>
        </aside>
      </section>
      {similar.length > 0 && (
        <section className="container-page pb-12">
          <h2 className="mb-6 font-display text-2xl font-bold">Formations similaires</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{similar.map((s) => <FormationCard key={s.slug} f={s} />)}</div>
        </section>
      )}
    </>
  )
}
