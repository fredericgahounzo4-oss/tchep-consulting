import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import HeroVideo from '../components/HeroVideo'
import { useSite } from '../context/SiteData'

const HIGHLIGHTS = [
  { slug: 'aide-soignant-formation', img: 'hopital-dogta-lafie.jpg', title: 'Aide-soignant', meta: 'Modulaire · 2 ans + stage' },
  { slug: 'transport-logistique-et-transit-douane-formation', img: 'transport-logistique.jpg', title: 'Transport logistique & transit', meta: 'Modulaire · 1 à 9 mois + stage' },
  { slug: 'cuisine-patisserie-formation', img: 'cuisine-pratique.jpg', title: 'Cuisine & pâtisserie', meta: 'Modulaire · 1 à 9 mois + stage' },
  { slug: 'developpement-web-et-mobile-formation', img: 'developpement-web.jpg', title: 'Développement web et mobile', meta: 'Modulaire · 1 à 9 mois + stage' },
  { slug: 'hotesse-d-accueil-formation', img: 'hotesse-accueil.jpg', title: 'Hôtesse d’accueil', meta: 'Modulaire · 1 à 9 mois + stage' },
  { slug: 'comptabilite-pratique-audit-finance-formation', img: '/formations/comptabilite-pratique-audit-finance-formation.jpg', title: 'Comptabilité (pratique, audit, finance)', meta: 'Modulaire · 1 à 9 mois + stage' },
]

const THUMBS = [
  ['/formations/comptabilite-pratique-audit-finance-formation.jpg', 'Comptabilité pratique'],
  ['visite-port-lome.jpg', 'Transport & transit'],
  ['salle-informatique.jpg', 'Informatique'],
  ['pratique-cuisine.jpg', 'Cuisine & pâtisserie'],
  ['secretariat-medical.jpg', 'Secrétariat médical'],
  ['hotesse-accueil.jpg', 'Hôtesse d’accueil'],
]

const VALUES = [
  ['workspace_premium', 'Formations de qualité', 'Encadrées par des professionnels.'],
  ['school', 'Compétences pratiques', 'Pour développer les savoir-faire recherchés.'],
  ['groups', 'Accompagnement personnalisé', 'Tout au long du parcours.'],
  ['trending_up', 'Insertion professionnelle', 'Accompagnement vers les stages et l’emploi.'],
]

const QUICK = [
  ['school', 'Nos formations', 'Découvrez nos filières', '/formations'],
  ['location_on', 'Notre centre', 'Trouvez-nous à Lomé', '/centres'],
  ['edit_document', 'Intégration', 'Comment s’inscrire ?', '/admissions'],
  ['work', 'Opportunités', 'Notre accompagnement', '/insertion-professionnelle'],
  ['chat', 'Contact', 'Échangez avec nous', '/contact'],
]

