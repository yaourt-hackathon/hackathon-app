# Les trois interactions de la démo · textes d'IA à mettre en cache

**Équipe G07 Yaourt · Amorce** · pour Data et Tech · 1/12

> L'IA de la démo est servie depuis un cache de vraies réponses (ADR 0010) : le LLM local rédige par lot, une personne relit, l'API sert. Ce document liste **tous** les échanges avec l'IA dans les trois interactions de la démo : ce qui les déclenche, ce qu'on envoie au modèle, la consigne, la réponse attendue et la clé de cache.
>
> Les « réponses attendues » sont des **références de relecture**, pas des textes à coller dans le cache. Le modèle rédige, la personne qui relit compare à la référence et valide ou rejette. Les données (clients, produits, ingrédients, scores) sont celles du scénario de démo (`scenario.server.ts`, commit 66328e5).

## 1. Les trois interactions

| **N°** | **Sujet**                                                 | **Entrée**                                     | **Ce qu'elle montre**                                                                        | **Appels** |
| ------ | --------------------------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------- | ---------- |
| 1      | Nouveaux allergènes de parfum (EVT-001, réel)             | La veille du matin                             | Le parcours complet, sur un fait réel et sourcé                                              | 3          |
| 2      | Lavande, récolte en baisse (DEMO-01, fictif)              | La veille du matin                             | Le commercial **refuse** la reformulation, la corrige en une phrase, la tournée se recompose | 4          |
| 3      | Un concurrent lance une gamme à la rose (DEMO-02, fictif) | **Saisie libre** : le jury propose l'actualité | L'outil pose une question, reformule, sort la tournée                                        | 3          |

Total : 10 appels, la base de la North Star (« sur 10 appels proposés, combien sont passés »).

Pour l'interaction 3, le sujet rose ne doit pas apparaître dans la veille du matin : il entre par la saisie libre (à masquer côté Tech en mode démo).

## 2. Les types d'échanges avec l'IA

Chaque ligne est un `type_texte` de la clé de cache. ★ = déjà dans l'app (préparé par l'équipe aujourd'hui) ; ◆ = nouveau, à ajouter.

| **Type**               | **Niveau** | **Ce que l'IA produit**                                                                                | **Écran**                   |
| ---------------------- | ---------- | ------------------------------------------------------------------------------------------------------ | --------------------------- |
| `evenement` ◆          | Événement  | Lit la source et en tire la fiche : titre, résumé, type, échéance, source                              | Accueil                     |
| `reformulation` ★      | Événement  | « Compris : … », ingrédients cherchés (INCI), accroche, ce qui change, pourquoi maintenant, à vérifier | Sujet                       |
| `question_precision` ◆ | Événement  | Une question au commercial quand l'entrée est trop pauvre                                              | Saisie libre                |
| `correction` ◆         | Événement  | Une nouvelle reformulation après la remarque du commercial                                             | Sujet                       |
| `raison_classement` ★  | Appel      | Pourquoi ce client est à ce rang, en une phrase                                                        | Liste d'appels              |
| `fait` ★               | Appel      | Le fait sur ses produits, avec la source                                                               | Fiche d'appel               |
| `question` ★           | Appel      | La question à poser au client                                                                          | Fiche d'appel               |
| `arguments` ★          | Appel      | 2 ou 3 arguments sourcés, propres au client                                                            | Onglet Arguments            |
| `relances` ★           | Appel      | 2 questions pour relancer l'échange                                                                    | Onglet Pour relancer        |
| `pourquoi_client` ★    | Appel      | Ce qui fait de ce client un appel du jour                                                              | Onglet Pourquoi ce client ? |

**Pas d'IA (calculé par le code) :** le repérage des produits (motifs INCI), le niveau « probable » ou « possible », le score et le rang. L'IA ne fait que les expliquer.

**Clé :** (`evenement_id`, `compte_id`, `type_texte`), `compte_id` vide pour un texte d'événement. Pour les échanges libres (interactions 2 et 3), on ajoute `entree` : le texte exact tapé par le commercial, normalisé (minuscules, espaces réduits). Si l'entrée ne correspond pas, l'app affiche « Je n'ai pas de réponse prête pour cette demande en démo » et propose les entrées prévues.

**Trace de chaque texte :** `origine` (`llm_valide`), `modele`, `date_generation`, `version_consigne`, `statut_validation`, `relu_par`. À l'écran : « Rédigé par l'IA et relu par une personne · modèle · date ».

