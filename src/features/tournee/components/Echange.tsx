import {
  Alert,
  Button,
  Description,
  Form,
  Label,
  TextArea,
  TextField,
} from '@heroui/react';
import type { ReactNode } from 'react';
import type { Redaction } from '@/features/tournee/echanges/echanges';
import { libelleSource } from '@/features/tournee/libelles';

/**
 * Le champ où le commercial écrit à l'IA, et les phrases prévues pour la démo :
 * un clic en remplit le champ. L'IA ne répond qu'à celles-ci, écrites et
 * relues à l'avance (ADR 0010) : l'écran le dit.
 */
export function ChampEchange({
  label,
  description,
  placeholder,
  valeur,
  onChange,
  phrases,
  enCours,
  onEnvoyer,
  action,
}: {
  label: string;
  description?: string;
  placeholder: string;
  valeur: string;
  onChange: (valeur: string) => void;
  phrases: readonly string[];
  enCours: boolean;
  onEnvoyer: () => void;
  /** Les boutons sous le champ, à gauche d'« Envoyer ». */
  action?: ReactNode;
}) {
  return (
    <Form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valeur.trim() !== '') onEnvoyer();
      }}
    >
      <TextField value={valeur} onChange={onChange} isRequired>
        <Label>{label}</Label>
        {/* Ouvert par le commercial : il écrit tout de suite */}
        <TextArea rows={3} placeholder={placeholder} autoFocus />
        {description && <Description>{description}</Description>}
      </TextField>
      {phrases.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-muted">
            Phrase prévue pour la démo : l'IA y a répondu à l'avance, une
            personne a relu sa réponse
          </p>
          <ul className="flex flex-col items-start gap-1.5">
            {phrases.map((p) => (
              <li key={p}>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-auto py-1.5 text-left whitespace-normal"
                  onPress={() => onChange(p)}
                >
                  « {p} »
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        {action}
        <Button type="submit" variant="primary" isPending={enCours}>
          Envoyer
        </Button>
      </div>
    </Form>
  );
}

/** La phrase n'a pas de réponse prévue : le dire, sans rien inventer. */
export function PhraseNonPrevue({ phrases }: { phrases: readonly string[] }) {
  return (
    <Alert status="warning">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>Pas de réponse prévue pour cette phrase</Alert.Title>
        <Alert.Description>
          {phrases.length > 0
            ? "En démo, l'IA ne répond qu'aux phrases prévues, écrites et relues à l'avance. Choisissez la phrase prévue au-dessus du bouton."
            : "En démo, l'IA ne répond qu'aux phrases prévues, et aucune ne l'est ici."}
        </Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

/** L'IA n'a pas pu répondre (API data en panne) : on peut réessayer. */
export function EchangeEnErreur() {
  return (
    <Alert status="danger">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>L'IA n'a pas pu répondre</Alert.Title>
        <Alert.Description>
          Les données sont indisponibles pour l'instant. Réessayez dans un
          moment.
        </Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

/** Une réponse de l'IA, avec sa source dessous. */
export function ReponseIa({
  titre,
  redaction,
  children,
}: {
  titre: string;
  redaction: Redaction;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={titre}
      className="flex flex-col gap-2 rounded-2xl bg-accent-soft p-4 text-sm leading-[21px]"
    >
      <p className="text-xs font-medium text-accent-soft-foreground">{titre}</p>
      {children}
      <p className="text-xs text-muted">
        {libelleSource({
          origine: 'llm_valide',
          modele: redaction.modele,
          date: redaction.date,
        })}
      </p>
    </section>
  );
}
