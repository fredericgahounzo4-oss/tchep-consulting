import type { Formation } from '../types'

export const DOMAINS = ["Santé & Paramédical", "Secrétariat & Gestion", "Informatique & Numérique", "Artisanat, Cuisine & Hôtellerie", "Bâtiment & Technique", "Langues étrangères", "Autres formations"] as const

export const LEVELS: string[] = ["Autres formations", "BEP · Brevet d’études professionnelles", "BT · Brevet de technicien", "CAP · Certificat d’aptitudes professionnelles", "CFA · Certificat de fin d’apprentissage", "Formation modulaire", "Langues"]

export const FORMATIONS: Formation[] = [
  {
    "slug": "auxiliaire-de-pharmacie-formation",
    "name": "Auxiliaire de pharmacie",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "secretariat-medical-formation",
    "name": "Secrétariat médical",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "assistant-de-direction-medicale-formation",
    "name": "Assistant de direction médicale",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "delegue-medical-formation",
    "name": "Délégué médical",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "gestion-pharmaceutique-formation",
    "name": "Gestion pharmaceutique",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "assistant-de-laboratoire-formation",
    "name": "Assistant de laboratoire",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "auxiliaire-en-optique-medicale-formation",
    "name": "Auxiliaire en optique médicale",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "soins-infirmiers-de-base-et-secourisme-medical-formation",
    "name": "Soins infirmiers de base et secourisme médical",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "technicien-en-maintenance-biomedicale-formation",
    "name": "Technicien en maintenance biomédicale",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "assistant-dentaire-formation",
    "name": "Assistant dentaire",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "auxiliaire-de-vie-medicale-formation",
    "name": "Auxiliaire de vie médicale",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "aide-soignant-formation",
    "name": "Aide-soignant",
    "domain": "Santé & Paramédical",
    "level": "Formation modulaire",
    "duration": "2 ans + 3 mois de stage"
  },
  {
    "slug": "secretariat-assistant-caisse-comptable-formation",
    "name": "Secrétariat / Assistant (caisse, comptable)",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "assistant-bilingue-formation",
    "name": "Assistant bilingue",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "comptabilite-pratique-audit-finance-formation",
    "name": "Comptabilité (pratique, audit, finance)",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "auxiliaire-des-banques-et-microfinances-formation",
    "name": "Auxiliaire des banques et microfinances",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "g-r-h-gestion-des-ressources-humaines-formation",
    "name": "G.R.H : gestion des ressources humaines",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "billetterie-et-gestion-de-l-agence-de-voyage-formation",
    "name": "Billetterie et gestion de l’agence de voyage",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "gestion-de-stock-et-d-approvisionnement-formation",
    "name": "Gestion de stock et d’approvisionnement",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "transport-logistique-et-transit-douane-formation",
    "name": "Transport logistique et transit douane",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "hotesse-d-accueil-formation",
    "name": "Hôtesse d’accueil",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "gestion-de-projet-formation",
    "name": "Gestion de projet",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "assistance-a-la-personne-aide-a-domicile-formation",
    "name": "Assistance à la personne / aide à domicile",
    "domain": "Secrétariat & Gestion",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "initiation-a-l-informatique-formation",
    "name": "Initiation à l’informatique",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "informatique-bureautique-formation",
    "name": "Informatique bureautique",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "infographie-serigraphie-formation",
    "name": "Infographie & sérigraphie",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "marketing-digital-communication-et-teleconseil-formation",
    "name": "Marketing digital, communication et téléconseil",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "montage-video-shooting-photo-formation",
    "name": "Montage vidéo & shooting photo",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "developpement-web-et-mobile-formation",
    "name": "Développement web et mobile",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "maintenance-informatique-et-reseau-telecom-formation",
    "name": "Maintenance informatique et réseau télécom",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "cybersecurite-formation",
    "name": "Cybersécurité",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "intelligence-artificielle-big-data-formation",
    "name": "Intelligence artificielle & Big Data",
    "domain": "Informatique & Numérique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "cuisine-patisserie-formation",
    "name": "Cuisine & pâtisserie",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "hotellerie-restauration-tourisme-formation",
    "name": "Hôtellerie / restauration / tourisme",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "esthetique-de-beaute-coiffure-tresse-formation",
    "name": "Esthétique de beauté, coiffure & tresse",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "decoration-evenementielle-formation",
    "name": "Décoration événementielle",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "stylisme-homme-dame-et-couture-formation",
    "name": "Stylisme (homme / dame) et couture",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "agroalimentaire-formation",
    "name": "Agroalimentaire",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "agropastorale-formation",
    "name": "Agropastorale",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "geotechnique-topographie-formation",
    "name": "Géotechnique / topographie",
    "domain": "Bâtiment & Technique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "genie-civil-formation",
    "name": "Génie civil",
    "domain": "Bâtiment & Technique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "plomberie-formation",
    "name": "Plomberie",
    "domain": "Bâtiment & Technique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "electricite-formation",
    "name": "Électricité",
    "domain": "Bâtiment & Technique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "panneaux-solaires-formation",
    "name": "Installation de panneaux solaires",
    "domain": "Bâtiment & Technique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "menuiserie-aluminium-bois-et-soudure-formation",
    "name": "Menuiserie aluminium, bois et soudure",
    "domain": "Bâtiment & Technique",
    "level": "Formation modulaire",
    "duration": "1 à 9 mois + 3 mois de stage"
  },
  {
    "slug": "genie-civil-cfa",
    "name": "Génie civil",
    "domain": "Bâtiment & Technique",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "mecanique-cfa",
    "name": "Mécanique",
    "domain": "Bâtiment & Technique",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "electricite-batiment-cfa",
    "name": "Électricité bâtiment",
    "domain": "Bâtiment & Technique",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "chaudronnerie-cfa",
    "name": "Chaudronnerie",
    "domain": "Bâtiment & Technique",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "menuiserie-aluminium-bois-cfa",
    "name": "Menuiserie aluminium, bois",
    "domain": "Bâtiment & Technique",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "coiffure-tresse-cfa",
    "name": "Coiffure – tresse",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "cuisine-patisserie-cfa",
    "name": "Cuisine – pâtisserie",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "decoration-evenementielle-cfa",
    "name": "Décoration événementielle",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "CFA · Certificat de fin d’apprentissage",
    "duration": "1 an + 3 mois de stage"
  },
  {
    "slug": "genie-civil-bt",
    "name": "Génie civil",
    "domain": "Bâtiment & Technique",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "climatisation-et-froid-industriel-bt",
    "name": "Climatisation et froid industriel",
    "domain": "Bâtiment & Technique",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "electrotechnique-bt",
    "name": "Électrotechnique",
    "domain": "Bâtiment & Technique",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "comptabilite-bt",
    "name": "Comptabilité",
    "domain": "Secrétariat & Gestion",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "commerce-bt",
    "name": "Commerce",
    "domain": "Secrétariat & Gestion",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "transport-logistique-et-transit-bt",
    "name": "Transport logistique et transit",
    "domain": "Secrétariat & Gestion",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "maintenance-informatique-bt",
    "name": "Maintenance informatique",
    "domain": "Informatique & Numérique",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "agropastoral-bt",
    "name": "Agropastoral",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "hotellerie-decoration-bt",
    "name": "Hôtellerie – décoration",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "coiffure-tresse-bt",
    "name": "Coiffure – tresse",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "BT · Brevet de technicien",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "maconnerie-cap",
    "name": "Maçonnerie",
    "domain": "Bâtiment & Technique",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "chaudronnerie-cap",
    "name": "Chaudronnerie",
    "domain": "Bâtiment & Technique",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "electricite-d-equipement-cap",
    "name": "Électricité d’équipement",
    "domain": "Bâtiment & Technique",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "electricite-automobile-cap",
    "name": "Électricité automobile",
    "domain": "Bâtiment & Technique",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "carrosserie-automobile-cap",
    "name": "Carrosserie automobile",
    "domain": "Bâtiment & Technique",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "agropastoral-cap",
    "name": "Agropastoral",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "agroalimentaire-cap",
    "name": "Agroalimentaire",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "stylisme-cap",
    "name": "Stylisme",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "coiffure-et-esthetique-cap",
    "name": "Coiffure et esthétique",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "CAP · Certificat d’aptitudes professionnelles",
    "duration": "2 à 3 ans + 3 mois de stage"
  },
  {
    "slug": "assistance-a-personne-a-domicile-bep",
    "name": "Assistance à personne à domicile",
    "domain": "Santé & Paramédical",
    "level": "BEP · Brevet d’études professionnelles",
    "duration": "2 ans + 3 mois de stage"
  },
  {
    "slug": "climatisation-et-froid-industriel-bep",
    "name": "Climatisation et froid industriel",
    "domain": "Bâtiment & Technique",
    "level": "BEP · Brevet d’études professionnelles",
    "duration": "2 ans + 3 mois de stage"
  },
  {
    "slug": "carrelage-mosaique-bep",
    "name": "Carrelage mosaïque",
    "domain": "Bâtiment & Technique",
    "level": "BEP · Brevet d’études professionnelles",
    "duration": "2 ans + 3 mois de stage"
  },
  {
    "slug": "electricite-batiment-bep",
    "name": "Électricité bâtiment",
    "domain": "Bâtiment & Technique",
    "level": "BEP · Brevet d’études professionnelles",
    "duration": "2 ans + 3 mois de stage"
  },
  {
    "slug": "agroalimentaire-bep",
    "name": "Agroalimentaire",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "BEP · Brevet d’études professionnelles",
    "duration": "2 ans + 3 mois de stage"
  },
  {
    "slug": "hotellerie-boucherie-charcuterie-bep",
    "name": "Hôtellerie – boucherie & charcuterie",
    "domain": "Artisanat, Cuisine & Hôtellerie",
    "level": "BEP · Brevet d’études professionnelles",
    "duration": "2 ans + 3 mois de stage"
  },
  {
    "slug": "allemand-a1-a2-b1-b2-langues",
    "name": "Allemand (A1, A2, B1, B2)",
    "domain": "Langues étrangères",
    "level": "Langues",
    "duration": "Par niveau : A1 · A2 · B1 · B2"
  },
  {
    "slug": "anglais-langues",
    "name": "Anglais",
    "domain": "Langues étrangères",
    "level": "Langues",
    "duration": "A1-A2 (3 mois) · B1-B2 (3 mois) · A1-B2 (6 mois)"
  },
  {
    "slug": "espagnol-langues",
    "name": "Espagnol",
    "domain": "Langues étrangères",
    "level": "Langues",
    "duration": "Niveaux A1-A2 · B1-B2"
  },
  {
    "slug": "chinois-langues",
    "name": "Chinois",
    "domain": "Langues étrangères",
    "level": "Langues",
    "duration": "6 mois"
  },
  {
    "slug": "francais-langues",
    "name": "Français",
    "domain": "Langues étrangères",
    "level": "Langues",
    "duration": "Selon le niveau"
  },
  {
    "slug": "alibaba-e-commerce-autres",
    "name": "Alibaba (e-commerce)",
    "domain": "Autres formations",
    "level": "Autres formations",
    "duration": "Session courte"
  },
  {
    "slug": "crochet-autres",
    "name": "Crochet",
    "domain": "Autres formations",
    "level": "Autres formations",
    "duration": "Session courte"
  },
  {
    "slug": "resine-perlage-autres",
    "name": "Résine – perlage",
    "domain": "Autres formations",
    "level": "Autres formations",
    "duration": "Session courte"
  },
  {
    "slug": "auto-ecole-categories-b-c-d-e-f-autres",
    "name": "Auto-école (catégories B, C, D, E, F)",
    "domain": "Autres formations",
    "level": "Autres formations",
    "duration": "Selon la catégorie"
  },
  {
    "slug": "cours-de-repetition-6e-terminale-autres",
    "name": "Cours de répétition (6e – Terminale)",
    "domain": "Autres formations",
    "level": "Autres formations",
    "duration": "Au mois"
  }
]
