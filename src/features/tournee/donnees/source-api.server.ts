import { dataApiClient, donneesOuNull } from '@/lib/data-api/client.server';
import {
  appelsEvenementEvenementsEvenementIdAppelsGet,
  compteComptesCompteIdGet,
  echangeEchangesGet,
  evenementsEvenementsGet,
  textesEvenementEvenementsEvenementIdTextesGet,
} from '@/lib/data-api/generated';
import type { SourceDonnees } from '@/features/tournee/donnees/source';

export const sourceApi: SourceDonnees = {
  mode: 'api',

  async evenements() {
    const liste = await donneesOuNull(
      evenementsEvenementsGet({ client: dataApiClient() }),
    );
    if (liste === null) throw new Error('API data : /evenements introuvable');
    return liste;
  },

  appels: (evenementId) =>
    donneesOuNull(
      appelsEvenementEvenementsEvenementIdAppelsGet({
        client: dataApiClient(),
        path: { evenement_id: evenementId },
      }),
    ),

  compte: (compteId) =>
    donneesOuNull(
      compteComptesCompteIdGet({
        client: dataApiClient(),
        path: { compte_id: compteId },
      }),
    ),

  // L'API donne l'étiquette avec chaque produit de la fiche compte
  // (`ingredients`) : construireTournee la lit là, rien à chercher à part
  etiquettes: () => Promise.resolve({}),

  textesEvenement: (evenementId) =>
    donneesOuNull(
      textesEvenementEvenementsEvenementIdTextesGet({
        client: dataApiClient(),
        path: { evenement_id: evenementId },
      }),
    ),

  // 404 : phrase non prévue pour la démo, ou pas encore relue
  echange: (demande) =>
    donneesOuNull(
      echangeEchangesGet({ client: dataApiClient(), query: demande }),
    ),
};
