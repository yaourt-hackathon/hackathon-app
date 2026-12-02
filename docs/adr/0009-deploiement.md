# 0009. Déployer sur Railway (plan Hobby existant) et embarquer les données dans l'image de l'API

- Statut : acceptée
- Date : 2026-11-12, révisée le 2026-11-30 (format du cours, semaine 2), mise à jour le 2026-12-02 (prod en mode `api`)
- Décideurs : Maxime

## Contexte

La démo doit être en ligne le 3 décembre 2026, et le lien répondre jusqu'au 31 décembre 2026. Le cours pose un budget de 0 €. Le projet a trois briques :

- le front et son serveur : une image Node (TanStack Start, ADR 0002), ici. Une seule adresse, pas de CORS ;
- l'API data : une image FastAPI, dans le dépôt `data`. L'app l'appelle côté serveur ;
- les données : des fichiers CSV versionnés (`data/03_gold`, `data/04_mart`), copiés dans l'image de l'API. Il n'y a pas de base.

L'IA n'a pas de GPU : l'API sert des textes déjà rédigés et relus (ADR 0010). Aucun secret n'entre dans une image : l'hébergeur donne la configuration au démarrage.

`develop` bouge plusieurs fois par jour, et chaque nuit côté data : il ne doit pas changer la prod. Seul Maxime décide de ce qui part en prod.

Maxime paie déjà un abonnement Railway Hobby, pour un usage personnel, ouvert avant le projet. Le projet `note-de-tete-demo` y tourne depuis le 12/11. Le 30/11/2026, c'est le seul projet de cet espace de travail.

Mesures relevées le 30/11/2026 sur ce projet, environnement `production`, sur 7 jours : `app` ≈ 74 Mo de RAM en moyenne (112 Mo au plus), `data-api` ≈ 72 Mo, CPU quasi nul pour les deux.

## Critères

Écrits avant de comparer les offres.

Éliminatoires, ceux du cours : une option qui en rate un sort. Le cours précise qu'« une option qui coûte plus de 0 € ne se note pas ».

1. 0 € sans carte bancaire.
2. Conteneur : nos deux images Docker tournent telles quelles.
3. Durée de vie : rien n'expire ni ne s'arrête entre le 3 et le 31 décembre 2026.
4. Configuration au démarrage par l'hébergeur : aucun secret dans l'image.

Pondérés : note de 1 (faible) à 3 (bien), multipliée par le poids. Une information absente des relevés vaut 2.

| Critère                                         | Poids | Pourquoi ce poids                     |
| ----------------------------------------------- | ----- | ------------------------------------- |
| Disponibilité : veille, délai de réveil         | 3     | le jury ouvre le lien sans prévenir   |
| Durée de vie : marge jusqu'au 31/12             | 3     | le lien doit répondre tout le mois    |
| Déploiement : auto sur `main`, retour arrière   | 3     | `develop` ne doit pas toucher la prod |
| Effort d'ici au 3 décembre                      | 3     | il reste trois jours                  |
| Ressources : 512 Mo suffisent ?                 | 2     | mesuré : 112 Mo au plus par service   |
| Secrets : variables par service, réseau privé   | 2     | l'API data n'a pas à être publique    |
| Région UE                                       | 1     | pas de donnée personnelle réelle      |
| Réversibilité : partir ailleurs sans réécriture | 1     | deux Dockerfile standard, sans base   |

## Options

Deux relevés :

