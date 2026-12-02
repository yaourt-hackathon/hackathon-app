import { Button } from '@heroui/react';
import { useEffect, useId, useRef } from 'react';
import { useAppelsPasses } from '@/features/tournee/components/AppelsPasses';
import { MOTIFS, type Reponse } from '@/features/tournee/satisfaction';

// #62 : posée dans le pied du volet une fois tous les appels de la liste
// passés. Rien ne bloque sans réponse, et rien n'est envoyé : la réponse reste
// dans l'écran (voir AppelsPasses), et c'est écrit sous la question.
export function QuestionSatisfaction() {
  const { satisfaction, repondre } = useAppelsPasses();
  const idTitre = useId();
  // Les boutons cliqués disparaissent : le focus va au titre de l'étape
  // suivante, que le lecteur d'écran annonce. Pas à l'arrivée sur la liste.
  const titre = useRef<HTMLHeadingElement>(null);
  const aRepondu = useRef(false);
  useEffect(() => {
    if (aRepondu.current) titre.current?.focus();
    aRepondu.current = false;
  }, [satisfaction.etape]);

  function choisir(reponse: Reponse) {
    aRepondu.current = true;
    repondre(reponse);
  }

  const textes = (question: string, note?: string) => (
    <div className="flex flex-col gap-0.5">
      <h2
        id={idTitre}
        ref={titre}
        tabIndex={-1}
        className="text-sm font-medium outline-none"
      >
        {question}
      </h2>
      {note && <p className="text-[13px] text-muted">{note}</p>}
    </div>
  );

  switch (satisfaction.etape) {
    case 'question':
      return (
        // Sur téléphone, les boutons passent sous la question
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {textes(
            'Ce sujet valait-il vos appels ?',
            "Démo : la réponse n'est pas enregistrée",
          )}
          {/* Même poids aux deux réponses, pour ne pas pousser vers le oui */}
          <div
            role="group"
            aria-labelledby={idTitre}
            className="flex flex-wrap gap-2"
          >
            <Button
              variant="secondary"
              size="sm"
              onPress={() => choisir({ type: 'oui' })}
            >
              Oui
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onPress={() => choisir({ type: 'pas-vraiment' })}
            >
              Pas vraiment
            </Button>
          </div>
        </div>
      );
    case 'motif':
      return (
        <div className="flex w-full flex-col gap-2">
          {textes("Qu'est-ce qui n'allait pas ?")}
          <div
            role="group"
            aria-labelledby={idTitre}
            className="flex flex-wrap gap-2"
          >
            {MOTIFS.map((m) => (
              <Button
                key={m.id}
                variant="outline"
                size="sm"
                onPress={() => choisir({ type: 'motif', motif: m.id })}
              >
                {m.libelle}
              </Button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onPress={() => choisir({ type: 'passer' })}
            >
              Passer
            </Button>
          </div>
        </div>
      );
    case 'merci':
      return (
        <div className="w-full">
          {textes('Merci', "Démo : noté ici seulement, rien n'est enregistré")}
        </div>
      );
  }
}
