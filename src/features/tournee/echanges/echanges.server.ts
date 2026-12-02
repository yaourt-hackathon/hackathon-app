import { sourceDonnees } from '@/features/tournee/donnees/source.server';
import {
  evenementDeLaSaisie,
  ouNull,
  phrasesDuType,
  type ReponseCorrection,
  type ReponseSaisie,
} from '@/features/tournee/echanges/echanges';

/** Les textes de tous les événements, ceux de l'accueil et les autres. */
async function textesDeTous() {
  const source = sourceDonnees();
  const liste = await source.evenements();
  return Promise.all(
    liste.evenements.map((e) => source.textesEvenement(e.evenement_id)),
  );
}

/**
 * Les phrases prévues pour un sujet : « Corriger » ne s'affiche que s'il y en
 * a. `null` : événement inconnu.
 */
export async function lirePhrasesSujet(evenementId: string) {
  const textes = await sourceDonnees().textesEvenement(evenementId);
  if (textes === null) return null;
  return {
    correction: phrasesDuType(textes.phrases_prevues ?? [], 'correction'),
  };
}

/** Les phrases prévues pour « Saisir un sujet » : vide, pas de bouton. */
export async function lirePhrasesSaisie(): Promise<string[]> {
  const textes = await textesDeTous();
  return phrasesDuType(
    textes.flatMap((t) => t?.phrases_prevues ?? []),
    'evenement',
  );
}

/** La réponse de l'IA à « Corriger » sur ce sujet. */
export async function corriger(
  evenementId: string,
  entree: string,
): Promise<ReponseCorrection> {
  const source = sourceDonnees();
  const reponse = await source.echange({
    evenement_id: evenementId,
    type_texte: 'correction',
    entree,
  });
  if (reponse === null || !reponse.evenement_cible) {
    const phrases = await lirePhrasesSujet(evenementId);
    return { prevue: false, phrases: phrases?.correction ?? [] };
  }
  return {
    prevue: true,
    compris: reponse.compris ?? '',
    ceQuiChange: reponse.ce_qui_change ?? '',
    cible: reponse.evenement_cible,
    modele: ouNull(reponse.modele_textes),
    date: ouNull(reponse.date_textes),
  };
}

/**
 * La réponse de l'IA à un sujet saisi : la fiche de l'événement, puis la
 * question de précision si l'IA en pose une.
 */
export async function saisirSujet(entree: string): Promise<ReponseSaisie> {
  const source = sourceDonnees();
  const textes = await textesDeTous();
  const nonPrevue = (): ReponseSaisie => ({
    prevue: false,
    phrases: phrasesDuType(
      textes.flatMap((t) => t?.phrases_prevues ?? []),
      'evenement',
    ),
  });

  const evenementId = evenementDeLaSaisie(textes, entree);
  if (evenementId === null) return nonPrevue();
  const [fiche, precision] = await Promise.all([
    source.echange({
      evenement_id: evenementId,
      type_texte: 'evenement',
      entree,
    }),
    source.echange({
      evenement_id: evenementId,
      type_texte: 'question_precision',
      entree,
    }),
  ]);
  if (fiche === null) return nonPrevue();

  const reponses = (precision?.reponses ?? []).map((r) => ({
    libelle: r.libelle,
    cible: r.evenement_cible,
  }));
  return {
    prevue: true,
    titre: fiche.titre ?? '',
    resume: fiche.resume ?? '',
    cible: fiche.evenement_cible || evenementId,
    question:
      precision?.question && reponses.length > 0
        ? { texte: precision.question, reponses }
        : null,
    modele: ouNull(fiche.modele_textes),
    date: ouNull(fiche.date_textes),
  };
}
