import { queryOptions } from '@tanstack/react-query';
import { notFound } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { z } from '@/lib/zod';
import {
  corriger,
  lirePhrasesSaisie,
  lirePhrasesSujet,
  saisirSujet,
} from '@/features/tournee/echanges/echanges.server';
import {
  lireReformulation,
  lireTournee,
  listerEvenements,
} from '@/features/tournee/tournee.server';

// Server functions : la source de données (ADR 0008) ne quitte pas le serveur
const getEvenements = createServerFn({ method: 'GET' }).handler(() =>
  listerEvenements(),
);

const getTournee = createServerFn({ method: 'GET' })
  .validator(z.object({ evenementId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const tournee = await lireTournee(data.evenementId);
    if (tournee === null) throw notFound();
    return tournee;
  });

const getReformulation = createServerFn({ method: 'GET' })
  .validator(z.object({ evenementId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const reformulation = await lireReformulation(data.evenementId);
    if (reformulation === undefined) throw notFound();
    return reformulation;
  });

const getPhrasesSujet = createServerFn({ method: 'GET' })
  .validator(z.object({ evenementId: z.string().min(1) }))
  .handler(async ({ data }) => {
    const phrases = await lirePhrasesSujet(data.evenementId);
    if (phrases === null) throw notFound();
    return phrases;
  });

const getPhrasesSaisie = createServerFn({ method: 'GET' }).handler(() =>
  lirePhrasesSaisie(),
);

// Une phrase tapée par le commercial : bornée, elle ne sert qu'à chercher une
// réponse prévue (rien n'est généré, rien n'est enregistré)
const zEntree = z.string().trim().min(1).max(500);

const postCorrection = createServerFn({ method: 'POST' })
  .validator(
    z.object({ evenementId: z.string().min(1).max(40), entree: zEntree }),
  )
  .handler(({ data }) => corriger(data.evenementId, data.entree));

const postSaisie = createServerFn({ method: 'POST' })
  .validator(z.object({ entree: zEntree }))
  .handler(({ data }) => saisirSujet(data.entree));

/** « Corriger » ce que l'IA a compris d'un sujet. */
export const envoyerCorrection = (evenementId: string, entree: string) =>
  postCorrection({ data: { evenementId, entree } });

/** « Saisir un sujet » : une actualité tapée par le commercial. */
export const envoyerSaisie = (entree: string) =>
  postSaisie({ data: { entree } });

export const phrasesSujetQuery = (evenementId: string) =>
  queryOptions({
    queryKey: ['evenement', evenementId, 'phrases'],
    queryFn: () => getPhrasesSujet({ data: { evenementId } }),
  });

export const phrasesSaisieQuery = () =>
  queryOptions({
    queryKey: ['phrases-saisie'],
    queryFn: () => getPhrasesSaisie(),
  });

export const evenementsQuery = () =>
  queryOptions({
    queryKey: ['evenements'],
    queryFn: () => getEvenements(),
  });

export const tourneeQuery = (evenementId: string) =>
  queryOptions({
    queryKey: ['evenement', evenementId],
    queryFn: () => getTournee({ data: { evenementId } }),
  });

export const reformulationQuery = (evenementId: string) =>
  queryOptions({
    queryKey: ['evenement', evenementId, 'reformulation'],
    queryFn: () => getReformulation({ data: { evenementId } }),
  });
