# TCHEP Consulting Services — Site web (React + TypeScript)

Front-end complet : Vite + React 18 + TypeScript + Tailwind CSS 3 + React Router.

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # vérification TypeScript + build de production
```

## Pages (routes)

| Route | Page |
|---|---|
| `/` | Accueil |
| `/formations` | Catalogue (recherche, domaine, niveau, tri) |
| `/formations/:slug` | Fiche d'une formation |
| `/centres` | Notre centre |
| `/admissions` | Intégration (admissions), rentrées 2026-2027, pièces à fournir |
| `/preinscription` | Préinscription en 5 étapes (locale, rien n'est envoyé) |
| `/insertion-professionnelle` | Opportunités (insertion professionnelle) |
| `/a-propos` | À propos |
| `/actualites` | Actualités |
| `/contact` | Contact |

## Modifier le contenu

- Coordonnées, adresse, rentrées, pièces : `src/data/school.ts`
- Formations : `src/data/formations.ts`
- Couleurs : `tailwind.config.js` (brand `#04415F`, navy `#011E2C`, accent `#0494D7`)
- Images : `public/assets/`
