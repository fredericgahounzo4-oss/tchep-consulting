# TCHEP Consulting Services — site complet (React + Django)

- `frontend/` : le site React existant (mise en page inchangée) ;
- `backend/`  : API Django + administration. Gère les formations, rentrées, annexes, événements, coordonnées du centre, et **reçoit les préinscriptions et les messages de contact**.

## Principe « rien ne casse »
Le site contient toujours son contenu d'origine (`frontend/src/data/*`). Au chargement, il le remplace par celui de l'API (`GET /api/site/`). Si l'API est absente ou en panne, le site s'affiche normalement avec le contenu intégré ; seuls les deux formulaires affichent alors un message invitant à appeler le centre. Si l'API renvoie une liste vide pour les formations, domaines, niveaux ou rentrées, le contenu intégré est conservé pour ces listes.

## Démarrage en développement
```bash
# 1. Backend
cd backend
python -m venv .venv && source .venv/bin/activate        # Windows : .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                      # puis adaptez-le
python manage.py migrate
python manage.py seed_site                                # charge les 88 formations, rentrées, annexes, événements…
python manage.py createsuperuser
python manage.py runserver                                # http://localhost:8000  (admin : /admin/)

# 2. Frontend (autre terminal)
cd frontend
npm install
npm run dev                                               # http://localhost:5173 (redirige /api vers Django)
```
`seed_site` peut être relancé sans danger : il n'écrase pas ce que vous avez modifié (sauf avec `--force`).

## Espace d'administration de l'équipe (`/espace-admin`)
Une interface simple, pensée pour le téléphone, séparée de l'administration technique de Django (`/admin/`). Adresse : `https://votre-site/espace-admin` (non indexée, sans lien sur le site public).

| Page | Ce qu'on y fait |
|---|---|
| Tableau de bord | nouveaux dossiers et messages, prochaine rentrée, raccourcis ; se met à jour toutes les minutes |
| Préinscriptions | lire chaque dossier, appeler / WhatsApp / e-mail en un clic, changer le statut (Nouveau → Contacté → Confirmé…), ajouter une note, rechercher, filtrer, exporter vers Excel |
| Messages | lire les messages du formulaire Contact, répondre par e-mail ou téléphone, marquer « traité » |
| Actualités | **publier une actualité avec sa photo** (titre, texte, rubrique, date), la mettre « À la une », la masquer, la modifier, la supprimer. Elle apparaît tout de suite sur la page Actualités |
| Dates de rentrée | ajouter, masquer ou supprimer une date ; une date passée disparaît d'elle-même du site |

**Connexion.** Tout compte « équipe » (`is_staff`) peut se connecter. Le compte créé au démarrage (`DJANGO_SUPERUSER_USERNAME` / `_PASSWORD`) fonctionne. Pour ajouter un collègue : `/admin/` → *Utilisateurs* → *Ajouter*, puis cocher **Statut équipe**. La session dure 12 h (`PANEL_TOKEN_MAX_AGE`, en secondes) ; changer un mot de passe déconnecte ce compte partout. Les tentatives de connexion sont limitées à 10 par minute et par adresse IP.

**Photos.** Elles sont réduites avant l'envoi (économie de données mobiles), puis optimisées par le serveur (1600 px maximum, JPEG). Sur Render, configurez `CLOUDINARY_URL` : sans cela les photos disparaissent à chaque redémarrage.

L'API correspondante est sous `/api/panel/` (réservée aux comptes équipe, jeton `Authorization: Bearer …`).

## Administration (`/admin/`)
| Menu | Usage |
|---|---|
| Informations du centre | nom, adresse, e-mail, téléphones (lignes 1 et 2), coordonnées GPS |
| Formations / Domaines / Niveaux | ajouter, masquer (« publiée »), ordonner, ajouter une photo |
| Rentrées, Annexes, Pièces à fournir, Avantages | pages Intégration et Notre centre |
| Événements / Rubriques | page Actualités (le 1er par « ordre » est « À la une ») |
| **Préinscriptions** | suivi (Nouveau → Contacté → Confirmée), recherche, filtres, export CSV pour Excel |
| **Messages de contact** | lecture, marquage « traité », export CSV |

