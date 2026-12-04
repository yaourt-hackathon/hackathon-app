# Rétrospective : l'IA

- Équipe : Yaourt (équipe 7), défi Givaudan 01
- Auteur : Maxime, tech lead

Il y a deux IA dans ce projet. Celle du produit : un modèle local qui rédige les textes d'appel, c'est le travail de l'équipe data. Et celle avec laquelle j'ai écrit l'app : un agent de code. Les heures sont celles de Paris, les liens pointent vers les dépôts [hackathon-app](https://github.com/yaourt-hackathon/hackathon-app) et [data](https://github.com/yaourt-hackathon/data).

## Ce que j'ai appris

Franchement, j'ai surtout appris dans les modules de cours data, auxquels je me suis incrusté. Surtout le premier, sur ce qu'est un modèle, un embedding. J'en retiens qu'il faut que je m'intéresse aux modèles d'embedding et au NLP : je n'ai pas encore compris comment ça marche.

Pour le reste, je partais avec de l'avance sur la mise en place. Par mes alternances, je suis déjà très au fait de comment on met en place un RAG et des embeddings, des prompts système, un harnais. Et sur ce projet, je suis resté en retrait de la partie data, par choix, pour laisser à l'équipe le plus possible d'occasions d'apprendre (voir [la rétrospective collaboration](./collaboration.md)).

Ce que je retiens du travail de l'équipe data : leur pipeline de données en niveaux, bronze, silver et gold (`data/01_bronze`, `02_silver` et `03_gold` dans leur dépôt). En plus de structurer le pipeline, ça structure aussi notre propre réflexion sur le traitement des données. C'est une approche intéressante, un peu comme quand on doit choisir et créer ses tables dans une base de données relationnelle.

## Ce que j'ai construit pour la Data/IA, ou avec elle

Mon rôle : donner un cadre à l'équipe data, puis brancher l'app sur ce qu'elle livrait.