export default function Home() {
  const { school, formations, nextRentree, rentrees, annexes } = useSite()
  const r = nextRentree
  const exists = new Set(formations.map((f) => f.slug))
  return (
    <>
      <section className="relative overflow-hidden bg-navy pb-20 pt-12 text-white">
        <div className="container-page grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="z-10 flex flex-col justify-center gap-6 lg:col-span-5">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-muted-dark">Formation • Compétences • Emploi</span>
            <h1 className="text-balance font-display text-[32px] font-extrabold leading-tight tracking-tight lg:text-6xl lg:leading-[1.1]">
              Votre centre<br />de formation<br /><span className="text-accent">au Togo</span>
            </h1>
            <p className="max-w-prose text-pretty text-muted-dark">
              {school.name} est un centre de formation professionnelle au Togo, à Lomé. Notre centre à Agoè Légbassito vous accompagne dans le choix d’une formation et la préparation de votre parcours professionnel.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/formations" className="btn-primary !py-3.5">Découvrir nos formations <Icon name="arrow_forward" className="text-lg" /></Link>
              <Link to="/preinscription" className="btn-dark !py-3.5">Se préinscrire</Link>
            </div>
          </div>
          <div className="relative flex flex-col justify-center gap-4 lg:col-span-7">
            <HeroVideo src="/assets/hero.mp4" poster="/assets/hero-poster.jpg" title="Présentation de TCHEP Consulting Services" />
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {THUMBS.map(([img, t]) => (
                <div key={t} className="rounded border border-navy-line bg-navy-elevated p-1">
                  <img src={img.startsWith('/') ? img : `/assets/${img}`} alt={t} className="mb-1 h-14 w-full rounded-sm object-cover" />
                  <p className="text-[11px] font-semibold leading-tight">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page relative z-20 -mt-10">
        <div className="grid grid-cols-1 gap-4 rounded-lg border border-line bg-white p-4 shadow-md sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(([icon, t, d], i) => (
            <div key={t} className={`flex items-start gap-2 ${i < 3 ? 'lg:border-r lg:border-line lg:pr-2' : ''}`}>
              <Icon name={icon} className="shrink-0 text-2xl text-brand" />
              <div><h2 className="text-sm font-semibold">{t}</h2><p className="text-sm text-muted">{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page mt-6">
        <div className="flex flex-col items-center justify-between gap-6 rounded-lg bg-brand-dark px-8 py-6 text-white md:flex-row">
          <div className="flex items-center gap-4"><Icon name="calendar_month" className="text-3xl text-muted-dark" /><h2 className="font-display text-xl font-bold">Prochaine rentrée</h2></div>
          <div className="rounded-md bg-white px-8 py-2 text-center text-ink shadow-sm">
            {r ? (
              <>
                <p className="font-bold tabular-nums">{r.label} {r.year}</p>
                <p className="text-xs text-muted">Rentrée académique 2026-2027</p>
              </>
            ) : (
              <p className="text-sm font-semibold">Dates bientôt annoncées</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {rentrees.length > 0 && <span className="text-sm text-muted-dark">{rentrees.length} rentrée{rentrees.length > 1 ? 's' : ''} à venir</span>}
            <Link to="/admissions" className="btn-primary !bg-brand hover:!bg-navy">Voir les rentrées <Icon name="arrow_forward" className="text-lg" /></Link>
          </div>
        </div>
      </section>

      <section className="mt-8 border-b border-line">
        <div className="container-page grid grid-cols-2 gap-4 py-6 sm:grid-cols-3 lg:grid-cols-5">
          {QUICK.map(([icon, t, d, to]) => (
            <Link key={to} to={to} className="flex items-center gap-2 rounded p-2 transition-colors hover:bg-surface-low">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-container text-brand"><Icon name={icon} className="text-xl" /></span>
              <div><p className="text-sm font-semibold">{t}</p><p className="text-xs text-muted">{d}</p></div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page py-12">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-[28px] font-bold lg:text-4xl">Nos formations phares</h2>
            <p className="mt-1 text-sm text-muted">Des formations pour développer vos compétences et préparer votre avenir.</p>
          </div>
          <Link to="/formations" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand hover:underline">Voir toutes les formations <Icon name="arrow_forward" className="text-lg" /></Link>
        </div>
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map((h) => (
            <article key={h.title} className="card flex h-full flex-col justify-between overflow-hidden">
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-mid"><img src={h.img.startsWith('/') ? h.img : `/assets/${h.img}`} alt={h.title} className="h-full w-full object-cover" /></div>
                <div className="space-y-1 p-6">
                  <h3 className="font-bold">{h.title}</h3>
                  <p className="text-xs font-semibold text-muted">{h.meta}</p>
                  <p className="text-sm text-muted">Diplôme d’État · stage obligatoire en entreprise.</p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <Link to={exists.has(h.slug) ? `/formations/${h.slug}` : '/formations'} className="btn-primary w-full">Voir la formation <Icon name="arrow_forward" className="text-lg" /></Link>
              </div>
            </article>
          ))}
        </div>
        <div className="card mt-8 flex items-center gap-4 p-6">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-container text-brand"><Icon name="verified" className="text-2xl" /></span>
          <div>
            <p className="text-sm font-bold uppercase tracking-wide">Centre de formation professionnelle · Diplômes d’État</p>
            <p className="mt-1 font-mono text-xs text-muted">Modulaire · CFA · BT · BEP · CAP</p>
          </div>
        </div>
      </section>

      <section className="bg-navy text-white">
        <div className="container-page grid grid-cols-1 gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[['school', 'Des compétences', 'Pour construire votre parcours'], ['apartment', 'Notre centre', 'TCHEP Consulting à Lomé'], ['trending_up', 'Votre insertion', 'Un accompagnement vers l’avenir'], ['groups', 'Votre projet', 'Des échanges avec notre équipe']].map(([i, t, d]) => (
            <div key={t} className="flex items-center gap-4"><Icon name={i} className="text-3xl text-muted-dark" /><div><h3 className="font-bold">{t}</h3><p className="text-sm text-muted-dark">{d}</p></div></div>
          ))}
        </div>
      </section>

      <section className="container-page grid grid-cols-1 items-stretch gap-6 py-12 lg:grid-cols-3">
        {[
          ['apartment', 'Notre centre', 'Agoè Légbassito, à Lomé, à côté du lycée des Sœurs Agata Careli.', 'Découvrir le centre', '/centres'],
          ['calendar_month', 'Intégration & préinscription', 'Commencez votre parcours en quelques étapes simples.', 'Comment s’inscrire ?', '/admissions'],
          ['work', 'Opportunités', 'Formation, préparation et accompagnement vers l’emploi.', 'Notre engagement', '/insertion-professionnelle'],
        ].map(([i, t, d, l, to]) => (
          <article key={t} className="flex items-start gap-4 rounded-md border border-line bg-surface-low p-6">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white"><Icon name={i} className="text-2xl" /></span>
            <div className="flex flex-col gap-2">
              <h3 className="font-bold">{t}</h3>
              <p className="text-sm text-muted">{d}</p>
              <div className="pt-1"><Link to={to} className="btn-outline !px-4 !py-2 !text-xs">{l} <Icon name="arrow_forward" className="text-base" /></Link></div>
            </div>
          </article>
        ))}
      </section>

      {annexes.length > 0 && (
        <section className="container-page pb-12">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-brand">Sites annexes</span>
          <h2 className="mt-1 font-display text-[28px] font-bold lg:text-4xl">Nos annexes près de chez vous</h2>
          <p className="mt-2 max-w-2xl text-muted">En plus du centre principal, {school.name} est présent dans plusieurs quartiers de Lomé et des environs.</p>
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {annexes.map((a) => (
              <li key={a.name}>
                <Link to="/centres" className="group block overflow-hidden rounded-md border border-line bg-white transition-shadow hover:shadow-md">
                  {a.img ? (
                    <img src={a.img} alt={`Annexe de ${a.name}`} loading="lazy" style={{ objectPosition: 'center 30%' }} className="aspect-[16/9] w-full object-cover sm:aspect-[4/3]" />
                  ) : (
                    <div className="flex aspect-[16/9] w-full items-center justify-center bg-surface-low sm:aspect-[4/3]"><Icon name="location_on" className="text-5xl text-brand" /></div>
                  )}
                  <span className="flex items-center justify-between gap-2 p-4 font-semibold group-hover:text-brand">
                    <span className="inline-flex items-center gap-2"><Icon name="location_on" className="text-xl text-brand" />Annexe de {a.name}</span>
                    <Icon name="arrow_forward" className="text-lg" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-t border-line bg-surface-low">
        <div className="container-page grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-12">
          <div className="flex items-start gap-4 lg:col-span-6">
            <Icon name="format_quote" className="shrink-0 text-5xl text-brand" />
            <blockquote className="text-pretty italic text-muted">Apprendre, pratiquer et préparer la suite.<br />Votre avenir se construit étape par étape.</blockquote>
          </div>
          <div className="lg:col-span-6">
            <h3 className="mb-4 font-bold">Restons en lien</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[['newspaper', 'Nos actualités', '/actualites'], ['chat', 'Parlons de votre projet', '/contact'], ['edit_document', 'Se préinscrire', '/preinscription']].map(([i, t, to]) => (
                <Link key={to} to={to} className="flex flex-col items-center gap-1 rounded p-2 text-center text-xs font-semibold text-muted transition-colors hover:bg-white">
                  <Icon name={i} className="text-3xl" />{t}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand text-white">
        <div className="container-page flex flex-col items-center justify-between gap-6 py-10 lg:flex-row">
          <div className="flex items-center gap-6">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-dark/60"><Icon name="school" className="text-3xl" /></span>
            <div>
              <h2 className="text-balance font-display text-2xl font-bold">Prêt à construire votre avenir ?</h2>
              <p className="mt-1 text-sm text-brand-container">Rejoignez {school.name} dès maintenant et donnez vie à votre projet professionnel.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/preinscription" className="btn-light !px-8 !py-3.5">Je m’inscris <Icon name="arrow_forward" className="text-lg" /></Link>
            <p className="text-sm italic text-brand-container">Se former aujourd’hui,<br />pour construire demain.</p>
          </div>
        </div>
      </section>
    </>
  )
}