Les modifications apparaissent sur le site en moins d'une minute.

**Rentrées** : une date passée disparaît d'elle-même du site et de la préinscription (l'API ne renvoie que les rentrées à venir, et refuse une rentrée passée) ; la suivante devient « Prochaine rentrée ». Il suffit d'ajouter les nouvelles dates dans l'administration.

## API
| Méthode | Adresse | Description |
|---|---|---|
| GET | `/api/site/` | tout le contenu du site en un appel |
| GET | `/api/formations/` (`?q=&domain=&level=&ordering=name`) et `/api/formations/<slug>/` | catalogue |
| GET | `/api/domains/` `/api/levels/` `/api/rentrees/` `/api/annexes/` `/api/school/` `/api/events/` (`?tag=`) `/api/event-tags/` | listes |
| POST | `/api/preinscriptions/` | enregistre une préinscription, renvoie `{reference, …}` |
| POST | `/api/contact/` | enregistre un message |
| GET | `/api/health/` | contrôle de disponibilité |

Erreurs de validation : `400 {"detail": "...", "errors": {"champ": ["message"]}}`. Trop de requêtes : `429`.

Préinscription, corps JSON : `nom, prenoms, naissance (AAAA-MM-JJ), lieu?, email, telephone, nationalite, adresse?, centre ("principal" ou nom d'une annexe), rentree (AAAA-MM-JJ), formation (slug)`.

Protections : limite d'envoi par IP (`FORM_THROTTLE_RATE`, 30/heure par défaut : assez large pour les réseaux partagés), champ piège anti-robots, validation côté serveur identique à celle du formulaire, exports CSV protégés contre l'injection de formules, API sans cookies (donc pas de CSRF).

