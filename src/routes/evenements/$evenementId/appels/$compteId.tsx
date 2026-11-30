import { createFileRoute, notFound } from '@tanstack/react-router';
import { trouverAppel } from '@/features/tournee/appel';
import { FicheAppel } from '@/features/tournee/components/FicheAppel';
import {
  ClientIntrouvable,
  SujetIntrouvable,
} from '@/features/tournee/components/Introuvables';
import { reformulationQuery, tourneeQuery } from '@/features/tournee/queries';
import { rechercheSelection } from '@/features/tournee/selection';

// Client inconnu ou prospect (absent de la tournée) : 404
const CLIENT_INCONNU = 'client-inconnu';

export const Route = createFileRoute(
  '/evenements/$evenementId/appels/$compteId',
)({
  validateSearch: rechercheSelection,
  loader: async ({ context, params }) => {
    const [tournee] = await Promise.all([
      context.queryClient.ensureQueryData(tourneeQuery(params.evenementId)),
      context.queryClient.ensureQueryData(
        reformulationQuery(params.evenementId),
      ),
    ]);
    const appel = trouverAppel(tournee.appels, params.compteId);
    // `data` distingue ce 404 de celui d'un événement inconnu
    if (appel === null) throw notFound({ data: CLIENT_INCONNU });
    return { titre: `${appel.nom_compte} · ${tournee.evenement.titre}` };
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData
          ? `${loaderData.titre} · Note de tête`
          : 'Note de tête',
      },
    ],
  }),
  notFoundComponent: ({ data }) =>
    data === CLIENT_INCONNU ? <ClientAbsent /> : <SujetIntrouvable />,
  component: PageAppel,
});

function PageAppel() {
  const { evenementId, compteId } = Route.useParams();
  const { clients } = Route.useSearch();
  return (
    <FicheAppel
      evenementId={evenementId}
      compteId={compteId}
      clients={clients}
    />
  );
}

function ClientAbsent() {
  const { evenementId } = Route.useParams();
  return <ClientIntrouvable evenementId={evenementId} />;
}
