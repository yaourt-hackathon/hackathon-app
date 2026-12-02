# 0012. Ne répondre qu'aux phrases prévues dans les échanges avec l'IA

- Statut : acceptée
- Date : 2026-12-02
- Décideurs : Maxime. Scénarios validés par Nathan (Product), réponses écrites et relues par l'équipe data.

## Contexte

Le scénario de démo validé par Product a trois échanges avec l'IA :

1. « Corriger » : sur la lavande, le commercial dit à l'IA ce qu'elle a mal compris (« Regarde seulement la lavande fine, pas le lavandin. ») ; elle reformule, et la tournée change.
2. « Saisir un sujet » : le commercial tape une actualité que la veille n'a pas vue ; l'IA en fait une fiche.
3. Sa question de précision : « Faut-il chercher seulement la rose de Damas, ou toutes les roses ? », avec deux réponses, chacune vers un sujet.

Le commercial écrit donc à l'IA. Or la prod n'a pas de modèle en direct : elle sert des textes écrits à l'avance et relus ([ADR 0010](0010-cache-ia.md)), et la démo est hébergée sans GPU ([ADR 0009](0009-deploiement.md)). L'API data v0.6.0 sert les réponses prévues sur `/echanges`, et la liste des phrases prévues sur `/evenements/{evenement_id}/textes`. Elle compare la phrase sans tenir compte de la casse, des espaces ni du point final, et répond 404 à toute autre phrase.

## Options

1. Champ libre et modèle en direct : la vraie conversation. Demande un GPU ou une API payante, et sort des textes non relus devant le jury.
2. Boutons sans champ : chaque échange est un bouton. Honnête, mais on ne voit plus que le commercial écrit à l'IA, ce qui est le sujet de la démo.
3. Champ, avec les phrases prévues proposées sous le champ : un clic remplit le champ. L'IA ne répond qu'à ces phrases ; toute autre reçoit « Pas de réponse prévue », sans réponse inventée.

## Décision

Nous choisissons l'option 3, qui montre l'échange sans rien générer à la volée ni servir de texte non relu.

- L'app n'affiche « Corriger » et « + Saisir un sujet » que si la source a une phrase prévue. Le scénario de démo (ADR 0008) n'en a pas : en mode `demo`, les boutons n'existent pas.
- Sous chaque réponse, sa source : « Réponse pré-calculée · modèle · jour · relue par une personne ». Sous le champ : « Phrase prévue pour la démo ».
- La phrase tapée ne sert qu'à chercher la réponse : bornée à 500 caractères, elle n'est ni enregistrée ni envoyée à un modèle.
- Les événements qu'on n'ouvre qu'en répondant (EVT-005, EVT-006) ne s'affichent pas à l'accueil (`a_l_accueil`).

## Conséquences

- Positives : la démo montre les trois échanges du scénario, avec de vraies réponses du modèle, relues, sans GPU ni dépense. Le jury voit où s'arrête la démo : une autre phrase n'a pas de réponse.
- Négatives, à accepter :
  - le jury ne peut pas proposer sa propre actualité ;
  - chaque nouvelle phrase demande un lot de l'équipe data et une relecture.
- À revoir si : un modèle en direct devient possible (ADR 0010), ou si le parcours doit accepter n'importe quelle phrase.
