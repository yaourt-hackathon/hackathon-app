import {
  Alert,
  Button,
  Chip,
  Form,
  Input,
  Label,
  Spinner,
  TextArea,
  TextField,
  toast,
} from '@heroui/react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import {
  badgeOrigine,
  badgeReponse,
  CONSIGNES,
  historiqueAEnvoyer,
  texteCompteRendu,
  type Badge,
  type Consigne,
} from '@/features/assistant/assistant';
import type { ResultatIa } from '@/features/assistant/assistant.server';
import {
  ajusterPhrase,
  disponibiliteQuery,
  mettreAuPropre,
  poserQuestion,
  preparerAppel,
} from '@/features/assistant/queries';
import { copier } from '@/features/tournee/presse-papiers';
import type { EtapeAppel, ReponseDiscussion } from '@/lib/data-api/generated';

type Panneau = 'preparer' | 'question' | 'apres';

const PANNEAUX: { id: Panneau; libelle: string }[] = [
  { id: 'preparer', libelle: 'Préparer mon appel' },
  { id: 'question', libelle: 'Poser une question' },
  { id: 'apres', libelle: "Après l'appel" },
];

/**
 * « Préparer avec l'IA » (prototype, ADR 0013) : le modèle local de l'équipe
 * data, en direct, sur ce client et ce sujet. Absent si aucun modèle ne
 * tourne : le reste de la fiche marche comme avant.
 */
export function AssistantAppel({
  evenementId,
  compteId,
}: {
  evenementId: string;
  compteId: string;
}) {
  const { data: etat } = useQuery(disponibiliteQuery());
  const [panneau, setPanneau] = useState<Panneau | null>(null);
  if (!etat?.disponible) return null;
  const appel = { evenement_id: evenementId, compte_id: compteId };

  return (
    <section
      aria-labelledby="assistant-titre"
      className="flex shrink-0 flex-col gap-3 rounded-2xl border border-border bg-surface p-4"
    >
      <div className="flex flex-col gap-0.5">
        <h2 id="assistant-titre" className="text-sm font-medium">
          Préparer avec l'IA
        </h2>
        <p className="text-xs text-muted">
          En direct avec {etat.modele}, à partir de nos données. Ce qui est
          marqué « non relue » n'a été relu par personne.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {PANNEAUX.map((p) => (
          <Button
            key={p.id}
            size="sm"
            variant={panneau === p.id ? 'primary' : 'secondary'}
            aria-pressed={panneau === p.id}
            onPress={() => setPanneau(panneau === p.id ? null : p.id)}
          >
            {p.libelle}
          </Button>
        ))}
      </div>
      {panneau === 'preparer' && <PreparerAppel appel={appel} />}
      {panneau === 'question' && <PoserQuestion appel={appel} />}
      {panneau === 'apres' && <ApresAppel appel={appel} />}
    </section>
  );
}

interface AppelIds {
  evenement_id: string;
  compte_id: string;
}

function PastilleIa({ badge }: { badge: Badge | null }) {
  if (badge === null) return null;
  return (
    <Chip color={badge.couleur} variant="soft" size="sm">
      {badge.texte}
    </Chip>
  );
}

function Reflexion() {
  return (
    <p className="flex items-center gap-2 text-sm text-muted" role="status">
      <Spinner size="sm" color="current" />
      L'IA réfléchit…
    </p>
  );
}

/** Pas de réponse : le modèle s'est arrêté, ou l'API a répondu une erreur. */
function SansReponse({ resultat }: { resultat: ResultatIa<unknown> | Error }) {
  const arrete =
    !(resultat instanceof Error) && !resultat.ok
      ? resultat.raison === 'indisponible'
      : false;
  return (
    <Alert status="danger">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>L'IA n'a pas pu répondre</Alert.Title>
        <Alert.Description>
          {arrete
            ? 'Le modèle ne tourne plus. Relancez Ollama, puis réessayez.'
            : 'Réessayez dans un moment.'}
        </Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

function Source({ nom, url }: { nom: string; url: string }) {
  if (!nom) return null;
  return (
    <p className="text-xs text-muted">
      Source :{' '}
      {url ? (
        <a href={url} target="_blank" rel="noreferrer" className="underline">
          {nom}
        </a>
      ) : (
        nom
      )}
    </p>
  );
}

// « Préparer mon appel » : le déroulé, étape par étape. Le fait, la question et
// les relances relus sont repris tels quels ; l'IA écrit l'accroche et la suite.
function PreparerAppel({ appel }: { appel: AppelIds }) {
  const preparation = useMutation({ mutationFn: () => preparerAppel(appel) });
  const resultat = preparation.data;

  if (preparation.isIdle) {
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-sm">
          L'IA écrit une accroche et une prochaine étape autour du fait et de la
          question relus.
        </p>
        <Button size="sm" onPress={() => preparation.mutate()}>
          Préparer
        </Button>
      </div>
    );
  }
  if (preparation.isPending) return <Reflexion />;
  if (preparation.error || !resultat?.ok) {
    return <SansReponse resultat={preparation.error ?? resultat!} />;
  }
  const p = resultat.donnees;
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col divide-y divide-border">
        {p.etapes.map((e) => (
          <Etape key={e.etape} etape={e} appel={appel} />
        ))}
      </ol>
      <Source nom={p.source_nom} url={p.source_url} />
    </div>
  );
}

