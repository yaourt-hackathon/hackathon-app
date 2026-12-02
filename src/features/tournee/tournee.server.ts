import { sourceDonnees } from '@/features/tournee/donnees/source.server';
import { phrasesDuType } from '@/features/tournee/echanges/echanges';
import { resumerVeille } from '@/features/tournee/evenements';
import { reformuler } from '@/features/tournee/reformulation/reformulation.server';
import {
  avecEtiquettes,
  construireTournee,
  produitsEnTete,
} from '@/features/tournee/tournee';

/**
 * Les sujets du jour : chaque événement avec ses chiffres, son accroche et les
 * ingrédients cherchés.
 */
export async function listerEvenements() {
  const source = sourceDonnees();
  const liste = await source.evenements();
  // Une liste d'appels et les textes de l'IA par événement, en parallèle :
  // l'API ne compte pas les clients à part des prospects
  const [appels, textes] = await Promise.all([
    Promise.all(liste.evenements.map((e) => source.appels(e.evenement_id))),
    Promise.all(
      liste.evenements.map((e) => source.textesEvenement(e.evenement_id)),
    ),
  ]);
  const textesDe = (id: string) =>
    textes[liste.evenements.findIndex((e) => e.evenement_id === id)] ?? null;
  const veille = resumerVeille(liste, appels);
  const evenements = veille.evenements.map((e) => {
    const reformulation = reformuler(
      source.mode,
      e.evenement_id,
      textesDe(e.evenement_id),
    );
    return {
      ...e,
      accroche: reformulation?.accroche || null,
      ingredients: reformulation?.ingredients ?? [],
      // Qui a écrit l'accroche : l'écran le dit dessous
      redaction: reformulation && {
        origine: reformulation.origine,
        modele: reformulation.modele,
        date: reformulation.date,
      },
    };
  });
  return {
    mode: source.mode,
    ...veille,
    evenements,
    // « + Saisir un sujet » n'apparaît que si l'IA a une réponse prévue
    phrasesSaisie: phrasesDuType(
      textes.flatMap((t) => t?.phrases_prevues ?? []),
      'evenement',
    ),
  };
}

/** L'événement et sa tournée d'appels ; `null` si l'événement est inconnu. */
export async function lireTournee(evenementId: string) {
  const source = sourceDonnees();
  const liste = await source.appels(evenementId);
  if (liste === null) return null;
  // Une fiche par client, en parallèle, pour le commercial et les produits.
  // Les prospects n'en ont pas besoin : ils ne quittent pas le serveur.
  const comptes = await Promise.all(
    liste.clients.map((c) => source.compte(c.compte_id)),
  );
  const tournee = construireTournee(source.mode, liste, comptes);
  return avecEtiquettes(
    tournee,
    await source.etiquettes(produitsEnTete(tournee)),
  );
}

/**
 * Ce que l'outil a compris de l'événement (`null` : aucune reformulation
 * prête), et les phrases prévues pour « Corriger ». `undefined` : événement
 * inconnu.
 */
export async function lireReformulation(evenementId: string) {
  const source = sourceDonnees();
  const textes = await source.textesEvenement(evenementId);
  if (textes === null) return undefined;
  return {
    reformulation: reformuler(source.mode, textes.evenement_id, textes),
    phrasesCorrection: phrasesDuType(
      textes.phrases_prevues ?? [],
      'correction',
    ),
  };
}