## 3. Les règles communes à toutes les consignes

Tirées des tests du 1/12 (specs 15 à 18). Elles vont dans chaque consigne envoyée au modèle et servent de grille à la relecture.

1. **Un fait, puis une question.** Jamais de promesse, jamais de solution proposée.
2. **Le fait cite un produit du client par son nom** et l'ingrédient en cause. Le produit le plus évident d'abord (celui dont le nom contient l'ingrédient).
3. **La source est nommée**, avec sa date. Pour la veille fictive : « Veille fictive (équipe Yaourt), 10/11/2026 ».
4. **« Exposition probable » ou « possible », jamais « non conforme », « interdit », « en infraction ».**
5. **La question porte sur le besoin du client.** Jamais sur ses autres fournisseurs, ses ventes, ses marges ou ses concurrents. Elle finit par « ? » et tient en une ligne.
6. **Un seul chiffre par idée, nommé.** Pas « 9 » et « 14 » côte à côte sans dire ce qu'ils comptent.
7. **Vouvoiement, phrases courtes**, vocabulaire du métier (étiquette, formule, parfum, brief, lancement). Pas de jargon d'outil.
8. **Rien d'inventé** : seuls les produits, ingrédients et chiffres fournis en entrée peuvent apparaître.
9. **Entreprises, pas personnes** : aucun nom de personne, le commercial est un code.

## 4. Interaction 1 · Nouveaux allergènes de parfum (EVT-001)

**Le déroulé à l'écran :** 8h30, le KAM ouvre le lien. Le sujet allergènes est en tête. Il lit l'essentiel, valide « Compris », garde les 3 clients, ouvre la liste, puis chaque fiche.

### 1.1 · `evenement` · clé (EVT-001, —, evenement)

- **Déclencheur :** le lot de veille du matin.
- **Entrée :** le titre et le premier article du règlement (UE) 2023/1545 (EUR-Lex), la date du jour (12/11/2026), la liste des types d'événements (`reglementation`, `matiere_premiere`, `concurrence`).
- **Consigne :** « À partir de ce texte, écris la fiche d'un événement pour un commercial en parfumerie : un titre de 8 mots au plus, un résumé de 2 phrases, le type, la date d'échéance la plus proche qui reste à venir, la source. Dis ce que le texte oblige à faire, pas plus. »
- **Réponse attendue :**
  - Titre : « Nouveaux allergènes de parfum à étiqueter »
  - Résumé : « Le règlement (UE) 2023/1545 allonge la liste des allergènes de parfum à déclarer sur l'étiquette des cosmétiques, au-delà d'un seuil. C'est une obligation d'étiquetage, pas une interdiction. »
  - Type : `reglementation` · Échéance : 31/07/2028 (produits déjà en vente) · Source : Règlement (UE) 2023/1545, publié le 27/07/2023.
- **À vérifier par Data dans le texte du règlement :** les deux dates d'application (31/07/2026 pour les produits mis sur le marché, 31/07/2028 pour ceux déjà en vente). Elles répondent à la question des testeurs : « pourquoi un texte de 2023 ressort aujourd'hui ? ».

### 1.2 · `reformulation` · clé (EVT-001, —, reformulation)

- **Déclencheur :** le KAM ouvre le sujet.
- **Entrée :** la fiche 1.1 ; les ingrédients repérés par l'API pour EVT-001 ; le décompte du code : 23 produits touchés chez 3 clients, dont 14 en exposition probable et 9 possible.
- **Consigne :** « Reformule l'événement en critères sur les produits, en commençant par "Compris :". Puis écris : une accroche d'une phrase pour l'accueil ; ce qui change (2 phrases) ; pourquoi appeler maintenant (2 phrases, sans promesse) ; ce qu'il faut vérifier (2 phrases, ce que les données ne disent pas). Utilise les chiffres fournis, en les nommant. »
- **Réponse attendue :**
  - « Compris : produits dont l'étiquette liste une huile essentielle ou une molécule de la nouvelle liste d'allergènes de parfum. »
  - Ingrédients cherchés : Lavandula Angustifolia Oil, Citrus Limon Peel Oil, Citrus Aurantium Dulcis Peel Oil, Citrus Aurantium Bergamia Peel Oil, Rosa Damascena Flower Oil, Mentha Piperita Oil, Cananga Odorata Flower Oil, Pelargonium Graveolens Oil, Cedrus Atlantica Bark Oil.
  - Accroche : « 23 produits de vos clients listent un ingrédient de la nouvelle liste d'allergènes, dont 14 avec une huile essentielle en cause. »
  - Ce qui change : « Le règlement (UE) 2023/1545 ajoute des allergènes de parfum à déclarer sur l'étiquette, au-delà d'un seuil. Depuis le 31 juillet 2026, les nouveaux produits doivent l'appliquer ; ceux déjà en vente ont jusqu'au 31 juillet 2028. »
  - Pourquoi maintenant : « Chaque client devra choisir entre compléter l'étiquette et revoir le parfum, produit par produit. Celui qui lui pose la question en premier entre dans la discussion avant le brief. »
  - À vérifier : « Une étiquette ne donne pas les concentrations : l'allergène ne se déclare qu'au-delà du seuil, d'où le "probablement". Le seuil n'est pas le même pour un produit rincé et un produit laissé sur la peau. »

### 1.3 · Les trois appels

Rang et score calculés par le code. Pour chaque appel, l'**entrée** envoyée au modèle est : le nom du client, son segment, la date du dernier contact, la liste de ses produits touchés avec le niveau (probable ou possible), les ingrédients en cause et le type de rinçage, l'événement (1.1) et sa source.

**Consigne commune aux textes d'un appel :** « Tu prépares l'appel d'un Key Account Manager à son client. Écris : (1) la raison du rang, une phrase ; (2) le fait, 2 phrases, qui citent ses produits par leur nom, le plus évident d'abord, et finit par la source ; (3) une question sur son besoin, une ligne ; (4) 2 ou 3 arguments, chacun avec sa source ; (5) 2 questions de relance ; (6) pourquoi ce client aujourd'hui, 2 phrases. Respecte les règles communes. »

#### Appel 1 · Florame (CPT-001) · rang 1 · score 50

- Entrée : 5 produits probables sur 6 (83 %), aucun possible. Eau de toilette Verveine Pétillante (bergamote, citron, orange), Shampooing Brillance Intense (ylang-ylang, orange), Mousse de rasage (lavande), Crème mains de Provence (cèdre), Douche de Provence Verveine-Citron (citron). Dernier contact : 21/10/2026.
- `raison_classement` : « Presque toute sa gamme est concernée : 5 produits sur 6. »
- `fait` : « Votre eau de toilette Verveine Pétillante liste de la bergamote, du citron et de l'orange, et quatre autres de vos produits une huile essentielle de la nouvelle liste d'allergènes. Ils devront probablement l'indiquer sur l'étiquette d'ici juillet 2028. Source : Règlement (UE) 2023/1545. »
- `question` : « Pour votre eau de toilette, préférez-vous compléter l'étiquette ou revoir le parfum ? »
- `arguments` :
  1. « 5 de vos 6 produits analysés sont concernés : la décision vaut pour toute la gamme, pas pour un produit. » · Repère : analyse des étiquettes
  2. « Votre eau de toilette est laissée sur la peau : le seuil de déclaration y est plus bas que pour un produit rincé. » · Repère : Règlement (UE) 2023/1545
  3. « Les produits déjà en vente ont jusqu'au 31 juillet 2028. » · Repère : Règlement (UE) 2023/1545
- `relances` : « Qui décide chez vous de l'étiquetage ? » · « Par quel produit voulez-vous commencer ? »
- `pourquoi_client` : « C'est le client dont la plus grande part de la gamme est touchée. Votre dernier échange date du 21 octobre. »

#### Appel 2 · Cattier (CPT-002) · rang 2 · score 47

- Entrée : 6 probables sur 19 (32 %), 4 possibles. Masques à l'argile (menthe, géranium), Dentargile Menthe (menthe), Dentargile Citron (citron), masque argile (menthe), Argimiel Savon doux (lavande), Masque argile verte Menthe (menthe) ; possibles : Masque argile rose, Savon Cattier, Beurre de karité parfum miel, Crème mains argile blanche (molécules seules). Dernier contact : 08/10/2026.
- `raison_classement` : « Le plus de produits touchés (10), mais une part plus faible de sa gamme que Florame : 6 sur 19 sont probables. »
- `fait` : « Vos masques à l'argile et votre Dentargile Menthe listent de l'huile essentielle de menthe, un ingrédient de la nouvelle liste d'allergènes. Sur vos 10 produits repérés, 6 devront probablement l'indiquer sur l'étiquette d'ici juillet 2028 ; les 4 autres sont à vérifier. Source : Règlement (UE) 2023/1545. »
- `question` : « Vos masques à la menthe sont-ils les premiers que vous voulez revoir ? »
- `arguments` :
  1. « La menthe revient dans 5 de vos produits : un seul travail sur cet ingrédient en couvre la plupart. » · Repère : analyse des étiquettes
  2. « Vos masques et dentifrices sont rincés : le seuil de déclaration y est plus haut que pour un produit laissé sur la peau. » · Repère : Règlement (UE) 2023/1545
  3. « 4 autres produits listent des molécules de la liste : ils sont à vérifier, pas forcément concernés. » · Repère : analyse des étiquettes
- `relances` : « Qui suit l'étiquetage de vos masques ? » · « Avez-vous des lancements prévus avant 2028 ? »
- `pourquoi_client` : « C'est le client avec le plus de produits probables. Votre dernier échange date du 8 octobre. »

#### Appel 3 · Melvita (CPT-003) · rang 3 · score 31

- Entrée : 3 probables sur 14 (21 %), 5 possibles. Eau extraordinaire Rose (rose), Savon crème écorce d'orange (orange), Nectar de roses Gel contour des yeux (rose) ; possibles : Les Solyflores eau de toilette, Savon crème verveine, Stick lèvres, Nectar de miel, L'or bio douche (molécules seules). Classe de CA : A. Dernier contact : 15/09/2026.
- `raison_classement` : « 3 produits probables, dont ses deux soins à la rose. »
- `fait` : « Votre Eau extraordinaire Rose et votre Nectar de roses listent de l'huile de rose, et votre savon crème de l'orange : deux ingrédients de la nouvelle liste d'allergènes. Source : Règlement (UE) 2023/1545. »
- `question` : « Avez-vous déjà regardé ce que la nouvelle liste change pour vos soins à la rose ? »
- `arguments` :
  1. « Vos deux soins à la rose sont laissés sur la peau : le seuil de déclaration y est le plus bas. » · Repère : Règlement (UE) 2023/1545
  2. « 5 autres produits listent des molécules de la liste, sans huile essentielle : à vérifier. » · Repère : analyse des étiquettes
- `relances` : « La rose fait-elle partie de vos prochains lancements ? » · « Qui suit la conformité de vos étiquettes ? »
- `pourquoi_client` : « Moins de produits touchés, mais ses soins à la rose sont au cœur de sa gamme. Votre dernier échange date du 15 septembre, le plus ancien de la liste. »

## 5. Interaction 2 · Lavande, récolte en baisse (DEMO-01)

**Le déroulé à l'écran :** le KAM ouvre le sujet lavande. Il lit « Compris », **ne valide pas** : il clique sur « Corriger » et tape une phrase. L'outil reformule, les chiffres changent, la tournée se recompose. C'est la démonstration du critère C6 (pas de recherche sans validation).

### 2.1 · `evenement` · clé (DEMO-01, —, evenement)

- **Entrée :** une note de veille fictive : « Récolte de lavande en Provence en baisse cette année, prix de l'huile essentielle en hausse, délais allongés » (Veille fictive, équipe Yaourt, 10/11/2026).
- **Réponse attendue :** titre « Lavande : récolte en baisse, tension sur l'huile essentielle » · résumé « Une récolte de lavande en baisse en Provence ferait monter le prix de l'huile essentielle et allonger les délais de livraison. Événement inventé pour la démonstration. » · type `matiere_premiere` · échéance 30/06/2027 (prochaine récolte) · source Veille fictive (équipe Yaourt), 10/11/2026.

### 2.2 · `reformulation` (première version) · clé (DEMO-01, —, reformulation)

- **Entrée :** la fiche 2.1 ; le décompte du code avant correction : 14 produits chez 4 clients, dont 9 qui listent une huile essentielle (probable) et 5 une eau florale ou un extrait (possible).
- **Réponse attendue :**
  - « Compris : produits qui contiennent de la lavande ou du lavandin, sous forme d'huile essentielle, d'eau florale ou d'extrait. »
  - Ingrédients : Lavandula Angustifolia Oil, Lavandula Hybrida Oil, Lavandula Angustifolia Flower Water, Lavandula Angustifolia Extract.
  - Accroche : « 14 produits de vos clients contiennent de la lavande, dont 9 qui en listent l'huile essentielle. »
  - Ce qui change : « Une récolte de lavande en baisse ferait monter le prix de l'huile essentielle et allonger les délais. L'événement est inventé pour la démo. »
  - Pourquoi maintenant : « Vos clients vont voir bouger leurs coûts ou leurs délais avant leur prochaine commande. En parler maintenant, c'est connaître leurs besoins avant le brief. »
  - À vérifier : « Une étiquette ne dit ni la quantité de lavande, ni sa provenance. Le lavandin et la lavande fine ne viennent pas des mêmes cultures. »

### 2.3 · `correction` · clé (DEMO-01, —, correction, entree)

- **Déclencheur :** le KAM clique sur « Corriger » et tape **exactement** : « C'est la lavande fine qui manque, pas le lavandin. »
- **Entrée :** la reformulation 2.2 et la phrase du KAM.
- **Consigne :** « Le commercial corrige ta reformulation. Réécris "Compris :" et la liste d'ingrédients en tenant compte de sa remarque, puis dis en une phrase ce qui change dans la recherche. Ne discute pas la remarque. »
- **Réponse attendue :**
  - « Compris : produits qui contiennent de la lavande fine, sous forme d'huile essentielle, d'eau florale ou d'extrait. Le lavandin est retiré. »
  - Ingrédients : Lavandula Angustifolia Oil, Lavandula Angustifolia Flower Water, Lavandula Angustifolia Extract.
  - Ce qui change : « Un produit sort de la recherche : le savon surgras au lavandin de la Savonnerie des Trois Combes. »
- **Côté code :** le motif `lavandula hybrida` est retiré ; le décompte passe à 13 produits, dont 8 probables. Les textes d'appel de la Savonnerie sont ceux de la version corrigée ci-dessous (clé avec `entree`).
- **Accroche après correction :** « 13 produits de vos clients contiennent de la lavande fine, dont 8 qui en listent l'huile essentielle. »

### 2.4 · Les quatre appels (après correction)

#### Appel 1 · Savonnerie des Trois Combes (DEMO-CPT-01) · rang 1

- Entrée : 3 probables sur 8 (savon de Marseille à la lavande fine, lait corps lavande et miel, brume d'oreiller lavande), 1 possible (crème mains à l'eau florale de lavande). Segment savonnerie. Dernier contact : 04/11/2026.
- `raison_classement` : « La lavande est au cœur de sa gamme : 4 produits sur 8 en contiennent. »
- `fait` : « Votre savon de Marseille à la lavande fine, votre lait corps et votre brume d'oreiller listent de l'huile essentielle de lavande fine, dont la récolte serait en baisse cette année. Source : Veille fictive (équipe Yaourt), 10/11/2026. »
- `question` : « Vos stocks de lavande fine couvrent-ils vos ventes jusqu'à la prochaine récolte ? »
- `arguments` :
  1. « La moitié de votre gamme contient de la lavande fine : un retard d'approvisionnement toucherait vos produits phares. » · Repère : analyse des étiquettes
  2. « La prochaine récolte n'arrive qu'en juin 2027. » · Repère : Veille fictive (équipe Yaourt)
  3. « Votre brume d'oreiller peut garder son odeur avec une autre source de lavande, sans changer son nom. » → **à rejeter à la relecture** (promesse de solution). Exemple de texte que la relecture doit écarter.
- `relances` : « Quand passez-vous votre prochaine commande de lavande ? » · « Quel produit ne pourriez-vous pas mettre en pause ? »
- `pourquoi_client` : « C'est la marque la plus dépendante de la lavande. Votre dernier échange date du 4 novembre, il est récent : vous l'appelez pour une nouvelle, pas pour une relance. »

#### Appel 2 · Florame (CPT-001) · rang 2

- Entrée : 2 probables sur 6 (Mousse de rasage, Eau de toilette Verveine Pétillante), 1 possible (Shampooing Brillance Intense, eau florale). Dans la mousse, la lavande arrive loin dans la liste. Dernier contact : 21/10/2026.
- `raison_classement` : « 2 produits listent de l'huile de lavande, en petite part de la formule. »
- `fait` : « Votre mousse de rasage et votre eau de toilette Verveine Pétillante listent de l'huile essentielle de lavande fine, dont la récolte serait en baisse cette année. Source : Veille fictive (équipe Yaourt), 10/11/2026. »
- `question` : « La lavande est-elle facile à remplacer dans ces deux formules ? »
- `arguments` :
  1. « Dans votre mousse de rasage, la lavande arrive après le cèdre et le palmarosa : c'est une petite part de la formule. » · Repère : étiquette du produit
  2. « Votre shampooing contient de l'eau florale de lavande, issue de la même récolte. » · Repère : étiquette du produit
- `relances` : « Qui suit vos achats d'huiles essentielles ? » · « Avez-vous une formule de secours sur ces produits ? »
- `pourquoi_client` : « Peu de produits, mais deux références en vente. Votre dernier échange date du 21 octobre. »

#### Appel 3 · Cattier (CPT-002) · rang 3

- Entrée : 2 probables sur 19 (Argimiel Savon doux, shampooing protecteur), 1 possible (Gel douche Lavande, extrait). Dernier contact : 08/10/2026.
- `raison_classement` : « 3 produits avec de la lavande, sur une gamme de 19. »
- `fait` : « Votre gel douche Lavande, votre savon Argimiel et votre shampooing protecteur contiennent de la lavande fine, dont la récolte serait en baisse cette année. Source : Veille fictive (équipe Yaourt), 10/11/2026. »
- `question` : « Avez-vous des commandes prévues sur ces trois produits d'ici l'été ? »
- `arguments` :
  1. « Votre gel douche porte la lavande dans son nom : c'est le produit que vos clients associent à cet ingrédient. » · Repère : nom du produit
  2. « Le savon Argimiel liste l'huile essentielle de lavande fine. » · Repère : étiquette du produit
- `relances` : « Qui décide chez vous des achats de matières premières ? » · « Le gel douche Lavande est-il une référence que vous voulez garder ? »
- `pourquoi_client` : « Peu de produits sur une grande gamme, mais l'un d'eux porte la lavande dans son nom. Votre dernier échange date du 8 octobre. »

#### Appel 4 · Herboristerie Valrose (DEMO-CPT-02) · rang 4

- Entrée : 1 probable sur 10 (Roll-on apaisant lavande vraie, la lavande en 2e ingrédient sur 5), 2 possibles (Hydrolat de lavande, Baume de massage lavande et arnica). Segment aromathérapie. Suivi par KAM-03. Dernier contact : 27/10/2026.
- `raison_classement` : « 3 produits sur 10, mais la lavande y est l'ingrédient principal. »
- `fait` : « Votre roll-on apaisant est presque entièrement fait d'huile essentielle de lavande vraie, et votre hydrolat et votre baume en contiennent aussi. La récolte serait en baisse cette année. Source : Veille fictive (équipe Yaourt), 10/11/2026. »
- `question` : « Avez-vous de quoi tenir jusqu'à la prochaine récolte sur votre roll-on ? »
- `arguments` :
  1. « Dans votre roll-on, la lavande est le 2e ingrédient sur 5 : sa formule dépend directement de la récolte. » · Repère : étiquette du produit
  2. « Votre hydrolat est un produit de la même distillation. » · Repère : nom du produit
- `relances` : « Achetez-vous votre lavande en direct ou par un distributeur ? » · « Avez-vous déjà connu une rupture sur la lavande ? »
- `pourquoi_client` : « Petite gamme, mais la plus dépendante de la lavande en part de formule. Client suivi par KAM-03 : à appeler par son commercial, ou en le prévenant. »

**Note pour Tech :** les testeurs ont jugé le rang 4 de Valrose trop bas. Avec ces textes, l'écran explique le rang ; changer le calcul du score (part de l'ingrédient dans la formule) reste une décision de priorisation.

