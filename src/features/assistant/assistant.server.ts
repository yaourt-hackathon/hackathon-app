import { sourceDonnees } from '@/features/tournee/donnees/source.server';
import { dataApiClient } from '@/lib/data-api/client.server';
import {
  assistantAjusterAssistantAjusterPost,
  assistantCompteRenduAssistantCompteRenduPost,
  assistantPreparerAssistantPreparerPost,
  discussionDiscussionPost,
  discussionDisponibleDiscussionDisponibleGet,
  discussionSujetDiscussionSujetPost,
  type DemandeAjuster,
  type DemandeAppel,
  type DemandeCompteRendu,
  type DemandeDiscussion,
} from '@/lib/data-api/generated';

/**
 * La réponse du modèle, ou pourquoi il n'y en a pas : `indisponible` quand
 * aucun modèle ne tourne (503, l'écran cache les boutons IA), `erreur` sinon.
 */
export type ResultatIa<T> =
  { ok: true; donnees: T } | { ok: false; raison: 'indisponible' | 'erreur' };

interface Resultat<T> {
  data?: T;
  error?: unknown;
  response?: Response;
}

async function appelIa<T>(appel: Promise<Resultat<T>>): Promise<ResultatIa<T>> {
  try {
    const { data, error, response } = await appel;
    if (data !== undefined) return { ok: true, donnees: data };
    if (response?.status === 503) return { ok: false, raison: 'indisponible' };
    console.error(
      `Assistant IA en erreur (${response?.status ?? 'réseau'}) : ${JSON.stringify(error)}`,
    );
  } catch (erreur) {
    // Réseau coupé, ou réponse hors du contrat (schéma Zod)
    console.error('Assistant IA en erreur :', erreur);
  }
  return { ok: false, raison: 'erreur' };
}

/**
 * Le modèle tourne-t-il ? Jamais en mode démo : le scénario embarqué n'a pas
 * d'API derrière lui (ADR 0008).
 */
export async function disponibilite(): Promise<{
  disponible: boolean;
  modele: string;
}> {
  if (sourceDonnees().mode !== 'api') return { disponible: false, modele: '' };
  const etat = await appelIa(
    discussionDisponibleDiscussionDisponibleGet({ client: dataApiClient() }),
  );
  return etat.ok
    ? { disponible: etat.donnees.disponible, modele: etat.donnees.modele }
    : { disponible: false, modele: '' };
}

export const preparer = (body: DemandeAppel) =>
  appelIa(
    assistantPreparerAssistantPreparerPost({ client: dataApiClient(), body }),
  );

export const ajuster = (body: DemandeAjuster) =>
  appelIa(
    assistantAjusterAssistantAjusterPost({ client: dataApiClient(), body }),
  );

export const compteRendu = (body: DemandeCompteRendu) =>
  appelIa(
    assistantCompteRenduAssistantCompteRenduPost({
      client: dataApiClient(),
      body,
    }),
  );

export const discuter = (body: DemandeDiscussion) =>
  appelIa(discussionDiscussionPost({ client: dataApiClient(), body }));

export const chercherSujet = (texte: string) =>
  appelIa(
    discussionSujetDiscussionSujetPost({
      client: dataApiClient(),
      body: { texte },
    }),
  );
