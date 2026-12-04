# Rétrospective : la collaboration

- Équipe : Yaourt (équipe 7), défi Givaudan 01
- Auteur : Maxime, tech lead
- Période : du 9 novembre au 4 décembre 2026. Deux semaines de travail (du 9 au 13/11, puis du 30/11 au 4/12). Entre les deux, le projet était en pause : nous étions en alternance.

Les heures sont celles de Paris. Les liens pointent vers les dépôts [hackathon-app](https://github.com/yaourt-hackathon/hackathon-app), [data](https://github.com/yaourt-hackathon/data) et [Product](https://github.com/yaourt-hackathon/Product).

## Le contexte

Nous étions six, et on ne se connaissait pas avant.

- **App** : moi, tech lead et seul développeur du dépôt de l'app.
- **Product** : Nathan et Maude. Les stories et leurs critères, les maquettes, les études produit, les tests utilisateurs, la vidéo.
- **Data/IA** : Judicha, Fidélia et Abdouragit. Le pipeline de données, l'API et les textes rédigés par l'IA.

Ce qu'on visait le 9/11 : une web app de démo complète, avec un modèle d'IA « semi-live ». Pas hébergé, mais qui tourne en local sur un PC et qu'on utilise en direct.

Ce qui est livré : en ligne, l'app sert des textes d'IA générés à l'avance et relus par une personne (le cache, [ADR 0010](../adr/0010-cache-ia.md), 30/11). La version en direct existe aussi. La data l'a livrée le 03/12 ([data#27](https://github.com/yaourt-hackathon/data/pull/27)) et je l'ai branchée le jour même sur une branche à part ([`feature/assistant-ia-live`](https://github.com/yaourt-hackathon/hackathon-app/tree/feature/assistant-ia-live)). Elle était prête pour l'oral final du 04/12, mais j'ai choisi de garder le cache en prod pour assurer la démo.

La première semaine, on a beaucoup travaillé ensemble, dans la même salle. La deuxième, beaucoup moins : il restait moins à faire, et tout le monde avait pris le pli de l'organisation que j'avais mise en place sur GitHub Project. On a pu travailler en asynchrone très facilement.

## La chronologie

| Date           | Ce qui s'est passé                                                                                                                                                                                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 09/11          | Outillage de l'app : lint, CI, ADR, `AGENTS.md` (PR [#1](https://github.com/yaourt-hackathon/hackathon-app/pull/1) à [#5](https://github.com/yaourt-hackathon/hackathon-app/pull/5)). Tag `m0`, avec un README de 16 octets : le titre seul.                                                                                               |
| 10/11          | L'app démarre et lit l'API data par un client généré ([#14](https://github.com/yaourt-hackathon/hackathon-app/pull/14)). Tag `m1`.                                                                                                                                                                                                         |
| 12/11          | 27 commits côté app, 38 côté data. Écrans, Docker, tests e2e, scénario de démo ([#23](https://github.com/yaourt-hackathon/hackathon-app/pull/23)), mise en prod ([#47](https://github.com/yaourt-hackathon/hackathon-app/pull/47)). J'ouvre [data#4](https://github.com/yaourt-hackathon/data/issues/4) : huit demandes à l'API. Tag `m2`. |
| 12/11, 15h49   | Le pipeline data échoue sur ma PR [data#12](https://github.com/yaourt-hackathon/data/pull/12).                                                                                                                                                                                                                                             |
| 13/11, 9h22    | Je merge data#12, contrôle en échec. Dernier jour avant la pause.                                                                                                                                                                                                                                                                          |
| 13/11 au 01/12 | Le pipeline de nuit échoue 19 fois de suite.                                                                                                                                                                                                                                                                                               |
| 30/11          | Reprise. ADR de déploiement et du cache ([#56](https://github.com/yaourt-hackathon/hackathon-app/pull/56)), README ([#57](https://github.com/yaourt-hackathon/hackathon-app/pull/57)), en-têtes de sécurité ([#60](https://github.com/yaourt-hackathon/hackathon-app/pull/60)).                                                            |
| 01/12          | Test utilisateur du Product : neuf stories de plus ([Product#20](https://github.com/yaourt-hackathon/Product/issues/20) à [#28](https://github.com/yaourt-hackathon/Product/issues/28)).                                                                                                                                                   |
| 02/12          | Gel du code. La data livre le cache ([data#21](https://github.com/yaourt-hackathon/data/pull/21)), le pipeline repasse au vert. Côté app : 35 commits et 8 mises en prod. La prod passe du scénario de démo à l'API data.                                                                                                                  |
| 02/12, 10h37   | La mise en prod [data#22](https://github.com/yaourt-hackathon/data/pull/22) ne se construit pas sur Railway : un dossier est exclu de l'image. L'ancienne version reste en ligne. Corrigé à 10h41 ([data#23](https://github.com/yaourt-hackathon/data/pull/23), [data#24](https://github.com/yaourt-hackathon/data/pull/24)).              |
| 03/12          | Oral technique à 9h20. La data merge l'IA en direct à 10h55 ([data#27](https://github.com/yaourt-hackathon/data/pull/27)). Je la branche dans l'après-midi, hors prod ([ADR 0013](https://github.com/yaourt-hackathon/hackathon-app/blob/feature/assistant-ia-live/docs/adr/0013-assistant-ia-en-direct.md)).                              |
| 04/12          | Oral de groupe.                                                                                                                                                                                                                                                                                                                            |

## Avec la Data/IA

### Ce qui a marché

Mon rôle a surtout été de leur donner un cadre : le dépôt, les outils, l'environnement pour travailler. Concrètement : le Dockerfile de l'API ([data#3](https://github.com/yaourt-hackathon/data/pull/3), 12/11), la mise en prod par la CI ([data#16](https://github.com/yaourt-hackathon/data/pull/16), 12/11), le pipeline qui tourne aussi avant une mise en prod ([data#20](https://github.com/yaourt-hackathon/data/pull/20), 30/11). Ensuite je les ai laissés en autonomie.

Git, GitHub, Docker : c'étaient des usages nouveaux pour la majorité d'entre eux. Aujourd'hui ils les utilisent sans problème. Le 03/12, Judicha a ouvert, fait passer la CI et mergé seule data#27.

En semaine 2, j'avais une charge de travail réduite par rapport à eux. Je me suis donc occupé de leurs PR pour leur faire gagner du temps : j'ai mergé [data#18](https://github.com/yaourt-hackathon/data/pull/18), [#19](https://github.com/yaourt-hackathon/data/pull/19), [#21](https://github.com/yaourt-hackathon/data/pull/21) et [#25](https://github.com/yaourt-hackathon/data/pull/25), et fait les mises en prod.

Le cache de l'IA n'était pas prévu en semaine 1 : la demande est arrivée avec les consignes de la semaine 2. L'équipe data s'est concentrée dessus dès le lundi et l'a livré en trois jours (data#21, mergée le 02/12). C'est déjà top. Jusque-là, la prod tournait sur mon scénario écrit à la main ([ADR 0008](../adr/0008-source-de-donnees-commutable.md)). Je ne l'ai pas vécu comme une attente : dans le pire des cas, on avait nos données mockées.

### Le pipeline rouge pendant 19 nuits

C'est le point que je referais autrement.

Le 12/11 à 15h49, le pipeline échoue sur ma PR data#12 (les catalogues Coslys, Lamazuna et Centifolia que j'avais collectés). Le message : « textes du LLM périmés, à régénérer : 1 (EVT-001/CPT-007) ». Mes nouveaux produits Lamazuna rendaient faux un texte de l'IA déjà validé : il disait « 3 de vos 7 produits », et le calcul donnait maintenant 17 sur 47. Ce contrôle, Judicha venait de l'ajouter vingt minutes plus tôt ([data#11](https://github.com/yaourt-hackathon/data/pull/11)). Il a fait exactement son travail.

J'ai vu l'erreur et j'ai prévenu l'équipe data, puisque c'est elle qui génère les textes. Ils m'ont répondu que ce texte était caduc, et qu'ils le régénéreraient le moment venu. Leur travail attendait ma PR et je ne voulais pas les bloquer : on a pris ensemble la décision de merger. Je l'ai fait le 13/11 à 9h22, avec le contrôle en échec.

Deux choses ont rendu ça possible.

- Sur le dépôt data, rien n'empêchait de merger du rouge. C'est une erreur de configuration de ma part. Je pensais avoir créé ce dépôt à partir du modèle que j'avais fait avec celui de l'app. Ce n'est pas le cas : il a été créé à part le 10/11, et la règle de protection que j'y ai ajoutée à la main est désactivée et n'impose pas la CI. J'aurais dû réutiliser le modèle. Sur le moment, cette erreur nous a arrangés.
- Je n'ai rien noté. On en avait parlé avec l'équipe data, on savait, ils allaient corriger. Mais il n'y a eu ni ticket ni date.

Ensuite le projet s'est arrêté deux semaines. Le pipeline de nuit a échoué 19 fois de suite, du 13/11 au 01/12. À la reprise, le 30/11, ma PR data#20 échoue pour la même raison, et je la merge elle aussi en rouge. Judicha a corrigé au moment opportun pour eux : sa PR data#21 régénère et fait relire les 160 textes. Je l'ai mergée le 02/12 à 10h08. Première nuit verte : le 03/12.

Avec le recul : ne pas bloquer leur travail était le bon choix, c'est bien qu'ils aient pu continuer à livrer. Mais j'aurais dû m'attaquer au problème avec eux dès la première erreur, au lieu de le laisser pour plus tard.

### Les demandes de l'app à l'API

Le 12/11, ce qu'il fallait à l'app pour se passer du scénario de démo, on l'a dit à l'équipe data de vive voix. J'ai aussi demandé à mon agent d'en rédiger une issue : data#4, huit demandes.

Elle est toujours ouverte, et aucune PR ne la cite. Deux demandes sont livrées telles quelles : l'événement lavande, et davantage de clients avec des produits analysés. Pour d'autres, l'app s'est adaptée de son côté : elle compte elle-même les clients sans les prospects, et elle va chercher le commercial dans la fiche du compte.

Le travail s'est fait. Pour ce ticket-là, c'est le flux prévu qui n'a pas été respecté.

### Ce que je n'avais pas prévu

L'IA en direct du 03/12. C'était une fonctionnalité bonus, demandée par le prof de data à la dernière minute. Je n'en avais besoin ni pour ma présentation, ni pour mon rendu, ni pour ma note. Je l'ai fait pour eux : la branche, et un script qui lance tout d'une seule commande parce qu'ils n'y arrivaient pas à la main.

### Ce qu'on a appris

Moi, je n'ai pas appris autant que je l'aurais aimé. J'aurais voulu m'investir davantage dans la partie data, pour la découvrir. J'ai fait le choix de rester en retrait, pour leur laisser le plus possible d'occasions d'apprendre.

Eux : je les ai vus monter en compétence sur les outils que je leur ai donnés. Côté technique data, je ne sais pas dire ce qu'ils ont appris.

## Avec le Product

Nathan a écrit les stories avec leurs critères d'acceptation, et les a classées en MoSCoW ([Product#3](https://github.com/yaourt-hackathon/Product/issues/3) à #28). C'est ce classement qui m'a permis de dimensionner. Je lui annonçais ce qui me semblait possible dans le délai, et le reste passait en « Won't ».

Le moment le plus serré : son test utilisateur du 01/12. Il en est sorti neuf stories, la veille du gel du code. Cinq sont faites et fermées le 02/12 (PR [#75](https://github.com/yaourt-hackathon/hackathon-app/pull/75) et [#77](https://github.com/yaourt-hackathon/hackathon-app/pull/77)). Quatre sont restées en « Won't » : la connexion au CRM ([#25](https://github.com/yaourt-hackathon/Product/issues/25)), le compte rendu après l'appel ([#26](https://github.com/yaourt-hackathon/Product/issues/26)), un seul appel pour plusieurs sujets ([#27](https://github.com/yaourt-hackathon/Product/issues/27)) et la veille réelle ([#28](https://github.com/yaourt-hackathon/Product/issues/28)).

Je n'ai pas de désaccord à raconter : les arbitrages se sont faits par le MoSCoW.

La maquette, elle, a bien été faite avant le code, avec la bibliothèque de composants, puis intégrée le 12/11 (v1 : [#45](https://github.com/yaourt-hackathon/hackathon-app/pull/45), v6 : [#53](https://github.com/yaourt-hackathon/hackathon-app/pull/53)). Mais on a fait le minimum, sans vraiment se soucier de l'esthétique. Je n'ai pas pris le temps, avec le Product, d'en faire une meilleure.

Un raté de forme : la PR [#63](https://github.com/yaourt-hackathon/hackathon-app/pull/63) de Nathan, ouverte le 01/12 et jamais mergée. Il s'en est servi pour nous transmettre de la doc, puis il a changé d'avis et nous a donné la version à jour autrement. Il a simplement oublié de la fermer.

## Mes décisions de tech-lead

### Celles qui ont marché

**Des vérifications codées autour de l'IA.** C'est moi qui ai imposé à l'équipe data de pondérer les résultats de leur IA avec des vérifications écrites en code. Ça affine les classements, et ça améliore notre confiance dans les résultats. C'est un classique, et je suis content de leur avoir transmis : ils le réutiliseront partout. Je ne sais plus le jour exact : dans les premiers jours, peu après leur première version. Le 12/11, c'est dans leur code ([data#2](https://github.com/yaourt-hackathon/data/pull/2) : les textes du LLM, leurs contrôles et la relecture).

**Le scénario de démo.** L'app pouvait tourner sans l'API data (ADR 0008, 12/11). C'est ce qui m'a permis de ne jamais attendre la data.

**GitHub Project.** Des étiquettes pour qualifier les issues, des vues pour le backlog et le suivi. Tout a été utilisé, et c'est ce qui a rendu la semaine 2 asynchrone.

### Celles que je regrette

**Les itérations.** J'avais aussi mis en place un système d'itérations pour planifier. On ne l'a pas utilisé. On travaillait sur des périodes très courtes, avec très peu d'issues, et je suis le seul dev de l'app : les besoins d'organisation étaient trop faibles pour un tel dispositif. C'était un effort inutile.

**Le design.** Comme on se projette surtout sur une intégration dans un CRM ou sur un MCP, on a mis le minimum d'effort sur l'interface de la démo. On aurait pu prendre le temps de faire quelque chose de vraiment chouette.

**La configuration du dépôt data**, racontée plus haut : je pensais l'avoir créé depuis le modèle, et je n'ai pas vérifié ce qu'il laissait passer.

**Le README vide au tag `m0`.** Un oubli de ma part : 16 octets, le titre seul. Il est rempli le lendemain, pour `m1`.

### Les règles de la semaine 1

Ce qui a tenu :

- une branche par tâche et une PR vers `develop` : 36 PR, dont 26 renvoient à un ticket ou à une story ;
- `develop` puis `main` : 11 mises en prod de l'app ;
- la CI : aucune des 47 PR mergées de l'app ne l'a été avec un contrôle en échec.

Ce qui a tenu sans laisser de trace : la revue. Mes PR, je les ai relues moi-même, avec l'aide de Claude Code, puis mergées une fois la CI passée. Je suis le seul dev de l'app, et GitHub ne permet pas d'approuver sa propre PR : sur mes 47 PR, une approbation était impossible. Il restait deux façons de laisser une trace : écrire un commentaire de relecture, ou demander la revue à un coéquipier. Je n'y ai pas pensé. Dans mes habitudes de travail, je mets quelqu'un en reviewer pour lui demander une revue ; quand c'est moi qui relis, c'est déjà fait.

Là où la trace manque vraiment, c'est sur les quatre PR de Judicha et Fidélia que j'ai relues et mergées en semaine 2 (data#18, #19, #21 et #25). Celles-là, je pouvais les approuver, et je ne l'ai pas fait.

Résultat : GitHub n'affiche ni revue ni commentaire sur les 48 PR de l'app et les 25 du dépôt data. Je n'ai donc pas de preuve à montrer.

Ce qui a été abandonné : les itérations du GitHub Project, voir plus haut.

## La prochaine fois

1. **Vérifier un dépôt avant de le donner à une équipe.** Je le crée depuis le modèle, puis j'ouvre une PR volontairement en échec et je vérifie qu'elle ne peut pas être mergée.
2. **Une meilleure maquette.** Avant de coder, je prends le temps d'une séance de travail avec le Product sur la maquette Figma, consacrée à l'esthétique et pas seulement au choix des composants.
3. **Concevoir le système avec l'équipe data avant qu'elle commence à coder.** Pour apprendre les différentes briques, et avoir une vue globale de ce qu'est une infra ML.
