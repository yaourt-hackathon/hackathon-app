import { createFileRoute } from '@tanstack/react-router';
import { SujetIntrouvable } from '@/features/tournee/components/Introuvables';
import { SujetCreuse } from '@/features/tournee/components/SujetCreuse';
import {
  phrasesSujetQuery,
  reformulationQuery,
  tourneeQuery,
} from '@/features/tournee/queries';

export const Route = createFileRoute('/evenements/$evenementId/')({
  loader: async ({ context, params }) => {
    const [tournee] = await Promise.all([
      context.queryClient.ensureQueryData(tourneeQuery(params.evenementId)),
      context.queryClient.ensureQueryData(
        reformulationQuery(params.evenementId),
      ),
      context.queryClient.ensureQueryData(
        phrasesSujetQuery(params.evenementId),
      ),
    ]);
    return { titre: tournee.evenement.titre };
  },
  // Sans données (404, erreur), le titre par défaut plutôt que « undefined »
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.titre} · Note de tête`
          : 'Note de tête',
      },
    ],
  }),
  // Événement inconnu : le loader répond 404
  notFoundComponent: SujetIntrouvable,
  component: PageSujet,
});

function PageSujet() {
  const { evenementId } = Route.useParams();
  return <SujetCreuse evenementId={evenementId} />;
}
