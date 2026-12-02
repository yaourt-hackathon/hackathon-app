import { Button } from '@heroui/react';
import { buttonVariants } from '@heroui/styles';
import {
  useQueryClient,
  useQueryErrorResetBoundary,
} from '@tanstack/react-query';
import {
  Link,
  useLocation,
  useRouter,
  type ErrorComponentProps,
} from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { EcranEtat } from '@/components/EcranEtat';

// Aucune donnée de repli : une panne se dit, elle ne se masque pas (ADR 0008)
export function ErreurPage({ error }: ErrorComponentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const queryErrorResetBoundary = useQueryErrorResetBoundary();
  const surAccueil = useLocation({ select: (l) => l.pathname === '/' });
  const [enCours, setEnCours] = useState(false);

  // Sans ça, la requête en erreur resterait en cache et « Réessayer » échouerait
  useEffect(() => {
    queryErrorResetBoundary.reset();
  }, [queryErrorResetBoundary]);

  async function reessayer() {
    setEnCours(true);
    try {
      // Tout ce qui n'a pas abouti repart de zéro. Une requête lancée au rendu
      // serveur en même temps que celle qui a échoué arrive « en cours », sur
      // une promesse déjà rejetée : sans ça, le loader l'attendrait encore
      queryClient.removeQueries({
        predicate: (q) => q.state.status !== 'success',
      });
      await router.invalidate();
    } finally {
      setEnCours(false);
    }
  }

  return (
    <EcranEtat
      titre="Données indisponibles"
      actions={
        <>
          {!surAccueil && (
            <Link to="/" className={buttonVariants({ variant: 'ghost' })}>
              Retour à l'accueil
            </Link>
          )}
          <Button
            variant="primary"
            isPending={enCours}
            onPress={() => void reessayer()}
          >
            Réessayer
          </Button>
        </>
      }
    >
      <p role="alert">
        La source de données ne répond pas : cet écran ne peut pas s'afficher.
        Aucune donnée n'est inventée à la place.
      </p>
      <p>Réessayez dans un instant. Si la panne dure, prévenez l'équipe.</p>
      {/* Le détail technique n'est montré qu'en dev ; le serveur le journalise */}
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="max-w-full overflow-x-auto text-xs whitespace-pre-wrap">
          {error.message}
        </pre>
      )}
    </EcranEtat>
  );
}
