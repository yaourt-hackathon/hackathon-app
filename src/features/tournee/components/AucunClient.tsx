import { buttonVariants } from '@heroui/styles';
import { Link } from '@tanstack/react-router';
import {
  Actions,
  Contenu,
  EnTete,
  Retour,
  Volet,
} from '@/features/tournee/components/Volet';

/**
 * Un sujet qui ne touche aucun client : ni choix ni liste d'appels possibles.
 * Le dit, puis renvoie vers les autres sujets.
 */
export function AucunClient({ evenementId }: { evenementId: string }) {
  return (
    <Volet>
      <EnTete
        retour={
          <Retour to="/evenements/$evenementId" params={{ evenementId }}>
            Sujet
          </Retour>
        }
        titre="Aucun client à appeler"
        sousTitre="Ce sujet ne touche pas vos clients"
      />
      <Contenu>
        <p className="text-sm leading-[21px]">
          Aucune étiquette des produits de vos clients actuels ne liste les
          ingrédients de ce sujet : il n'y a personne à appeler pour lui.
        </p>
      </Contenu>
      <Actions>
        <Link
          to="/evenements/$evenementId"
          params={{ evenementId }}
          className={buttonVariants({ variant: 'ghost' })}
        >
          Relire le sujet
        </Link>
        <Link to="/" className={buttonVariants({ variant: 'primary' })}>
          Voir les autres sujets
        </Link>
      </Actions>
    </Volet>
  );
}
