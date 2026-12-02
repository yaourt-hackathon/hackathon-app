/**
 * La question de fin de liste (#62) : ce sujet valait-il les appels ? Une
 * seule mesure, la pertinence du sujet, jamais le résultat de l'appel (Won't
 * de docs/produit.md). En démo, la réponse reste dans l'écran.
 */

/** Pourquoi le sujet ne valait pas les appels. Pas de champ libre (RGPD). */
export const MOTIFS = [
  { id: 'deja-au-courant', libelle: 'Clients déjà au courant' },
  { id: 'trop-tot', libelle: 'Trop tôt pour appeler' },
  { id: 'peu-concernes', libelle: 'Clients peu concernés' },
] as const;

export type Motif = (typeof MOTIFS)[number]['id'];

export type Satisfaction =
  | { etape: 'question' }
  | { etape: 'motif' }
  | { etape: 'merci'; reponse: 'oui' }
  // motif null : « Passer »
  | { etape: 'merci'; reponse: 'pas-vraiment'; motif: Motif | null };

export type Reponse =
  | { type: 'oui' }
  | { type: 'pas-vraiment' }
  | { type: 'motif'; motif: Motif }
  | { type: 'passer' };

export const SANS_REPONSE: Satisfaction = { etape: 'question' };

/**
 * L'étape suivante. Une réponse qui ne vaut pas à cette étape (un double clic,
 * un motif avant « Pas vraiment ») ne change rien ; une fois « Merci »
 * affiché, la réponse est faite.
 */
export function repondre(etat: Satisfaction, reponse: Reponse): Satisfaction {
  switch (etat.etape) {
    case 'question':
      if (reponse.type === 'oui') return { etape: 'merci', reponse: 'oui' };
      if (reponse.type === 'pas-vraiment') return { etape: 'motif' };
      return etat;
    case 'motif':
      if (reponse.type === 'motif')
        return {
          etape: 'merci',
          reponse: 'pas-vraiment',
          motif: reponse.motif,
        };
      if (reponse.type === 'passer')
        return { etape: 'merci', reponse: 'pas-vraiment', motif: null };
      return etat;
    case 'merci':
      return etat;
  }
}
