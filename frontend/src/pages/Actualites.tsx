import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import type { EventItem, EventTag } from '../data/news'
import { useSite } from '../context/SiteData'

type Section = 'a-la-une' | 'a-venir' | 'evenements'

const SECTIONS: { id: Section; label: string; icon: string }[] = [
  { id: 'a-la-une', label: 'À la une', icon: 'star' },
  { id: 'a-venir', label: 'À venir', icon: 'event_upcoming' },
  { id: 'evenements', label: 'Événements', icon: 'photo_library' },
]

function isSection(v: string | null): v is Section {
  return v === 'a-la-une' || v === 'a-venir' || v === 'evenements'
}

function EventCard({ e }: { e: EventItem }) {
  return (
    <article className="card flex h-full flex-col overflow-hidden">
      <div className="aspect-[4/3] w-full overflow-hidden bg-surface-mid">
        <img src={e.img} alt={e.title} loading="lazy" style={{ objectPosition: e.position ?? 'center' }} className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-6">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
          <span className="rounded-full bg-brand-container px-3 py-1 uppercase tracking-wide text-on-brand-container">{e.tag}</span>
          {e.date && <time dateTime={e.iso} className="tabular-nums text-muted">{e.date}</time>}
        </div>
        <h3 className="font-display text-lg font-bold">{e.title}</h3>
        <p className="text-sm text-muted">{e.text}</p>
      </div>
    </article>
  )
}