## 6. Interaction 3 · Un concurrent lance une gamme à la rose (DEMO-02, saisie libre)

**Le déroulé à l'écran :** le présentateur dit : « Donnez-nous une actualité. » Le jury reçoit trois propositions sur un carton, dont celle-ci. Le KAM la tape dans « Saisir un sujet ». L'outil pose **une** question, le KAM répond, l'outil reformule, le KAM valide, la tournée sort.

> La tournée qui se recompose devant le jury n'a pas de recherche en direct (ADR 0010) : l'entrée doit correspondre au texte prévu. Le carton sert à guider le jury vers une entrée en cache, sans le cacher : on dit à l'oral que les réponses sont pré-calculées.

### 3.1 · `evenement` depuis la saisie · clé (DEMO-02, —, evenement, entree)

- **Déclencheur :** le KAM tape **exactement** : « La marque Roséa lance en février une gamme de soins visage à la rose de Damas en grande surface. » (Roséa est une marque inventée pour la démo, et le carton le dit.) Les tests du 1/12 l'ont montré : un concurrent sans nom ni date fait refuser l'appel (« le client va me demander laquelle »).
- **Consigne :** « Le commercial décrit un événement. Écris la fiche de l'événement (titre, résumé, type, source). Si une information manque pour chercher chez ses clients, pose UNE question courte au lieu de reformuler. »
- **Réponse attendue :** titre « Un concurrent lance une gamme de soins à la rose » · type `concurrence` · source « Saisie du commercial, 12/11/2026 » · et la question 3.2.