- le cours, daté « novembre 2026 » (https://learn.glassworks.tech/fullstack-setup/hackathon-semaine-2/deployer) ;
- les pages des hébergeurs, lues le 30/11/2026 : https://render.com/docs/free et https://railway.com/pricing.

Éliminées (relevé du cours) :

- Koyeb : carte bancaire demandée (critère 1).
- Fly.io, Google Cloud Run : carte exigée (critère 1).
- Vercel, Netlify, Cloudflare Pages, GitHub Pages : statique seulement, pas de conteneur (critère 2).
- Hugging Face Spaces : Docker payant (critère 1).
- Azure for Students : 100 $ de crédit sans carte. Le relevé ne dit rien du conteneur ni de la durée : critères 2 et 3 non prouvés.

Comparées :

1. **Render gratuit, deux services web.**
   - Cours (novembre 2026) : 512 Mo, 0,1 CPU, 750 h/mois. Veille après 15 min, réveil en une minute environ. Le PostgreSQL gratuit expire après 30 jours : sans objet, nous n'avons pas de base.
   - Doc Render (30/11/2026) : le gratuit ne vaut que pour les sites statiques, services web, Postgres et Key Value. Un service web gratuit ne reçoit pas de trafic du réseau privé. L'API data serait donc un second service web, public.
   - Les 750 h valent pour tout l'espace de travail, par mois. Un service en veille n'en consomme pas. Quota épuisé : tous les services web gratuits sont suspendus jusqu'au mois suivant. Décembre compte 744 h : deux services allumés en continu en demanderaient 1 488. La veille n'est donc pas évitable.
   - En mode `api`, une première visite réveille l'app, puis l'app réveille l'API : deux réveils à la suite.
   - La doc dit de ne pas utiliser les instances gratuites en production.
2. **Railway gratuit (plan Free).**
   - Cours (novembre 2026) : essai de 30 jours, puis 1 $ d'usage par mois, sans carte. Crédit épuisé : services arrêtés jusqu'au mois suivant.
   - Page de tarifs (30/11/2026) : 0 $ par mois, 1 $ de crédit d'usage, sans carte, sans expiration. Jusqu'à 3 services, 0,5 Go de RAM par service. Les services dorment après 5 à 10 min sans trafic sortant et se réveillent à la requête suivante.
   - RAM facturée 0,00000386 $ par Go et par seconde. Nos 146 Mo allumés tout décembre font environ 1,5 $ : plus que le crédit. Avec la veille, la consommation baisse, mais nous ne l'avons pas mesurée.
3. **Railway Hobby, l'abonnement de Maxime : un écart au critère 1.**
   - Page de tarifs (30/11/2026) : 5 $ par mois minimum, avec 5 $ d'usage inclus. Sous 5 $ d'usage, rien de plus n'est facturé. Une carte est exigée. Les services restent allumés, sans veille. Espace de travail d'un seul développeur.
   - Relevé sur notre projet (30/11/2026) : région `europe-west4` (UE). Les deux services se joignent par le réseau privé (`DATA_API_URL`) ; seule l'app a une adresse publique. Dernier déploiement de l'app le 12/11, retour arrière possible depuis la console.
   - Usage estimé pour décembre : environ 1,5 $ de RAM, CPU et sortie réseau quasi nuls (non chiffrés). Il tient dans les 5 $ inclus. L'abonnement existait avant le projet : le coût marginal pour l'équipe est nul.

Notes : Render et Railway gratuit selon la grille. Railway Hobby coûte plus de 0 €, donc le cours ne le note pas. Sa colonne est hors grille : elle montre seulement ce que l'écart apporte.

| Critère         | Poids | Render gratuit                         | Railway gratuit                        | Railway Hobby (hors grille)             |
| --------------- | ----- | -------------------------------------- | -------------------------------------- | --------------------------------------- |
| Disponibilité   | 3     | 1 : veille 15 min, deux réveils ~1 min | 1 : veille 5–10 min, réveil non relevé | 3 : toujours allumé                     |
| Durée de vie    | 3     | 2 : 750 h par espace, tient en veille  | 1 : ~1,5 $ d'usage pour 1 $ de crédit  | 3 : usage estimé sous les 5 $ inclus    |
| Déploiement     | 3     | 2 : à monter                           | 3 : même CLI que `production.yml`      | 3 : en place, versions gardées          |
| Effort          | 3     | 1 : deux services, URL et CI à refaire | 2 : nouveau projet, nouveau jeton      | 3 : tourne déjà                         |
| Ressources      | 2     | 3 : 512 Mo pour 112 Mo mesurés         | 3 : 0,5 Go par service                 | 3 : mesuré, 112 Mo au plus              |
| Secrets         | 2     | 2 : API data publique                  | 2 : réseau privé non relevé            | 3 : variables par service, réseau privé |
| Région UE       | 1     | 2 : non relevée                        | 2 : non relevée                        | 3 : `europe-west4`                      |
| Réversibilité   | 1     | 3 : Dockerfile standard                | 3 : Dockerfile standard                | 3 : Dockerfile standard                 |
| **Total (/54)** |       | **33**                                 | **36**                                 | **54**                                  |

Les ressources ne départagent rien : 512 Mo suffisent partout pour nos 112 Mo au plus.

## Décision

Nous gardons Railway Hobby, l'abonnement de Maxime. C'est un écart assumé au critère 1 du cours : l'offre n'est pas à 0 €, et le compte a une carte.

Raison : pour notre cas, l'écart achète trois choses qu'aucune option gratuite ne donne ensemble.

- Le lien répond tout de suite, même après une heure sans visite. Les options gratuites dorment, et Render réveillerait deux services à la suite.
- L'API data reste privée, jointe par le réseau privé. Sur Render gratuit, elle serait un second service web public.
- Le déploiement tourne déjà, avec ses gardes et son retour arrière. À trois jours de la démo, rien n'est à refaire.

Le coût marginal pour l'équipe est nul : l'abonnement existait avant le projet, et l'usage estimé reste sous les 5 $ inclus.

Plan de repli : Render gratuit, la meilleure option à 0 € qui n'arrête pas les services sur un crédit. Estimé à une heure : deux services web depuis les deux Dockerfile, `DATA_API_URL` sur l'adresse publique de l'API, un nouveau déploiement. On perdrait le réseau privé (l'API devient publique) et l'absence de veille (15 min, puis jusqu'à deux réveils d'environ une minute).

