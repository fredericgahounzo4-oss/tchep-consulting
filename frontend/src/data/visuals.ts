import type { Formation } from '../types'

export interface Visual {
  icon: string
  /** photo réelle du centre (dans /public/assets) si elle correspond à la formation */
  photo?: string
  from: string
  to: string
}

const DEFAULT_GRADIENT: [string, string] = ['#04415F', '#0494D7']

const GRADIENTS: Record<string, [string, string]> = {
  'Santé & Paramédical': ['#04415F', '#0494D7'],
  'Secrétariat & Gestion': ['#011E2C', '#04415F'],
  'Informatique & Numérique': ['#02293B', '#0494D7'],
  'Artisanat, Cuisine & Hôtellerie': ['#04415F', '#0B3248'],
  'Bâtiment & Technique': ['#011E2C', '#1D4960'],
  'Langues étrangères': ['#04415F', '#4FB6EA'],
  'Autres formations': ['#0B3248', '#04415F'],
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

/** [mot-clé, icône] — le premier qui correspond gagne */
const ICONS: [string, string][] = [
  ['pharmac', 'medication'], ['laboratoire', 'science'], ['optique', 'visibility'], ['dentaire', 'dentistry'],
  ['biomedical', 'stethoscope'], ['soins infirmiers', 'health_and_safety'], ['aide-soignant', 'health_and_safety'],
  ['delegue medical', 'medical_services'], ['secretariat medical', 'edit_note'], ['direction medicale', 'edit_note'],
  ['vie medicale', 'medical_services'], ['personne', 'volunteer_activism'],
  ['banque', 'account_balance'], ['comptabilite', 'calculate'], ['g.r.h', 'groups'], ['appel d', 'description'],
  ['voyage', 'flight'], ['stock', 'inventory_2'], ['transport', 'local_shipping'], ['hotesse', 'concierge'],
  ['gestion de projet', 'assignment'], ['excel', 'calculate'], ['secretariat', 'edit_note'], ['bilingue', 'translate'],
  ['commerce', 'storefront'],
  ['initiation', 'computer'], ['bureautique', 'computer'], ['infographie', 'brush'], ['serigraphie', 'print'],
  ['marketing', 'campaign'], ['video', 'videocam'], ['web', 'code'], ['programmation', 'code'],
  ['cyber', 'security'], ['intelligence artificielle', 'psychology'], ['architecture', 'architecture'],
  ['journalisme', 'newsmode'], ['maintenance informatique', 'computer'],
  ['patisserie', 'bakery_dining'], ['boucherie', 'set_meal'], ['bar', 'local_bar'], ['restauration', 'restaurant'],
  ['cuisine', 'restaurant'], ['hebergement', 'hotel'], ['hotellerie', 'hotel'], ['coiffure', 'content_cut'],
  ['esthetique', 'spa'], ['decoration', 'celebration'], ['stylisme', 'checkroom'], ['couture', 'checkroom'],
  ['agro', 'agriculture'],
  ['topographie', 'map'], ['genie civil', 'engineering'], ['maconnerie', 'foundation'], ['plomberie', 'plumbing'],
  ['solaire', 'solar_power'], ['climatisation', 'ac_unit'], ['electrotechnique', 'electrical_services'], ['electricite', 'electric_bolt'],
  ['mecanique', 'car_repair'], ['carrosserie', 'car_repair'], ['soudure', 'hardware'], ['chaudronnerie', 'hardware'],
  ['menuiserie', 'carpenter'], ['carrelage', 'grid_view'],
  ['allemand', 'translate'], ['anglais', 'translate'], ['espagnol', 'translate'], ['chinois', 'translate'],
  ['francais', 'translate'], ['procedure', 'flight'],
  ['alibaba', 'shopping_cart'], ['td (', 'school'], ['loto', 'confirmation_number'], ['crochet', 'palette'],
  ['resine', 'palette'], ['auto-ecole', 'directions_car'], ['repetition', 'menu_book'],
]

/** Photos réelles du centre, uniquement quand le sujet correspond */
const PHOTOS: [string, string][] = [
  ['solaire', 'panneaux-solaires.jpg'],
  ['hotellerie – decoration', 'hotellerie-decoration.jpg'], ['resine', 'resine-perlage.jpg'], ['mecanique', 'mecanique.jpg'],
  ['hotellerie – decoration', 'hotellerie-decoration.jpg'], ['resine', 'resine-perlage.jpg'],
  ['stylisme (homme', 'stylisme-couture.jpg'], ['stylisme', 'stylisme-cap.jpg'],
  ['bois et soudure', 'menuiserie-aluminium.jpg'], ['menuiserie aluminium, bois', 'menuiserie-aluminium-bois.jpg'], ['menuiserie aluminium', 'menuiserie-aluminium-cfa.jpg'], ['montage video', 'montage-video.jpg'],
  ['maintenance informatique et reseau', 'maintenance-reseau.jpg'], ['maintenance informatique', 'maintenance-informatique.jpg'],
  ['boucherie', 'hotellerie-boucherie.jpg'],
  ['transit douane', 'transport-logistique.jpg'], ['transport logistique et transit', 'transport-transit.jpg'],
  ['cuisine – patisserie', 'cuisine-classe.jpg'], ['hotellerie / restauration', 'cuisine-classe.jpg'],
  ['francais', 'francais.jpg'], ['esthetique de beaute', 'esthetique-coiffure-tresse.jpg'], ['g.r.h', 'grh.jpg'],
  ['geotechnique', 'topographie.jpg'], ['gestion de projet', 'gestion-projet.jpg'], ['gestion de stock', 'gestion-stock.jpg'],
  ['espagnol', 'espagnol.jpg'],
  ['electricite automobile', 'electricite-automobile.jpg'], ['coiffure et esthetique', 'coiffure-esthetique.jpg'],
  ['electricite batiment', 'electricite-batiment.jpg'], ['electricite d', 'electricite-equipement.jpg'], ['electricite', 'electricite.jpg'], ['electrotechnique', 'electrotechnique.jpg'], ['decoration evenementielle', 'decoration-evenementielle.jpg'],
  ['crochet', 'crochet.jpg'],
  ['billetterie', 'agence-voyage.jpg'], ['carrosserie', 'carrosserie.jpg'], ['climatisation', 'climatisation.jpg'],
  ['carrelage', 'carrelage-mosaique.jpg'], ['coiffure – tresse', 'coiffure-tresse.jpg'], ['auxiliaire des banques', 'banque-microfinance.jpg'],
  ['chinois', 'chinois.jpg'], ['auxiliaire de vie', 'auxiliaire-vie-medicale.jpg'],
  ['assistance a la personne', 'assistance-domicile.jpg'], ['assistance a personne', 'assistance-domicile.jpg'],
  ['dentaire', 'assistant-dentaire.jpg'], ['optique', 'auxiliaire-optique.jpg'], ['laboratoire', 'assistant-laboratoire.jpg'],
  ['bilingue', 'assistant-bilingue.jpg'], ['cyber', 'cybersecurite.jpg'],
  ['agroalimentaire', 'agroalimentaire.jpg'], ['chaudronnerie', 'chaudronnerie.jpg'],
  ['auto-ecole', 'auto-ecole.jpg'], ['anglais', 'anglais-allemand.jpg'], ['allemand', 'anglais-allemand.jpg'],
  ['alibaba', 'alibaba.jpg'], ['commerce', 'commerce.jpg'], ['agropastoral', 'agropastoral.jpg'], ['developpement web', 'developpement-web.jpg'],
  ['hotesse', 'hotesse-accueil.jpg'],
  ['secretariat medical', 'secretariat-medical.jpg'], ['direction medicale', 'secretariat-medical.jpg'],
  ['pharmac', 'pharmacie.jpg'],
  ['transport', 'transport-logistique.jpg'], ['transit', 'transport-logistique.jpg'], ['logistique', 'transport-logistique.jpg'],
  ['aide-soignant', 'hopital-dogta-lafie.jpg'], ['laboratoire', 'hopital-dogta-lafie.jpg'], ['soins infirmiers', 'hopital-dogta-lafie.jpg'],
  ['dentaire', 'hopital-dogta-lafie.jpg'], ['optique', 'hopital-dogta-lafie.jpg'], ['biomedicale', 'hopital-dogta-lafie.jpg'],
  ['medical', 'hopital-dogta-lafie.jpg'], ['personne', 'hopital-dogta-lafie.jpg'],
  ['patisserie', 'cuisine-pratique.jpg'], ['cuisine', 'cuisine-pratique.jpg'], ['boucherie', 'cuisine-pratique.jpg'],
  ['restauration', 'cuisine-pratique.jpg'], ['agroalimentaire', 'cuisine-pratique.jpg'],
  ['secretariat', 'bureau-secretariat.jpg'], ['bureautique', 'bureau-secretariat.jpg'], ['excel', 'bureau-secretariat.jpg'],
  ['bilingue', 'bureau-secretariat.jpg'], ['comptabilite', 'bureau-secretariat.jpg'], ['g.r.h', 'bureau-secretariat.jpg'],
  ['banque', 'bureau-secretariat.jpg'], ['gestion', 'bureau-secretariat.jpg'],
  ['genie civil', 'chantier-genie-civil.jpg'], ['maconnerie', 'chantier-genie-civil.jpg'], ['carrelage', 'chantier-genie-civil.jpg'],
  ['electricite', 'chantier-genie-civil.jpg'], ['plomberie', 'chantier-genie-civil.jpg'], ['geotechnique', 'chantier-genie-civil.jpg'],
  ['informatique', 'salle-informatique-tc.jpg'], ['web', 'salle-informatique-tc.jpg'],
  ['cyber', 'salle-informatique-tc.jpg'], ['intelligence artificielle', 'salle-informatique-tc.jpg'],
  ['infographie', 'salle-informatique-tc.jpg'], ['marketing', 'salle-informatique-tc.jpg'],
  ['hotesse', 'uniforme-centre.jpg'],
]

export function visualFor(f: Formation): Visual {
  const key = norm(f.name)
  const icon = ICONS.find(([k]) => key.includes(k))?.[1] ?? 'school'
  const photo = PHOTOS.find(([k]) => key.includes(k))?.[1]
  const [from, to] = GRADIENTS[f.domain] ?? DEFAULT_GRADIENT
  return { icon, photo, from, to }
}

/** Photo personnelle déposée dans public/formations/<slug>.jpg */
export const customPhoto = (slug: string) => `/formations/${slug}.jpg`