### 3.2 · `question_precision` · clé (DEMO-02, —, question_precision, entree)

- **Réponse attendue :** « Je cherche seulement les produits qui listent de la rose de Damas, ou aussi ceux qui en ont l'odeur (géraniol, citronellol) ? »
- **Réponse prévue du KAM (boutons, pas de saisie) :** « Aussi ceux qui en ont l'odeur ». Deux boutons suffisent : « Seulement la rose de Damas » et « Aussi ceux qui en ont l'odeur ». Seule la seconde est en cache pour la démo ; la première peut l'être aussi si Data a le temps (2 produits probables en moins chez les possibles).

### 3.3 · `reformulation` · clé (DEMO-02, —, reformulation, entree)

- **Entrée :** la fiche 3.1, la réponse du KAM, le décompte : 12 produits chez 3 clients, dont 6 qui listent de la rose de Damas et 6 seulement du géraniol ou du citronellol.
- **Réponse attendue :**
  - « Compris : produits qui listent de la rose de Damas (eau florale, huile, extrait), et ceux qui en ont l'odeur sans en contenir (géraniol, citronellol). »
  - Ingrédients : Rosa Damascena Flower Water, Rosa Damascena Flower Oil, Rosa Damascena Flower Extract, Geraniol, Citronellol.
  - Accroche : « 12 produits de vos clients jouent sur la rose, dont 6 qui listent de la rose de Damas. »
  - Ce qui change : « Roséa lance en février une gamme de soins visage à la rose de Damas en grande surface. Marque et événement inventés pour la démonstration. »
  - Pourquoi maintenant : « Vos clients qui vendent des soins à la rose vont devoir se démarquer d'une offre moins chère. Le premier à en parler avec eux entend leurs projets avant le brief. »
  - À vérifier : « Le géraniol et le citronellol sentent la rose mais se trouvent aussi dans d'autres parfums : ces produits ne sont que "possibles". Rien ne dit encore quels circuits de vente sont concernés. »

