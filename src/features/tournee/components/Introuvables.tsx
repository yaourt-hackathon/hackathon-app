import { buttonVariants } from '@heroui/styles';
import { Link } from '@tanstack/react-router';
import { PageIntrouvable } from '@/components/PageIntrouvable';

/** 404 d'un écran de sujet : l'événement n'est pas (ou plus) dans la veille. */
export function SujetIntrouvable() {
  return (
    <PageIntrouvable
      titre="Sujet introuvable"
      message="Ce sujet ne fait pas, ou plus, partie de la veille. Les sujets du jour sont sur l'accueil."
    />
  );
}

/**
 * 404 d'une fiche d'appel : le sujet existe, mais ce compte n'est pas un de
 * ses clients (inconnu, ou prospect, que l'app ne montre pas).
 */
export function ClientIntrouvable({ evenementId }: { evenementId: string }) {
  return (
    <PageIntrouvable
      titre="Client introuvable"
      message="Ce compte n'est pas dans la liste d'appels de ce sujet. Choisissez un client dans la liste."
      retour={
        <Link
          to="/evenements/$evenementId/appels"
          params={{ evenementId }}
          className={buttonVariants({ variant: 'primary' })}
        >
          Liste d'appels
        </Link>
      }
    />
  );
}