// Une étape, et « Modifier » : plus court, plus direct, plus doux, ou une
// consigne. La phrase proposée ne remplace l'étape que sur « Utiliser ».
function Etape({ etape, appel }: { etape: EtapeAppel; appel: AppelIds }) {
  const [texte, setTexte] = useState(etape.texte);
  const [origine, setOrigine] = useState(etape.origine);
  const [ouvert, setOuvert] = useState(false);
  const [precision, setPrecision] = useState('');
  const ajustement = useMutation({
    mutationFn: (consigne: Consigne) =>
      ajusterPhrase({ ...appel, texte, consigne, precision }),
  });
  const propose = ajustement.data?.ok ? ajustement.data.donnees : null;

  function fermer() {
    setOuvert(false);
    setPrecision('');
    ajustement.reset();
  }

  return (
    <li className="flex flex-col gap-2 py-2.5 first:pt-0">
      <div className="flex items-center gap-2">
        <p className="flex-1 text-xs font-medium text-muted">{etape.etape}</p>
        <PastilleIa badge={badgeOrigine(origine)} />
      </div>
      <p className="text-sm leading-[21px]">{texte}</p>
      {!ouvert ? (
        <Button
          size="sm"
          variant="ghost"
          className="self-start"
          onPress={() => setOuvert(true)}
        >
          Modifier
        </Button>
      ) : (
        <div className="flex flex-col gap-2 rounded-xl bg-background p-3">
          <div className="flex flex-wrap gap-1.5">
            {CONSIGNES.filter((c) => c.id !== 'libre').map((c) => (
              <Button
                key={c.id}
                size="sm"
                variant="outline"
                isDisabled={ajustement.isPending}
                onPress={() => ajustement.mutate(c.id)}
              >
                {c.libelle}
              </Button>
            ))}
          </div>
          <Form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (precision.trim() !== '') ajustement.mutate('libre');
            }}
          >
            <TextField
              value={precision}
              onChange={setPrecision}
              maxLength={150}
              className="flex-1"
            >
              <Label>Ma consigne</Label>
              <Input placeholder="Par exemple : mentionne le brief de la gamme visage" />
            </TextField>
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              isDisabled={ajustement.isPending}
            >
              Envoyer
            </Button>
          </Form>
          {ajustement.isPending && <Reflexion />}
          {(ajustement.error || ajustement.data?.ok === false) && (
            <SansReponse resultat={ajustement.error ?? ajustement.data!} />
          )}
          {propose?.statut === 'refusee' && (
            <p className="text-sm text-muted">
              Pas de meilleure version : la phrase reste telle quelle.
            </p>
          )}
          {propose?.statut === 'non_relue' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <p className="flex-1 text-sm leading-[21px]">{propose.texte}</p>
                <PastilleIa badge={badgeOrigine('ia_non_relue')} />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onPress={() => {
                    setTexte(propose.texte);
                    setOrigine('ia_non_relue');
                    fermer();
                  }}
                >
                  Utiliser
                </Button>
                <Button size="sm" variant="ghost" onPress={fermer}>
                  Annuler
                </Button>
              </div>
            </div>
          )}
          {!propose && !ajustement.isPending && (
            <Button
              size="sm"
              variant="ghost"
              className="self-start"
              onPress={fermer}
            >
              Fermer
            </Button>
          )}
        </div>
      )}
    </li>
  );
}

