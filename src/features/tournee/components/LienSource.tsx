import { ExternalLinkIcon } from '@heroui/react';
import { buttonVariants } from '@heroui/styles';
import type { EvenementAffiche } from '@/features/tournee/evenements';
import { libelleReference } from '@/features/tournee/libelles';

/**
 * La source du fait, son auteur et sa date, puis « Ouvrir la source » dans un
 * nouvel onglet (Product#18) : le commercial vérifie avant d'appeler.
 */
export function LienSource({
  evenement,
  className = '',
}: {
  evenement: EvenementAffiche;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-start gap-1.5 ${className}`}>
      <p className="text-xs leading-[18px] text-muted">
        {libelleReference(evenement)}
      </p>
      {evenement.source_url && (
        <a
          href={evenement.source_url}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({
            variant: 'secondary',
            size: 'sm',
            className: 'gap-1',
          })}
        >
          Ouvrir la source
          <ExternalLinkIcon aria-hidden="true" className="size-4" />
        </a>
      )}
    </div>
  );
}
