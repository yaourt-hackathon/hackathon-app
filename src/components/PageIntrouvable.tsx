import { buttonVariants } from '@heroui/styles';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { EcranEtat } from '@/components/EcranEtat';

/**
 * 404. Par défaut, une adresse qui ne mène à rien ; une route peut dire ce qui
 * manque (un sujet, un client) et proposer un meilleur retour que l'accueil.
 */
export function PageIntrouvable({
  titre = 'Page introuvable',
  message = 'Cette adresse ne mène à aucune page, ou plus.',
  retour,
}: {
  titre?: string;
  message?: string;
  /** Un lien de plus, avant le retour à l'accueil. */
  retour?: ReactNode;
}) {
  return (
    <EcranEtat
      titre={titre}
      actions={
        <>
          {/* Lien du router habillé en bouton HeroUI : préchargement et typage conservés */}
          <Link
            to="/"
            className={buttonVariants({
              variant: retour ? 'ghost' : 'primary',
            })}
          >
            Retour aux sujets du jour
          </Link>
          {retour}
        </>
      }
    >
      <p>{message}</p>
    </EcranEtat>
  );
}
