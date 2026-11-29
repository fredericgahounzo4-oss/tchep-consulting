import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import type { HeroImage } from '../components/HeroSlides'

const STEPS = [
  ['Je me forme', 'Acquérir les bases de mon métier, jusqu’à la fin de formation ou la certification prévue par mon parcours.'],
  ['Je développe mes compétences', 'Pratiquer, réaliser des projets et apprendre à présenter ce que je sais faire.'],
  ['Je prépare mon projet professionnel', 'Identifier mes objectifs et préparer mes démarches avec les dispositifs d’accompagnement disponibles.'],
  ['Je recherche un stage', 'Les stages sont obligatoires (3 mois) et sanctionnés par un rapport : explorer les possibilités et préparer mes candidatures.'],
  ['Je saisis des opportunités', 'Me positionner sur des possibilités correspondant à mon projet et à mes compétences.'],
  ['Je construis mon avenir professionnel', 'Avancer vers l’emploi, l’auto-emploi ou l’entrepreneuriat et garder un lien après ma formation.'],
]

const AXES = [
  ['description', 'Préparation du CV', 'Mettre en valeur les compétences, les projets et les premières expériences.'],
  ['record_voice_over', 'Préparation aux entretiens', 'Apprendre à expliquer son parcours et à préparer ses échanges professionnels.'],
  ['badge', 'Présentation professionnelle', 'Présenter son savoir-faire et les réalisations qui illustrent son travail.'],
  ['work_history', 'Recherche de stage', 'Repérer des structures et préparer une démarche de candidature adaptée.'],
  ['business_center', 'Recherche d’emploi', 'Comprendre une offre et organiser les étapes de sa recherche.'],
  ['hub', 'Réseau professionnel', 'Développer des échanges et identifier des interlocuteurs dans son domaine.'],
]

const HERO_IMAGES: HeroImage[] = [
  { src: '/assets/ceremonie-diplomes.jpg', alt: 'Cérémonie de remise des diplômes', position: 'center 72%' },
  { src: '/assets/ceremonie-assis.jpg', alt: 'Diplômés assis pendant la cérémonie', position: 'center 76%' },
  { src: '/assets/equipe-ceremonie.jpg', alt: 'Équipe TCHEP Consulting Services à la cérémonie', position: 'center 47%' },
  { src: '/assets/diplomes-remis.jpg', alt: 'Diplômés avec leurs parchemins', position: 'center 50%' },
  { src: '/assets/studio-tv.jpg', alt: 'Visite d’un studio de télévision', position: 'center 48%' },
  { src: '/assets/groupe-visite-site.jpg', alt: 'Groupe d’apprenants en visite', position: 'center 57%' },
]

export default function Insertion() {
  return (
    <>
      <PageHero crumb="Opportunités" eyebrow="Apprendre. Pratiquer. Se préparer. Avancer." title="De la formation à l’insertion professionnelle" images={HERO_IMAGES}>
        TCHEP Consulting Services accompagne ses apprenants dans la construction de leur projet professionnel et leur préparation au monde du travail.
        <span className="mt-6 flex flex-wrap gap-4">
          <a href="#parcours" className="btn-primary">Découvrir notre accompagnement <Icon name="arrow_forward" className="text-lg" /></a>
          <a href="#axes" className="btn-dark">Nos axes de préparation</a>
        </span>
      </PageHero>

      <section className="container-page pb-4 pt-12">
        <div className="mb-6">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-brand">Apprendre sur le terrain</span>
          <h2 className="mt-1 font-display text-3xl font-bold">Visites d’entreprise et mises en situation</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[['hopital-dogta-lafie.jpg', 'Visite d’entreprise à l’Hôpital Dogta-Lafié', 'center 40%'], ['chantier-genie-civil.jpg', 'Mise en situation sur chantier', 'center 25%'], ['transport-transit.jpg', 'Visite d’entreprise au port de Lomé', 'center 62%'], ['cuisine-pratique.jpg', 'Pratique en cuisine', 'center 30%']].map(([img, t, pos]) => (
            <figure key={img} className="overflow-hidden rounded-md border border-line bg-white">
              <img src={`/assets/${img}`} alt={t} loading="lazy" style={{ objectPosition: pos }} className="h-44 w-full object-cover" />
              <figcaption className="p-3 text-xs font-semibold text-muted">{t}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section id="parcours" className="container-page space-y-8 py-12">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-brand">La formation ne s’arrête pas à la fin des cours.</span>
          <h2 className="mt-1 font-display text-3xl font-bold">Votre parcours vers le monde professionnel</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted">Chaque parcours avance à son rythme. Des compétences à la première expérience, puis à l’emploi ou à la création d’activité, construisez les étapes de votre projet.</p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map(([t, d], i) => (
            <article key={t} className="card space-y-2 p-6">
              <span className="font-mono text-3xl font-medium text-brand">0{i + 1}</span>
              <h3 className="font-bold">{t}</h3>
              <p className="text-sm text-muted">{d}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="axes" className="bg-surface-low">
        <div className="container-page space-y-8 py-12">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-brand">Se préparer, pas à pas</span>
            <h2 className="mt-1 font-display text-3xl font-bold">Préparer son entrée dans le monde professionnel</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">Les services et modalités disponibles sont précisés par l’équipe selon votre parcours.</p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {AXES.map(([i, t, d]) => (
              <article key={t} className="flex items-start gap-4 rounded-md border border-line bg-white p-6">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-container text-brand"><Icon name={i} className="text-2xl" /></span>
                <div><h3 className="font-bold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex flex-col items-start justify-between gap-6 rounded-lg bg-navy p-8 text-white md:flex-row md:items-center">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-accent-soft">La prochaine étape peut commencer ici</span>
            <h2 className="mt-1 font-display text-2xl font-bold">Opportunités</h2>
            <p className="mt-1 max-w-xl text-sm text-muted-dark">Stages, emplois, missions et événements carrière : seules les opportunités autorisées à la publication sont affichées. Rapprochez-vous de l’équipe pour en savoir plus.</p>
          </div>
          <Link to="/contact" className="btn-primary shrink-0">Contacter l’équipe <Icon name="arrow_forward" className="text-lg" /></Link>
        </div>
      </section>
    </>
  )
}
