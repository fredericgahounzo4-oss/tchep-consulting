import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import { useSite } from '../context/SiteData'

export default function Admissions() {
  const { school, advantages, documents, rentrees, nextRentree } = useSite()
  const r = nextRentree
  return (
    <>
      <PageHero crumb="Intégration" eyebrow="Votre projet commence ici" title="Admissions & préinscription à Lomé">
        Découvrez les rentrées 2026-2027 et les étapes pour préparer votre dossier. Le formulaire en ligne transmet votre demande de préinscription au centre ; elle ne réserve pas de place tant que l’équipe ne l’a pas confirmée.
        <span className="mt-6 flex flex-wrap gap-4">
          <Link to="/preinscription" className="btn-primary uppercase">Préparer ma préinscription <Icon name="arrow_forward" className="text-lg" /></Link>
          <Link to="/contact" className="btn-dark uppercase">Parler à notre équipe</Link>
        </span>
      </PageHero>

      <section className="container-page space-y-12 py-12">
        <div className="card flex items-start gap-4 p-6">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-container text-brand"><Icon name="calendar_month" className="text-2xl" /></span>
          <div>
            <h2 className="font-bold">Quand commence la prochaine rentrée ?</h2>
            <p className="mt-1 text-sm text-muted">{r ? <>Rentrée annoncée : <strong className="tabular-nums text-ink">{r.label} {r.year}</strong>. Contactez l’équipe pour confirmer l’ouverture des inscriptions et la disponibilité de votre formation.</> : <>Les prochaines dates de rentrée seront annoncées bientôt. Contactez l’équipe pour être informé(e).</>}</p>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="font-display text-2xl font-bold">Rentrée académique 2026-2027</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {rentrees.map((x) => (
              <div key={x.id} className={`rounded-md border px-4 py-3 text-center ${x.id === r?.id ? 'border-brand bg-brand text-white' : 'border-line bg-white'}`}>
                <p className="font-bold tabular-nums">{x.label}</p>
                <p className={`text-xs tabular-nums ${x.id === r?.id ? 'text-brand-container' : 'text-muted'}`}>{x.year}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="space-y-2 rounded-md border border-line bg-surface-low p-6">
              <h3 className="font-bold">Niveau requis</h3>
              <p className="text-sm text-muted">{school.requiredLevel}. {school.diplomas}.</p>
            </div>
            <div className="space-y-2 rounded-md border border-line bg-surface-low p-6">
              <h3 className="font-bold">Pièces à fournir</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted">{documents.map((d) => <li key={d}>{d}</li>)}</ul>
            </div>
            <div className="space-y-2 rounded-md border border-line bg-surface-low p-6">
              <h3 className="font-bold">Durée et stage</h3>
              <p className="text-sm text-muted">Formation de 6 à 9 mois pour certains domaines, 2 à 3 ans pour d’autres, plus 3 mois de stage. Les stages sont obligatoires et sanctionnés par un rapport.</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-muted">
            {advantages.map((a) => <li key={a} className="flex items-center gap-1"><Icon name="check_circle" className="text-base text-brand" />{a}</li>)}
          </ul>
        </div>

        <div className="space-y-6">
          <h2 className="font-display text-2xl font-bold">Comment s’inscrire à {school.name} ?</h2>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <article className="card flex flex-col justify-between gap-6 p-8">
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold">1. Préparer son projet en ligne</h3>
                <p className="text-sm text-muted">Consultez la fiche de formation, puis préparez vos informations dans le parcours en cinq étapes.</p>
                <ol className="space-y-2 text-sm">
                  {['Mes informations personnelles', 'Choix de la rentrée', 'Choix de la formation', 'Récapitulatif et validation'].map((s, i) => (
                    <li key={s} className="flex items-center gap-3"><span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-container text-xs font-bold text-brand">{i + 1}</span>{s}</li>
                  ))}
                </ol>
              </div>
              <div><Link to="/preinscription" className="btn-primary uppercase">Préparer ma préinscription <Icon name="arrow_forward" className="text-lg" /></Link></div>
            </article>
            <article className="card flex flex-col justify-between gap-6 p-8">
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold">2. Contacter le centre pour connaître la suite</h3>
                <p className="text-sm text-muted">Contactez l’équipe par téléphone ou depuis la page de contact pour vérifier les sessions disponibles, les conditions d’accès et les pièces à fournir. Aucun paiement en ligne n’est demandé dans ce parcours.</p>
              </div>
              <div><a href={school.mainTel} className="btn-outline uppercase">Contacter le centre <Icon name="phone" className="text-lg" /></a></div>
            </article>
          </div>
        </div>
      </section>
    </>
  )
}