export default function Actualites() {
  const { school, events: allEvents, eventTags, rentrees } = useSite()
  const [params, setParams] = useSearchParams()
  const initial = params.get('rubrique')
  const [section, setSection] = useState<Section>(isSection(initial) ? initial : 'a-la-une')
  const [tag, setTag] = useState<EventTag | ''>('')

  function choose(s: Section) {
    setSection(s)
    setParams(s === 'a-la-une' ? {} : { rubrique: s }, { replace: true })
  }

  const upcoming = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10)
    return rentrees.filter((r) => r.iso >= today)
  }, [])

  const featured: EventItem | undefined = allEvents[0]
  const events = tag ? allEvents.filter((e) => e.tag === tag) : allEvents

  return (
    <>
      <PageHero crumb="Actualités" eyebrow="TCHEP Consulting Services · Formation professionnelle" title="Actualités TCHEP Consulting Services">
        La vie du centre, les prochaines rentrées, les sorties et les événements de TCHEP Consulting Services.
      </PageHero>

      <section className="container-page py-10">
        <div role="tablist" aria-label="Rubriques des actualités" className="mb-10 flex flex-wrap gap-2 border-b border-line">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              id={`tab-${s.id}`}
              aria-selected={section === s.id}
              aria-controls={`panel-${s.id}`}
              onClick={() => choose(s.id)}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-semibold transition-colors ${
                section === s.id ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-brand'
              }`}
            >
              <Icon name={s.icon} className="text-xl" />
              {s.label}
              {s.id === 'a-venir' && upcoming.length > 0 && (
                <span className="rounded-full bg-brand-container px-2 py-0.5 text-[11px] tabular-nums text-on-brand-container">{upcoming.length}</span>
              )}
              {s.id === 'evenements' && (
                <span className="rounded-full bg-brand-container px-2 py-0.5 text-[11px] tabular-nums text-on-brand-container">{allEvents.length}</span>
              )}
            </button>
          ))}
        </div>

        {/* ———————————— À LA UNE ———————————— */}
        {section === 'a-la-une' && (
          <div role="tabpanel" id="panel-a-la-une" aria-labelledby="tab-a-la-une" className="space-y-8">
            {featured && (
            <article className="card grid grid-cols-1 overflow-hidden lg:grid-cols-2">
              <div className="aspect-[4/3] w-full overflow-hidden bg-surface-mid lg:aspect-auto lg:min-h-[22rem]">
                <img src={featured.img} alt={featured.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-col justify-center gap-3 p-8">
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <span className="rounded-full bg-brand px-3 py-1 uppercase tracking-wide text-white">À la une</span>
                  <span className="rounded-full bg-brand-container px-3 py-1 uppercase tracking-wide text-on-brand-container">{featured.tag}</span>
                </div>
                <h2 className="font-display text-2xl font-bold lg:text-3xl">{featured.title}</h2>
                {featured.date && <time dateTime={featured.iso} className="text-sm font-semibold tabular-nums text-brand">{featured.date}</time>}
                <p className="text-muted">{featured.text}</p>
                <div className="pt-2">
                  <button type="button" onClick={() => choose('evenements')} className="btn-primary">
                    Voir tous les événements <Icon name="arrow_forward" className="text-lg" />
                  </button>
                </div>
              </div>
            </article>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <article className="flex flex-col justify-between gap-4 rounded-md bg-navy p-8 text-white">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-accent-soft">
                    <Icon name="calendar_month" className="text-lg" /> Prochaine rentrée
                  </span>
                  {upcoming[0] ? (
                    <>
                      <p className="font-display text-3xl font-bold tabular-nums">{upcoming[0].label} {upcoming[0].year}</p>
                      <p className="text-sm text-muted-dark">Rentrée académique 2026-2027. Niveau requis : {school.requiredLevel}.</p>
                    </>
                  ) : (
                    <p className="text-sm text-muted-dark">Les prochaines dates de rentrée seront annoncées bientôt.</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link to="/preinscription" className="btn-primary">Se préinscrire <Icon name="arrow_forward" className="text-lg" /></Link>
                  <button type="button" onClick={() => choose('a-venir')} className="btn-dark">Toutes les dates</button>
                </div>
              </article>

              <article className="card flex flex-col overflow-hidden sm:flex-row">
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface-mid sm:aspect-auto sm:w-2/5">
                  <img src="/assets/ceremonie-diplomes.jpg" alt="Cérémonie de remise des diplômes" loading="lazy" style={{ objectPosition: 'center 70%' }} className="h-full w-full object-cover" />
                </div>
                <div className="flex flex-col justify-center gap-2 p-6">
                  <span className="w-fit rounded-full bg-brand-container px-3 py-1 text-xs font-semibold uppercase tracking-wide text-on-brand-container">Cérémonie</span>
                  <h3 className="font-display text-lg font-bold">Cérémonie de remise des diplômes</h3>
                  <p className="text-sm text-muted">Les diplômés réunis, en toges noires et cravates rouges.</p>
                  <button type="button" onClick={() => { setTag('Cérémonie'); choose('evenements') }} className="mt-1 inline-flex w-fit items-center gap-1 text-sm font-semibold text-brand hover:underline">
                    Voir les photos <Icon name="arrow_forward" className="text-base" />
                  </button>
                </div>
              </article>
            </div>
          </div>
        )}

        {/* ———————————— À VENIR ———————————— */}
        {section === 'a-venir' && (
          <div role="tabpanel" id="panel-a-venir" aria-labelledby="tab-a-venir" className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold">Les prochaines rentrées</h2>
              <p className="mt-1 text-sm text-muted">Rentrée académique 2026-2027. Contactez le centre pour confirmer l’ouverture des inscriptions et la disponibilité de votre formation.</p>
            </div>
            {upcoming.length === 0 ? (
              <div className="card p-10 text-center">
                <Icon name="event_busy" className="text-4xl text-muted" />
                <p className="mt-2 font-semibold">Aucune date de rentrée à venir pour le moment.</p>
                <a href={school.mainTel} className="btn-primary mt-4"><Icon name="phone" className="text-lg" />{school.mainPhone}</a>
              </div>
            ) : (
              <ol className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((r, i) => (
                  <li key={r.id} className={`flex items-center gap-4 rounded-md border p-5 ${i === 0 ? 'border-brand bg-brand text-white' : 'border-line bg-white'}`}>
                    <span className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${i === 0 ? 'bg-white/15' : 'bg-brand-container text-brand'}`}>
                      <Icon name="calendar_month" className="text-3xl" />
                    </span>
                    <div className="min-w-0">
                      {i === 0 && <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-container">Prochaine rentrée</p>}
                      <p className="font-display text-xl font-bold tabular-nums">{r.label} {r.year}</p>
                      <time dateTime={r.iso} className={`text-xs ${i === 0 ? 'text-brand-container' : 'text-muted'}`}>Rentrée académique 2026-2027</time>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/preinscription" className="btn-primary">Se préinscrire <Icon name="arrow_forward" className="text-lg" /></Link>
              <Link to="/admissions" className="btn-outline">Conditions et pièces à fournir</Link>
            </div>
          </div>
        )}

        {/* ———————————— ÉVÉNEMENTS ———————————— */}
        {section === 'evenements' && (
          <div role="tabpanel" id="panel-evenements" aria-labelledby="tab-evenements" className="space-y-6">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrer les événements">
              <button type="button" onClick={() => setTag('')} aria-pressed={tag === ''} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${tag === '' ? 'bg-brand text-white' : 'bg-surface-mid text-muted hover:bg-brand-container'}`}>
                Tous ({allEvents.length})
              </button>
              {eventTags.map((t) => (
                <button key={t} type="button" onClick={() => setTag(t)} aria-pressed={tag === t} className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${tag === t ? 'bg-brand text-white' : 'bg-surface-mid text-muted hover:bg-brand-container'}`}>
                  {t} ({allEvents.filter((e) => e.tag === t).length})
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((e) => <EventCard key={e.id} e={e} />)}
            </div>
          </div>
        )}
      </section>
    </>
  )
}
