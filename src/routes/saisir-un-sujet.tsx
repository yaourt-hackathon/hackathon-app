import { createFileRoute } from '@tanstack/react-router';
import { SaisieSujet } from '@/features/tournee/components/SaisieSujet';
import { phrasesSaisieQuery } from '@/features/tournee/queries';

export const Route = createFileRoute('/saisir-un-sujet')({
  loader: ({ context }) =>
    context.queryClient.ensureQueryData(phrasesSaisieQuery()),
  head: () => ({ meta: [{ title: 'Saisir un sujet · Note de tête' }] }),
  component: SaisieSujet,
});
