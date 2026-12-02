import { Button } from '@heroui/react';
import { buttonVariants } from '@heroui/styles';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import {
  ChampEchange,
  EchangeEnErreur,
  PhraseNonPrevue,
  ReponseIa,
} from '@/features/tournee/components/Echange';
import { envoyerCorrection } from '@/features/tournee/queries';

/**
 * « Corriger » sur l'écran Sujet : le commercial dit à l'IA ce qu'elle a mal
 * compris ; l'IA reformule, et le sujet corrigé a sa propre tournée.
 */
export function CorrectionSujet({
  evenementId,
  compris,
  phrases,
  onFermer,
}: {
  evenementId: string;
  /** Ce que l'IA a compris, que le commercial corrige. */
  compris: string | null;
  phrases: readonly string[];
  onFermer: () => void;
}) {
  const [entree, setEntree] = useState('');
  const correction = useMutation({
    mutationFn: (texte: string) => envoyerCorrection(evenementId, texte),
  });
  const reponse = correction.data;
  const zoneReponse = useRef<HTMLDivElement>(null);
  // La réponse arrive sous le champ : la montrer
  useEffect(() => {
    if (reponse) zoneReponse.current?.scrollIntoView({ block: 'nearest' });
  }, [reponse]);

  return (
    <section
      aria-labelledby="corriger"
      className="flex shrink-0 flex-col gap-3 rounded-2xl border border-border p-4"
    >
      <h2 id="corriger" className="text-base font-medium">
        Corriger ce que l'IA a compris
      </h2>
      {compris && (
        <p className="text-sm leading-[21px]">
          <span className="text-muted">L'IA a compris : </span>
          {compris.replace(/^Compris : /, '')}
        </p>
      )}
      {reponse?.prevue ? (
        <p className="text-sm leading-[21px]">
          <span className="text-muted">Votre remarque : </span>« {entree} »
        </p>
      ) : (
        <ChampEchange
          label="Votre remarque"
          placeholder="Par exemple : c'est la lavande fine qui compte, pas le lavandin."
          valeur={entree}
          onChange={setEntree}
          phrases={phrases}
          enCours={correction.isPending}
          onEnvoyer={() => correction.mutate(entree)}
          action={
            <Button variant="ghost" onPress={onFermer}>
              Annuler
            </Button>
          }
        />
      )}
      <div ref={zoneReponse} aria-live="polite" className="flex flex-col gap-3">
        {correction.isError && <EchangeEnErreur />}
        {reponse?.prevue === false && (
          <PhraseNonPrevue phrases={reponse.phrases} />
        )}
        {reponse?.prevue && (
          <>
            <ReponseIa titre="Réponse de l'IA" redaction={reponse}>
              <p className="font-medium">{reponse.compris}</p>
              {reponse.ceQuiChange && <p>{reponse.ceQuiChange}</p>}
            </ReponseIa>
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="ghost" onPress={onFermer}>
                Garder le sujet tel quel
              </Button>
              <Link
                to="/evenements/$evenementId"
                params={{ evenementId: reponse.cible }}
                className={buttonVariants({ variant: 'primary' })}
              >
                Voir le sujet corrigé
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
