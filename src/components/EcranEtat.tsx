import type { ReactNode } from 'react';

/**
 * Un écran d'état (chargement, erreur, page introuvable) à la forme du volet de
 * la maquette v6 : 640 px, la hauteur que laisse le bandeau, sans faire défiler la page.
 * Partagé par le router et par les écrans du parcours, qui ne doivent pas
 * changer de mise en page quand une donnée manque.
 */
export function EcranEtat({
  titre,
  children,
  actions,
}: {
  titre: string;
  children: ReactNode;
  /** Ce que l'on peut faire ensuite : réessayer, revenir à l'accueil… */
  actions?: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-0 w-full max-w-[640px] flex-1 flex-col bg-surface">
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-6 pt-5 pb-4">
        <h1 className="text-[22px] leading-7 font-medium">{titre}</h1>
        <div className="flex flex-col gap-3 text-sm leading-[21px] text-muted">
          {children}
        </div>
      </div>
      {actions && (
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-3.5">
          {actions}
        </div>
      )}
    </main>
  );
}