Deux services dans le projet `note-de-tete-demo` : `app` (l'image de ce dépôt, front et serveur) et `data-api` (l'image du dépôt data, avec ses CSV). Pas de base : les données sont en lecture seule, recalculées par le pipeline data et versionnées avec son code. Elles changent avec l'image, et reviennent en arrière avec elle. Rien n'expire, contrairement au PostgreSQL gratuit de Render.

Nous écartons Railway branché sur GitHub : il déploie chaque push de la branche suivie, sans regarder qui a poussé, et demande son app GitHub sur l'organisation.

## Stratégie de déploiement

- **Déclenchement** : `main` est la prod. Dans chaque dépôt, `production.yml` lance `railway up` à chaque push sur `main` : service `app` ici, `data-api` dans le dépôt data. CLI Railway en version exacte. Un déploiement à la fois (`concurrency: production`, sans annuler celui en cours). Trois gardes :
  - la protection de `main` : seul Oomaxime peut y merger, admins compris ; côté app, la CI doit être verte ;
  - le jeton `RAILWAY_TOKEN` vit dans l'environnement GitHub `production`, ouvert à `main` seulement ;
  - le job ne part que si Oomaxime a poussé, ou relancé le déploiement.

  `develop` entre dans `main` par un merge commit, jamais squash ni rebase (ruleset `Prod`) : sinon la PR suivante repartirait de l'ancienne base, avec des conflits. Ordre : data d'abord, puis l'app. L'app n'est testée que contre le commit data épinglé dans `compose.yaml`. Pour une version data : épingler le dernier commit de `develop` data (PR app, CI verte), merger data `develop` → `main` tant que `develop` data est encore sur ce commit, puis l'app.

- **Secrets** : un seul, `RAILWAY_TOKEN`, dans l'environnement GitHub `production`. Pas de clé d'IA, pas de secret applicatif. La configuration est donnée par Railway au démarrage : `DATA_SOURCE`, `DATA_API_URL` et `PORT` pour `app`, `PORT` pour `data-api`. `.dockerignore` exclut `.env` et `.env.*`. Vérifié le 30/11/2026 sur l'image de l'app construite en local (`docker build -t app-prod .`) :
  - `docker history --no-trunc app-prod | grep -iE 'key|secret|password'` ne trouve que deux couches de l'image de base `node:24-trixie-slim` : les empreintes des clés GPG publiques qui vérifient le téléchargement de Node et de Yarn. Aucune couche de notre Dockerfile ;
  - `docker run --rm --entrypoint sh app-prod -c 'find / -name .env -not -path "/proc/*" 2>/dev/null'` n'affiche rien ;
  - les variables de l'image se limitent à `PATH`, `NODE_VERSION`, `YARN_VERSION`, `NODE_ENV=production` et `PORT=3000`.