| Brique         | Ce que c'est                                                                                                                   | Où                                                                                                                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Le contrat     | Le client de l'API est généré depuis sa spec OpenAPI. Quand l'API change, je relance `npm run api:pull` et je commite la spec. | [ADR 0004](../adr/0004-client-api-genere-openapi.md), [#14](https://github.com/yaourt-hackathon/hackathon-app/pull/14) (10/11)                                                                            |
| Le service     | Le Dockerfile de l'API, et un `compose.yaml` qui lance l'app avec l'API épinglée sur un commit.                                | [data#3](https://github.com/yaourt-hackathon/data/pull/3) (12/11), [#17](https://github.com/yaourt-hackathon/hackathon-app/pull/17), [#72](https://github.com/yaourt-hackathon/hackathon-app/pull/72)     |
| L'intégration  | Une source de données commutable : mon scénario de démo, ou l'API. Les tests e2e tournent dans les deux modes.                 | [ADR 0008](../adr/0008-source-de-donnees-commutable.md), [#23](https://github.com/yaourt-hackathon/hackathon-app/pull/23) (12/11)                                                                         |
| Le déploiement | L'app et l'API sur Railway, déployées par la CI quand `develop` entre dans `main`.                                             | [ADR 0009](../adr/0009-deploiement.md), [#47](https://github.com/yaourt-hackathon/hackathon-app/pull/47), [data#16](https://github.com/yaourt-hackathon/data/pull/16) (12/11)                             |
| Le cache       | Les textes de l'IA sont écrits à l'avance et relus par l'équipe data. L'app les sert tels quels, et le dit dans un bandeau.    | [ADR 0010](../adr/0010-cache-ia.md) (30/11), [data#21](https://github.com/yaourt-hackathon/data/pull/21), [#64](https://github.com/yaourt-hackathon/hackathon-app/pull/64) (02/12)                        |
| L'IA en direct | Une branche prototype qui utilise les endpoints en direct de la data, et un script qui lance tout. Hors prod.                  | [ADR 0013](https://github.com/yaourt-hackathon/hackathon-app/blob/feature/assistant-ia-live/docs/adr/0013-assistant-ia-en-direct.md) (03/12), [data#27](https://github.com/yaourt-hackathon/data/pull/27) |

## Mes nouvelles compétences en IA

Aucune. Je n'ai rien fait avec l'IA que je ne savais pas déjà faire. Le projet est assez simple d'un point de vue technique : une web app React, un hébergement sur Railway, une CI. Tout ça, je le connaissais.

Ce que le cours m'a surtout montré, c'est ce qu'il me reste à comprendre : les modèles d'embedding et le NLP.

Ce que j'aurais pu apprendre, c'est la partie data et ML, et j'ai choisi de rester en retrait. La prochaine fois, je conçois le système avec l'équipe data avant qu'elle commence à coder, pour apprendre les différentes briques et avoir une vue globale de ce qu'est une infra ML. C'est la troisième action de ma rétrospective collaboration.

## L'IA dans de futurs projets

Oui, bien sûr, si ça répond au besoin du client. Et tant qu'on peut faire sans, je dis non.

Beaucoup de choses se règlent déjà avec du code, et tous les cas d'usage ne se prêtent pas à l'IA. C'est un luxe qui coûte cher, et qui en plus n'est pas déterministe par nature. Il faut donc la coller à des usages pertinents et contrôlés.

Modèle local ou API d'un fournisseur ? Ça dépend de l'usage, et du niveau de sécurité et de protection des données voulu. Plus il est important, plus je me tourne vers un modèle local. Mais ça augmente le coût de l'infra, et ça peut donner une intelligence moins bonne qu'avec l'API.

Le besoin du client, c'est justement ce qui nous a manqué ici : l'étude client. On a presque tout développé à l'aveugle. On n'a eu accès ni aux données du client, ni au client. On ne sait pas comment il travaille aujourd'hui, ni dans quel environnement.

Ce que je garderais de ce projet :

- **Des vérifications codées autour du modèle.** C'est moi qui les ai imposées à l'équipe data. Ça affine les classements, et ça améliore la confiance dans les résultats.
- **Un cache relu pour une démo.** L'IA en direct était prête pour l'oral du 04/12. J'ai quand même gardé le cache en prod, pour assurer la démo.
- **L'IA là où l'utilisateur travaille déjà.** On se projette surtout sur une intégration dans un CRM, ou sur un MCP, plus que sur une interface à part.

## L'IA pour coder

### Mes outils

Claude Code, avec Herdr comme harnais et Zed comme IDE. Je travaillais déjà comme ça avant le hackathon : je ne code plus à la main.

### Qui fait quoi

Tout le code de l'app a été écrit à l'aide d'un agent. Moi, j'ai pris les décisions d'architecture et de technique, comme la stack ou l'hébergeur. J'ai aussi choisi comment organiser les fichiers dans le dépôt et les conventions à suivre (DRY, SOLID), et j'ai inscrit tout ça dans les consignes de l'agent.

L'agent m'aide aussi à tout documenter : les ADR, la doc d'architecture. Ça me laisse une trace écrite de ce qui est fait, et pourquoi.

Et j'ai mis en place des garde-fous, qui m'assurent que tout code produit est correctement formaté, sans erreur de lint, et ne casse aucun test : un hook avant chaque commit, puis la CI (lint, types, 190 tests unitaires, tests e2e dans les deux modes).

### AGENTS.md

Créé le 09/11 ([#5](https://github.com/yaourt-hackathon/hackathon-app/pull/5)), modifié huit fois jusqu'au 12/11, plus du tout en semaine 2. Il dit à l'agent comment lancer et vérifier le projet, où ranger le code, et ce qu'il ne doit pas faire.

Je ne sais pas dire quelle règle a le plus servi : elles sont écrites pour l'agent, pas pour moi. Je lui ai donc posé la question. Il m'en a cité deux qui laissent une trace dans le dépôt.

- « Ne contredis pas un ADR "acceptée". S'il faut en changer, propose un nouvel ADR, puis arrête-toi. » Le 03/12, l'IA en direct contredisait l'ADR 0010 sur le cache. L'agent a écrit l'ADR 0013 au statut « proposée », sans toucher à l'ADR 0010.
- « Toute logique a son `*.test.ts` à côté du fichier. » 190 tests unitaires, dans 20 fichiers.

Et une limite : aucune règle d'`AGENTS.md` ne porte sur ce que l'agent affirme dans une description de PR. C'est là qu'il s'est planté.

### Ce qui a marché

L'agent m'a fait gagner énormément de temps sur la mise en place du dépôt et des outils : OpenAPI, TanStack Start, TypeScript, la bibliothèque de composants. Ce sont des tâches redondantes et chronophages. Les 09 et 10/11, ça donne les PR [#1](https://github.com/yaourt-hackathon/hackathon-app/pull/1) à [#5](https://github.com/yaourt-hackathon/hackathon-app/pull/5), puis [#12](https://github.com/yaourt-hackathon/hackathon-app/pull/12) à [#14](https://github.com/yaourt-hackathon/hackathon-app/pull/14).

Il m'a aussi servi pour le suivi des issues, la description des PR et la mise à jour de la doc.

### Ce qui a échoué

Le 02/12 à 15h15, l'agent ouvre la PR [#81](https://github.com/yaourt-hackathon/hackathon-app/pull/81). Sa description dit que le « jour sans événement » est « déjà couvert par e2e `etats.spec.ts` ». C'est faux : aucun test e2e ne couvre ce cas. Treize secondes plus tard, l'agent corrige lui-même la description : « sans test e2e, puisque la démo a toujours des sujets ». La PR est mergée à 15h18.

C'est le moment où il s'est vraiment planté.

Ce que j'en retiens, comme tech lead : je dois toujours garder le contrôle et la vision sur ce qui est mergé. L'IA est faillible.

## Les risques à surveiller, en tech-lead

Sur ce projet, je n'ai pas le sentiment d'avoir couru de risque. Il n'y a aucune donnée sensible (des catalogues publics, un CRM fictif), l'infra est simple, et la collaboration dans le groupe s'est bien passée.

J'ai quand même confronté les pistes du cours à ce qui s'est passé.

- **Un compte rendu faux, écrit avec assurance.** C'est la PR #81, racontée plus haut. L'IA est faillible : c'est à moi de garder le contrôle sur ce qui est mergé.
- **Le code que je ne connais pas dans le détail.** Même sans le connaître dans le détail, je sais naviguer rapidement dedans, parce que j'ai choisi l'organisation des fichiers et les conventions. Et il y a des chances que je demande plutôt à l'IA de me retrouver le code qui m'intéresse. Sans agent, je reprends normalement : je connais très bien TypeScript et React, et je connais l'organisation des fichiers. Il me faudra un petit temps de recherche, mais sujet après sujet, je reprendrai rapidement la main sur le dépôt.
- **La revue sans trace.** Je relis mes PR moi-même, avec l'aide de Claude Code, et je merge quand la CI passe. GitHub ne permet pas d'approuver sa propre PR, et je n'ai pas laissé de commentaire de relecture : il n'y a ni revue ni commentaire sur les 48 PR de l'app.
- **Une IA qui n'est pas déterministe.** Il faut la contrôler. Ici : des vérifications codées, une relecture par une personne, des textes écrits à l'avance. Et là où ça ne suffisait pas, l'équipe data a renoncé : les arguments rédigés par le modèle ont été écartés, parce qu'il y inventait des promesses ([#49](https://github.com/yaourt-hackathon/hackathon-app/issues/49), fermée le 02/12).

Et sur un projet plus gros, avec des données sensibles et plusieurs devs qui codent chacun avec un agent ? Ce que je surveillerais en premier, c'est la non-régression. Il ne faut surtout pas que l'avalanche de production nous fasse perdre ce qui est déjà en place. Sur ce projet, c'est la CI qui tient ce rôle : 190 tests unitaires et les tests e2e dans les deux modes, à chaque PR.
