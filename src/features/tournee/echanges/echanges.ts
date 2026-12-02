// Les trois échanges avec l'IA de la démo : « Corriger » la reformulation d'un
// sujet, « Saisir un sujet » depuis l'accueil, puis répondre à la question de
// précision. Les réponses sont écrites à l'avance par l'IA et relues (ADR
// 0010) : seules les phrases prévues en ont une, rien n'est généré à la volée.
import type { PhrasePrevue, TextesEvenement } from '@/lib/data-api/generated';

export type TypeEchange = PhrasePrevue['type_texte'];

/**
 * La règle de l'API data : sans majuscules, espaces en trop, apostrophe
 * typographique ni ponctuation finale. Deux phrases égales ainsi ont la même
 * réponse.
 */
export function normaliserEntree(texte: string): string {
  return texte
    .toLowerCase()
    .replaceAll('’', "'")
    .replaceAll(' ', ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?… ]+$/u, '')
    .trim();
}

/** Les phrases prévues d'un type, sans doublon, dans l'ordre de la source. */
export function phrasesDuType(
  phrases: readonly PhrasePrevue[],
  type: TypeEchange,
): string[] {
  return [
    ...new Set(
      phrases.filter((p) => p.type_texte === type).map((p) => p.entree),
    ),
  ];
}

/**
 * L'événement où commence « Saisir un sujet » pour cette phrase : celui qui la
 * prévoit comme nouvel événement. `null` : phrase non prévue.
 */
export function evenementDeLaSaisie(
  textes: readonly (TextesEvenement | null)[],
  entree: string,
): string | null {
  const cle = normaliserEntree(entree);
  const trouve = textes.find((t) =>
    t?.phrases_prevues?.some(
      (p) => p.type_texte === 'evenement' && normaliserEntree(p.entree) === cle,
    ),
  );
  return trouve?.evenement_id ?? null;
}

/** Ce que l'IA a écrit, avec de quoi dire sa source sous le texte. */
export interface Redaction {
  modele: string | null;
  date: string | null;
}

/** La réponse à « Corriger » : la nouvelle reformulation et le sujet à ouvrir. */
export type ReponseCorrection =
  | ({
      prevue: true;
      compris: string;
      ceQuiChange: string;
      /** Le sujet corrigé : sa tournée est recalculée. */
      cible: string;
    } & Redaction)
  | { prevue: false; phrases: string[] };

/** La réponse à « Saisir un sujet » : la fiche, puis la question de l'IA. */
export type ReponseSaisie =
  | ({
      prevue: true;
      titre: string;
      resume: string;
      /** Le sujet à ouvrir s'il n'y a pas de question. */
      cible: string;
      question: {
        texte: string;
        reponses: { libelle: string; cible: string }[];
      } | null;
    } & Redaction)
  | { prevue: false; phrases: string[] };

/** Le texte vide de l'API (« inconnu ») vaut `null` à l'écran. */
export const ouNull = (texte: string | undefined) => texte?.trim() || null;
