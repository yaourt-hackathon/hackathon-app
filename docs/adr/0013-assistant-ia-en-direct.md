# 0013. Brancher l'assistant d'appel en direct, sur une branche prototype

- Statut : proposée
- Date : 2026-12-03
- Décideurs : Maxime, à la demande de l'équipe data (data#27, data#28)

## Contexte

L'équipe data a ajouté à son API (v0.7.0, data#27) une discussion et un assistant d'appel qui interrogent un modèle local (Ollama, `qwen2.5:7b`) **en direct** :

- `GET /discussion/disponible` : le modèle tourne-t-il ?
- `POST /assistant/preparer`, `/assistant/ajuster`, `/assistant/compte-rendu` : préparer l'appel, retoucher une phrase, mettre des notes au propre ;
- `POST /discussion` : une question sur un client ;
- `POST /discussion/sujet` : « Saisir un sujet », sans phrase prévue.

Le code de l'API calcule les faits et contrôle chaque réponse (chiffres, dates, noms, vocabulaire) ; ce qui sort du modèle n'est pas relu. La prod n'a pas de modèle ([ADR 0010](0010-cache-ia.md)) et la démo ne répond qu'aux phrases prévues et relues ([ADR 0012](0012-echanges-ia-phrases-prevues.md)). L'équipe data veut voir ces endpoints dans l'app sans toucher à la démo en ligne.

## Décision

Une branche prototype, `feature/assistant-ia-live`, branche ces endpoints. Elle ne part pas dans `develop` tant que cet ADR est « proposée » : la prod reste celle des ADR 0010 et 0012.

- **Visible seulement si le modèle tourne.** L'app lit `/discussion/disponible` côté serveur. Faux (pas d'Ollama, ou mode `demo`) : aucun bouton IA de plus, l'app est celle de la démo. C'est le cas de la CI et de Railway.
- **Sur la fiche d'appel**, un bloc « Préparer avec l'IA » : « Préparer mon appel » (les étapes, chacune avec « Modifier » : plus court, plus direct, plus doux, ma consigne), « Poser une question », « Après l'appel » (compte rendu et prochaine action, à copier : rien n'est écrit dans le CRM).
- **« Saisir un sujet »** répond en direct quand le modèle tourne, et propose les événements trouvés dans les données ; sinon, les phrases prévues de l'ADR 0012.
- **L'écran dit qui a écrit** : « Relue » (lot relu de l'ADR 0010), « IA, non relue » (en direct), « Tiré de nos données » (le code), rien pour une phrase écrite par le code après un refus des contrôles.
- **Tout passe par le serveur de l'app** et le client généré (ADR 0004) : le navigateur ne voit ni l'API ni Ollama.
- **Lancer** : `bash scripts/assistant-ia.sh` fait tout (Ollama, modèle, branche, `DATA_SOURCE=api docker compose up --build`, vérifications). `compose.yaml` donne `OLLAMA_URL=http://host.docker.internal:11434` à l'API data : c'est elle qui joint Ollama, pas l'app.

## Conséquences

- Positives : l'équipe data voit son travail dans le parcours du commercial, avec de vraies réponses. La démo et la prod ne changent pas : sans modèle, la branche se comporte comme `develop`.
- Négatives, à accepter :
  - des textes non relus devant l'utilisateur, signalés comme tels ;
  - une réponse prend jusqu'à 15 s sur un portable, plus pour « Préparer mon appel » ;
  - les tests e2e de l'assistant ne tournent qu'avec Ollama ; la CI ne vérifie que son absence.
- À revoir si : l'équipe veut ce mode en prod. Il faudrait alors un modèle hébergé (ADR 0009 et 0010 : pas de GPU gratuit, budget de 0 €), et remplacer les ADR 0010 et 0012.