// « Poser une question » : une petite conversation sur ce client. Les
// questions courantes sont répondues par le code, depuis les données.
function PoserQuestion({ appel }: { appel: AppelIds }) {
  const [question, setQuestion] = useState('');
  const [fil, setFil] = useState<ReponseDiscussion[]>([]);
  const envoi = useMutation({
    mutationFn: (q: string) =>
      poserQuestion({
        ...appel,
        question: q,
        historique: historiqueAEnvoyer(fil),
      }),
    onSuccess: (resultat) => {
      if (resultat.ok) {
        setFil((f) => [...f, resultat.donnees]);
        setQuestion('');
      }
    },
  });

  return (
    <div className="flex flex-col gap-3">
      {fil.length > 0 && (
        <ul className="flex flex-col gap-3" aria-label="Conversation avec l'IA">
          {fil.map((r, i) => (
            <li key={i} className="flex flex-col gap-1.5">
              <p className="self-end rounded-xl bg-background px-3 py-2 text-sm">
                {r.question}
              </p>
              <Bulle badge={badgeReponse(r.statut)}>
                <p>{r.reponse}</p>
                {r.statut !== 'code' && (
                  <Source nom={r.source_nom} url={r.source_url} />
                )}
              </Bulle>
            </li>
          ))}
        </ul>
      )}
      {envoi.isPending && <Reflexion />}
      {(envoi.error || envoi.data?.ok === false) && (
        <SansReponse resultat={envoi.error ?? envoi.data!} />
      )}
      <Form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (question.trim().length >= 2) envoi.mutate(question.trim());
        }}
      >
        <TextField value={question} onChange={setQuestion} maxLength={300}>
          <Label>Votre question</Label>
          <Input
            placeholder="Par exemple : quels produits je cite ?"
            autoFocus
          />
        </TextField>
        <Button
          type="submit"
          size="sm"
          className="self-end"
          isPending={envoi.isPending}
        >
          Envoyer
        </Button>
      </Form>
    </div>
  );
}

function Bulle({
  badge,
  children,
}: {
  badge: Badge | null;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-accent-soft p-3 text-sm leading-[21px]">
      {badge && (
        <div>
          <PastilleIa badge={badge} />
        </div>
      )}
      {children}
    </div>
  );
}

// « Après l'appel » : les notes en vrac deviennent un compte rendu et une
// prochaine action. Rien n'est écrit dans le CRM : le commercial copie.
function ApresAppel({ appel }: { appel: AppelIds }) {
  const [notes, setNotes] = useState('');
  const miseAuPropre = useMutation({
    mutationFn: (n: string) => mettreAuPropre({ ...appel, notes: n }),
  });
  const cr = miseAuPropre.data?.ok ? miseAuPropre.data.donnees : null;

  async function copierCompteRendu() {
    if (cr && (await copier(texteCompteRendu(cr)))) {
      toast.success('Compte rendu copié');
    } else {
      toast.danger('Copie impossible', {
        description: 'Sélectionnez le texte et copiez-le à la main.',
      });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Form
        className="flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (notes.trim().length >= 3) miseAuPropre.mutate(notes.trim());
        }}
      >
        <TextField value={notes} onChange={setNotes} maxLength={1000}>
          <Label>Vos notes, en vrac</Label>
          <TextArea
            rows={3}
            placeholder="Par exemple : ok lavande FR pr gamme visage, veut une propale avant le salon"
            autoFocus
          />
        </TextField>
        <Button
          type="submit"
          size="sm"
          className="self-end"
          isPending={miseAuPropre.isPending}
        >
          Mettre au propre
        </Button>
      </Form>
      {miseAuPropre.isPending && <Reflexion />}
      {(miseAuPropre.error || miseAuPropre.data?.ok === false) && (
        <SansReponse resultat={miseAuPropre.error ?? miseAuPropre.data!} />
      )}
      {cr && (
        <section
          aria-label="Compte rendu"
          className="flex flex-col gap-2 rounded-xl bg-accent-soft p-3 text-sm leading-[21px]"
        >
          <div className="flex items-start gap-2">
            <p className="flex-1">{cr.compte_rendu}</p>
            <PastilleIa
              badge={badgeOrigine(cr.origine.compte_rendu ?? 'code')}
            />
          </div>
          {cr.prochaine_action && (
            <div className="flex items-start gap-2">
              <p className="flex-1">
                <span className="font-medium">Prochaine action : </span>
                {cr.prochaine_action}
              </p>
              <PastilleIa
                badge={badgeOrigine(cr.origine.prochaine_action ?? 'code')}
              />
            </div>
          )}
          <p className="text-xs text-muted">
            Rien n'est écrit dans votre CRM : copiez le compte rendu si vous le
            gardez.
          </p>
          <Button
            size="sm"
            variant="secondary"
            className="self-start"
            onPress={() => void copierCompteRendu()}
          >
            Copier
          </Button>
        </section>
      )}
    </div>
  );
}
