export type Domain =
  | 'Santé & Paramédical'
  | 'Secrétariat & Gestion'
  | 'Informatique & Numérique'
  | 'Artisanat, Cuisine & Hôtellerie'
  | 'Bâtiment & Technique'
  | 'Langues étrangères'
  | 'Autres formations'

export interface Formation {
  slug: string
  name: string
  /** nom du domaine (les domaines sont gérés dans l'administration, donc pas limités à l'union Domain) */
  domain: string
  level: string
  duration: string
  /** photo téléversée depuis l'administration (URL), sinon le visuel par défaut du site */
  photo?: string | null
}

export interface School {
  name: string
  nameUpper: string
  tagline: string
  address: string
  diplomas: string
  requiredLevel: string
  lines: string[][]
  mainPhone: string
  mainTel: string
  email: string
  latitude: number
  longitude: number
}

export interface Annexe {
  name: string
  img?: string | null
}

export interface Rentree {
  id: string
  label: string
  year: string
  iso: string
}
