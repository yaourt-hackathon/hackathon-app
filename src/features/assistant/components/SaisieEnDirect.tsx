import {
  Alert,
  Button,
  Chip,
  Description,
  Form,
  Label,
  Spinner,
  TextArea,
  TextField,
} from '@heroui/react';
import { buttonVariants } from '@heroui/styles';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { saisirSujetEnDirect } from '@/features/assistant/queries';
import {
  Actions,
  Contenu,
  EnTete,
  Retour,
  Volet,
} from '@/features/tournee/components/Volet';
import { compter } from '@/features/tournee/format';

/**
 * « Saisir un sujet » en direct (prototype, ADR 0013) : le code cherche dans
 * nos données les événements qui couvrent l'actualité tapée, le modèle écrit
 * ce qu'il a compris. Un sujet absent des données n'est pas inventé.
 */
export function SaisieEnDirect({ modele }: { modele: string }) {
  const [texte, setTexte] = useState('');
  const recherche = useMutation({
    mutationFn: (t: string) => saisirSujetEnDirect(t),
  });
  const resultat = recherche.data;
  const reponse = resultat?.ok ? resultat.donnees : null;
  const trouves =
    reponse?.statut === 'trouve' ? (reponse.evenements ?? []) : [];

  return (
    <Volet>
      <EnTete
        retour={<Retour to="/">Accueil</Retour>}
        titre="Saisir un sujet"
        sousTitre="Une actualité, une règle, un concurrent : l'IA cherche le sujet dans nos données"
      />
      <Contenu>
        <Form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (texte.trim().length >= 2) recherche.mutate(texte.trim());
          }}
        >
          <TextField value={texte} onChange={setTexte} maxLength={300}>
            <Label>L'actualité</Label>
            <TextArea
              rows={3}
              placeholder="Par exemple : la récolte de rose de Damas en Bulgarie a été divisée par deux."
              autoFocus
            />
            <Description>
              En direct avec {modele}. Rien n'est enregistré, la réponse n'est
              pas relue.
            </Description>
          </TextField>
          <Button
            type="submit"
            className="self-end"
            isPending={recherche.isPending}
          >
            Envoyer
          </Button>
        </Form>
        <div aria-live="polite" className="flex flex-col gap-3">
          {recherche.isPending && (
            <p className="flex items-center gap-2 text-sm text-muted">
              <Spinner size="sm" color="current" />
              L'IA réfléchit…
            </p>
          )}
          {(recherche.isError || resultat?.ok === false) && (
            <Alert status="danger">
              <Alert.Indicator />
              <Alert.Content>
                <Alert.Title>L'IA n'a pas pu répondre</Alert.Title>
                <Alert.Description>Réessayez dans un moment.</Alert.Description>
              </Alert.Content>
            </Alert>
          )}
          {reponse && (
            <section
              aria-label="Réponse de l'IA"
              className="flex flex-col gap-2 rounded-2xl bg-accent-soft p-4 text-sm leading-[21px]"
            >
              <div>
                <Chip color="warning" variant="soft" size="sm">
                  IA, non relue
                </Chip>
              </div>
              <p>
                {reponse.statut === 'trouve' && reponse.compris
                  ? reponse.compris
                  : reponse.reponse}
              </p>
            </section>
          )}
          {trouves.length > 0 && (
            <section
              aria-labelledby="sujets-trouves"
              className="flex flex-col gap-2"
            >
              <h2 id="sujets-trouves" className="text-sm font-medium">
                {trouves.length > 1
                  ? 'Dans nos données, lequel suivre ?'
                  : 'Dans nos données'}
              </h2>
              <ul className="flex flex-col gap-2">
                {trouves.map((e) => (
                  <li key={e.evenement_id}>
                    <Link
                      to="/evenements/$evenementId"
                      params={{ evenementId: e.evenement_id }}
                      className={buttonVariants({
                        variant: 'secondary',
                        className:
                          'h-auto w-full flex-col items-start gap-0.5 py-2.5 text-left whitespace-normal',
                      })}
                    >
                      <span className="font-medium">{e.titre}</span>
                      <span className="text-xs text-muted">
                        {compter(e.nb_produits, 'produit')} en exposition
                        probable · {compter(e.nb_clients, 'client')}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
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