## E-mails
À chaque préinscription : un e-mail au centre (`NOTIFY_EMAILS`, sinon l'adresse du centre) et un accusé de réception au candidat. Chaque message de contact est aussi transmis au centre. Par défaut, les e-mails s'affichent dans la console du serveur ; en production, configurez le SMTP dans `.env`. Un échec d'envoi n'empêche jamais l'enregistrement de la demande.

## Tests
```bash
cd backend && DJANGO_DEBUG=1 python manage.py test      # 58 tests
cd frontend && npm run build                            # TypeScript + build
```

## Production
**Option A — un seul serveur (recommandé).** Django sert l'API, l'administration et le site compilé :
```bash
cd frontend && npm ci && npm run build
cd ../backend && python manage.py collectstatic --noinput
DJANGO_DEBUG=0 DJANGO_SECRET_KEY=... DJANGO_ALLOWED_HOSTS=votre-domaine.tg DJANGO_SECURE=1 \
  gunicorn config.wsgi:application --bind 0.0.0.0:8000
```
Avec Docker : `DJANGO_SECRET_KEY=... docker compose up --build` (PostgreSQL inclus ; fichiers Docker non testés dans l'environnement de livraison).
Derrière un proxy (Nginx…), définissez `NUM_PROXIES=1` pour que la limitation d'envoi voie la vraie IP.

**Option B — deux domaines.** Construisez le frontend avec `VITE_API_URL=https://api.votre-domaine.tg/api` et déclarez son adresse dans `CORS_ALLOWED_ORIGINS`.

Les photos téléversées vont sur Cloudinary si `CLOUDINARY_URL` est défini, sinon dans `MEDIA_ROOT` (à sauvegarder).

## Ce qui a changé dans le frontend
Ajouts : `src/api.ts`, `src/context/SiteData.tsx`, proxy dans `vite.config.ts`. Les pages lisent leurs données via `useSite()` au lieu d'importer directement `src/data/*` (conservé comme contenu de secours). Les formulaires Contact et Préinscription envoient réellement leurs données. Les textes « maquette » / « aucune préinscription n'est transmise » ont été remplacés, car ils seraient devenus faux. Styles et mise en page : inchangés.


## Publier sur GitHub puis Render

### 1. GitHub
Depuis le dossier du projet (celui qui contient `backend/`, `frontend/` et `render.yaml`) :
```bash
git init
git add .
git commit -m "Site TCHEP Consulting Services (React + Django)"
git branch -M main
git remote add origin https://github.com/VOTRE-COMPTE/tchep-consulting.git   # dépôt créé vide sur github.com
git push -u origin main
```
Le fichier `.gitignore` exclut `.env`, la base locale et `node_modules` : aucun secret n'est publié. Ne les ajoutez jamais au dépôt.

### 2. Neon (base de données PostgreSQL)
1. Créez un compte sur neon.com (gratuit, sans carte bancaire) puis un projet (région la plus proche de vos visiteurs, par ex. Europe).
2. Sur le tableau de bord, bouton **Connect** : copiez l'adresse de connexion (`postgresql://…neon.tech/neondb?sslmode=require`). Gardez-la secrète.
3. C'est cette adresse qui sera la valeur de `DATABASE_URL`. Les tables sont créées automatiquement au premier démarrage.

Le plan gratuit n'a pas de date d'expiration. Neon met la base en veille après 5 minutes sans activité : la première requête suivante prend moins d'une seconde de plus. Le projet revalide la connexion tout seul (aucune erreur à prévoir).

### 3. Cloudinary (photos téléversées dans l'administration)
1. Créez un compte sur cloudinary.com (gratuit : 25 crédits par mois, soit environ 25 Go de stockage ou de bande passante).
2. **Settings → API Keys** : copiez l'**API Environment variable**, de la forme `cloudinary://123456789:abcdef@nom-du-cloud`. C'est la valeur de `CLOUDINARY_URL`.
3. Une fois configurée, les photos ajoutées aux formations, événements et annexes dans l'administration sont envoyées sur Cloudinary et **survivent aux redémarrages de Render**. Sans `CLOUDINARY_URL`, elles sont stockées dans `backend/media` (dev local).

Les photos déjà présentes dans le site (`frontend/public/assets`) ne passent pas par Cloudinary.

### 4. Render
1. Sur render.com : **New → Blueprint**, connectez GitHub et choisissez le dépôt. Render lit `render.yaml` et crée le site (Docker).
2. Renseignez les variables demandées : `DATABASE_URL` (Neon), `CLOUDINARY_URL`, `DJANGO_SUPERUSER_USERNAME`, `DJANGO_SUPERUSER_EMAIL`, `DJANGO_SUPERUSER_PASSWORD` (compte administrateur créé au premier démarrage). `BREVO_API_KEY` peut rester vide pour l'instant.
3. Lancez le déploiement (5 à 10 minutes la première fois). Le site est ensuite sur `https://tchep-consulting.onrender.com` (adresse exacte affichée dans Render) et l'administration sur `/admin/`.
4. À chaque `git push` sur `main`, Render redéploie automatiquement. Le contenu initial n'est chargé qu'une fois ; vos modifications faites dans l'administration ne sont jamais écrasées.

### Limites du plan gratuit de Render
| Limite | Conséquence | Solution |
|---|---|---|
| Le site s'endort après 15 min sans visite | la première visite suivante met environ 1 minute à répondre | plan payant |
| Ports SMTP bloqués (25, 465, 587) | les e-mails par SMTP ne partent pas | utiliser l'API Brevo (`BREVO_API_KEY`) ou un plan payant |
| Pas de shell | pas de `createsuperuser` à la main | compte créé par les variables `DJANGO_SUPERUSER_*` |

Les données (préinscriptions, messages, contenu) sont dans Neon et les photos dans Cloudinary : rien n'est perdu quand Render redémarre. Exportez quand même les préinscriptions en CSV de temps en temps.

### E-mails avec Brevo (gratuit)
Créez un compte sur brevo.com, validez l'adresse d'expéditeur (celle de `DEFAULT_FROM_EMAIL`), générez une clé API (SMTP & API → Clés API) et ajoutez-la dans Render sous `BREVO_API_KEY`. Sans clé, les e-mails sont simplement écrits dans les journaux de Render et les demandes sont quand même enregistrées.
