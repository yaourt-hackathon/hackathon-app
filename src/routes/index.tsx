import { createFileRoute } from '@tanstack/react-router';
import { SujetsDuJour } from '@/features/tournee/components/SujetsDuJour';
import {
  evenementsQuery,
  phrasesSaisieQuery,
} from '@/features/tournee/queries';

export const Route = createFileRoute('/')({
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(evenementsQuery()),
      context.queryClient.ensureQueryData(phrasesSaisieQuery()),
    ]),
  component: SujetsDuJour,
});
