import { linkVariants } from '@heroui/styles';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { disponibiliteQuery } from '@/features/assistant/queries';

/**
 * Sur toutes les pages, ce qui est simulé se dit (docs/produit.md) : c'est une
 * démo, et l'IA n'y répond pas en direct. Vrai avec les deux sources de
 * données (ADR 0008), sauf quand le modèle tourne sur la branche prototype
 * (ADR 0013). Discret, et sans bouton pour le fermer.
 */
export function BandeauDemo() {
  const { data: ia } = useQuery(disponibiliteQuery());
  return (
    <aside
      aria-label="Version de démonstration"
      className="shrink-0 border-b border-border bg-surface px-4 py-1.5 text-xs leading-5 text-muted"
    >
      <p className="mx-auto flex max-w-[640px] flex-wrap items-center justify-center gap-x-1.5 text-center">
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-warning"
        />
        {ia?.disponible ? (
          // Branche prototype, modèle ouvert sur la machine (ADR 0013)
          <span>
            <span className="font-medium text-foreground">Prototype</span> ·
            l'assistant IA répond en direct, sans relecture
          </span>
        ) : (
          <span>
            <span className="font-medium text-foreground">Démo</span> · les
            réponses de l'IA sont pré-calculées
            {/* La suite du texte du cours, là où la largeur le permet */}
            <span className="hidden sm:inline">
              . En production, elles seraient générées en direct
            </span>
          </span>
        )}
        <span aria-hidden="true">·</span>
        <Link
          to="/a-propos"
          className={linkVariants().base({
            className: 'text-xs text-muted underline underline-offset-2',
          })}
        >
          À propos
        </Link>
      </p>
    </aside>
  );
}
