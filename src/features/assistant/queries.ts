import { queryOptions } from '@tanstack/react-query';
import { createServerFn } from '@tanstack/react-start';
import { z } from '@/lib/zod';
import {
  ajuster,
  chercherSujet,
  compteRendu,
  discuter,
  disponibilite,
  preparer,
} from '@/features/assistant/assistant.server';

// Server functions : l'API data et son modèle ne sont joignables que du
// serveur. Les bornes sont celles de l'API data (422 au-delà).
const zId = z.string().trim().min(1).max(40);
const zAppel = z.object({ evenement_id: zId, compte_id: zId });

const getDisponibilite = createServerFn({ method: 'GET' }).handler(() =>
  disponibilite(),
);

const postPreparer = createServerFn({ method: 'POST' })
  .validator(zAppel)
  .handler(({ data }) => preparer(data));

const postAjuster = createServerFn({ method: 'POST' })
  .validator(
    zAppel.extend({
      texte: z.string().trim().min(5).max(600),
      consigne: z.enum(['plus_court', 'plus_direct', 'plus_doux', 'libre']),
      precision: z.string().trim().max(150),
    }),
  )
  .handler(({ data }) => ajuster(data));

const postCompteRendu = createServerFn({ method: 'POST' })
  .validator(zAppel.extend({ notes: z.string().trim().min(3).max(1000) }))
  .handler(({ data }) => compteRendu(data));

const postDiscussion = createServerFn({ method: 'POST' })
  .validator(
    zAppel.extend({
      question: z.string().trim().min(2).max(300),
      historique: z
        .array(
          z.object({
            question: z.string().max(300),
            reponse: z.string().max(800),
          }),
        )
        .max(3),
    }),
  )
  .handler(({ data }) => discuter(data));

const postSujet = createServerFn({ method: 'POST' })
  .validator(z.object({ texte: z.string().trim().min(2).max(300) }))
  .handler(({ data }) => chercherSujet(data.texte));

/** Le modèle tourne-t-il ? Relu toutes les 30 s : Ollama peut s'arrêter. */
export const disponibiliteQuery = () =>
  queryOptions({
    queryKey: ['assistant', 'disponibilite'],
    queryFn: () => getDisponibilite(),
    staleTime: 30_000,
  });

export const preparerAppel = (data: z.infer<typeof zAppel>) =>
  postPreparer({ data });

export const ajusterPhrase = (
  data: Parameters<typeof postAjuster>[0]['data'],
) => postAjuster({ data });

export const mettreAuPropre = (
  data: Parameters<typeof postCompteRendu>[0]['data'],
) => postCompteRendu({ data });

export const poserQuestion = (
  data: Parameters<typeof postDiscussion>[0]['data'],
) => postDiscussion({ data });

export const saisirSujetEnDirect = (texte: string) =>
  postSujet({ data: { texte } });
