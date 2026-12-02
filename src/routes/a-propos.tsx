import { ExternalLinkIcon } from '@heroui/react';
import { buttonVariants } from '@heroui/styles';
import { createFileRoute } from '@tanstack/react-router';
import {
  Contenu,
  EnTete,
  Retour,
  Section,
  Sections,
  Volet,
} from '@/features/tournee/components/Volet';

export const Route = createFileRoute('/a-propos')({
  head: () => ({ meta: [{ title: 'À propos · Note de tête' }] }),
  component: APropos,
});

const depot = 'https://github.com/yaourt-hackathon/hackathon-app';

// Ce qui est réel, ce qui est simulé, pourquoi : trois lignes, ouvertes par le
// bandeau de démo. Vrai avec les deux sources de données (ADR 0008).
function APropos() {
  return (
    <Volet>
      <EnTete
        retour={<Retour to="/">Accueil</Retour>}
        titre="À propos"
        sousTitre="Ce qui est réel, ce qui est simulé, pourquoi"
      />
      <Contenu>
        <Sections>
          <Section titre="Réel">
            <p>
              Les produits et leurs ingrédients (Open Beauty Facts), le
              règlement (UE) 2023/1545, et les textes de l'IA, rédigés à
              l'avance par un modèle local puis relus par une personne.
            </p>
          </Section>
          <Section titre="Simulé">
            <p>
              Les comptes clients et leurs ventes (CRM fictif), votre profil
              (vous êtes KAM-01, sans connexion), la conversation avec l'IA, qui
              ne répond qu'aux phrases prévues, et vos actions : rien n'est
              enregistré.
            </p>
          </Section>
          <Section titre="Pourquoi">
            <p>
              La démo est hébergée sans GPU : plutôt que de faire tourner un
              modèle en direct, ses réponses sont calculées à l'avance.
            </p>
          </Section>
        </Sections>
        <div>
          <a
            href={depot}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({
              variant: 'secondary',
              size: 'sm',
              className: 'gap-1',
            })}
          >
            Le code sur GitHub
            <ExternalLinkIcon aria-hidden="true" className="size-4" />
          </a>
        </div>
      </Contenu>
    </Volet>
  );
}
