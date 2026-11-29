import { useMemo, useState } from 'react'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import FormationCard from '../components/FormationCard'
import { useSite } from '../context/SiteData'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export default function Formations() {
  const { school, formations, domains, levels } = useSite()
  const [q, setQ] = useState('')
  const [domain, setDomain] = useState('')
  const [level, setLevel] = useState('')
  const [sort, setSort] = useState<'asc' | 'desc'>('asc')

  const list = useMemo(() => {
    const t = norm(q)
    return formations.filter(
      (f) => (!domain || f.domain === domain) && (!level || f.level === level) && (!t || norm(`${f.name} ${f.domain} ${f.level}`).includes(t)),
    ).sort((a, b) => (sort === 'asc' ? 1 : -1) * a.name.localeCompare(b.name, 'fr'))
  }, [q, domain, level, sort])

  return (
    <>
      <PageHero crumb="Nos formations" eyebrow="Choisir votre voie" title="Nos formations professionnelles">
        Développez des compétences pratiques et trouvez la formation qui correspond à votre projet professionnel. Niveau requis : {school.requiredLevel}.
      </PageHero>

      <section className="container-page relative z-20 -mt-6">
        <div className="grid grid-cols-1 items-end gap-4 rounded-lg border border-line bg-white p-6 shadow-sm md:grid-cols-12">
          <div className="md:col-span-4">
            <label htmlFor="q" className="label">Rechercher une formation ou un métier</label>
            <div className="relative">
              <Icon name="search" className="absolute left-3 top-1/2 -translate-y-1/2 text-xl text-muted" />
              <input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex : Informatique, Pharmacie, Cuisine..." className="field !pl-10" />
            </div>
          </div>
          <div className="md:col-span-3">
            <label htmlFor="dom" className="label">Domaine</label>
            <select id="dom" value={domain} onChange={(e) => setDomain(e.target.value)} className="field">
              <option value="">Tous les domaines</option>
              {domains.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="md:col-span-3">
            <label htmlFor="lvl" className="label">Niveau / diplôme</label>
            <select id="lvl" value={level} onChange={(e) => setLevel(e.target.value)} className="field">
              <option value="">Tous les niveaux</option>
              {levels.map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="sort" className="label">Trier par</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as 'asc' | 'desc')} className="field">
              <option value="asc">Nom : A à Z</option>
              <option value="desc">Nom : Z à A</option>
            </select>
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">Découvrez nos formations</h2>
          <span className="rounded-full bg-brand-container px-4 py-1 text-xs font-semibold tabular-nums text-on-brand-container">
            {list.length} formation{list.length > 1 ? 's' : ''}
          </span>
        </div>
        {list.length === 0 ? (
          <div className="card p-10 text-center">
            <Icon name="search_off" className="text-4xl text-muted" />
            <p className="mt-2 font-semibold">Aucune formation ne correspond à votre recherche.</p>
            <button className="btn-outline mt-4" onClick={() => { setQ(''); setDomain(''); setLevel('') }}>Réinitialiser les filtres</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {list.map((f) => <FormationCard key={f.slug} f={f} />)}
          </div>
        )}
      </section>
    </>
  )
}
