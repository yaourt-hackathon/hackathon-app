import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { SaisieEnDirect } from '@/features/assistant/components/SaisieEnDirect';
import { disponibiliteQuery } from '@/features/assistant/queries';
import { SaisieSujet } from '@/features/tournee/components/SaisieSujet';
import { evenementsQuery } from '@/features/tournee/queries';

export const Route = createFileRoute('/saisir-un-sujet')({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(evenementsQuery()),
      context.queryClient.ensureQueryData(disponibiliteQuery()),
    ]),
  head: () => ({ meta: [{ title: 'Saisir un sujet · Note de tête' }] }),
  component: Saisie,
});

// Le modèle tourne : il répond en direct (ADR 0013). Sinon, les phrases
// prévues et relues (ADR 0012).
function Saisie() {
  const { data: ia } = useSuspenseQuery(disponibiliteQuery());
  return ia.disponible ? (
    <SaisieEnDirect modele={ia.modele} />
  ) : (
    <SaisieSujet />
  );
}
