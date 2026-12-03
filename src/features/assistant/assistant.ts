import type {
  CompteRendu,
  EtapeAppel,
  ReponseDiscussion,
  Tour,
} from '@/lib/data-api/generated';

// L'assistant d'appel parle en direct au modèle local de l'équipe data
// (ADR 0013, branche prototype). Ici, ce que l'écran en dit : qui a écrit
// chaque texte, et ce qu'on renvoie au modèle.

export interface Badge {
  texte: string;
  couleur: 'success' | 'warning' | 'default';
}

/**
 * Qui a écrit une étape de l'appel : relue (le lot relu de l'ADR 0010), non
 * relue (le modèle, en direct), ou rien (le code l'a écrite à partir des
 * chiffres, après un refus des contrôles).
 */
export function badgeOrigine(origine: EtapeAppel['origine']): Badge | null {
  if (origine === 'relu') return { texte: 'Relue', couleur: 'success' };
  if (origine === 'ia_non_relue') {
    return { texte: 'IA, non relue', couleur: 'warning' };
  }
  return null;
}

/** Qui a répondu à une question : le code, depuis les données, ou le modèle. */
export function badgeReponse(
  statut: ReponseDiscussion['statut'],
): Badge | null {
  if (statut === 'donnees') {
    return { texte: 'Tiré de nos données', couleur: 'default' };
  }
  if (statut === 'non_relue') {
    return { texte: 'IA, non relue', couleur: 'warning' };
  }
  // refusee : la phrase neutre « Je n'ai pas cette information » ; code : un
  // bonjour. Rien à signaler.
  return null;
}

// Les bornes de l'API data (Tour) : au-delà, elle répond 422
const MAX_TOURS = 3;
const MAX_QUESTION = 300;
const MAX_REPONSE = 800;

/** Les derniers échanges, bornés, pour que le modèle suive la conversation. */
export function historiqueAEnvoyer(echanges: readonly Tour[]): Tour[] {
  return echanges.slice(-MAX_TOURS).map((t) => ({
    question: t.question.slice(0, MAX_QUESTION),
    reponse: t.reponse.slice(0, MAX_REPONSE),
  }));
}

export const CONSIGNES = [
  { id: 'plus_court', libelle: 'Plus court' },
  { id: 'plus_direct', libelle: 'Plus direct' },
  { id: 'plus_doux', libelle: 'Plus doux' },
  { id: 'libre', libelle: 'Ma consigne' },
] as const;

export type Consigne = (typeof CONSIGNES)[number]['id'];

/** Le compte rendu à copier : rien n'est écrit dans le CRM. */
export function texteCompteRendu(
  cr: Pick<CompteRendu, 'compte_rendu' | 'prochaine_action'>,
): string {
  const action = (cr.prochaine_action ?? '').trim();
  return action === ''
    ? cr.compte_rendu
    : `${cr.compte_rendu}\n\nProchaine action : ${action}`;
}