- **Base de données** : aucune. Les CSV de `data/03_gold` et `data/04_mart` sont copiés dans l'image de l'API par son Dockerfile. Changer les données, c'est déployer une nouvelle image data.

- **IA** : pas de modèle en ligne. L'API sert des textes rédigés par un LLM local et relus, stockés avec les données (ADR 0010). Hors de ce cache, le code écrit le texte, et l'écran le dit.

- **Vérification** : Railway construit le Dockerfile, puis attend `/api/health` (jusqu'à 120 s) avant de basculer. Un échec fait échouer le job et laisse l'ancienne version en ligne. Puis le workflow lit `/api/health` sur le lien public : `status` doit valoir `ok`, et `source` la variable GitHub `DATA_SOURCE` de l'environnement `production` (`demo` si elle est vide). Depuis le 02/12/2026, le lien https://app-production-0acb17b9.up.railway.app renvoie `{"status":"ok","source":"api"}`.

  La garde a servi le 02/12/2026 : la release data #22 n'a pas construit sur Railway (`/data/00_sources/echanges: not found`, dossier exclu par le `.dockerignore` du dépôt data). L'ancienne version de l'API est restée en ligne ; les PR data #23 et #24 ont corrigé le `.dockerignore`, puis la release est partie. Le build de `compose.yaml` ne l'avait pas vu : il construit l'API depuis l'URL git, au commit épinglé, avant ce dossier.

- **Passer en `api`** (ADR 0008) : changer `DATA_SOURCE` sur le service Railway `app` ET la variable GitHub `DATA_SOURCE` de l'environnement `production`. L'un sans l'autre fait échouer la vérification du déploiement suivant. Fait le 02/12/2026, une fois les événements de la démo et leurs textes relus livrés par l'équipe data (API v0.6.0). Revenir au scénario de démo, c'est remettre `demo` aux deux endroits.

- **Retour arrière** : Railway garde les déploiements précédents ; on en redéploie un depuis le tableau de bord. Pour que `main` dise la même chose, on revert le merge sur `develop`, puis on merge dans `main`.

## Conséquences

- Positives : le lien répond sans réveil. L'API data reste sur le réseau privé ; une seule adresse publique. `develop` ne touche plus la prod. Un merge `develop` → `main` suffit à déployer. Les données suivent l'image : pas de base à créer, à remplir ni à voir expirer.
- Négatives, à accepter :
  - l'écart au critère 0 € du cours : l'offre est payante et le compte a une carte ;
  - le site dépend de l'abonnement personnel de Maxime : il doit rester actif jusqu'au 31/12 au moins ;
  - seul le compte de Maxime a la main sur Railway (espace de travail personnel) ;
  - un usage au-delà des 5 $ inclus serait facturé à Maxime ;
  - l'app et l'API se déploient chacune de leur côté, dans l'ordre data puis app ;
  - un workflow ajouté sur `develop` atteint `main` au merge suivant : Oomaxime relit `.github/` dans chaque diff `develop` → `main` ;
  - un autre admin des dépôts peut changer ces réglages ;
  - les données ne s'écrivent pas en prod : rien de ce que fait un visiteur n'est gardé.
- À revoir si :
  - l'abonnement Hobby de Maxime s'arrête avant le 31/12, ou que Maxime n'est plus joignable : repli sur Render gratuit (voir Décision) ;
  - l'usage du mois approche 5 $, par exemple si d'autres projets rejoignent l'espace de travail ;
  - un service approche 512 Mo de RAM : le repli Render ne tiendrait plus ;
  - l'app doit écrire des données : il faudra une base ;
  - une autre personne doit pouvoir déployer.
