import {
  createContext,
  use,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import {
  abonnerOnglet,
  cleMemoire,
  ecrireMemoire,
  ecrireOnglet,
  lireMemoire,
  lireOnglet,
  type Memoire,
} from '@/features/tournee/memoire';
import {
  repondre,
  SANS_REPONSE,
  type Reponse,
  type Satisfaction,
} from '@/features/tournee/satisfaction';
import { basculer } from '@/features/tournee/selection';

interface AppelsPasses {
  passes: ReadonlySet<string>;
  basculer: (compteId: string) => void;
  /** La question de fin de liste (#62), posée une fois par sujet. */
  satisfaction: Satisfaction;
  repondre: (reponse: Reponse) => void;
}

const Contexte = createContext<AppelsPasses | null>(null);

const VIDE: Memoire = { passes: [], satisfaction: SANS_REPONSE };

/**
 * « Marquer comme appelé », partagé par la liste et les fiches d'un sujet, et
 * la réponse à la question de fin de liste, qui ne se repose pas quand on
 * revient d'une fiche. Gardés dans l'onglet (sessionStorage) : un
 * rechargement ne les efface pas, fermer l'onglet si. Rien n'est écrit dans
 * Pegasus ni envoyé ailleurs en démo.
 */
export function FournisseurAppelsPasses({
  evenementId,
  children,
}: {
  evenementId: string;
  children: ReactNode;
}) {
  const cle = cleMemoire(evenementId);
  // Le serveur ne voit pas l'onglet : il rend l'état vide, puis React relit
  // l'onglet juste après l'hydratation, sans écart entre les deux rendus
  const brut = useSyncExternalStore(
    abonnerOnglet,
    () => lireOnglet(cle),
    () => null,
  );
  const memoire = useMemo(() => lireMemoire(brut) ?? VIDE, [brut]);
  const passes = useMemo(() => new Set(memoire.passes), [memoire]);

  // Repart de ce que l'onglet garde, pas du dernier rendu : deux clics
  // rapprochés ne se perdent pas
  const changer = (f: (m: Memoire) => Memoire) =>
    ecrireOnglet(cle, ecrireMemoire(f(lireMemoire(lireOnglet(cle)) ?? VIDE)));

  return (
    <Contexte
      value={{
        passes,
        basculer: (compteId) =>
          changer((m) => ({
            ...m,
            passes: [...basculer(new Set(m.passes), compteId)],
          })),
        satisfaction: memoire.satisfaction,
        repondre: (reponse) =>
          changer((m) => ({
            ...m,
            satisfaction: repondre(m.satisfaction, reponse),
          })),
      }}
    >
      {children}
    </Contexte>
  );
}

export function useAppelsPasses(): AppelsPasses {
  const contexte = use(Contexte);
  if (!contexte) throw new Error('FournisseurAppelsPasses manque autour');
  return contexte;
}
