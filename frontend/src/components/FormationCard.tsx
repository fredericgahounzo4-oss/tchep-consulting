import { Link } from 'react-router-dom'
import Icon from './Icon'
import FormationVisual from './FormationVisual'
import type { Formation } from '../types'

export const DOMAIN_ICON: Record<string, string> = {
  'Santé & Paramédical': 'medical_services',
  'Secrétariat & Gestion': 'business_center',
  'Informatique & Numérique': 'computer',
  'Artisanat, Cuisine & Hôtellerie': 'restaurant',
  'Bâtiment & Technique': 'construction',
  'Langues étrangères': 'translate',
  'Autres formations': 'category',
}

export default function FormationCard({ f }: { f: Formation }) {
  return (
    <article className="card flex h-full flex-col justify-between overflow-hidden">
      <div>
        <FormationVisual formation={f} />
        <div className="space-y-3 p-6">
        <span className="inline-block rounded-full bg-brand-container px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-on-brand-container">{f.level}</span>
        <h3 className="text-base font-bold">{f.name}</h3>
        <p className="text-sm text-muted">{f.domain}</p>
        <p className="text-xs font-semibold tabular-nums">Durée : {f.duration}</p>
        </div>
      </div>
      <div className="px-6 pb-6">
        <Link to={`/formations/${f.slug}`} className="btn-primary w-full">
          Voir la formation <Icon name="arrow_forward" className="text-lg" />
        </Link>
      </div>
    </article>
  )
}
