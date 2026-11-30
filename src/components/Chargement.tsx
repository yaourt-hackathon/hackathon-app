import { Skeleton, Spinner } from '@heroui/react';

/**
 * Pendant qu'un écran attend ses données (API lente) : la forme du volet, sans
 * texte inventé. Le router ne la montre qu'au-delà d'une seconde d'attente.
 */
export function Chargement() {
  return (
    <main
      aria-busy="true"
      className="mx-auto flex min-h-0 w-full max-w-[640px] flex-1 flex-col bg-surface"
    >
      <div className="flex shrink-0 flex-col gap-3.5 px-6 pt-5 pb-4">
        <Skeleton className="h-8 w-24 rounded-lg" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-6 w-3/4 rounded-lg" />
          <Skeleton className="h-5 w-1/2 rounded-lg" />
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 px-6 pb-4">
        <p role="status" className="flex items-center gap-2 text-sm text-muted">
          <Spinner size="sm" color="current" />
          Chargement des données…
        </p>
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </main>
  );
}
