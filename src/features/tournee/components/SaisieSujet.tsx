import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { buttonVariants } from '@heroui/styles';
import { useEffect, useRef, useState } from 'react';
import {
  ChampEchange,
  EchangeEnErreur,
  PhraseNonPrevue,
  ReponseIa,
} from '@/features/tournee/components/Echange';
import {
  Actions,
  Contenu,
  EnTete,
  Retour,
  Volet,
} from '@/features/tournee/components/Volet';
import type { ReponseSaisie } from '@/features/tournee/echanges/echanges';
import { envoyerSaisie, evenementsQuery } from '@/features/tournee/queries';

/**
 * « Saisir un sujet » : le commercial tape une actualité que la veille n'a
 * pas vue. L'IA en fait une fiche, puis demande une précision avant de
 * chercher les clients concernés.
 */
export function SaisieSujet() {
  const {
    data: { phrasesSaisie: phrases },
  } = useSuspenseQuery(evenementsQuery());
  const [entree, setEntree] = useState('');
  const saisie = useMutation({
    mutationFn: (texte: string) => envoyerSaisie(texte),
  });
  const reponse = saisie.data;
  const zoneReponse = useRef<HTMLDivElement>(null);
  // La réponse arrive sous le champ : la montrer, question comprise
  useEffect(() => {
    if (reponse) zoneReponse.current?.scrollIntoView({ block: 'start' });
  }, [reponse]);

  return (
    <Volet>
      <EnTete
        retour={<Retour to="/">Accueil</Retour>}
        titre="Saisir un sujet"
        sousTitre="Une actualité, une règle, un concurrent : l'IA cherche vos clients concernés"
      />
      <Contenu>
        <ChampEchange
          label="L'actualité"
          description="Rien n'est enregistré : la phrase sert seulement à trouver la réponse de l'IA."
          placeholder="Par exemple : la récolte de rose de Damas a été divisée par deux."
          valeur={entree}
          onChange={setEntree}
          phrases={phrases}
          enCours={saisie.isPending}
          onEnvoyer={() => saisie.mutate(entree)}
        />
        <div
          ref={zoneReponse}
          aria-live="polite"
          className="flex scroll-mt-4 flex-col gap-3"
        >
          {saisie.isError && <EchangeEnErreur />}
          {reponse?.prevue === false && (
            <PhraseNonPrevue phrases={reponse.phrases} />
          )}
          {reponse?.prevue && <Reponse reponse={reponse} />}
        </div>
      </Contenu>
      <Actions>
        <Link to="/" className={buttonVariants({ variant: 'ghost' })}>
          Retour à l'accueil
        </Link>
      </Actions>
    </Volet>
  );
}

function Reponse({
  reponse,
}: {
  reponse: Extract<ReponseSaisie, { prevue: true }>;
}) {
  return (
    <>
      <ReponseIa titre="Compris" redaction={reponse}>
        <p className="font-medium">{reponse.titre}</p>
        <p>{reponse.resume}</p>
      </ReponseIa>
      {reponse.question ? (
        <section
          aria-labelledby="question-ia"
          className="flex flex-col gap-3 rounded-2xl border border-accent p-4"
        >
          <p className="text-xs font-medium text-accent-soft-foreground">
            Question de l'IA
          </p>
          <h2 id="question-ia" className="text-base leading-6 font-medium">
            {reponse.question.texte}
          </h2>
          {/* Même poids pour chaque réponse : l'outil ne pousse vers aucune */}
          <ul className="flex flex-col gap-2 sm:flex-row">
            {reponse.question.reponses.map((r) => (
              <li key={r.libelle}>
                <Link
                  to="/evenements/$evenementId"
                  params={{ evenementId: r.cible }}
                  className={buttonVariants({
                    variant: 'secondary',
                    className: 'w-full sm:w-auto',
                  })}
                >
                  {r.libelle}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div className="flex justify-end">
          <Link
            to="/evenements/$evenementId"
            params={{ evenementId: reponse.cible }}
            className={buttonVariants({ variant: 'primary' })}
          >
            Voir le sujet
          </Link>
        </div>
      )}
    </>
  );
}
