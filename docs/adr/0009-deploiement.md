# 0009. Déployer sur Railway et embarquer les données dans l'image de l'API

- Statut : acceptée
- Date : 2026-11-12, révisée le 2026-11-30 (format du cours, semaine 2)
- Décideurs : Maxime

## Contexte

La démo doit être en ligne le 3 décembre 2026, et le lien répondre jusqu'au 31 décembre 2026. Budget : 0 €. Le projet a trois briques :

- le front et son serveur : une image Node (TanStack Start, ADR 0002), ici. Une seule adresse, pas de CORS ;
- l'API data : une image FastAPI, dans le dépôt `data` ;
- les données : des fichiers CSV versionnés (`data/03_gold`, `data/04_mart`), copiés dans l'image de l'API. Il n'y a pas de base.

L'IA n'a pas de GPU : l'API sert des textes déjà rédigés et relus (ADR 0010). Aucun secret n'entre dans une image : l'hébergeur donne la configuration au démarrage.

`develop` bouge plusieurs fois par jour, et chaque nuit côté data : il ne doit pas changer la prod. Seul Maxime décide de ce qui part en prod.

Mesures relevées le 30/11/2026 sur Railway, projet `note-de-tete-demo`, environnement `production`, sur 7 jours : `app` ≈ 74 Mo de RAM en moyenne (112 Mo au plus), `data-api` ≈ 72 Mo, CPU quasi nul pour les deux.

## Critères

Écrits avant de comparer les offres.

Éliminatoires : une option qui en rate un sort.

1. 0 € sans carte bancaire.
2. Conteneur : nos deux images Docker tournent telles quelles.
3. Durée de vie : rien n'expire ni ne s'arrête entre le 3 et le 31 décembre 2026.
4. Configuration au démarrage par l'hébergeur : aucun secret dans l'image.

Pondérés : note de 1 (faible) à 3 (bien), multipliée par le poids. Une information absente du relevé vaut 2.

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

Relevé des offres : cours, « novembre 2026 » (https://learn.glassworks.tech/fullstack-setup/hackathon-semaine-2/deployer). Ajouts datés à part.

Éliminées :

- Koyeb : carte bancaire demandée (critère 1).
- Fly.io, Google Cloud Run : carte exigée (critère 1).
- Vercel, Netlify, Cloudflare Pages, GitHub Pages : statique seulement, pas de conteneur (critère 2).
- Hugging Face Spaces : Docker payant (critère 1).
- Azure for Students : 100 $ de crédit sans carte. Le relevé ne dit rien du conteneur ni de la durée : critères 2 et 3 non prouvés.

Comparées :

1. Render (relevé novembre 2026) : image ou API + front statique. Web gratuit : 512 Mo, 0,1 CPU, 750 h/mois. Veille après 15 min, réveil en une minute environ. PostgreSQL gratuit (1 Go) expire après 30 jours : sans objet, nous n'avons pas de base. Un mois compte 744 h : deux services allumés en continu dépasseraient 750 h si le quota est commun (non relevé).
2. Railway (relevé novembre 2026) : API et base. Essai de 30 jours, puis 1 $ d'usage par mois, sans carte. Veille après 5 à 10 min. Crédit épuisé : services arrêtés jusqu'au mois suivant. Relevé du 30/11/2026 sur notre projet, créé le 12/11 : les deux services tournent, en région `europe-west4` (UE), déployés par les workflows des dépôts.

**Hypothèse du décideur** : Maxime compte Railway comme gratuit (0 €) pour ce projet. Le critère 1 passe sur cette hypothèse, pas sur un fait de l'offre. Ce qui la ferait tomber est dans « À revoir si ».

| Critère         | Poids | Render                                       | Railway                                                  |
| --------------- | ----- | -------------------------------------------- | -------------------------------------------------------- |
| Disponibilité   | 3     | 1 : veille 15 min, réveil ~1 min             | 2 : veille 5–10 min, réveil non relevé                   |
| Durée de vie    | 3     | 2 : quota de 750 h, deux services            | 2 : arrêt si le crédit s'épuise (hypothèse 0 €)          |
| Déploiement     | 3     | 2 : à monter                                 | 3 : en place (`production.yml`), versions gardées        |
| Effort          | 3     | 1 : comptes, deux services, réseau à refaire | 3 : tourne déjà                                          |
| Ressources      | 2     | 3 : 512 Mo pour 112 Mo mesurés               | 3 : mesuré, 112 Mo au plus                               |
| Secrets         | 2     | 2 : non relevé                               | 3 : variables par service, réseau privé (`DATA_API_URL`) |
| Région UE       | 1     | 2 : non relevée                              | 3 : `europe-west4`                                       |
| Réversibilité   | 1     | 3 : Dockerfile standard                      | 3 : Dockerfile standard                                  |
| **Total (/54)** |       | **33**                                       | **48**                                                   |

## Décision

Nous choisissons Railway, déployé par GitHub Actions avec un jeton de projet. Il tient les critères éliminatoires, sous l'hypothèse des 0 €, et prend 48 points sur 54 contre 33 pour Render. L'écart vient de l'effort et du déploiement : à trois jours de la démo, Railway tourne déjà.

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

- **Vérification** : Railway construit le Dockerfile, puis attend `/api/health` (jusqu'à 120 s) avant de basculer. Un échec fait échouer le job et laisse l'ancienne version en ligne. Puis le workflow lit `/api/health` sur le lien public : `status` doit valoir `ok`, et `source` la variable GitHub `DATA_SOURCE` de l'environnement `production` (`demo` si elle est vide). Le 30/11/2026, le lien https://app-production-0acb17b9.up.railway.app renvoie `{"status":"ok","source":"demo"}`.

- **Passer en `api`** (ADR 0008) : changer `DATA_SOURCE` sur le service Railway `app` ET la variable GitHub `DATA_SOURCE` de l'environnement `production`. L'un sans l'autre fait échouer la vérification du déploiement suivant. Prévu quand l'équipe data aura ajouté les événements de la démo et leurs textes relus (attendu le 1er décembre 2026).

- **Retour arrière** : Railway garde les déploiements précédents ; on en redéploie un depuis le tableau de bord. Pour que `main` dise la même chose, on revert le merge sur `develop`, puis on merge dans `main`.

## Conséquences

- Positives : `develop` ne touche plus la prod. Un merge `develop` → `main` suffit à déployer. Une seule adresse publique ; l'API data reste sur le réseau privé. Les données suivent l'image : pas de base à créer, à remplir ni à voir expirer.
- Négatives, à accepter :
  - les 0 € reposent sur une hypothèse, pas sur l'offre relevée ;
  - la veille peut faire attendre le premier visiteur : ouvrir le lien avant la démo ;
  - l'app et l'API se déploient chacune de leur côté, dans l'ordre data puis app ;
  - un workflow ajouté sur `develop` atteint `main` au merge suivant : Oomaxime relit `.github/` dans chaque diff `develop` → `main` ;
  - un autre admin des dépôts peut changer ces réglages ;
  - les données ne s'écrivent pas en prod : rien de ce que fait un visiteur n'est gardé.
- À revoir si :
  - Railway facture le projet, demande une carte, ou que le crédit s'épuise et arrête les services avant le 31/12 : l'hypothèse des 0 € tombe, on reprend la comparaison (Render en premier) ;
  - le réveil dépasse ce que la démo supporte ;
  - un service approche 512 Mo de RAM ;
  - l'app doit écrire des données : il faudra une base ;
  - une autre personne doit pouvoir déployer.
