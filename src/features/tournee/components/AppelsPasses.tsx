import { createContext, use, useState, type ReactNode } from 'react';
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

/**
 * « Marquer comme appelé », partagé par la liste et les fiches d'un sujet, et
 * la réponse à la question de fin de liste, qui ne se repose pas quand on
 * revient d'une fiche. Local : perdu au rechargement, rien n'est écrit dans
 * Pegasus ni envoyé ailleurs en démo.
 */
export function FournisseurAppelsPasses({ children }: { children: ReactNode }) {
  const [passes, setPasses] = useState<ReadonlySet<string>>(new Set());
  const [satisfaction, setSatisfaction] = useState(SANS_REPONSE);
  return (
    <Contexte
      value={{
        passes,
        basculer: (compteId) => setPasses((p) => basculer(p, compteId)),
        satisfaction,
        repondre: (reponse) => setSatisfaction((s) => repondre(s, reponse)),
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
