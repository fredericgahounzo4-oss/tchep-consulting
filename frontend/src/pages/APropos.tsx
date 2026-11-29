import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import { useSite } from '../context/SiteData'

const VALUES = ['Excellence', 'Pratique', 'Professionnalisme', 'Accompagnement', 'Innovation', 'Responsabilité']

export default function APropos() {
  const { school } = useSite()
  return (
    <>
      <PageHero crumb="À propos" eyebrow={`${school.name} · Formation professionnelle`} title={`À propos de ${school.name}`}>
        Des compétences pratiques pour construire votre avenir professionnel. {school.name} inscrit son projet de formation dans la préparation professionnelle, l’accompagnement, l’insertion, l’entrepreneuriat et l’évolution numérique.
      </PageHero>

      <section className="container-page grid grid-cols-1 gap-8 py-12 md:grid-cols-2">
        {[['flag', 'Des compétences, un avenir', 'Notre mission', 'Permettre aux apprenants de développer des compétences pratiques et professionnelles pour mieux préparer leur avenir.'],
          ['visibility', 'Projection', 'Notre vision', 'Contribuer à la formation professionnelle et au développement des compétences, en donnant une place à la pratique et à la préparation à l’insertion.']].map(([i, e, t, d]) => (
          <article key={t} className="card space-y-3 p-8">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white"><Icon name={i} className="text-2xl" /></span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-brand">{e}</span>
            <h2 className="font-display text-2xl font-bold">{t}</h2>
            <p className="text-sm text-muted">{d}</p>
          </article>
        ))}
      </section>

      <section className="bg-navy text-white">
        <div className="container-page py-12">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-accent-soft">Les repères de notre projet</span>
          <h2 className="mt-1 font-display text-3xl font-bold">Des valeurs qui nous orientent</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {VALUES.map((v, i) => (
              <div key={v} className="rounded-md border border-navy-line bg-navy-elevated p-4">
                <span className="font-mono text-sm text-accent-soft">0{i + 1}</span>
                <p className="mt-1 font-bold">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page grid grid-cols-1 items-center gap-10 py-12 lg:grid-cols-2">
        <div className="space-y-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-brand">Du savoir au savoir-faire</span>
          <h2 className="font-display text-3xl font-bold">Apprendre en pratiquant</h2>
          <p className="text-sm text-muted">Acquérir des connaissances, les mettre à l’épreuve dans des travaux pratiques et des projets : cette démarche prépare à mobiliser ses compétences en situation professionnelle.</p>
          <ul className="space-y-2 text-sm">
            {['Acquérir des connaissances', 'Apprendre par les travaux pratiques', 'Réaliser des projets', 'Développer ses compétences', 'Se préparer au monde professionnel'].map((x) => (
              <li key={x} className="flex items-center gap-2"><Icon name="check_circle" className="text-xl text-brand" />{x}</li>
            ))}
          </ul>
          <Link to="/formations" className="btn-primary">Découvrir nos formations <Icon name="arrow_forward" className="text-lg" /></Link>
        </div>
        <img src="/assets/salle-informatique-tc.jpg" alt="Apprenants de TCHEP Consulting Services" className="w-full rounded-xl border border-line object-cover" />
      </section>
    </>
  )
}
