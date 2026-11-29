import type { Annexe, Rentree, School } from '../types'

export const SCHOOL: School = {
  name: 'TCHEP Consulting Services',
  nameUpper: 'TCHEP CONSULTING SERVICES',
  tagline: 'Centre de formation professionnelle',
  address: 'Agoè Légbassito, à côté du lycée des Sœurs Agata Careli, Lomé, Togo.',
  diplomas: 'Diplômes d’État · Modulaire · CFA · BT · BEP · CAP',
  requiredLevel: 'CEPD, BEPC, BAC et plus',
  lines: [
    ['70 23 22 22', '93 35 84 84', '97 05 48 52'],
    ['99 84 79 42', '72 40 67 68', '99 58 93 76'],
  ],
  mainPhone: '+228 70 23 22 22',
  mainTel: 'tel:+22870232222',
  email: 'tchepconsulting@gmail.com',
  latitude: 6.2585415,
  longitude: 1.1660311,
}

export const ANNEXES: Annexe[] = [
  { name: 'Apéssito', img: '/assets/annexe-apessito.jpg' },
  { name: 'Akato', img: '/assets/annexe-akato.jpg' },
  { name: 'Avédji', img: '/assets/annexe-avedji.jpg' },
]

export const RENTREES: Rentree[] = [
  { id: '2026-12-01', label: '1er décembre', year: '2026', iso: '2026-12-01' },
  { id: '2027-01-18', label: '18 janvier', year: '2027', iso: '2027-01-18' },
  { id: '2027-03-15', label: '15 mars', year: '2027', iso: '2027-03-15' },
  { id: '2027-05-17', label: '17 mai', year: '2027', iso: '2027-05-17' },
  { id: '2027-07-12', label: '12 juillet', year: '2027', iso: '2027-07-12' },
  { id: '2027-09-20', label: '20 septembre', year: '2027', iso: '2027-09-20' },
  { id: '2027-10-18', label: '18 octobre', year: '2027', iso: '2027-10-18' },
  { id: '2027-12-06', label: '6 décembre', year: '2027', iso: '2027-12-06' },
]

export function nextRentree(list: Rentree[] = RENTREES, now = new Date()): Rentree {
  const today = now.toISOString().slice(0, 10)
  return list.find((r) => r.iso >= today) ?? list[list.length - 1]
}

export const DOCUMENTS = [
  'Copie de la pièce de naissance ou pièce d’identité',
  'Copie du dernier diplôme ou relevé',
  '02 photos passeport',
  'Une enveloppe A4',
]

export const ADVANTAGES = [
  'Cours disponibles en présentiel et en ligne, soir ou jour',
  'Connexion internet disponible',
  'Salles de cours climatisées et aérées',
  'Activités culturelles',
  'Visites d’entreprise',
]

export const NAV = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/formations', label: 'Nos formations' },
  { to: '/centres', label: 'Notre centre' },
  { to: '/admissions', label: 'Intégration' },
  { to: '/insertion-professionnelle', label: 'Opportunités' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/actualites', label: 'Actualités' },
  { to: '/contact', label: 'Contact' },
]
