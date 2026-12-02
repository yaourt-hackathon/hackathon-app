# 0010. Servir en prod des textes d'IA pré-calculés et relus, pas un modèle en direct

- Statut : acceptée
- Date : 2026-11-30, mise à jour le 2026-12-02 (API data v0.6.0, échanges de l'ADR 0012)
- Décideurs : Équipe data, Maxime

## Contexte

Pour chaque appel, l'app montre au commercial un fait à dire et une question à poser (et des arguments, quand il y en a). Un LLM rédige ces textes à partir des chiffres de l'API data. Le budget du cours est de 0 €. La prod tourne sans GPU, sur un abonnement qui ne coûte rien de plus à l'équipe (ADR 0009). Le lien doit répondre du 3 au 31 décembre 2026, à n'importe quel visiteur. Règle produit : le commercial valide chaque texte, et l'écran dit qui l'a écrit.

L'équipe data a déjà un LLM local : Ollama, `llama3.2:3b`.

## Options

1. LLM en direct chez l'hébergeur : pas de GPU gratuit. Le plus petit coûte environ 0,40 $/h, près de 300 $/mois (cours, semaine 2).
2. API commerciale (OpenAI, Anthropic…) : hors budget. Un visiteur peut vider le quota. Et sa clé serait un secret de plus.
3. Tunnel vers un poste qui fait tourner Ollama : fragile. Le poste doit rester allumé et joignable tout le mois.
4. Mock : des textes écrits à la main, présentés comme de l'IA. « À éviter » selon le cours : il ne montre pas ce que l'IA sait faire.
5. Cache de vraies réponses : le LLM local rédige les textes par lot, une personne les relit, l'API les sert comme des données.

## Décision

Nous choisissons l'option 5.

- **Clé** : (`evenement_id`, `compte_id`, `type_texte`), par exemple `fait` ou `question`.
- **Valeur** : `texte`, avec sa trace : `origine`, `modele`, `date_generation`, `statut_validation`, `relu_par`.
- **Stockage** : `data/03_gold/gld_fct_textes_ia.csv` dans le dépôt data, versionné avec les autres données et copié dans l'image de l'API (ADR 0009).
- **Remplissage** : `src/textes_ia.py` (dépôt data) interroge le LLM local par lot. Jamais de texte écrit à la main dans le fichier. Un texte déjà marqué `valide` ou `rejete` n'est pas réécrit.
- **Relecture** : une personne relit chaque texte avec `src/relire_textes.py` et note son statut et ses initiales. Product relit ensuite le diff dans la PR data.
- **Service** : l'API ne sert que les textes `valide`. Elle renvoie `origine_textes` : `llm_valide` (rédigé par le LLM, relu) ou `gabarit` (écrit par le code).
- **Hors cache** : pas de texte validé pour une clé, le gabarit du code s'affiche, à partir des chiffres. Les échanges où le commercial écrit à l'IA (« Corriger », « Saisir un sujet ») ne répondent qu'aux phrases prévues et relues : toute autre phrase reçoit « Pas de réponse prévue » ([ADR 0012](0012-echanges-ia-phrases-prevues.md)).
- **À l'écran** : sous chaque texte, l'app affiche sa source (`libelleSource`, `src/features/tournee/libelles.ts`) : « Réponse pré-calculée · modèle · jour · relue par une personne », « Texte écrit par le code à partir des chiffres », ou, en mode démo (ADR 0008), « Préparé par l'équipe, pas par l'IA ».

## Conséquences

- Positives : de vrais textes du modèle, sans GPU, sans clé, sans dépense nouvelle. Rien ne part en prod sans relecture. Une réponse ne coûte rien et ne varie pas d'un visiteur à l'autre. Les textes suivent l'image de l'API, retour arrière compris.
- Négatives, à accepter :
  - un nouvel événement ou compte n'a pas de texte d'IA avant le prochain lot relu : le gabarit le remplace ;
  - la relecture prend du temps à chaque lot ;
  - la prod ne montre pas le modèle en train de rédiger.
- Fait depuis (API data v0.6.0, 02/12/2026) :
  - l'API expose le modèle et le jour de chaque texte (`modele_textes`, `date_textes`), affichés à côté de la source ;
  - chaque texte garde la version de sa consigne (`version_consigne`, dans `src/textes_ia.py` du dépôt data) ; `--refaire-anciens` régénère ceux d'une ancienne consigne, à relire de nouveau.
- À revoir si : un GPU ou une API devient gratuit et sans quota vidable, ou si l'app doit répondre à n'importe quelle phrase (ADR 0012).
