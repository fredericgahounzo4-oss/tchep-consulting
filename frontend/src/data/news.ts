export type EventTag = string

export interface EventItem {
  id: string
  title: string
  text: string
  tag: EventTag
  /** chemin ou URL complète de la photo */
  img: string
  /** cadrage de la photo dans la carte (CSS object-position) */
  position?: string
  date?: string
  iso?: string
}

/** Événements déjà passés, avec les photos du centre. Seule la Journée Rose & Vitalité porte une date connue. */
export const EVENTS: EventItem[] = [
  {
    id: 'rose-vitalite',
    title: 'Journée Rose & Vitalité',
    text: 'Une activité collective en plein air pendant la campagne Octobre Rose, à laquelle ont participé les apprenants.',
    tag: 'Octobre Rose',
    img: '/assets/journee-rose-vitalite.jpg',
    date: '24 octobre 2026',
    iso: '2026-10-24',
  },
  {
    id: 'hopital',
    title: 'Visite à l’Hôpital Dogta-Lafié',
    text: 'Les apprenants de TCHEP Consulting Services en visite à l’Hôpital Dogta-Lafié, pendant la campagne Octobre Rose.',
    tag: 'Octobre Rose',
    img: '/assets/hopital-dogta-lafie.jpg',
    position: 'center 40%',
  },
  {
    id: 'rassemblement',
    title: 'Un grand rassemblement Octobre Rose',
    text: 'Un moment de rassemblement et de sensibilisation, vêtus de rose et de blanc, avec TCHEP Consulting Services.',
    tag: 'Octobre Rose',
    img: '/assets/octobre-rose-rassemblement.jpg',
    position: 'center 70%',
  },
  {
    id: 'remise-diplomes',
    title: 'Cérémonie de remise des diplômes',
    text: 'Les diplômés, en toges noires et cravates rouges, réunis pour la cérémonie de remise des diplômes.',
    tag: 'Cérémonie',
    img: '/assets/ceremonie-diplomes.jpg',
    position: 'center 70%',
  },
  {
    id: 'parchemins',
    title: 'Les diplômés et leurs parchemins',
    text: 'Les diplômés posent avec leurs parchemins, devant la bannière du centre.',
    tag: 'Cérémonie',
    img: '/assets/diplomes-remis.jpg',
    position: 'center 50%',
  },
  {
    id: 'studio-tv',
    title: 'Visite d’un studio de télévision',
    text: 'Des apprenants en visite dans un studio de télévision, pour découvrir les métiers de la communication.',
    tag: 'Visite d’entreprise',
    img: '/assets/studio-tv.jpg',
    position: 'center 45%',
  },
  {
    id: 'port',
    title: 'Visite d’entreprise au port de Lomé',
    text: 'Les apprenants en visite au port de Lomé, devant les grues et les navires.',
    tag: 'Visite d’entreprise',
    img: '/assets/transport-transit.jpg',
    position: 'center 62%',
  },
]

export const EVENT_TAGS: string[] = ['Octobre Rose', 'Cérémonie', 'Visite d’entreprise']
