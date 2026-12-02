import type {
  Compte,
  Echange,
  EchangeEchangesGetData,
  ListeAppels,
  ListeEvenements,
  TextesEvenement,
} from '@/lib/data-api/generated';

/** Une phrase du commercial : Corriger, Saisir un sujet ou question de précision. */
export type DemandeEchange = EchangeEchangesGetData['query'];

/** `demo` : scénario embarqué dans l'app. `api` : API data (ADR 0008). */
export type ModeDonnees = 'demo' | 'api';

/**
 * Ce que l'app lit, aux formes de l'API data. Chaque adaptateur ne fait que
 * fournir ces réponses : filtres, jointures et tris vivent hors d'ici, une fois
 * pour les deux modes. `null` : ressource inconnue (404).
 */
export interface SourceDonnees {
  mode: ModeDonnees;
  evenements(): Promise<ListeEvenements>;
  appels(evenementId: string): Promise<ListeAppels | null>;
  compte(compteId: string): Promise<Compte | null>;
  /**
   * Listes d'ingrédients des étiquettes (INCI), par code-barres, pour celles
   * que la source connaît. L'API data les donne dans la fiche compte, pas
   * encore branchée (#49).
   */
  etiquettes(codes: readonly string[]): Promise<Record<string, string>>;
  /**
   * Ce que l'IA a compris de l'événement (« Compris : … »), écrit à l'avance et
   * relu, et les phrases prévues sur cet événement. `null` : événement inconnu.
   */
  textesEvenement(evenementId: string): Promise<TextesEvenement | null>;
  /**
   * La réponse de l'IA à une phrase du commercial, écrite à l'avance et relue
   * (ADR 0010). `null` : phrase non prévue, rien n'est généré à la volée.
   */
  echange(demande: DemandeEchange): Promise<Echange | null>;
}