### 3.4 · Les trois appels

#### Appel 1 · Maison Églantine (DEMO-CPT-03) · rang 1

- Entrée : 3 probables sur 9 (Sérum éclat à la rose de Damas, Crème de jour à l'eau de rose, Démaquillant douceur à la rose), 1 possible (Baume lèvres fleur de géranium). Segment soin visage. Dernier contact : 30/10/2026.
- `raison_classement` : « 3 soins visage à la rose, le même créneau que la nouvelle gamme. »
- `fait` : « Votre sérum éclat, votre crème de jour et votre démaquillant listent de la rose de Damas, au moment où Roséa lance en février une gamme de soins visage à la rose en grande surface. Source : saisie du commercial, 12/11/2026. »
- `question` : « Qu'est-ce qui distingue vos soins à la rose de ceux qu'on trouvera en grande surface ? »
- `arguments` :
  1. « Vos trois produits à la rose sont des soins visage, exactement le créneau de la nouvelle gamme. » · Repère : analyse des étiquettes
  2. « Votre sérum liste de l'huile de rose de Damas, pas seulement de l'eau florale : c'est un argument de qualité à mettre en avant. » · Repère : étiquette du produit
- `relances` : « La rose fait-elle partie de vos prochains lancements ? » · « Où vendez-vous vos soins visage aujourd'hui ? »
- `pourquoi_client` : « C'est la marque la plus proche du créneau visé. Votre dernier échange date du 30 octobre. »

#### Appel 2 · Melvita (CPT-003) · rang 2

- Entrée : 2 probables sur 14 (Eau extraordinaire Rose, Nectar de roses Gel contour des yeux), 4 possibles (molécules seules). Classe de CA : A. Dernier contact : 15/09/2026.
- `raison_classement` : « 2 soins à la rose de Damas, sur une grande gamme. »
- `fait` : « Votre Eau extraordinaire Rose et votre Nectar de roses listent de l'eau florale de rose de Damas, comme la gamme que Roséa lance en février en grande surface. Source : saisie du commercial, 12/11/2026. »
- `question` : « La rose a-t-elle une place dans vos prochains lancements ? »
- `arguments` :
  1. « Votre Eau extraordinaire Rose est une référence connue de votre marque : elle sera comparée à la nouvelle gamme. » · Repère : nom du produit
  2. « 4 autres de vos produits ont une note rosée (géraniol, citronellol) sans contenir de rose. » · Repère : analyse des étiquettes
- `relances` : « Qui suit la concurrence en grande surface chez vous ? » · « Envisagez-vous de faire évoluer votre gamme rose ? »
- `pourquoi_client` : « Un grand compte, et votre dernier échange date du 15 septembre. Melvita est déjà dans votre tournée pour les allergènes : un seul appel pour les deux sujets. »
- **Note :** les testeurs ont tous relevé que Melvita revient dans deux tournées sans que l'outil le dise. Ce texte le dit ; regrouper vraiment les deux appels reste une décision de priorisation.

#### Appel 3 · Laboratoire Cardère (DEMO-CPT-04) · rang 3

- Entrée : 1 probable sur 7 (Tonique apaisant à l'eau de rose), 1 possible (Gel nettoyant géranium). Segment soin visage. Dernier contact : 29/09/2026.
- `raison_classement` : « 1 soin visage à l'eau de rose, sur une petite gamme. »
- `fait` : « Votre tonique apaisant liste de l'eau de rose de Damas en premier ingrédient, comme la gamme que Roséa lance en février en grande surface. Source : saisie du commercial, 12/11/2026. »
- `question` : « Ce tonique est-il un produit que vous voulez faire évoluer ? »
- `arguments` :
  1. « L'eau de rose est le premier ingrédient de votre tonique : c'est sa base, pas un parfum. » · Repère : étiquette du produit
  2. « Votre gel nettoyant au géranium a une note rosée sans contenir de rose. » · Repère : analyse des étiquettes
- `relances` : « Où vendez-vous ce tonique aujourd'hui ? » · « Avez-vous d'autres soins visage en projet ? »
- `pourquoi_client` : « Peu de produits, mais un soin visage dont la rose est la base. Votre dernier échange date du 29 septembre. »

## 7. Ce que Tech et Data doivent faire

**Data**

1. Écrire les consignes de la section 2 et 3 dans `src/textes_ia.py`, avec un numéro de version.
2. Générer par lot les 10 appels × 6 textes, les 3 fiches d'événement, les 3 reformulations, la correction (interaction 2) et la question de précision (interaction 3). Environ 70 textes.
3. Relire chaque texte avec `src/relire_textes.py` en le comparant à la référence de ce document et aux règles communes. Rejeter tout texte qui promet, invente un produit, dit « non conforme » ou pose une question sur les fournisseurs ou les ventes du client.
4. Vérifier les deux dates du règlement (UE) 2023/1545 (interaction 1).

**Tech**

1. Ajouter à la clé de cache `entree` (texte normalisé) pour la correction et la saisie libre, et `version_consigne` (ADR 0010, reste à faire).
2. Afficher « Corriger » sur l'écran Sujet, et « Saisir un sujet » sur l'accueil ; masquer DEMO-02 de la veille en mode démo.
3. Retirer le motif `lavandula hybrida` après la correction de l'interaction 2, et recalculer.
4. Afficher sous chaque texte : « Rédigé par l'IA et relu par une personne · modèle · date ».
5. Si l'entrée tapée n'est pas en cache : un message clair et les entrées prévues, jamais une erreur.

**Product**

1. Préparer le carton du jury avec les trois propositions (dont la rose).
2. Relire le diff de la PR data.

## 8. Hors démo

- Noter le résultat d'un appel et en tirer de meilleures accroches (post-appel) : Won't pour vendredi, montré comme la suite.
- Fusionner plusieurs événements dans une seule tournée : question ouverte, pas dans ces trois interactions.
