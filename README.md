# Note de tête

**Démo en ligne : https://app-production-0acb17b9.up.railway.app** (en ligne jusqu'au 31 décembre 2026).

Application de l'équipe Yaourt pour le Givaudan AI Innovation Challenge, défi 01 Sales : un événement entre, une tournée d'appels sort. Une règle change, une matière première manque, un concurrent lance un produit : l'app dit au KAM quels clients appeler, pourquoi maintenant, et avec quelle phrase.

Sujet : [`docs/sujet.md`](docs/sujet.md). Produit : [`docs/produit.md`](docs/produit.md). Décisions : [`docs/adr/`](docs/adr/). Données : dépôt [`data`](https://github.com/yaourt-hackathon/data). Tickets : [projet « La crèmerie »](https://github.com/orgs/yaourt-hackathon/projects/2).

## Mode d'emploi

L'app tient dans un volet de 640 px, comme s'il était ouvert à côté de Pegasus, l'outil commercial de Givaudan. Le parcours de la démo :

1. **Sujets du jour** (`/`). Le sujet principal, à l'échéance la plus proche, avec sa source, le nombre de produits touchés et de clients concernés. Puis les autres sujets. Cliquer sur « Lire le sujet », ou sur un autre sujet.
2. **Le sujet**, en trois onglets. « L'essentiel » : ce qui change, chez vos clients, pourquoi appeler maintenant. « Ce que l'IA a lu » : la source (« Ouvrir la source »), puis ce qui a été cherché, avec les ingrédients. « À vérifier » : les limites de l'analyse. Sur la lavande, « Corriger » dit à l'IA ce qu'elle a mal compris : choisir la phrase prévue (« Regarde seulement la lavande fine, pas le lavandin. »), « Envoyer », puis « Voir le sujet corrigé ». Cliquer sur « Rechercher les clients ». Un nombre de produits touchés dit combien sont probables quand ce n'est pas tous : les phrases de l'IA citent les probables.
3. **Choisir les clients**. Cocher ceux à appeler (« Tout sélectionner » coche tout), puis « Générer la liste d'appels ». Seuls les clients sont proposés, jamais les prospects.
4. **Liste d'appels**. Les clients choisis, classés par priorité, avec l'ingrédient en cause. Le compteur dit combien d'appels sont passés. « Modifier la sélection » revient au choix. Cliquer sur un client.
5. **Fiche d'appel**. En tête, la phrase d'appel : le fait, sa source, puis la question. « Modifier » permet de retoucher le fait et la question pour cet appel, « Rétablir le texte » revient à l'original, « Copier la phrase » la met dans le presse-papiers. Un mot à éviter (« non conforme », « illégal », « interdit ») déclenche un avertissement. Puis trois onglets : « Arguments » (avec la liste d'ingrédients de l'étiquette), « Pour relancer », « Pourquoi ce client ? ».
6. « Marquer comme appelé », puis « Client suivant ». Au dernier client, « Retour à la liste ». Quand tous les appels sont passés, le pied de la liste demande « Ce sujet valait-il vos appels ? » : « Oui », ou « Pas vraiment » et un motif.

Autre entrée : « + Saisir un sujet », en haut de l'accueil, pour une actualité que la veille n'a pas vue. Choisir la phrase prévue sur la rose de Damas, « Envoyer » : l'IA en fait une fiche, puis demande s'il faut chercher seulement la rose de Damas ou toutes les roses. Chaque réponse ouvre son sujet, et le parcours reprend à l'étape 2.

Hors du parcours, `/marques` montre l'exposition des marques aux allergènes du règlement (UE) 2023/1545. Ces pages lisent toujours l'API data ; l'accueil n'y renvoie qu'en mode `api`.

## Ce qui est simulé

La démo en ligne lit l'API data : `/api/health` renvoie `"source":"api"`. Le scénario de démo reste le repli, et la source par défaut en local ([ADR 0008](docs/adr/0008-source-de-donnees-commutable.md)).

Simulé :

- **Le scénario de démo** (`DATA_SOURCE=demo`), écrit à la main dans [`scenario.server.ts`](src/features/tournee/donnees/scenario.server.ts). Il reprend l'événement réel `EVT-001` de l'API, figé au commit data `05991a7`, et invente sous les ids de l'API deux événements : `EVT-003` (récolte de lavande en baisse) et `EVT-004` (un concurrent lance une gamme de soins à la rose). Dans l'API data, ces ids sont des faits réels.
- **La veille.** Personne ne surveille de vraies sources : les événements sont préparés à l'avance.
- **Le CRM et les ventes.** Les comptes, leur statut client ou prospect, les commerciaux (`KAM-01`…) et les ventes sont inventés. Ils ne disent rien de la relation réelle entre ces marques et Givaudan. Les entreprises inventées le disent dans leur nom (« fictive »), et leurs produits aussi sont inventés.
- **En mode démo, les textes** : la reformulation de l'événement (onglets du sujet, accroche, ingrédients cherchés), les arguments et les relances sont préparés par l'équipe, dans [`preparees.ts`](src/features/tournee/reformulation/preparees.ts), comme la phrase d'appel. En mode `api`, l'IA les a écrits et une personne les a relus ; seuls les arguments sur le règlement restent ceux de l'équipe.
- **La conversation avec l'IA** (« Corriger », « Saisir un sujet », sa question de précision) : l'IA ne répond qu'aux phrases prévues pour la démo, que l'écran propose. Leurs réponses sont écrites à l'avance et relues ; toute autre phrase reçoit « Pas de réponse prévue » ([ADR 0012](docs/adr/0012-echanges-ia-phrases-prevues.md)). Ces boutons n'existent qu'en mode `api`.
- **Sur la branche prototype `feature/assistant-ia-live`**, si Ollama tourne sur la machine avec `qwen2.5:7b` : l'assistant d'appel de l'équipe data répond en direct (préparer l'appel, retoucher une phrase, poser une question, mettre ses notes au propre, saisir n'importe quel sujet). Ses réponses ne sont pas relues, et l'écran le dit. Sans modèle, la branche se comporte comme `develop` ([ADR 0013](docs/adr/0013-assistant-ia-en-direct.md)). Pour tout lancer d'un coup : `bash scripts/assistant-ia.sh`.
- **Le commercial qui utilise l'app.** Il n'y a pas de connexion : la démo joue `KAM-01`, et la fiche le dit (« profil de démo »). Elle dit aussi quand un client est suivi par un autre commercial, à prévenir avant d'appeler.
- **« Marquer comme appelé »** et son compteur : gardés dans l'onglet du navigateur, même après un rechargement, perdus en le fermant.
- **La réponse à « Ce sujet valait-il vos appels ? »** : gardée dans l'onglet comme les appels, jamais envoyée ; l'écran le dit sous la question.
- **Le fait et la question modifiés** : valables pour cet appel, jamais enregistrés.

Réel :

- les produits des marques réelles (Florame, Cattier, Melvita, So'Bio étic) : nom, code et ingrédients viennent d'Open Beauty Facts, via l'équipe data ;
- les événements de l'API data, avec leur source : `EVT-001`, le règlement (UE) 2023/1545 sur les allergènes de parfum ; `EVT-003`, la crise de la filière lavande (Sénat, question écrite n° 04988) ; `EVT-004`, la récolte bulgare de rose divisée par deux (BNR) ; `EVT-005` et `EVT-006`, les mêmes, affinés après « Corriger » ou la question de précision ;
- les règles de détection et le classement des appels, calculés par la chaîne de l'équipe data ;
- les textes de l'IA, côté API data : des LLM locaux (Ollama, `llama3.2:3b` et `qwen2.5:7b`) les rédigent à l'avance, par lot, à partir de faits déjà calculés. Une personne relit chaque texte et le valide ou le rejette. L'API data sert ensuite les textes validés depuis un fichier versionné, et garde un texte écrit par le code pour les autres. Aucun modèle ne tourne en production ([ADR 0010](docs/adr/0010-cache-ia.md)). Ces textes n'apparaissent qu'en mode `api`.

L'écran le dit. Un bandeau de démonstration discret court sur toutes les pages. Un événement inventé porte une pastille « Événement fictif ». Sous chaque texte, l'app dit d'où il vient : préparé par l'équipe, écrit par le code, ou « Réponse pré-calculée · modèle · jour · relue par une personne ». Le pied de chaque écran rappelle la source des données et que le CRM est fictif. L'app le dit aussi sur la page À propos, `/a-propos`.

## Architecture et déploiement

- Une image Node sert l'interface et le serveur (TanStack Start, [ADR 0002](docs/adr/0002-tanstack-start.md)). Le serveur seul appelle l'API data.
- L'API data (FastAPI) est construite depuis le dépôt [`data`](https://github.com/yaourt-hackathon/data). Elle lit des fichiers CSV versionnés dans son image : pas de base de données.
- En production, deux services Railway : `app` et `data-api`, joints par le réseau privé de Railway.
- Chaque merge de `develop` dans `main` déploie l'app par GitHub Actions ([`production.yml`](.github/workflows/production.yml)). Détails et gardes : [ADR 0009](docs/adr/0009-deploiement.md). Cache des textes de l'IA : [ADR 0010](docs/adr/0010-cache-ia.md).

## Lancer en local

Docker seul suffit. L'API data est construite à la version épinglée dans `compose.yaml`.

```sh
docker compose up --build   # l'app sur http://localhost:3000, l'API data sur :8000
```

La source des données se choisit par `DATA_SOURCE` : `demo` (défaut) lit le scénario, `api` lit l'API data.

```sh
DATA_SOURCE=api docker compose up --build
curl http://localhost:3000/api/health   # {"status":"ok","source":"api"}
```

Port déjà pris : `APP_PORT=3300 DATA_API_PORT=18000 docker compose up --build`, puis `APP_PORT=3300 npm run test:e2e` pour les tests.

## Développer

Node 24 ou plus. En mode `demo`, le parcours n'a pas besoin de l'API data. Pour le mode `api` et `/marques`, lancer l'API à part, par exemple avec `docker compose up data-api`.

```sh
npm ci
cp .env.example .env   # DATA_API_URL, DATA_SOURCE
npm run dev            # http://localhost:3000
```

| Commande                   | Rôle                                                                  |
| -------------------------- | --------------------------------------------------------------------- |
| `npm run check`            | lint, types, tests et format, comme la CI                             |
| `npm run test:e2e`         | tests Playwright contre la stack `docker compose` lancée (ADR 0007)   |
| `npm run test:e2e:install` | télécharge le navigateur de Playwright, une fois                      |
| `npm run build`            | build de production dans `.output/`                                   |
| `npm start`                | sert le build (`/api/health` pour la sonde)                           |
| `npm run format`           | corrige la forme                                                      |
| `npm run api:pull`         | recopie la spec de l'API data dans `openapi/data-api.json`            |
| `npm run api:generate`     | régénère le client typé (lancé par `npm ci`, `dev`, `build`, `check`) |

Règles de travail, branches et contrôles avant une PR : [`AGENTS.md`](AGENTS.md).
