import { createFileRoute } from '@tanstack/react-router';
import { SaisieSujet } from '@/features/tournee/components/SaisieSujet';
import { evenementsQuery } from '@/features/tournee/queries';

export const Route = createFileRoute('/saisir-un-sujet')({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(evenementsQuery()),
  head: () => ({ meta: [{ title: 'Saisir un sujet · Note de tête' }] }),
  component: SaisieSujet,
});
